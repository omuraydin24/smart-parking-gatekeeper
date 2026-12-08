import { Injectable, Logger } from '@nestjs/common';
import {
  GateDecision,
  GateDirection,
  Prisma,
  ViolationType,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CameraWebhookDto } from './dto/camera-webhook.dto.js';
import { GateHardwareService } from './gate-hardware.service.js';

export type GateProcessResult = {
  decision: GateDecision;
  openGate: boolean;
  plateNumber: string;
  direction: GateDirection;
  message: string;
  blockingPlateNumber?: string;
};

/**
 * Quota decision engine.
 *
 * Why $transaction (ACID):
 * Without an atomic check+update, two cars from the same apartment can both
 * read "0 inside" in the same millisecond and both set isInside=true — quota broken.
 * Serializable isolation makes that race fail one of the two commits safely.
 */
@Injectable()
export class GateService {
  private readonly logger = new Logger(GateService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly hardware: GateHardwareService,
  ) {}

  async handleSighting(dto: CameraWebhookDto): Promise<GateProcessResult> {
    const plateNumber = this.normalizePlate(dto.plateNumber);
    const direction =
      dto.direction === 'ENTRY' ? GateDirection.ENTRY : GateDirection.EXIT;

    const result =
      direction === GateDirection.ENTRY
        ? await this.handleEntry(plateNumber, dto.snapshotUrl)
        : await this.handleExit(plateNumber, dto.snapshotUrl);

    if (result.openGate) {
      await this.hardware.open(direction);
    }

    return result;
  }

  private async handleEntry(
    plateNumber: string,
    snapshotUrl?: string,
  ): Promise<GateProcessResult> {
    return this.prisma.$transaction(
      async (tx) => {
        const vehicle = await tx.vehicle.findUnique({
          where: { plateNumber },
        });

        if (!vehicle) {
          await tx.gateEvent.create({
            data: {
              plateNumber,
              direction: GateDirection.ENTRY,
              decision: GateDecision.DENIED_UNKNOWN,
              snapshotUrl,
            },
          });

          return {
            decision: GateDecision.DENIED_UNKNOWN,
            openGate: false,
            plateNumber,
            direction: GateDirection.ENTRY,
            message: `Unknown plate ${plateNumber} — entry denied`,
          };
        }

        // Already inside: idempotent allow without double-counting quota.
        if (vehicle.isInside) {
          await tx.gateEvent.create({
            data: {
              plateNumber,
              direction: GateDirection.ENTRY,
              decision: GateDecision.ALLOWED,
              snapshotUrl,
            },
          });

          return {
            decision: GateDecision.ALLOWED,
            openGate: true,
            plateNumber,
            direction: GateDirection.ENTRY,
            message: `Vehicle ${plateNumber} already marked inside — opening entry gate`,
          };
        }

        const blocking = await tx.vehicle.findFirst({
          where: {
            apartmentId: vehicle.apartmentId,
            isInside: true,
            NOT: { id: vehicle.id },
          },
        });

        if (blocking) {
          await tx.gateEvent.create({
            data: {
              plateNumber,
              direction: GateDirection.ENTRY,
              decision: GateDecision.DENIED_QUOTA,
              snapshotUrl,
            },
          });

          return {
            decision: GateDecision.DENIED_QUOTA,
            openGate: false,
            plateNumber,
            direction: GateDirection.ENTRY,
            blockingPlateNumber: blocking.plateNumber,
            message: `Apartment already has ${blocking.plateNumber} inside — ${plateNumber} denied`,
          };
        }

        await tx.vehicle.update({
          where: { id: vehicle.id },
          data: { isInside: true },
        });

        await tx.gateEvent.create({
          data: {
            plateNumber,
            direction: GateDirection.ENTRY,
            decision: GateDecision.ALLOWED,
            snapshotUrl,
          },
        });

        return {
          decision: GateDecision.ALLOWED,
          openGate: true,
          plateNumber,
          direction: GateDirection.ENTRY,
          message: `Entry allowed for ${plateNumber}`,
        };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  private async handleExit(
    plateNumber: string,
    snapshotUrl?: string,
  ): Promise<GateProcessResult> {
    return this.prisma.$transaction(
      async (tx) => {
        const vehicle = await tx.vehicle.findUnique({
          where: { plateNumber },
        });

        // Always open on EXIT so traffic never traps a car.
        if (!vehicle) {
          await tx.gateEvent.create({
            data: {
              plateNumber,
              direction: GateDirection.EXIT,
              decision: GateDecision.DENIED_UNKNOWN,
              snapshotUrl,
            },
          });

          return {
            decision: GateDecision.DENIED_UNKNOWN,
            openGate: true,
            plateNumber,
            direction: GateDirection.EXIT,
            message: `Unknown plate ${plateNumber} on exit — gate opened for safety`,
          };
        }

        if (vehicle.isInside) {
          await tx.vehicle.update({
            where: { id: vehicle.id },
            data: { isInside: false },
          });

          await tx.gateEvent.create({
            data: {
              plateNumber,
              direction: GateDirection.EXIT,
              decision: GateDecision.ALLOWED,
              snapshotUrl,
            },
          });

          return {
            decision: GateDecision.ALLOWED,
            openGate: true,
            plateNumber,
            direction: GateDirection.EXIT,
            message: `Exit allowed for ${plateNumber}`,
          };
        }

        // isInside=false but EXIT camera saw them → likely tailgated in.
        await tx.violation.create({
          data: {
            apartmentId: vehicle.apartmentId,
            vehicleId: vehicle.id,
            type: ViolationType.TAILGATING,
            description: `Exit camera saw ${plateNumber} while isInside=false (suspected tailgating)`,
          },
        });

        await tx.gateEvent.create({
          data: {
            plateNumber,
            direction: GateDirection.EXIT,
            decision: GateDecision.EXIT_VIOLATION,
            snapshotUrl,
          },
        });

        this.logger.warn(`Tailgating violation logged for ${plateNumber}`);

        return {
          decision: GateDecision.EXIT_VIOLATION,
          openGate: true,
          plateNumber,
          direction: GateDirection.EXIT,
          message: `Exit opened for ${plateNumber}; tailgating violation recorded`,
        };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  private normalizePlate(plateNumber: string): string {
    return plateNumber.trim().toUpperCase().replace(/\s+/g, ' ');
  }
}

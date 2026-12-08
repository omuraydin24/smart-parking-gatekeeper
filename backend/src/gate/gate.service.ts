import { Injectable, Logger } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
  GateDecision,
  GateDirection,
  Prisma,
  ViolationType,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CameraWebhookDto } from './dto/camera-webhook.dto.js';
import {
  GATE_DECISION_EVENT,
  GateDecisionEvent,
  type GateProcessResult,
} from './events/gate.events.js';

export type { GateProcessResult } from './events/gate.events.js';

/**
 * Quota decision engine (domain only).
 *
 * Snapshot bytes are NOT uploaded here — we emit `gate.decision` with optional
 * base64 so SnapshotStorageListener can talk to MinIO without blocking the
 * transaction path.
 */
@Injectable()
export class GateService {
  private readonly logger = new Logger(GateService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async handleSighting(dto: CameraWebhookDto): Promise<GateProcessResult> {
    const plateNumber = this.normalizePlate(dto.plateNumber);
    const direction =
      dto.direction === 'ENTRY' ? GateDirection.ENTRY : GateDirection.EXIT;

    // If the camera sent raw bytes, MinIO listener will fill snapshotUrl later.
    const snapshotUrl = dto.imageBase64 ? undefined : dto.snapshotUrl;

    const result =
      direction === GateDirection.ENTRY
        ? await this.handleEntry(plateNumber, snapshotUrl)
        : await this.handleExit(plateNumber, snapshotUrl);

    this.eventEmitter.emit(
      GATE_DECISION_EVENT,
      new GateDecisionEvent(result, dto.imageBase64),
    );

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
          const gateEvent = await tx.gateEvent.create({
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
            gateEventId: gateEvent.id,
            message: `Unknown plate ${plateNumber} — entry denied`,
          };
        }

        if (vehicle.isInside) {
          const gateEvent = await tx.gateEvent.create({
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
            gateEventId: gateEvent.id,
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
          const gateEvent = await tx.gateEvent.create({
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
            gateEventId: gateEvent.id,
            blockingPlateNumber: blocking.plateNumber,
            message: `Apartment already has ${blocking.plateNumber} inside — ${plateNumber} denied`,
          };
        }

        await tx.vehicle.update({
          where: { id: vehicle.id },
          data: { isInside: true },
        });

        const gateEvent = await tx.gateEvent.create({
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
          gateEventId: gateEvent.id,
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

        if (!vehicle) {
          const gateEvent = await tx.gateEvent.create({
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
            gateEventId: gateEvent.id,
            message: `Unknown plate ${plateNumber} on exit — gate opened for safety`,
          };
        }

        if (vehicle.isInside) {
          await tx.vehicle.update({
            where: { id: vehicle.id },
            data: { isInside: false },
          });

          const gateEvent = await tx.gateEvent.create({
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
            gateEventId: gateEvent.id,
            message: `Exit allowed for ${plateNumber}`,
          };
        }

        await tx.violation.create({
          data: {
            apartmentId: vehicle.apartmentId,
            vehicleId: vehicle.id,
            type: ViolationType.TAILGATING,
            description: `Exit camera saw ${plateNumber} while isInside=false (suspected tailgating)`,
          },
        });

        const gateEvent = await tx.gateEvent.create({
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
          gateEventId: gateEvent.id,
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

import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { MinioService } from '../../minio/minio.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import {
  GATE_DECISION_EVENT,
  GateDecisionEvent,
} from '../events/gate.events.js';

/**
 * Async side effect: persist camera bytes to MinIO, then attach URL on GateEvent.
 * Failures are logged — they must not roll back the already-committed quota decision.
 */
@Injectable()
export class SnapshotStorageListener {
  private readonly logger = new Logger(SnapshotStorageListener.name);

  constructor(
    private readonly minio: MinioService,
    private readonly prisma: PrismaService,
  ) {}

  @OnEvent(GATE_DECISION_EVENT, { async: true })
  async handleDecision(event: GateDecisionEvent): Promise<void> {
    if (!event.snapshotBase64 || !event.result.gateEventId) {
      return;
    }

    try {
      const snapshotUrl = await this.minio.uploadSnapshot({
        plateNumber: event.result.plateNumber,
        direction: event.result.direction,
        imageBase64: event.snapshotBase64,
      });

      await this.prisma.gateEvent.update({
        where: { id: event.result.gateEventId },
        data: { snapshotUrl },
      });

      this.logger.log(
        `GateEvent ${event.result.gateEventId} linked to ${snapshotUrl}`,
      );
    } catch (error: unknown) {
      this.logger.error(
        `Failed to store snapshot for GateEvent ${event.result.gateEventId}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}

import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import {
  GATE_DECISION_EVENT,
  GateDecisionEvent,
} from '../events/gate.events.js';
import { GateHardwareService } from '../gate-hardware.service.js';

/**
 * Why a listener instead of GateService → hardware directly:
 * Domain logic stays testable without relays. Swap console stub for ESP32 later
 * without touching the quota engine.
 */
@Injectable()
export class GateHardwareListener {
  private readonly logger = new Logger(GateHardwareListener.name);

  constructor(private readonly hardware: GateHardwareService) {}

  @OnEvent(GATE_DECISION_EVENT)
  async handleDecision(event: GateDecisionEvent): Promise<void> {
    if (!event.result.openGate) {
      return;
    }

    await this.hardware.open(event.result.direction);
    this.logger.debug(
      `Relay notified for ${event.result.direction} / ${event.result.plateNumber}`,
    );
  }
}

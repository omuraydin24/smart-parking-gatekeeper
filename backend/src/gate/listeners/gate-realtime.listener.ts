import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { GateDecision } from '@prisma/client';
import {
  GATE_DECISION_EVENT,
  GateDecisionEvent,
} from '../events/gate.events.js';
import { GateEventsGateway } from '../gate-events.gateway.js';

/**
 * Broadcast when the gate opens or a notable denial/violation happens.
 * Unknown quiet denials without opening still may matter for security —
 * we include DENIED_UNKNOWN so the live panel can show "rejected stranger".
 */
@Injectable()
export class GateRealtimeListener {
  private readonly logger = new Logger(GateRealtimeListener.name);

  constructor(private readonly gateway: GateEventsGateway) {}

  @OnEvent(GATE_DECISION_EVENT)
  handleDecision(event: GateDecisionEvent): void {
    const { result } = event;

    const shouldBroadcast =
      result.openGate ||
      result.decision === GateDecision.DENIED_QUOTA ||
      result.decision === GateDecision.DENIED_UNKNOWN ||
      result.decision === GateDecision.EXIT_VIOLATION;

    if (!shouldBroadcast) {
      return;
    }

    this.gateway.emitGateEvent(result);
    this.logger.debug(
      `Broadcast gate.event for ${result.plateNumber} (${result.decision})`,
    );
  }
}

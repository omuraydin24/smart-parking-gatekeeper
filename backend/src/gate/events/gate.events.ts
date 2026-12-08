import type { GateDecision, GateDirection } from '@prisma/client';

/** Stable event name — listeners subscribe to this string, not to GateService. */
export const GATE_DECISION_EVENT = 'gate.decision' as const;

export type GateProcessResult = {
  decision: GateDecision;
  openGate: boolean;
  plateNumber: string;
  direction: GateDirection;
  message: string;
  /** Lets snapshot listener patch GateEvent.snapshotUrl after MinIO upload. */
  gateEventId: string;
  blockingPlateNumber?: string;
};

/**
 * Payload emitted after the quota transaction commits.
 * Side effects (relay, MinIO, websockets) listen — they never sit inside GateService.
 */
export class GateDecisionEvent {
  constructor(
    readonly result: GateProcessResult,
    readonly snapshotBase64?: string,
  ) {}
}

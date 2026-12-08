import { Injectable, Logger } from '@nestjs/common';

export type RelayGate = 'ENTRY' | 'EXIT';

/**
 * Hardware boundary for the physical gate relay.
 * Today: console stub. Later: HTTP/MQTT call to ESP32 without touching GateService.
 */
@Injectable()
export class GateHardwareService {
  private readonly logger = new Logger(GateHardwareService.name);

  async open(gate: RelayGate): Promise<void> {
    this.logger.log(`[HARDWARE] ${gate} GATE RELAY TRIGGERED -> OPEN`);
  }
}

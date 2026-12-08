import { Injectable } from '@nestjs/common';
import { RedisService } from '../redis/redis.service.js';

export type GateDirection = 'ENTRY' | 'EXIT';

/** Curriculum: SET key 1 EX 15 NX — first request wins for 15 seconds. */
const DEBOUNCE_TTL_SECONDS = 15;

/**
 * Cameras often emit the same plate many times while the car is in frame.
 * Without debounce, we'd run quota logic / open the relay 15× for one car.
 *
 * Redis `SET ... NX EX`:
 * - NX  → set only if the key does Not eXist (first caller wins)
 * - EX  → key auto-expires after TTL seconds
 * Returns true  → this request should be processed
 * Returns false → duplicate within the window; ignore
 */
@Injectable()
export class PlateDebounceService {
  constructor(private readonly redis: RedisService) {}

  async tryAcquire(
    plateNumber: string,
    direction: GateDirection,
  ): Promise<boolean> {
    const key = this.buildKey(plateNumber, direction);
    const result = await this.redis.client.set(
      key,
      '1',
      'EX',
      DEBOUNCE_TTL_SECONDS,
      'NX',
    );

    return result === 'OK';
  }

  private buildKey(plateNumber: string, direction: GateDirection): string {
    const normalized = plateNumber.trim().toUpperCase().replace(/\s+/g, ' ');
    return `gate:debounce:${direction}:${normalized}`;
  }
}

import { Body, Controller, Get, HttpCode, Post, UseGuards } from '@nestjs/common';
import {
  ApiHeader,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CameraWebhookDto } from './dto/camera-webhook.dto.js';
import { DebounceTestDto } from './dto/debounce-test.dto.js';
import { GateService } from './gate.service.js';
import { CameraApiKeyGuard } from './guards/camera-api-key.guard.js';
import { PlateDebounceService } from './plate-debounce.service.js';

@ApiTags('gate')
@ApiHeader({
  name: 'X-Camera-Api-Key',
  description: 'Shared secret known only by cameras / simulator',
  required: true,
})
@UseGuards(CameraApiKeyGuard)
@Controller('gate')
export class GateController {
  constructor(
    private readonly plateDebounce: PlateDebounceService,
    private readonly gateService: GateService,
  ) {}

  @Get('ping')
  @ApiOkResponse({ description: 'Camera API key accepted' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid camera API key' })
  ping() {
    return { ok: true, message: 'camera authenticated' };
  }

  @Post('debounce-test')
  @ApiOkResponse({
    description:
      'Dev helper: first call for plate+direction within 15s accepted; duplicates ignored',
  })
  async debounceTest(@Body() dto: DebounceTestDto) {
    const accepted = await this.plateDebounce.tryAcquire(
      dto.plateNumber,
      dto.direction,
    );

    return {
      accepted,
      plateNumber: dto.plateNumber,
      direction: dto.direction,
      message: accepted
        ? 'first sighting — would process gate logic'
        : 'duplicate within 15s — ignored',
    };
  }

  /**
   * Real camera webhook.
   * Pipeline: Guard → debounce → GateService ($transaction) → emit →
   *   listeners (relay, MinIO snapshot, later WebSocket).
   */
  @Post('webhook')
  @HttpCode(200)
  @ApiOkResponse({ description: 'Sighting processed or debounced' })
  async webhook(@Body() dto: CameraWebhookDto) {
    const accepted = await this.plateDebounce.tryAcquire(
      dto.plateNumber,
      dto.direction,
    );

    if (!accepted) {
      return {
        debounced: true,
        plateNumber: dto.plateNumber,
        direction: dto.direction,
        message: 'duplicate sighting within 15s — ignored',
      };
    }

    const result = await this.gateService.handleSighting(dto);

    return {
      debounced: false,
      ...result,
    };
  }
}

import { Module } from '@nestjs/common';
import { GateController } from './gate.controller.js';
import { GateHardwareService } from './gate-hardware.service.js';
import { GateService } from './gate.service.js';
import { CameraApiKeyGuard } from './guards/camera-api-key.guard.js';
import { PlateDebounceService } from './plate-debounce.service.js';

@Module({
  controllers: [GateController],
  providers: [
    CameraApiKeyGuard,
    PlateDebounceService,
    GateHardwareService,
    GateService,
  ],
  exports: [PlateDebounceService, GateService],
})
export class GateModule {}

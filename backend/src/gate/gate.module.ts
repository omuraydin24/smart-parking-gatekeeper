import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { GateController } from './gate.controller.js';
import { GateEventsController } from './gate-events.controller.js';
import { GateEventsGateway } from './gate-events.gateway.js';
import { GateHardwareService } from './gate-hardware.service.js';
import { GateService } from './gate.service.js';
import { CameraApiKeyGuard } from './guards/camera-api-key.guard.js';
import { GateHardwareListener } from './listeners/gate-hardware.listener.js';
import { GateRealtimeListener } from './listeners/gate-realtime.listener.js';
import { SnapshotStorageListener } from './listeners/snapshot-storage.listener.js';
import { PlateDebounceService } from './plate-debounce.service.js';

@Module({
  imports: [AuthModule],
  controllers: [GateController, GateEventsController],
  providers: [
    CameraApiKeyGuard,
    PlateDebounceService,
    GateHardwareService,
    GateHardwareListener,
    SnapshotStorageListener,
    GateEventsGateway,
    GateRealtimeListener,
    GateService,
  ],
  exports: [PlateDebounceService, GateService, GateHardwareService],
})
export class GateModule {}



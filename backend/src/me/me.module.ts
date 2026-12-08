import { Module } from '@nestjs/common';
import { ApartmentsModule } from '../apartments/apartments.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { GateModule } from '../gate/gate.module.js';
import { MeController } from './me.controller.js';

@Module({
  imports: [AuthModule, ApartmentsModule, GateModule],
  controllers: [MeController],
})
export class MeModule {}


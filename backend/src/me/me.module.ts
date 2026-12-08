import { Module } from '@nestjs/common';
import { ApartmentsModule } from '../apartments/apartments.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { MeController } from './me.controller.js';

@Module({
  imports: [AuthModule, ApartmentsModule],
  controllers: [MeController],
})
export class MeModule {}

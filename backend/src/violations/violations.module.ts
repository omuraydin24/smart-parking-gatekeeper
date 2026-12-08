import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { ViolationsController } from './violations.controller.js';

@Module({
  imports: [AuthModule],
  controllers: [ViolationsController],
})
export class ViolationsModule {}

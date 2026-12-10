import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ManualGateOpenDto } from './dto/manual-gate-open.dto.js';
import { GateHardwareService } from './gate-hardware.service.js';

/**
 * ADMIN-only ops surface (web + mobile).
 * Why separate from /me/gate/open: resident remote-open is permission-gated per flat;
 * site staff can always override the relay without canRemoteOpen.
 */
@ApiTags('gate-events')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('gate-events')
export class GateEventsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly hardware: GateHardwareService,
  ) {}

  @Get()
  @ApiOkResponse({ description: 'Recent gate decisions for the admin live feed seed' })
  findRecent(@Query('limit') limit = '50') {
    const take = Math.min(Number(limit) || 50, 200);

    return this.prisma.gateEvent.findMany({
      orderBy: { createdAt: 'desc' },
      take,
    });
  }

  @Post('manual-open')
  @ApiOkResponse({ description: 'Admin override: trigger ENTRY or EXIT relay' })
  async manualOpen(@Body() dto: ManualGateOpenDto) {
    await this.hardware.open(dto.gate);
    return {
      ok: true,
      message: `${dto.gate} gate relay triggered by admin`,
    };
  }
}

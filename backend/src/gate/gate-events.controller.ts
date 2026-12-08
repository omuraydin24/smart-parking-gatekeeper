import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';

@ApiTags('gate-events')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('gate-events')
export class GateEventsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOkResponse({ description: 'Recent gate decisions for the admin live feed seed' })
  findRecent(@Query('limit') limit = '50') {
    const take = Math.min(Number(limit) || 50, 200);

    return this.prisma.gateEvent.findMany({
      orderBy: { createdAt: 'desc' },
      take,
    });
  }
}

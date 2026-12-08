import {
  Controller,
  ForbiddenException,
  Get,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { GateDecision, UserRole } from '@prisma/client';
import { ApartmentsService } from '../apartments/apartments.service.js';
import type { AuthUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { GateHardwareService } from '../gate/gate-hardware.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

/**
 * Resident-facing API for the Expo app.
 * ADMIN manages all flats via /apartments; RESIDENT only sees their own.
 */
@ApiTags('me')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('me')
export class MeController {
  constructor(
    private readonly apartmentsService: ApartmentsService,
    private readonly prisma: PrismaService,
    private readonly hardware: GateHardwareService,
  ) {}

  @Get('apartment')
  @Roles(UserRole.RESIDENT)
  @ApiOkResponse({ description: 'Resident apartment + vehicles (incl. isInside)' })
  async myApartment(@CurrentUser() user: AuthUser) {
    if (!user.apartmentId) {
      throw new ForbiddenException('Resident is not linked to an apartment');
    }

    return this.apartmentsService.findOne(user.apartmentId);
  }

  @Get('violations')
  @Roles(UserRole.RESIDENT)
  @ApiOkResponse({ description: 'Violations for the resident apartment' })
  async myViolations(@CurrentUser() user: AuthUser) {
    if (!user.apartmentId) {
      throw new ForbiddenException('Resident is not linked to an apartment');
    }

    return this.prisma.violation.findMany({
      where: { apartmentId: user.apartmentId },
      include: { vehicle: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Get('denials')
  @Roles(UserRole.RESIDENT)
  @ApiOkResponse({
    description: 'Recent quota/unknown denials for this apartment\'s plates',
  })
  async myDenials(@CurrentUser() user: AuthUser) {
    if (!user.apartmentId) {
      throw new ForbiddenException('Resident is not linked to an apartment');
    }

    const vehicles = await this.prisma.vehicle.findMany({
      where: { apartmentId: user.apartmentId },
      select: { plateNumber: true },
    });
    const plates = vehicles.map((v) => v.plateNumber);

    if (plates.length === 0) {
      return [];
    }

    return this.prisma.gateEvent.findMany({
      where: {
        plateNumber: { in: plates },
        decision: {
          in: [GateDecision.DENIED_QUOTA, GateDecision.DENIED_UNKNOWN],
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
  }

  @Post('gate/open')
  @Roles(UserRole.RESIDENT)
  @ApiOkResponse({ description: 'Remote ENTRY gate open (requires canRemoteOpen)' })
  async remoteOpen(@CurrentUser() user: AuthUser) {
    if (!user.canRemoteOpen) {
      throw new ForbiddenException(
        'Remote gate open is not enabled for this account (ask site management)',
      );
    }

    await this.hardware.open('ENTRY');

    return {
      ok: true,
      message: 'ENTRY gate relay triggered remotely',
    };
  }
}

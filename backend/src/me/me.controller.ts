import {
  Controller,
  ForbiddenException,
  Get,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { ApartmentsService } from '../apartments/apartments.service.js';
import type { AuthUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';

/**
 * Resident-facing "my flat" API for the Expo app.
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
}

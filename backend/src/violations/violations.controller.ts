import { Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';

@ApiTags('violations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('violations')
export class ViolationsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOkResponse({ description: 'All violations (newest first)' })
  findAll() {
    return this.prisma.violation.findMany({
      include: {
        vehicle: true,
        apartment: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Patch(':id/resolve')
  @ApiOkResponse({ description: 'Mark violation resolved' })
  resolve(@Param('id') id: string) {
    return this.prisma.violation.update({
      where: { id },
      data: { isResolved: true },
    });
  }
}

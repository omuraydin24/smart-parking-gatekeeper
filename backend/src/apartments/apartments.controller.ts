import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { ApartmentsService } from './apartments.service.js';
import { CreateApartmentDto } from './dto/create-apartment.dto.js';
import { UpdateApartmentDto } from './dto/update-apartment.dto.js';

@ApiTags('apartments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('apartments')
export class ApartmentsController {
  constructor(private readonly apartmentsService: ApartmentsService) {}

  @Post()
  @ApiCreatedResponse({ description: 'Apartment created' })
  create(@Body() dto: CreateApartmentDto) {
    return this.apartmentsService.create(dto);
  }

  @Get()
  @ApiOkResponse({ description: 'List apartments with vehicles' })
  findAll() {
    return this.apartmentsService.findAll();
  }

  @Get(':id')
  @ApiOkResponse({ description: 'Get one apartment' })
  findOne(@Param('id') id: string) {
    return this.apartmentsService.findOne(id);
  }

  @Patch(':id')
  @ApiOkResponse({ description: 'Update apartment' })
  update(@Param('id') id: string, @Body() dto: UpdateApartmentDto) {
    return this.apartmentsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOkResponse({ description: 'Delete apartment' })
  remove(@Param('id') id: string) {
    return this.apartmentsService.remove(id);
  }
}

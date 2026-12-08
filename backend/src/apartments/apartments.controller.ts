import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ApartmentsService } from './apartments.service.js';
import { CreateApartmentDto } from './dto/create-apartment.dto.js';
import { UpdateApartmentDto } from './dto/update-apartment.dto.js';

@ApiTags('apartments')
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

import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateApartmentDto } from './dto/create-apartment.dto.js';
import { UpdateApartmentDto } from './dto/update-apartment.dto.js';

@Injectable()
export class ApartmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateApartmentDto) {
    try {
      return await this.prisma.apartment.create({
        data: dto,
        include: { vehicles: true },
      });
    } catch (error: unknown) {
      this.rethrowUniqueConflict(error, 'Apartment block+flatNumber already exists');
      throw error;
    }
  }

  findAll() {
    return this.prisma.apartment.findMany({
      include: { vehicles: true },
      orderBy: [{ block: 'asc' }, { flatNumber: 'asc' }],
    });
  }

  async findOne(id: string) {
    const apartment = await this.prisma.apartment.findUnique({
      where: { id },
      include: { vehicles: true },
    });

    if (!apartment) {
      throw new NotFoundException(`Apartment ${id} not found`);
    }

    return apartment;
  }

  async update(id: string, dto: UpdateApartmentDto) {
    await this.findOne(id);

    try {
      return await this.prisma.apartment.update({
        where: { id },
        data: dto,
        include: { vehicles: true },
      });
    } catch (error: unknown) {
      this.rethrowUniqueConflict(error, 'Apartment block+flatNumber already exists');
      throw error;
    }
  }

  async remove(id: string) {
    await this.findOne(id);

    // Cascade deletes vehicles/violations via Prisma schema onDelete.
    return this.prisma.apartment.delete({
      where: { id },
    });
  }

  private rethrowUniqueConflict(error: unknown, message: string): void {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException(message);
    }
  }
}

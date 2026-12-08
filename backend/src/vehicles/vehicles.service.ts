import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateVehicleDto } from './dto/create-vehicle.dto.js';
import { UpdateVehicleDto } from './dto/update-vehicle.dto.js';

@Injectable()
export class VehiclesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateVehicleDto) {
    await this.ensureApartmentExists(dto.apartmentId);

    try {
      return await this.prisma.vehicle.create({
        data: {
          plateNumber: dto.plateNumber,
          brandModel: dto.brandModel,
          apartmentId: dto.apartmentId,
          isInside: dto.isInside ?? false,
        },
        include: { apartment: true },
      });
    } catch (error: unknown) {
      this.rethrowUniqueConflict(error, 'plateNumber already registered');
      throw error;
    }
  }

  findAll() {
    return this.prisma.vehicle.findMany({
      include: { apartment: true },
      orderBy: { plateNumber: 'asc' },
    });
  }

  async findOne(id: string) {
    const vehicle = await this.prisma.vehicle.findUnique({
      where: { id },
      include: { apartment: true },
    });

    if (!vehicle) {
      throw new NotFoundException(`Vehicle ${id} not found`);
    }

    return vehicle;
  }

  async update(id: string, dto: UpdateVehicleDto) {
    await this.findOne(id);

    if (dto.apartmentId) {
      await this.ensureApartmentExists(dto.apartmentId);
    }

    try {
      return await this.prisma.vehicle.update({
        where: { id },
        data: dto,
        include: { apartment: true },
      });
    } catch (error: unknown) {
      this.rethrowUniqueConflict(error, 'plateNumber already registered');
      throw error;
    }
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.vehicle.delete({
      where: { id },
    });
  }

  private async ensureApartmentExists(apartmentId: string): Promise<void> {
    const apartment = await this.prisma.apartment.findUnique({
      where: { id: apartmentId },
      select: { id: true },
    });

    if (!apartment) {
      throw new NotFoundException(`Apartment ${apartmentId} not found`);
    }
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

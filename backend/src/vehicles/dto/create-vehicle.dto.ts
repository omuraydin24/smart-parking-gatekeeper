import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateVehicleDto {
  @ApiProperty({ example: '34 ABC 123' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  plateNumber!: string;

  @ApiProperty({ example: 'Toyota Corolla' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  brandModel!: string;

  @ApiProperty({
    example: 'clxapartmentid00000000001',
    description: 'Owning apartment id (FK)',
  })
  @IsString()
  @IsNotEmpty()
  apartmentId!: string;

  @ApiPropertyOptional({
    example: false,
    description: 'Whether the vehicle is currently inside the parking lot',
  })
  @IsOptional()
  @IsBoolean()
  isInside?: boolean;
}

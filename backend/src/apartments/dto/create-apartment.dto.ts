import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

export class CreateApartmentDto {
  @ApiProperty({ example: 'A' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  block!: string;

  @ApiProperty({ example: '12' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  flatNumber!: string;

  @ApiProperty({ example: 'Ayşe Yılmaz' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  residentName!: string;

  @ApiProperty({ example: '+905551112233' })
  @IsString()
  @Matches(/^\+?[0-9]{10,15}$/, {
    message: 'phone must be 10-15 digits, optional leading +',
  })
  phone!: string;
}

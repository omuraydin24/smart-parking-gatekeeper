import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class DebounceTestDto {
  @ApiProperty({ example: '34 ABC 101' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  plateNumber!: string;

  @ApiProperty({ enum: ['ENTRY', 'EXIT'], example: 'ENTRY' })
  @IsIn(['ENTRY', 'EXIT'])
  direction!: 'ENTRY' | 'EXIT';
}

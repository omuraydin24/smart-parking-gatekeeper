import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';

export class ManualGateOpenDto {
  @ApiProperty({ enum: ['ENTRY', 'EXIT'], example: 'ENTRY' })
  @IsIn(['ENTRY', 'EXIT'])
  gate!: 'ENTRY' | 'EXIT';
}

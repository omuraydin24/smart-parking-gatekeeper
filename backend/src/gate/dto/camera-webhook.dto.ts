import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsOptional, IsString, IsUrl, MaxLength } from 'class-validator';

export class CameraWebhookDto {
  @ApiProperty({ example: '34 ABC 102' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  plateNumber!: string;

  @ApiProperty({ enum: ['ENTRY', 'EXIT'], example: 'ENTRY' })
  @IsIn(['ENTRY', 'EXIT'])
  direction!: 'ENTRY' | 'EXIT';

  @ApiPropertyOptional({
    example: 'http://minio:9000/gatekeeper/snap-001.jpg',
    description: 'Optional evidence URL (MinIO) — used later for violations',
  })
  @IsOptional()
  @IsUrl({ require_tld: false })
  snapshotUrl?: string;
}

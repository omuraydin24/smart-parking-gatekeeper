import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
} from 'class-validator';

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
    description:
      'Camera frame as raw base64 or data URL (data:image/jpeg;base64,...). Uploaded to MinIO asynchronously.',
    example:
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  })
  @IsOptional()
  @IsString()
  imageBase64?: string;

  @ApiPropertyOptional({
    example: 'http://localhost:9000/gatekeeper/snapshots/preuploaded.jpg',
    description: 'Optional pre-existing URL (skipped when imageBase64 is sent)',
  })
  @IsOptional()
  @IsUrl({ require_tld: false })
  snapshotUrl?: string;
}

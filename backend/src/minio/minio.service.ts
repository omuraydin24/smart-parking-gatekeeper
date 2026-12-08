import {
  Injectable,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';
import { randomUUID } from 'node:crypto';
import type { Env } from '../config/env.validation.js';

export type SnapshotUploadInput = {
  plateNumber: string;
  direction: string;
  imageBase64: string;
};

/**
 * S3-compatible object storage for camera evidence.
 * Why not upload inside GateService: domain decisions must not wait on disk/network I/O.
 */
@Injectable()
export class MinioService implements OnModuleInit {
  private readonly logger = new Logger(MinioService.name);
  private readonly client: Minio.Client;
  private readonly bucket: string;
  private readonly publicBaseUrl: string;

  constructor(config: ConfigService<Env, true>) {
    const endPoint = config.get('MINIO_ENDPOINT', { infer: true });
    const port = config.get('MINIO_PORT', { infer: true });
    const useSSL = config.get('MINIO_USE_SSL', { infer: true });

    this.bucket = config.get('MINIO_BUCKET', { infer: true });
    this.publicBaseUrl = `${useSSL ? 'https' : 'http'}://${endPoint}:${port}/${this.bucket}`;

    this.client = new Minio.Client({
      endPoint,
      port,
      useSSL,
      accessKey: config.get('MINIO_ACCESS_KEY', { infer: true }),
      secretKey: config.get('MINIO_SECRET_KEY', { infer: true }),
    });
  }

  async onModuleInit(): Promise<void> {
    const exists = await this.client.bucketExists(this.bucket);
    if (!exists) {
      await this.client.makeBucket(this.bucket, '');
      this.logger.log(`Created MinIO bucket "${this.bucket}"`);
    }

    // Local/dev: allow reading snapshots via plain URL (no signed query).
    const policy = JSON.stringify({
      Version: '2012-10-17',
      Statement: [
        {
          Effect: 'Allow',
          Principal: { AWS: ['*'] },
          Action: ['s3:GetObject'],
          Resource: [`arn:aws:s3:::${this.bucket}/*`],
        },
      ],
    });
    await this.client.setBucketPolicy(this.bucket, policy);
  }

  async uploadSnapshot(input: SnapshotUploadInput): Promise<string> {
    const { buffer, contentType, extension } = this.decodeBase64Image(
      input.imageBase64,
    );
    const objectName = `snapshots/${input.direction.toLowerCase()}/${Date.now()}-${randomUUID()}.${extension}`;

    await this.client.putObject(this.bucket, objectName, buffer, buffer.length, {
      'Content-Type': contentType,
      'x-amz-meta-plate': input.plateNumber,
      'x-amz-meta-direction': input.direction,
    });

    const url = `${this.publicBaseUrl}/${objectName}`;
    this.logger.log(`Uploaded snapshot → ${url}`);
    return url;
  }

  private decodeBase64Image(imageBase64: string): {
    buffer: Buffer;
    contentType: string;
    extension: string;
  } {
    const dataUrlMatch = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/s.exec(
      imageBase64,
    );

    const contentType = dataUrlMatch?.[1] ?? 'image/jpeg';
    const raw = dataUrlMatch?.[2] ?? imageBase64;
    const extension = contentType.split('/')[1]?.replace('jpeg', 'jpg') ?? 'jpg';

    return {
      buffer: Buffer.from(raw, 'base64'),
      contentType,
      extension,
    };
  }
}

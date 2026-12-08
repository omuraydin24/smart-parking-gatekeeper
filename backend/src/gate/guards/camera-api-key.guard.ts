import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import type { Env } from '../../config/env.validation.js';

/**
 * Why a Guard (not an if in the Controller):
 * Camera auth is an HTTP cross-cutting concern. It must run before any
 * Controller/Service logic so unauthenticated traffic never reaches the quota engine.
 *
 * Flow: Request → Guard → Controller → Service
 * (similar to Next.js middleware before a route handler)
 */
@Injectable()
export class CameraApiKeyGuard implements CanActivate {
  constructor(private readonly config: ConfigService<Env, true>) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    // Express lowercases header names; clients still send X-Camera-Api-Key.
    const providedKey = request.header('x-camera-api-key');
    const expectedKey = this.config.get('CAMERA_API_KEY', { infer: true });

    if (!providedKey || providedKey !== expectedKey) {
      throw new UnauthorizedException('Invalid or missing X-Camera-Api-Key');
    }

    return true;
  }
}

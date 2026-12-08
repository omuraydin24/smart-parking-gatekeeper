import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/** Runs Passport JWT strategy — rejects missing/invalid Bearer tokens with 401. */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}

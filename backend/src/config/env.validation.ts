import { z } from 'zod';

/**
 * Why Zod at boot (not later in a Service):
 * Missing DB credentials would otherwise surface as cryptic Prisma/pg errors
 * mid-request. Failing fast here keeps Controllers/Services free of env checks.
 */
export const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),

  DATABASE_URL: z
    .string({ error: 'DATABASE_URL is required' })
    .min(1, 'DATABASE_URL is required')
    .refine((url) => {
      try {
        return new URL(url).password.length > 0;
      } catch {
        return false;
      }
    }, 'DATABASE_URL must include a database password'),

  REDIS_URL: z
    .string({ error: 'REDIS_URL is required' })
    .min(1, 'REDIS_URL is required'),

  MINIO_ENDPOINT: z.string().min(1, 'MINIO_ENDPOINT is required'),
  MINIO_PORT: z.coerce.number().int().positive(),
  MINIO_ACCESS_KEY: z.string().min(1, 'MINIO_ACCESS_KEY is required'),
  MINIO_SECRET_KEY: z.string().min(1, 'MINIO_SECRET_KEY is required'),
  MINIO_BUCKET: z.string().min(1, 'MINIO_BUCKET is required'),
  MINIO_USE_SSL: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),

  // Shared secret cameras send as X-Camera-Api-Key (Guard checks this).
  CAMERA_API_KEY: z
    .string({ error: 'CAMERA_API_KEY is required' })
    .min(1, 'CAMERA_API_KEY is required'),

  // Human users (admin panel / mobile) — separate from camera API key.
  JWT_SECRET: z
    .string({ error: 'JWT_SECRET is required' })
    .min(16, 'JWT_SECRET must be at least 16 characters'),
  JWT_EXPIRES_IN: z.string().default('7d'),

  OBSERVE_APP_KEY: z.string().optional(),
  OBSERVE_APP_SECRET: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): Env {
  const parsed = envSchema.safeParse(config);

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `  - ${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('\n');

    throw new Error(
      `Environment validation failed. App will not start.\n${details}`,
    );
  }

  return parsed.data;
}

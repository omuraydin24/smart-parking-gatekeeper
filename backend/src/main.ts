import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule, ObserveInstrument } from './app.module.js';
import type { Env } from './config/env.validation.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  // Why global: Controllers stay thin; DTO rules run before Services see input.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Empty OpenAPI surface for now — frontend can explore contracts before DTOs grow.
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Smart Parking Gatekeeper')
    .setDescription('ALPR Gatekeeper API')
    .setVersion('0.1')
    .addBearerAuth()
    .addApiKey(
      { type: 'apiKey', name: 'X-Camera-Api-Key', in: 'header' },
      'camera-api-key',
    )
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  // Needed for the future Next.js admin panel + Socket.IO clients.
  app.enableCors({ origin: true, credentials: true });

  const config = app.get(ConfigService<Env, true>);
  const port = config.get('PORT', { infer: true });
  await app.listen(port);
}
await bootstrap();

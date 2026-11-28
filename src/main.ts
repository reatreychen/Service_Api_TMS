import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { RequestMethod, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { json, urlencoded } from 'express';
import { AppModule } from './app.module';
import { types } from 'pg';

function registerPgTimestampParser(): void {
  types.setTypeParser(1114, (stringValue: string) => {
    if (!stringValue) return null;
    const iso = stringValue.includes('T')
      ? stringValue
      : stringValue.replace(' ', 'T');
    return new Date(iso.endsWith('Z') ? iso : `${iso}Z`);
  });
}

async function bootstrap() {
  registerPgTimestampParser();

  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Trust reverse proxy headers (X-Forwarded-Proto / Host) for HTTPS OAuth redirects
  app.set('trust proxy', 1);

  // Body size limits
  app.use(json({ limit: '50mb' }));
  app.use(urlencoded({ limit: '50mb', extended: true }));

  app.setGlobalPrefix('api/v1', {
    exclude: [
      { path: '/', method: RequestMethod.GET },
      { path: 'health', method: RequestMethod.GET },
      { path: 'api/v1/health', method: RequestMethod.GET },
    ],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  // CORS — allow frontend origin(s) from env
  const rawOrigins = [
    process.env.FRONTEND_URL,
    process.env.CORS_ORIGINS,
    'http://localhost:3000',
  ]
    .filter(Boolean)
    .flatMap((v) =>
      String(v)
        .split(',')
        .map((s) => s.trim().replace(/\/+$/, ''))
        .filter(Boolean),
    );
  const allowedOrigins = Array.from(new Set(rawOrigins));

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });

  // Swagger UI
  const config = new DocumentBuilder()
    .setTitle('TMS API')
    .setDescription('API documentation for the TMS backend')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/v1/docs', app, document);

  const port = process.env.PORT ?? 8000;
  await app.listen(port, '0.0.0.0');
  console.log(`Application running on port ${port}`);
}

bootstrap();

import { INestApplication, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { json, urlencoded, type Request, type Response } from 'express';
import { types } from 'pg';

let pgParsersRegistered = false;

export function registerPgTimestampParser(): void {
  if (pgParsersRegistered) return;
  pgParsersRegistered = true;

  types.setTypeParser(1114, (stringValue: string) => {
    if (!stringValue) return null;
    const iso = stringValue.includes('T')
      ? stringValue
      : stringValue.replace(' ', 'T');
    return new Date(iso.endsWith('Z') ? iso : `${iso}Z`);
  });
}

export function getAllowedCorsOrigins(): string[] {
  const candidates = [
    process.env.FRONTEND_URL,
    process.env.CORS_ORIGINS,
    process.env.URL,
    process.env.DEPLOY_PRIME_URL,
    'http://localhost:3000',
  ]
    .filter(Boolean)
    .flatMap((value) =>
      String(value)
        .split(',')
        .map((item) => item.trim().replace(/\/+$/, ''))
        .filter(Boolean),
    );

  return Array.from(new Set(candidates));
}

export function configureApp(app: INestApplication): void {
  app.use(json({ limit: '50mb' }));
  app.use(urlencoded({ limit: '50mb', extended: true }));

  const expressInstance = app.getHttpAdapter().getInstance();
  if (expressInstance && typeof expressInstance.get === 'function') {
    expressInstance.get('/api/v1/health', (_req: Request, res: Response) => {
      res.status(200).json({
        status: 'ok',
        service: 'nest-support-desk',
        runtime:
          process.env.NETLIFY === 'true' || process.env.AWS_LAMBDA_FUNCTION_NAME
            ? 'netlify-serverless'
            : 'node',
        timestamp: new Date().toISOString(),
      });
    });
  }

  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  const allowedOrigins = getAllowedCorsOrigins();
  const allowAllOrigins = process.env.CORS_ALLOW_ALL === 'true';

  app.enableCors({
    origin: allowAllOrigins ? true : allowedOrigins,
    credentials: true,
  });

  if (process.env.DISABLE_SWAGGER !== 'true') {
    try {
      const config = new DocumentBuilder()
        .setTitle('TMS API')
        .setDescription('API documentation for the TMS backend')
        .setVersion('1.0')
        .addBearerAuth()
        .build();

      const document = SwaggerModule.createDocument(app, config);
      SwaggerModule.setup('api/v1/docs', app, document);
    } catch (error) {
      console.warn('Skipping Swagger UI setup:', error);
    }
  }
}

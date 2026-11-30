import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { RequestMethod, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { json, urlencoded } from 'express';
import { AppModule } from './app.module';
import { types } from 'pg';
import { getAllowedOrigins } from './config/cors.config';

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

  // Trust Cloudflare / reverse proxy headers (CF-Connecting-IP, X-Forwarded-Proto, X-Forwarded-Host)
  app.set('trust proxy', true);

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
  app.enableCors({
    origin: getAllowedOrigins(),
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

  // Bind 0.0.0.0 so Cloudflare Tunnel (localhost:8000) and reverse proxies can reach the app.
  // Note: Cloudflare Tunnel supports any local port (e.g. 8000). Direct Cloudflare Orange-Cloud DNS proxy requires PORT=8080/8443 (or 80/443).
  const port = Number(process.env.PORT) || 8000;
  await app.listen(port, '0.0.0.0');
  console.log(`Application running on http://0.0.0.0:${port}`);
}

bootstrap();

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp, registerPgTimestampParser } from './app.setup';

registerPgTimestampParser();

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureApp(app);

  const port = process.env.PORT ?? 8000;
  await app.listen(port);
}

bootstrap();

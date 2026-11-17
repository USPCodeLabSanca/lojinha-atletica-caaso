import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';

import { AppModule } from './app.module.js';
import { HttpExceptionFilter } from './common/filters/http-exception.filter.js';

/** Inicializa o servidor e aplica as políticas HTTP comuns a todas as rotas. */
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  // Permite que o Prisma libere suas conexões ao receber sinais de encerramento.
  app.enableShutdownHooks();
  const configService = app.get(ConfigService);

  const port = configService.getOrThrow<number>('PORT');
  const origins = configService
    .getOrThrow<string>('CORS_ORIGIN')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({ origin: origins, credentials: true });
  // DTOs da API rejeitam propriedades extras. O webhook usa validação própria
  // para aceitar novos campos do provedor sem converter valores monetários.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());

  await app.listen(port);
}

void bootstrap();

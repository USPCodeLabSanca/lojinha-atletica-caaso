import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { ProductsModule } from './products/products.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

function validateEnvironment(config: Record<string, unknown>) {
  const port = Number(config.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }

  const databaseUrl = String(config.DATABASE_URL ?? '');
  if (!databaseUrl) {
    throw new Error('DATABASE_URL must be defined');
  }

  const jwtSecret = String(config.JWT_SECRET ?? '');
  if (jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must contain at least 32 characters');
  }

  const corsOrigin = String(config.CORS_ORIGIN ?? 'http://localhost:5173');
  const origins = corsOrigin.split(',').map((origin) => origin.trim());
  if (origins.some((origin) => !origin || origin === '*')) {
    throw new Error(
      'CORS_ORIGIN must contain explicit comma-separated origins',
    );
  }

  for (const origin of origins) {
    let parsedOrigin: URL;
    try {
      parsedOrigin = new URL(origin);
    } catch {
      throw new Error(`Invalid origin in CORS_ORIGIN: ${origin}`);
    }

    if (!['http:', 'https:'].includes(parsedOrigin.protocol)) {
      throw new Error(`Invalid protocol in CORS_ORIGIN: ${origin}`);
    }
  }

  return {
    ...config,
    PORT: port,
    DATABASE_URL: databaseUrl,
    CORS_ORIGIN: corsOrigin,
    JWT_SECRET: jwtSecret,
  };
}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }),
    PrismaModule,
    AuthModule,
    ProductsModule,
    OrdersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
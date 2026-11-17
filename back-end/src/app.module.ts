import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { OrdersModule } from './orders/orders.module.js';
import { PaymentsModule } from './payments/payments.module.js';
import { validatePaymentEnvironment } from './payments/infinitepay.config.js';

/** Normaliza as variáveis de ambiente e interrompe o início se forem inválidas. */
function validateEnvironment(config: Record<string, unknown>) {
  const port = Number(config.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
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
    CORS_ORIGIN: corsOrigin,
    ...validatePaymentEnvironment(config),
  };
}

/** Compõe os módulos de negócio e disponibiliza a configuração globalmente. */
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }),
    OrdersModule,
    PaymentsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

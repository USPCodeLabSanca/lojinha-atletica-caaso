import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module.js';
import { InfinitePayClient } from './infinitepay.client.js';
import { PaymentsController } from './payments.controller.js';
import { PaymentsService } from './payments.service.js';

/** Conecta persistência, integração externa e processamento dos pagamentos. */
@Module({
  imports: [DatabaseModule],
  controllers: [PaymentsController],
  providers: [InfinitePayClient, PaymentsService],
})
export class PaymentsModule {}

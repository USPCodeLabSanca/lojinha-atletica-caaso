import {
  Body,
  Controller,
  HttpCode,
  Inject,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { InfinitePayWebhookPipe } from './dto/infinitepay-webhook.dto.js';
import type { InfinitePayWebhookDto } from './dto/infinitepay-webhook.dto.js';
import { PaymentsService } from './payments.service.js';

/** Expõe a criação do checkout e o recebimento de notificações do provedor. */
@Controller()
export class PaymentsController {
  constructor(
    @Inject(PaymentsService) private readonly payments: PaymentsService,
  ) {}

  /** Retorna 200 tanto na criação quanto na reutilização de um link pendente. */
  @Post('orders/:id/payments')
  @HttpCode(200)
  create(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.payments.create(id);
  }

  /** O tipo unknown delega a validação do corpo ao pipe específico do provedor. */
  @Post('payments/webhooks/infinitepay')
  @HttpCode(200)
  webhook(@Body(new InfinitePayWebhookPipe()) payload: unknown) {
    return this.payments.handleWebhook(payload as InfinitePayWebhookDto);
  }
}

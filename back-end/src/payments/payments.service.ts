import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import type { Payment } from '../generated/prisma/client.js';
import type { InfinitePayWebhookDto } from './dto/infinitepay-webhook.dto.js';
import { InfinitePayClient, InfinitePayError } from './infinitepay.client.js';

/** Coordena o ciclo do pagamento e a confirmação atômica do pedido. */
@Injectable()
export class PaymentsService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(InfinitePayClient) private readonly infinitePay: InfinitePayClient,
  ) {}

  /**
   * Cria ou reutiliza o único pagamento do pedido, com os preços já persistidos.
   * Resultados ambíguos exigem reconciliação antes de gerar outro link.
   */
  async create(orderId: string): Promise<Payment> {
    this.infinitePay.assertConfigured();
    const db = this.prisma.client;
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!order) throw new NotFoundException('Order not found');
    if (order.status !== 'PENDING')
      throw new ConflictException('Order is not awaiting payment');
    // Reconfere a consistência do pedido salvo antes de solicitar a cobrança.
    const total = order.items.reduce(
      (sum, item) => sum + item.quantity * item.unitPriceCents,
      0,
    );
    if (!order.items.length || total !== order.totalCents || total < 100) {
      throw new ConflictException('Order has an invalid total');
    }

    let payment = await db.payment.findUnique({ where: { orderId } });
    if (payment && payment.status !== 'CREATION_FAILED')
      return this.existingCheckout(payment);
    if (payment) {
      // A condição no UPDATE permite que apenas uma requisição assuma a tentativa.
      const claim = await db.payment.updateMany({
        where: { id: payment.id, status: 'CREATION_FAILED' },
        data: { status: 'CREATING' },
      });
      if (claim.count !== 1)
        throw new ConflictException('Payment creation is already in progress');
    } else {
      try {
        payment = await db.payment.create({
          data: { orderId, amountCents: order.totalCents },
        });
      } catch (error) {
        // A restrição única de orderId resolve a corrida entre primeiras criações.
        if (!this.isUniqueViolation(error)) throw error;
        const existing = await db.payment.findUnique({ where: { orderId } });
        if (!existing) throw error;
        return this.existingCheckout(existing);
      }
    }

    // A chamada externa ocorre fora de uma transação do banco: CREATING registra
    // a tentativa em curso sem manter uma transação aberta durante a rede.
    let checkoutUrl: string;
    try {
      checkoutUrl = await this.infinitePay.createCheckout(
        orderId,
        order.items.map((item) => ({
          quantity: item.quantity,
          price: item.unitPriceCents,
          description: item.description,
        })),
      );
    } catch (error) {
      await db.payment.updateMany({
        where: { id: payment.id, status: 'CREATING' },
        data: {
          status:
            error instanceof InfinitePayError && error.definitelyRejected
              ? 'CREATION_FAILED'
              : 'CREATION_UNKNOWN',
        },
      });
      throw error;
    }
    // O webhook pode chegar antes da resposta de /links. Não sobrescreve PAID.
    await db.payment.updateMany({
      where: { id: payment.id, status: 'CREATING' },
      data: { checkoutUrl, status: 'PENDING' },
    });
    return db.payment.findUniqueOrThrow({ where: { id: payment.id } });
  }

  /**
   * Confirma o aviso na API do provedor e grava pagamento e pedido juntos.
   * Reentregas da mesma transação são aceitas sem mudar a data da confirmação.
   */
  async handleWebhook(
    payload: InfinitePayWebhookDto,
  ): Promise<{ success: true }> {
    const db = this.prisma.client;
    const payment = await db.payment.findUnique({
      where: { orderId: payload.order_nsu },
      include: { order: true },
    });
    if (!payment) throw new NotFoundException('Payment not found');
    if (payment.order.status === 'CANCELED')
      throw new ConflictException('Order is canceled');

    // O aviso não é prova de pagamento: a consulta vincula conta, pedido,
    // transação e fatura. Os valores recebidos no webhook não são confiados.
    const verified = await this.infinitePay.checkPayment(
      payload.order_nsu,
      payload.transaction_nsu,
      payload.invoice_slug,
    );
    if (!verified.success || !verified.paid)
      throw new BadRequestException(
        'Payment has not been confirmed by InfinitePay',
      );
    if (
      verified.amount !== payment.amountCents ||
      verified.amount !== payment.order.totalCents
    ) {
      throw new BadRequestException('Payment amount does not match the order');
    }

    try {
      await db.$transaction(async (tx) => {
        const paidAt = new Date();
        const updated = await tx.payment.updateMany({
          where: { id: payment.id, status: { not: 'PAID' } },
          data: {
            status: 'PAID',
            transactionNsu: payload.transaction_nsu,
            invoiceSlug: payload.invoice_slug,
            method: verified.capture_method === 'pix' ? 'PIX' : 'CREDIT_CARD',
            paidAmountCents: verified.paid_amount,
            installments: verified.installments,
            paidAt,
          },
        });
        // Outra entrega pode ter confirmado o pagamento enquanto esta aguardava.
        if (updated.count === 0) {
          const current = await tx.payment.findUniqueOrThrow({
            where: { id: payment.id },
          });
          if (
            current.transactionNsu !== payload.transaction_nsu ||
            current.invoiceSlug !== payload.invoice_slug
          ) {
            throw new ConflictException(
              'Order already has a different confirmed payment',
            );
          }
          return;
        }
        // Revalida o pedido no UPDATE. Um conflito desfaz também a gravação do
        // pagamento, inclusive se houve cancelamento durante a consulta externa.
        const updatedOrder = await tx.order.updateMany({
          where: {
            id: payment.orderId,
            status: 'PENDING',
            totalCents: verified.amount,
          },
          data: { status: 'PAID', paidAt },
        });
        if (updatedOrder.count !== 1)
          throw new ConflictException('Order is not awaiting payment');
      });
    } catch (error) {
      if (this.isUniqueViolation(error))
        throw new ConflictException(
          'Transaction is already associated with another payment',
        );
      throw error;
    }
    return { success: true };
  }

  /** Reutiliza apenas links pendentes; demais estados não autorizam nova criação. */
  private existingCheckout(payment: Payment): Payment {
    if (payment.status === 'PENDING' && payment.checkoutUrl) return payment;
    if (payment.status === 'PAID')
      throw new ConflictException('Order is already paid');
    throw new ConflictException(
      'Payment creation is in progress or requires reconciliation; a new link was not created',
    );
  }

  /** P2002 identifica violação de unicidade, usada no controle de concorrência. */
  private isUniqueViolation(error: unknown): boolean {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    );
  }
}

import { randomUUID } from 'node:crypto';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../src/database/prisma.service.js';
import { OrdersService } from '../src/orders/orders.service.js';
import { InfinitePayClient } from '../src/payments/infinitepay.client.js';
import { PaymentsService } from '../src/payments/payments.service.js';

// Use a dedicated, migrated PostgreSQL database. Only this suite's rows are removed.
describe.skipIf(!process.env.TEST_DATABASE_URL)(
  'Payment persistence (PostgreSQL)',
  () => {
    const prisma = new PrismaService(
      new ConfigService({ DATABASE_URL: process.env.TEST_DATABASE_URL }),
    );
    const gateway = {
      assertConfigured: vi.fn(),
      createCheckout: vi.fn(),
      checkPayment: vi.fn(),
    };
    const orders = new OrdersService(prisma);
    const payments = new PaymentsService(
      prisma,
      gateway as unknown as InfinitePayClient,
    );
    const createdOrders: string[] = [];
    const productId = randomUUID();

    beforeAll(async () => {
      await prisma.client.product.create({
        data: { id: productId, name: 'Payment integration test', price: 49.9 },
      });
    });
    beforeEach(() => {
      vi.resetAllMocks();
      gateway.createCheckout.mockResolvedValue(
        'https://checkout.infinitepay.com.br/test',
      );
      gateway.checkPayment.mockResolvedValue({
        success: true,
        paid: true,
        amount: 9980,
        paid_amount: 9980,
        installments: 1,
        capture_method: 'pix',
      });
    });
    afterAll(async () => {
      try {
        await prisma.client.payment.deleteMany({
          where: { orderId: { in: createdOrders } },
        });
        await prisma.client.orderItem.deleteMany({
          where: { orderId: { in: createdOrders } },
        });
        await prisma.client.order.deleteMany({
          where: { id: { in: createdOrders } },
        });
        await prisma.client.product.deleteMany({ where: { id: productId } });
      } finally {
        await prisma.onModuleDestroy();
      }
    });

    async function createOrder() {
      const order = await orders.create({
        items: [{ productId, quantity: 2 }],
      });
      createdOrders.push(order.id);
      return order;
    }
    function notification(orderId: string, transactionNsu = randomUUID()) {
      return {
        order_nsu: orderId,
        transaction_nsu: transactionNsu,
        invoice_slug: `invoice-${orderId}`,
        amount: 9980,
        paid_amount: 9980,
        installments: 1,
        capture_method: 'pix' as const,
      };
    }

    it.each(['pix', 'credit_card'])(
      'persists %s and acknowledges a duplicate without changing paidAt',
      async (method) => {
        const order = await createOrder();
        const payment = await payments.create(order.id);
        expect(payment.amountCents).toBe(9980);
        expect((await payments.create(order.id)).id).toBe(payment.id);
        expect(gateway.createCheckout).toHaveBeenCalledOnce();
        gateway.checkPayment.mockResolvedValue({
          success: true,
          paid: true,
          amount: 9980,
          paid_amount: 10100,
          installments: 2,
          capture_method: method,
        });
        const payload = notification(order.id);
        await payments.handleWebhook(payload);
        const paid = await orders.findOne(order.id);
        expect(paid.status).toBe('PAID');
        expect(paid.payment).toMatchObject({
          status: 'PAID',
          method: method === 'pix' ? 'PIX' : 'CREDIT_CARD',
          paidAmountCents: 10100,
        });
        await payments.handleWebhook(payload);
        expect((await orders.findOne(order.id)).paidAt).toEqual(paid.paidAt);
        await expect(payments.create(order.id)).rejects.toMatchObject({
          status: 409,
        });
      },
    );

    it('rolls back payment confirmation when the order changes while verification is in flight', async () => {
      const order = await createOrder();
      await payments.create(order.id);
      gateway.checkPayment.mockImplementationOnce(async () => {
        await prisma.client.order.update({
          where: { id: order.id },
          data: { status: 'CANCELED' },
        });
        return {
          success: true,
          paid: true,
          amount: 9980,
          paid_amount: 9980,
          installments: 1,
          capture_method: 'pix',
        };
      });
      await expect(
        payments.handleWebhook(notification(order.id)),
      ).rejects.toMatchObject({ status: 409 });
      const result = await orders.findOne(order.id);
      expect(result.status).toBe('CANCELED');
      expect(result.payment).toMatchObject({
        status: 'PENDING',
        transactionNsu: null,
        paidAt: null,
      });
    });

    it('prevents the same transaction from paying two orders and rolls back the second', async () => {
      const first = await createOrder();
      const second = await createOrder();
      await payments.create(first.id);
      await payments.create(second.id);
      const nsu = randomUUID();
      await payments.handleWebhook(notification(first.id, nsu));
      await expect(
        payments.handleWebhook(notification(second.id, nsu)),
      ).rejects.toMatchObject({ status: 409 });
      const result = await orders.findOne(second.id);
      expect(result.status).toBe('PENDING');
      expect(result.payment?.status).toBe('PENDING');
    });

    it('does not lose a confirmation that arrives before checkout creation finishes', async () => {
      const order = await createOrder();
      gateway.createCheckout.mockImplementationOnce(async () => {
        await payments.handleWebhook(notification(order.id));
        return 'https://checkout.infinitepay.com.br/test';
      });
      expect((await payments.create(order.id)).status).toBe('PAID');
      expect((await orders.findOne(order.id)).status).toBe('PAID');
    });

    it('creates only one provider checkout during simultaneous requests', async () => {
      const order = await createOrder();
      const results = await Promise.allSettled([
        payments.create(order.id),
        payments.create(order.id),
      ]);
      expect(results.some((result) => result.status === 'fulfilled')).toBe(
        true,
      );
      expect(gateway.createCheckout).toHaveBeenCalledOnce();
      expect(
        await prisma.client.payment.count({ where: { orderId: order.id } }),
      ).toBe(1);
    });

    it('acknowledges simultaneous duplicate notifications', async () => {
      const order = await createOrder();
      await payments.create(order.id);
      const payload = notification(order.id);
      const results = await Promise.all([
        payments.handleWebhook(payload),
        payments.handleWebhook(payload),
      ]);
      expect(results).toEqual([{ success: true }, { success: true }]);
      expect((await orders.findOne(order.id)).status).toBe('PAID');
    });
  },
);

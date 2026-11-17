import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../database/prisma.service.js';
import { InfinitePayClient, InfinitePayError } from './infinitepay.client.js';
import { PaymentsService } from './payments.service.js';

describe('PaymentsService', () => {
  const orderId = '19177ef5-df0a-44ab-93cc-cb21c6990234';
  const webhook = {
    order_nsu: orderId,
    transaction_nsu: 'transaction',
    invoice_slug: 'invoice',
    amount: 1000,
    paid_amount: 1000,
    installments: 1,
    capture_method: 'pix' as const,
  };
  const order = {
    id: orderId,
    totalCents: 1000,
    status: 'PENDING',
    items: [{ description: 'Caneca', quantity: 2, unitPriceCents: 500 }],
  };
  const payment = {
    id: 'payment-id',
    orderId,
    amountCents: 1000,
    status: 'PENDING',
    checkoutUrl: 'https://checkout.infinitepay.com.br/test',
    order,
  };
  let service: PaymentsService;
  const db = {
    order: { findUnique: vi.fn(), updateMany: vi.fn() },
    payment: {
      findUnique: vi.fn(),
      create: vi.fn(),
      updateMany: vi.fn(),
      findUniqueOrThrow: vi.fn(),
    },
    $transaction: vi.fn(),
  };
  const gateway = {
    assertConfigured: vi.fn(),
    createCheckout: vi.fn(),
    checkPayment: vi.fn(),
  };

  beforeEach(() => {
    vi.resetAllMocks();
    db.order.findUnique.mockResolvedValue(order);
    db.order.updateMany.mockResolvedValue({ count: 1 });
    db.payment.findUnique.mockResolvedValue(payment);
    db.payment.findUniqueOrThrow.mockResolvedValue(payment);
    db.payment.create.mockResolvedValue({
      ...payment,
      status: 'CREATING',
      checkoutUrl: null,
    });
    db.payment.updateMany.mockResolvedValue({ count: 1 });
    db.$transaction.mockImplementation(async (callback) => callback(db));
    gateway.createCheckout.mockResolvedValue(payment.checkoutUrl);
    gateway.checkPayment.mockResolvedValue({
      success: true,
      paid: true,
      amount: 1000,
      paid_amount: 1000,
      installments: 1,
      capture_method: 'pix',
    });
    service = new PaymentsService(
      { client: db } as unknown as PrismaService,
      gateway as unknown as InfinitePayClient,
    );
  });

  it('creates payment from persisted order prices', async () => {
    db.payment.findUnique.mockResolvedValue(null);
    await service.create(orderId);
    expect(db.payment.create).toHaveBeenCalledWith({
      data: { orderId, amountCents: 1000 },
    });
    expect(gateway.createCheckout).toHaveBeenCalledWith(orderId, [
      { quantity: 2, price: 500, description: 'Caneca' },
    ]);
  });

  it('reuses an existing pending checkout', async () => {
    await expect(service.create(orderId)).resolves.toEqual(payment);
    expect(gateway.createCheckout).not.toHaveBeenCalled();
  });

  it.each(['CREATING', 'CREATION_UNKNOWN', 'PAID'])(
    'does not create a second checkout in state %s',
    async (status) => {
      db.payment.findUnique.mockResolvedValue({ ...payment, status });
      await expect(service.create(orderId)).rejects.toMatchObject({
        status: 409,
      });
      expect(gateway.createCheckout).not.toHaveBeenCalled();
    },
  );

  it('handles concurrent creation using the order uniqueness constraint', async () => {
    db.payment.findUnique
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(payment);
    db.payment.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('unique', {
        code: 'P2002',
        clientVersion: 'test',
      }),
    );
    await expect(service.create(orderId)).resolves.toEqual(payment);
    expect(gateway.createCheckout).not.toHaveBeenCalled();
  });

  it.each([
    [true, 'CREATION_FAILED'],
    [false, 'CREATION_UNKNOWN'],
  ])(
    'records link failure without losing the payment',
    async (rejected, status) => {
      db.payment.findUnique.mockResolvedValue(null);
      gateway.createCheckout.mockRejectedValue(
        new InfinitePayError(rejected as boolean),
      );
      await expect(service.create(orderId)).rejects.toMatchObject({
        status: 503,
      });
      expect(db.payment.updateMany).toHaveBeenCalledWith({
        where: { id: payment.id, status: 'CREATING' },
        data: { status },
      });
    },
  );

  it('retries a definitively rejected creation only after claiming the row', async () => {
    db.payment.findUnique.mockResolvedValue({
      ...payment,
      status: 'CREATION_FAILED',
    });
    await service.create(orderId);
    expect(db.payment.updateMany.mock.calls[0][0]).toEqual({
      where: { id: payment.id, status: 'CREATION_FAILED' },
      data: { status: 'CREATING' },
    });
    expect(gateway.createCheckout).toHaveBeenCalledOnce();
  });

  it('does not retry when another request already claimed creation', async () => {
    db.payment.findUnique.mockResolvedValue({
      ...payment,
      status: 'CREATION_FAILED',
    });
    db.payment.updateMany.mockResolvedValue({ count: 0 });
    await expect(service.create(orderId)).rejects.toMatchObject({
      status: 409,
    });
    expect(gateway.createCheckout).not.toHaveBeenCalled();
  });

  it.each(['PAID', 'CANCELED'])(
    'does not charge an order in state %s',
    async (status) => {
      db.order.findUnique.mockResolvedValue({ ...order, status });
      await expect(service.create(orderId)).rejects.toMatchObject({
        status: 409,
      });
      expect(gateway.createCheckout).not.toHaveBeenCalled();
    },
  );

  it('rejects inconsistent persisted order totals', async () => {
    db.order.findUnique.mockResolvedValue({ ...order, totalCents: 999 });
    await expect(service.create(orderId)).rejects.toMatchObject({
      status: 409,
    });
  });

  it.each(['pix', 'credit_card'])(
    'updates order and payment together after confirming %s',
    async (method) => {
      gateway.checkPayment.mockResolvedValue({
        success: true,
        paid: true,
        amount: 1000,
        paid_amount: 1100,
        installments: 2,
        capture_method: method,
      });
      await expect(service.handleWebhook(webhook)).resolves.toEqual({
        success: true,
      });
      expect(db.$transaction).toHaveBeenCalledOnce();
      expect(db.payment.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            status: 'PAID',
            method: method === 'pix' ? 'PIX' : 'CREDIT_CARD',
            paidAmountCents: 1100,
            installments: 2,
          }),
        }),
      );
      expect(db.order.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ status: 'PAID' }),
        }),
      );
    },
  );

  it.each([
    { success: true, paid: false },
    { success: false, paid: true },
    { success: true, paid: true, amount: 999 },
  ])('rejects unverified or mismatched notifications', async (confirmation) => {
    gateway.checkPayment.mockResolvedValue(confirmation);
    await expect(service.handleWebhook(webhook)).rejects.toMatchObject({
      status: 400,
    });
    expect(db.$transaction).not.toHaveBeenCalled();
  });

  it('returns a retryable failure when payment verification is unavailable', async () => {
    gateway.checkPayment.mockRejectedValue(new InfinitePayError());
    await expect(service.handleWebhook(webhook)).rejects.toMatchObject({
      status: 503,
    });
    expect(db.$transaction).not.toHaveBeenCalled();
  });

  it('acknowledges repeated delivery without changing paidAt or the order again', async () => {
    db.payment.updateMany.mockResolvedValue({ count: 0 });
    db.payment.findUniqueOrThrow.mockResolvedValue({
      ...payment,
      status: 'PAID',
      transactionNsu: webhook.transaction_nsu,
      invoiceSlug: webhook.invoice_slug,
    });
    await expect(service.handleWebhook(webhook)).resolves.toEqual({
      success: true,
    });
    expect(db.order.updateMany).not.toHaveBeenCalled();
  });

  it('rejects a second transaction for an already paid order', async () => {
    db.payment.updateMany.mockResolvedValue({ count: 0 });
    db.payment.findUniqueOrThrow.mockResolvedValue({
      ...payment,
      status: 'PAID',
      transactionNsu: 'other',
    });
    await expect(service.handleWebhook(webhook)).rejects.toMatchObject({
      status: 409,
    });
  });

  it('rejects a transaction already associated with another order', async () => {
    db.payment.updateMany.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('unique', {
        code: 'P2002',
        clientVersion: 'test',
      }),
    );
    await expect(service.handleWebhook(webhook)).rejects.toMatchObject({
      status: 409,
    });
    expect(db.order.updateMany).not.toHaveBeenCalled();
  });

  it('rejects unknown orders without contacting the provider', async () => {
    db.payment.findUnique.mockResolvedValue(null);
    await expect(service.handleWebhook(webhook)).rejects.toMatchObject({
      status: 404,
    });
    expect(gateway.checkPayment).not.toHaveBeenCalled();
  });
});

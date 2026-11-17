import { Test } from '@nestjs/testing';
import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter.js';
import { OrdersService } from '../src/orders/orders.service.js';
import { PaymentsService } from '../src/payments/payments.service.js';

describe('Payment HTTP validation', () => {
  let app: INestApplication;
  const orderId = '19177ef5-df0a-44ab-93cc-cb21c6990234';
  const payments = { create: vi.fn(), handleWebhook: vi.fn() };
  const orders = { create: vi.fn(), findOne: vi.fn() };
  const webhook = {
    order_nsu: orderId,
    transaction_nsu: 'transaction',
    invoice_slug: 'invoice',
    amount: 1000,
    paid_amount: 1000,
    installments: 1,
    capture_method: 'pix',
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PaymentsService)
      .useValue(payments)
      .overrideProvider(OrdersService)
      .useValue(orders)
      .compile();
    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();
  });
  beforeEach(() => {
    vi.resetAllMocks();
    payments.handleWebhook.mockResolvedValue({ success: true });
    payments.create.mockResolvedValue({
      checkoutUrl: 'https://checkout.infinitepay.com.br/test',
    });
    orders.create.mockResolvedValue({ id: orderId });
  });
  afterAll(async () => {
    await app?.close();
  });

  it('accepts the provider payload including optional and future fields', async () => {
    await request(app.getHttpServer())
      .post('/payments/webhooks/infinitepay')
      .send({
        ...webhook,
        receipt_url: 'https://example.com/receipt',
        items: [],
        extra: 'ignored',
      })
      .expect(200, { success: true });
    expect(payments.handleWebhook).toHaveBeenCalledWith(webhook);
  });
  it.each([
    {},
    { ...webhook, amount: '1000' },
    { ...webhook, amount: true },
    { ...webhook, capture_method: 'boleto' },
    { ...webhook, transaction_nsu: '' },
    { ...webhook, order_nsu: 'unknown' },
    { ...webhook, invoice_slug: null },
  ])('rejects invalid webhooks before contacting the service', async (body) => {
    await request(app.getHttpServer())
      .post('/payments/webhooks/infinitepay')
      .send(body)
      .expect(400);
    expect(payments.handleWebhook).not.toHaveBeenCalled();
  });
  it('creates a checkout for a valid order identifier', async () => {
    await request(app.getHttpServer())
      .post(`/orders/${orderId}/payments`)
      .expect(200);
    expect(payments.create).toHaveBeenCalledWith(orderId);
  });
  it('rejects invalid order identifiers', async () => {
    await request(app.getHttpServer())
      .post('/orders/not-an-id/payments')
      .expect(400);
    expect(payments.create).not.toHaveBeenCalled();
  });
  it('accepts order quantities and product identifiers', async () => {
    await request(app.getHttpServer())
      .post('/orders')
      .send({ items: [{ productId: 'product', quantity: 2 }] })
      .expect(201);
    expect(orders.create).toHaveBeenCalledWith({
      items: [{ productId: 'product', quantity: 2 }],
    });
  });
  it.each([
    { items: [] },
    { items: [{ productId: 'product', quantity: -1 }] },
    { items: [{ productId: 'product', quantity: 1.5 }] },
    { items: [{ productId: 'product', quantity: 1, unitPriceCents: 1 }] },
    { items: [{ productId: 'product', quantity: 1 }], totalCents: 1 },
  ])('rejects invalid items and client-supplied prices', async (body) => {
    await request(app.getHttpServer()).post('/orders').send(body).expect(400);
    expect(orders.create).not.toHaveBeenCalled();
  });
});

import { ConfigService } from '@nestjs/config';
import { InfinitePayClient } from './infinitepay.client.js';

describe('InfinitePayClient', () => {
  const config = {
    INFINITEPAY_HANDLE: 'loja',
    INFINITEPAY_API_KEY: 'secret-test-key',
    INFINITEPAY_WEBHOOK_URL:
      'https://api.example.com/payments/webhooks/infinitepay',
    INFINITEPAY_REDIRECT_URL: 'https://example.com/success',
    INFINITEPAY_TIMEOUT_MS: 100,
  };
  let client: InfinitePayClient;
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    client = new InfinitePayClient(new ConfigService(config));
  });
  afterEach(() => vi.unstubAllGlobals());

  it('creates a single-use checkout with PIX and credit card using server credentials', async () => {
    fetchMock.mockResolvedValue(
      Response.json({ url: 'https://checkout.infinitepay.com.br/test' }),
    );
    const items = [{ quantity: 2, price: 4990, description: 'Camiseta' }];
    await expect(client.createCheckout('order-id', items)).resolves.toBe(
      'https://checkout.infinitepay.com.br/test',
    );
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.checkout.infinitepay.io/links');
    expect(options?.headers).toMatchObject({ 'X-Api-Key': 'secret-test-key' });
    expect(options?.redirect).toBe('error');
    expect(JSON.parse(String(options?.body))).toEqual({
      handle: 'loja',
      order_nsu: 'order-id',
      items,
      webhook_url: config.INFINITEPAY_WEBHOOK_URL,
      redirect_url: config.INFINITEPAY_REDIRECT_URL,
      options: {
        single_payment: true,
        payment_methods_enabled: ['credit_card', 'pix'],
      },
    });
  });

  it('checks the merchant, order, transaction and invoice together', async () => {
    const confirmation = {
      success: true,
      paid: true,
      amount: 1000,
      paid_amount: 1050,
      installments: 2,
      capture_method: 'credit_card',
    };
    fetchMock.mockResolvedValue(Response.json(confirmation));
    await expect(
      client.checkPayment('order', 'transaction', 'invoice'),
    ).resolves.toEqual(confirmation);
    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://api.checkout.infinitepay.io/payment_check',
    );
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({
      handle: 'loja',
      order_nsu: 'order',
      transaction_nsu: 'transaction',
      slug: 'invoice',
    });
  });

  it.each([
    { success: 'true', paid: true },
    { success: true, paid: true },
    {
      success: true,
      paid: true,
      amount: 1000,
      paid_amount: 1000,
      installments: 1,
      capture_method: ['pix'],
    },
    {
      success: true,
      paid: true,
      amount: '1000',
      paid_amount: 1000,
      installments: 1,
      capture_method: 'pix',
    },
    {
      success: true,
      paid: true,
      amount: 1000,
      paid_amount: 1000,
      installments: 1,
      capture_method: 'boleto',
    },
    {
      success: true,
      paid: true,
      amount: 1000,
      paid_amount: 1000,
      installments: 13,
      capture_method: 'credit_card',
    },
  ])('rejects malformed payment confirmations: %j', async (body) => {
    fetchMock.mockResolvedValue(Response.json(body));
    await expect(
      client.checkPayment('order', 'transaction', 'invoice'),
    ).rejects.toMatchObject({ status: 503 });
  });

  it('preserves negative confirmations', async () => {
    fetchMock.mockResolvedValue(Response.json({ success: false, paid: false }));
    await expect(
      client.checkPayment('order', 'transaction', 'invoice'),
    ).resolves.toEqual({ success: false, paid: false });
  });

  it.each([400, 401, 403, 422, 429, 500])(
    'sanitizes upstream HTTP %s errors',
    async (status) => {
      fetchMock.mockResolvedValue(
        new Response('secret provider details', { status }),
      );
      await expect(client.createCheckout('order', [])).rejects.toMatchObject({
        status: 503,
        definitelyRejected: [400, 401, 403, 422].includes(status),
        message: 'Unable to confirm the InfinitePay response; try again later',
      });
    },
  );

  it.each([
    'http://checkout.infinitepay.com.br/test',
    'javascript:alert(1)',
    'not-a-url',
  ])('rejects unsafe checkout URLs: %s', async (url) => {
    fetchMock.mockResolvedValue(Response.json({ url }));
    await expect(client.createCheckout('order', [])).rejects.toMatchObject({
      status: 503,
      definitelyRejected: false,
    });
  });

  it('classifies network timeouts as ambiguous without retrying link creation', async () => {
    fetchMock.mockRejectedValue(new DOMException('Timed out', 'TimeoutError'));
    await expect(client.createCheckout('order', [])).rejects.toMatchObject({
      status: 503,
      definitelyRejected: false,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('does not call the provider when configuration is missing', async () => {
    client = new InfinitePayClient(new ConfigService({}));
    await expect(client.createCheckout('order', [])).rejects.toMatchObject({
      status: 503,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

import { validatePaymentEnvironment } from './infinitepay.config.js';

describe('InfinitePay environment', () => {
  const config = {
    DATABASE_URL: 'postgresql://localhost/loja',
    INFINITEPAY_HANDLE: 'loja',
    INFINITEPAY_API_KEY: 'test-key',
    INFINITEPAY_WEBHOOK_URL:
      'https://api.example.com/payments/webhooks/infinitepay',
  };
  it('allows startup without payment credentials', () => {
    expect(validatePaymentEnvironment({}).INFINITEPAY_API_KEY).toBe('');
  });
  it('accepts complete configuration and normalizes timeout', () => {
    expect(
      validatePaymentEnvironment({ ...config, INFINITEPAY_TIMEOUT_MS: '1000' })
        .INFINITEPAY_TIMEOUT_MS,
    ).toBe(1000);
  });
  it.each([
    { ...config, INFINITEPAY_API_KEY: '' },
    { ...config, INFINITEPAY_HANDLE: '$loja' },
    { ...config, DATABASE_URL: 'file:./dev.db' },
    { ...config, INFINITEPAY_WEBHOOK_URL: 'http://api.example.com/webhook' },
    {
      ...config,
      INFINITEPAY_REDIRECT_URL: 'https://user:password@example.com',
    },
    { ...config, INFINITEPAY_TIMEOUT_MS: 'abc' },
    { ...config, INFINITEPAY_TIMEOUT_MS: 0 },
  ])('rejects invalid configuration', (value) => {
    expect(() => validatePaymentEnvironment(value)).toThrow();
  });
});

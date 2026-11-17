/**
 * Normaliza a configuração de persistência e de pagamentos na inicialização.
 * A integração é opcional; preencher qualquer credencial ou URL exige o conjunto
 * obrigatório completo, incluindo DATABASE_URL. O timeout é sempre validado.
 */
export function validatePaymentEnvironment(config: Record<string, unknown>) {
  const databaseUrl = String(config.DATABASE_URL ?? '').trim();
  if (databaseUrl && !/^postgres(?:ql)?:\/\//.test(databaseUrl)) {
    throw new Error('DATABASE_URL must be a PostgreSQL connection string');
  }

  const handle = String(config.INFINITEPAY_HANDLE ?? '').trim();
  const apiKey = String(config.INFINITEPAY_API_KEY ?? '').trim();
  const webhookUrl = String(config.INFINITEPAY_WEBHOOK_URL ?? '').trim();
  const redirectUrl = String(config.INFINITEPAY_REDIRECT_URL ?? '').trim();
  const enabled = Boolean(handle || apiKey || webhookUrl || redirectUrl);
  if (enabled && (!handle || !apiKey || !webhookUrl || !databaseUrl)) {
    throw new Error(
      'InfinitePay requires DATABASE_URL, INFINITEPAY_HANDLE, INFINITEPAY_API_KEY and INFINITEPAY_WEBHOOK_URL',
    );
  }
  if (handle && !/^[a-zA-Z0-9._-]+$/.test(handle)) {
    throw new Error('INFINITEPAY_HANDLE must be the InfiniteTag without $');
  }
  for (const [key, value] of [
    ['INFINITEPAY_WEBHOOK_URL', webhookUrl],
    ['INFINITEPAY_REDIRECT_URL', redirectUrl],
  ]) {
    if (!value) continue;
    let url: URL;
    try {
      url = new URL(value);
    } catch {
      throw new Error(`${key} must be an HTTPS URL`);
    }
    if (url.protocol !== 'https:' || url.username || url.password || url.hash) {
      throw new Error(
        `${key} must be an HTTPS URL without credentials or fragment`,
      );
    }
  }
  const timeout = Number(config.INFINITEPAY_TIMEOUT_MS ?? 5000);
  if (!Number.isInteger(timeout) || timeout < 100 || timeout > 30000) {
    throw new Error(
      'INFINITEPAY_TIMEOUT_MS must be an integer between 100 and 30000',
    );
  }
  return {
    DATABASE_URL: databaseUrl,
    INFINITEPAY_HANDLE: handle,
    INFINITEPAY_API_KEY: apiKey,
    INFINITEPAY_WEBHOOK_URL: webhookUrl,
    INFINITEPAY_REDIRECT_URL: redirectUrl,
    INFINITEPAY_TIMEOUT_MS: timeout,
  };
}

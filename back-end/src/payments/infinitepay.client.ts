import {
  Inject,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/** Item enviado ao checkout com preço unitário em centavos, obtido do pedido. */
export interface CheckoutItem {
  quantity: number;
  price: number;
  description: string;
}

/** Dados financeiros são validados quando success e paid forem verdadeiros. */
export interface PaymentCheck {
  success: boolean;
  paid: boolean;
  amount?: number;
  paid_amount?: number;
  installments?: number;
  capture_method?: 'pix' | 'credit_card';
}

/**
 * Falha pública 503 sem expor a resposta do provedor.
 * definitelyRejected distingue rejeição explícita de resultado desconhecido;
 * somente a rejeição explícita permite tentar criar o checkout novamente.
 */
export class InfinitePayError extends ServiceUnavailableException {
  constructor(readonly definitelyRejected = false) {
    super('Unable to confirm the InfinitePay response; try again later');
  }
}

/** Isola o protocolo HTTP da InfinitePay, com timeout e sem repetição automática. */
@Injectable()
export class InfinitePayClient {
  private readonly baseUrl = 'https://api.checkout.infinitepay.io';

  constructor(@Inject(ConfigService) private readonly config: ConfigService) {}

  /** Impede chamadas externas quando a integração estiver desabilitada. */
  assertConfigured(): void {
    for (const key of [
      'INFINITEPAY_HANDLE',
      'INFINITEPAY_API_KEY',
      'INFINITEPAY_WEBHOOK_URL',
    ]) {
      if (!this.config.get<string>(key))
        throw new ServiceUnavailableException('InfinitePay is not configured');
    }
  }

  /** Cria um link para uma compra aprovada, usando o UUID como order_nsu. */
  async createCheckout(
    orderId: string,
    items: CheckoutItem[],
  ): Promise<string> {
    const result = await this.post('/links', {
      handle: this.config.get<string>('INFINITEPAY_HANDLE'),
      order_nsu: orderId,
      items,
      webhook_url: this.config.get<string>('INFINITEPAY_WEBHOOK_URL'),
      ...(this.config.get<string>('INFINITEPAY_REDIRECT_URL')
        ? { redirect_url: this.config.get<string>('INFINITEPAY_REDIRECT_URL') }
        : {}),
      options: {
        single_payment: true,
        payment_methods_enabled: ['credit_card', 'pix'],
      },
    });
    if (typeof result.url !== 'string') throw new InfinitePayError();
    let url: URL;
    try {
      url = new URL(result.url);
    } catch {
      throw new InfinitePayError();
    }
    if (url.protocol !== 'https:' || url.username || url.password)
      throw new InfinitePayError();
    return url.toString();
  }

  /** Consulta a confirmação vinculando conta, pedido, transação e fatura. */
  async checkPayment(
    orderId: string,
    transactionNsu: string,
    slug: string,
  ): Promise<PaymentCheck> {
    const result = await this.post('/payment_check', {
      handle: this.config.get<string>('INFINITEPAY_HANDLE'),
      order_nsu: orderId,
      transaction_nsu: transactionNsu,
      slug,
    });
    if (typeof result.success !== 'boolean' || typeof result.paid !== 'boolean')
      throw new InfinitePayError();
    if (result.success && result.paid) {
      if (
        !this.isPositiveInteger(result.amount) ||
        !this.isPositiveInteger(result.paid_amount) ||
        !this.isPositiveInteger(result.installments) ||
        Number(result.installments) > 12 ||
        (result.capture_method !== 'pix' &&
          result.capture_method !== 'credit_card')
      ) {
        throw new InfinitePayError();
      }
    }
    return result as unknown as PaymentCheck;
  }

  /** Mantém os valores recebidos dentro da capacidade dos campos Int do banco. */
  private isPositiveInteger(value: unknown): boolean {
    return (
      typeof value === 'number' &&
      Number.isSafeInteger(value) &&
      value > 0 &&
      value <= 2_147_483_647
    );
  }

  private async post(
    path: string,
    payload: unknown,
  ): Promise<Record<string, unknown>> {
    this.assertConfigured();
    try {
      const response = await fetch(`${this.baseUrl}${path}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Api-Key': this.config.getOrThrow<string>('INFINITEPAY_API_KEY'),
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(
          this.config.get<number>('INFINITEPAY_TIMEOUT_MS') ?? 5000,
        ),
        // Não segue redirecionamentos em chamadas que carregam a chave secreta.
        redirect: 'error',
      });
      if (!response.ok) {
        // Só estes 4xx são tratados como rejeição definitiva. Rede, 5xx, limite
        // de requisições e timeout podem falhar depois da criação do link.
        throw new InfinitePayError(
          [400, 401, 403, 404, 422].includes(response.status),
        );
      }
      const result: unknown = await response.json();
      if (!result || typeof result !== 'object' || Array.isArray(result))
        throw new InfinitePayError();
      return result as Record<string, unknown>;
    } catch (error) {
      if (error instanceof InfinitePayError) throw error;
      // Não inclui resposta do provedor nem chave secreta na exceção pública.
      throw new InfinitePayError();
    }
  }
}

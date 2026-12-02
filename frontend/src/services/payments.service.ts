import { apiFetch } from './api'

const USE_MOCK_PAYMENTS = import.meta.env.VITE_USE_MOCK_PAYMENTS !== 'false'

export type PaymentMethod = 'PIX' | 'CARD'

export type PaymentStatus = 'CREATING' | 'PENDING' | 'PAID' | 'FAILED'

export interface PaymentResponse {
  id: string
  orderId: string
  method: PaymentMethod
  status: PaymentStatus
  amountCents: number
  checkoutUrl: string | null
  pixCode?: string | null
  pickupCode: string
  qrCodeUrl?: string | null
}

export function buildPickupCode(orderId: string) {
  const clean = orderId.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
  return `CAASO-${clean.slice(-6).padStart(6, '0')}`
}

export const paymentsService = {
  async createPayment(
    orderId: string,
    method: PaymentMethod,
    amountCents: number,
  ): Promise<PaymentResponse> {
    if (USE_MOCK_PAYMENTS) {
      const pickupCode = buildPickupCode(orderId)
      return {
        id: `pay_${Date.now().toString(36)}`,
        orderId,
        method,
        status: 'PAID',
        amountCents,
        checkoutUrl: null,
        pixCode:
          method === 'PIX'
            ? `00020126580014BR.GOV.BCB.PIX0136caaso-loja-${orderId.slice(-8)}5204000053039865802BR5913ATLETICA CAASO6010SAO CARLOS62070503***6304ABCD`
            : null,
        pickupCode,
        qrCodeUrl: null,
      }
    }

    const response = await apiFetch<Partial<PaymentResponse>>(
      `/orders/${encodeURIComponent(orderId)}/payments`,
      {
        method: 'POST',
        body: JSON.stringify({ method }),
      },
    )

    return {
      id: response.id ?? '',
      orderId: response.orderId ?? orderId,
      method: response.method ?? method,
      status: response.status ?? 'PENDING',
      amountCents: response.amountCents ?? amountCents,
      checkoutUrl: response.checkoutUrl ?? null,
      pixCode: response.pixCode ?? null,
      pickupCode: response.pickupCode ?? buildPickupCode(orderId),
      qrCodeUrl: response.qrCodeUrl ?? null,
    }
  },
}

import { useMemo, useState } from 'react'
import type { Order } from '../services/orders.service'
import { buildPickupCode, type PaymentMethod } from '../services/payments.service'
import '../routes/CheckoutPage/CheckoutPage.css'

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  PIX: 'PIX',
  CARD: 'Cartão de crédito',
}

const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Aguardando pagamento',
  PAID: 'Pago',
  DELIVERED: 'Entregue',
  CANCELED: 'Cancelado',
}

function formatPrice(value: number) {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

function buildQrMatrix(seedText: string, size = 11): boolean[][] {
  let hash = 2166136261
  for (let i = 0; i < seedText.length; i += 1) {
    hash ^= seedText.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }

  const isFinder = (r: number, c: number) =>
    (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3)

  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      if (isFinder(r, c)) {
        const localR = r < 3 ? r : r - (size - 3)
        const localC = c < 3 ? c : c - (size - 3)
        return (
          localR === 0 ||
          localR === 2 ||
          localC === 0 ||
          localC === 2 ||
          (localR === 1 && localC === 1)
        )
      }
      if (r === 3 || c === 3) return (r + c) % 2 === 0
      hash = Math.imul(hash ^ (r * 31 + c), 16777619)
      return (hash >>> 0) % 2 === 0
    }),
  )
}

function PickupQrCode({
  code,
  qrCodeUrl,
}: {
  code: string
  qrCodeUrl?: string | null
}) {
  const matrix = useMemo(() => buildQrMatrix(code), [code])

  if (qrCodeUrl) {
    return (
      <div className="checkout-qr-box">
        <img src={qrCodeUrl} alt={`QR Code de retirada ${code}`} />
      </div>
    )
  }

  return (
    <div className="checkout-qr-box">
      <svg
        viewBox={`0 0 ${matrix.length} ${matrix.length}`}
        role="img"
        aria-label={`QR Code de retirada ${code}`}
      >
        {matrix.map((row, r) =>
          row.map((filled, c) =>
            filled ? (
              <rect
                key={`${r}-${c}`}
                x={c}
                y={r}
                width={1}
                height={1}
                fill="#151515"
              />
            ) : null,
          ),
        )}
      </svg>
    </div>
  )
}

type Props = {
  order: Order
  paymentMethod?: PaymentMethod
  pickupCode?: string
  qrCodeUrl?: string | null
  eyebrow?: string
  title?: string
  subtitle?: string
  primaryActionLabel: string
  onPrimaryAction: () => void
  secondaryActionLabel: string
  onSecondaryAction: () => void
}

export function OrderConfirmationView({
  order,
  paymentMethod,
  pickupCode,
  qrCodeUrl,
  eyebrow = 'PEDIDO CONFIRMADO',
  title = 'Tudo certo com sua compra!',
  subtitle = 'Guarde o código abaixo para retirar seus produtos na sede da Atlética CAASO.',
  primaryActionLabel,
  onPrimaryAction,
  secondaryActionLabel,
  onSecondaryAction,
}: Props) {
  const [copiedCode, setCopiedCode] = useState(false)

  const resolvedMethod = paymentMethod ?? order.paymentMethod
  const resolvedPickupCode =
    pickupCode ?? order.pickupCode ?? buildPickupCode(order.id)
  const resolvedQrCodeUrl = qrCodeUrl ?? order.qrCodeUrl

  async function handleCopyPickupCode() {
    try {
      await navigator.clipboard.writeText(resolvedPickupCode)
      setCopiedCode(true)
      setTimeout(() => setCopiedCode(false), 2000)
    } catch {
      setCopiedCode(false)
    }
  }

  return (
    <>
      <div className="checkout-heading">
        <div>
          <span className="checkout-eyebrow">{eyebrow}</span>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
      </div>

      <div className="checkout-layout">
        <div className="checkout-left-column">
          <section className="checkout-success">
            <div className="checkout-success-header">
              <div className="checkout-success-icon">✓</div>
              <div>
                <span className="checkout-eyebrow">ATLÉTICA CAASO</span>
                <h1>Pedido realizado!</h1>
                <p>
                  {order.status === 'DELIVERED'
                    ? 'Pedido já retirado na sede da Atlética CAASO.'
                    : 'Pagamento confirmado e pedido registrado na sua conta.'}
                </p>
              </div>
            </div>

            <div className="checkout-success-details">
              <div>
                <span>Número do pedido</span>
                <strong>{order.id}</strong>
              </div>

              {resolvedMethod && (
                <div>
                  <span>Forma de pagamento</span>
                  <strong>{PAYMENT_LABELS[resolvedMethod]}</strong>
                </div>
              )}

              <div>
                <span>Status</span>
                <strong>
                  {ORDER_STATUS_LABELS[order.status] ?? order.status}
                </strong>
              </div>

              <div>
                <span>Retirada</span>
                <strong>Sede da Atlética CAASO (Grátis)</strong>
              </div>

              <div>
                <span>Total do pedido</span>
                <strong>{formatPrice(order.totalCents / 100)}</strong>
              </div>
            </div>

            <div className="checkout-confirmation-items">
              <h3>Itens do pedido</h3>
              {order.items.map((item, idx) => (
                <div
                  className="checkout-confirmation-item"
                  key={`${item.productId}-${idx}`}
                >
                  <div>
                    <strong>{item.productName}</strong>
                    <span>
                      Qtd: {item.quantity}
                      {item.size ? ` · Tam: ${item.size}` : ''}
                    </span>
                  </div>
                  <strong>{formatPrice(item.totalPriceCents / 100)}</strong>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="checkout-summary checkout-pickup-panel">
          <span className="checkout-summary-kicker">RETIRADA PRESENCIAL</span>
          <h3>QR Code de retirada</h3>

          <PickupQrCode
            code={resolvedPickupCode}
            qrCodeUrl={resolvedQrCodeUrl}
          />

          <div className="checkout-pickup-code-row">
            <span>Código do pedido</span>
            <strong>{resolvedPickupCode}</strong>
          </div>

          <button
            type="button"
            className="checkout-secondary-dark-button"
            onClick={handleCopyPickupCode}
          >
            {copiedCode ? 'Código copiado!' : 'Copiar código de retirada'}
          </button>

          <p className="checkout-summary-note">
            Apresente este QR Code ou o código acima na sede da Atlética CAASO
            em São Carlos para retirar seus itens.
          </p>

          <div className="checkout-confirmation-actions">
            <button
              type="button"
              className="checkout-primary-button"
              onClick={onPrimaryAction}
            >
              {primaryActionLabel}
              <span>→</span>
            </button>

            <button
              type="button"
              className="checkout-secondary-dark-button"
              onClick={onSecondaryAction}
            >
              {secondaryActionLabel}
            </button>
          </div>
        </aside>
      </div>
    </>
  )
}

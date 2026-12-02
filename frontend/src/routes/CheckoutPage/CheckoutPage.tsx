import { useState } from 'react'
import { useNavigate } from 'react-router'
import { SiteHeader } from '../../components/SiteHeader'
import { SiteFooter } from '../../components/SiteFooter'
import { OrderConfirmationView } from '../../components/OrderConfirmationView'
import { useCart } from '../../hooks/useCart'
import { ordersService, type Order } from '../../services/orders.service'
import {
  paymentsService,
  type PaymentMethod,
  type PaymentResponse,
} from '../../services/payments.service'
import './CheckoutPage.css'

type CheckoutStep = 'cart' | 'payment' | 'confirmation'

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  PIX: 'PIX',
  CARD: 'Cartão de crédito',
}

function formatPrice(value: number) {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

export default function CheckoutPage() {
  const { items, clearCart, updateQuantity, removeItem } = useCart()
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [step, setStep] = useState<CheckoutStep>('cart')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('PIX')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [order, setOrder] = useState<Order | null>(null)
  const [payment, setPayment] = useState<PaymentResponse | null>(null)

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  )

  const totalItems = items.reduce(
    (total, item) => total + item.quantity,
    0,
  )

  function handleSearch() {
    navigate(`/?q=${encodeURIComponent(search)}`)
  }

  function handleGoToPayment() {
    if (items.length === 0) return
    setError('')
    setStep('payment')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleBackToCart() {
    setError('')
    setStep('cart')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleFinishPayment() {
    if (items.length === 0 || loading) return

    setLoading(true)
    setError('')

    try {
      const createdOrder = await ordersService.create({
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          size: item.size,
        })),
      })

      const createdPayment = await paymentsService.createPayment(
        createdOrder.id,
        paymentMethod,
        createdOrder.totalCents,
      )

      ordersService.updateMockOrderPayment(createdOrder.id, {
        paymentMethod: createdPayment.method,
        pickupCode: createdPayment.pickupCode,
        qrCodeUrl: createdPayment.qrCodeUrl,
      })

      if (createdPayment.checkoutUrl) {
        clearCart()
        window.location.assign(createdPayment.checkoutUrl)
        return
      }

      setOrder(createdOrder)
      setPayment(createdPayment)
      clearCart()
      setStep('confirmation')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível concluir o pagamento.',
      )
    } finally {
      setLoading(false)
    }
  }

  const stepIndex = step === 'cart' ? 1 : step === 'payment' ? 2 : 3

  return (
    <>
      <SiteHeader
        search={search}
        onSearchChange={setSearch}
        onSearchSubmit={handleSearch}
      />

      <main className="checkout-page">
        <section className="checkout-brand-strip">
          <div className="checkout-container">
            <span>
              ATLÉTICA CAASO <strong>· LOJA OFICIAL</strong>
            </span>
          </div>
        </section>

        <div className="checkout-container checkout-main">
          {step === 'cart' && (
            <button
              type="button"
              className="checkout-back"
              onClick={() => navigate('/')}
            >
              ← Continuar comprando
            </button>
          )}

          {step === 'payment' && (
            <button
              type="button"
              className="checkout-back"
              onClick={handleBackToCart}
            >
              ← Voltar para o carrinho
            </button>
          )}

          <div className="checkout-progress">
            <div
              className={`checkout-progress-step ${
                stepIndex === 1
                  ? 'checkout-progress-active'
                  : 'checkout-progress-done'
              }`}
            >
              <span>{stepIndex > 1 ? '✓' : '01'}</span>
              <strong>Seu carrinho</strong>
            </div>

            <div className="checkout-progress-line" />

            <div
              className={`checkout-progress-step ${
                stepIndex === 2
                  ? 'checkout-progress-active'
                  : stepIndex > 2
                    ? 'checkout-progress-done'
                    : ''
              }`}
            >
              <span>{stepIndex > 2 ? '✓' : '02'}</span>
              <strong>Pagamento</strong>
            </div>

            <div className="checkout-progress-line" />

            <div
              className={`checkout-progress-step ${
                stepIndex === 3 ? 'checkout-progress-active' : ''
              }`}
            >
              <span>03</span>
              <strong>Confirmação</strong>
            </div>
          </div>

          {step === 'confirmation' && order ? (
            <OrderConfirmationView
              order={order}
              paymentMethod={payment?.method ?? paymentMethod}
              pickupCode={payment?.pickupCode}
              qrCodeUrl={payment?.qrCodeUrl}
              primaryActionLabel="Ver meus pedidos"
              onPrimaryAction={() => navigate('/meus-pedidos')}
              secondaryActionLabel="Voltar para a loja"
              onSecondaryAction={() => navigate('/')}
            />
          ) : items.length === 0 ? (
            <div className="checkout-empty">
              <div className="checkout-empty-icon">🛍</div>

              <span className="checkout-eyebrow">SUA SACOLA</span>

              <h2>Seu carrinho está vazio</h2>

              <p>
                Parece que você ainda não escolheu seus produtos.
                Explore a loja e encontre algo para você!
              </p>

              <button
                type="button"
                className="checkout-primary-button"
                onClick={() => navigate('/')}
              >
                Explorar produtos
              </button>
            </div>
          ) : step === 'cart' ? (
            <>
              <div className="checkout-heading">
                <div>
                  <span className="checkout-eyebrow">QUASE LÁ!</span>
                  <h2>Confira seu pedido</h2>
                  <p>
                    Revise os produtos e as quantidades antes de continuar.
                  </p>
                </div>

                <div className="checkout-item-count">
                  <strong>{totalItems}</strong>
                  <span>
                    {totalItems === 1 ? 'produto' : 'produtos'}
                  </span>
                </div>
              </div>

              <div className="checkout-layout">
                <div className="checkout-left-column">
                  <section className="checkout-products">
                    <div className="checkout-section-heading">
                      <h3>Seus produtos</h3>
                      <span>
                        {items.length}{' '}
                        {items.length === 1 ? 'tipo' : 'tipos'}
                      </span>
                    </div>

                    {items.map((item) => (
                      <article className="checkout-product" key={item.id}>
                        <div className="checkout-product-symbol">
                          <span>CAASO</span>
                          <strong>★</strong>
                        </div>

                        <div className="checkout-product-info">
                          <span className="checkout-product-label">
                            PRODUTO DA ATLÉTICA
                          </span>

                          <h4>{item.name}</h4>

                          {item.size && (
                            <p>Tamanho: {item.size}</p>
                          )}

                          <strong className="checkout-unit-price">
                            {formatPrice(item.price)}
                          </strong>

                          <div className="checkout-quantity">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.id, item.quantity - 1)
                              }
                              disabled={item.quantity <= 1}
                              aria-label="Diminuir quantidade"
                            >
                              −
                            </button>

                            <span>{item.quantity}</span>

                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.id, item.quantity + 1)
                              }
                              disabled={item.quantity >= item.stock}
                              aria-label="Aumentar quantidade"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        <div className="checkout-product-actions">
                          <strong>
                            {formatPrice(item.price * item.quantity)}
                          </strong>

                          <button
                            type="button"
                            className="checkout-remove"
                            onClick={() => removeItem(item.id)}
                          >
                            Remover
                          </button>
                        </div>
                      </article>
                    ))}

                    <button
                      type="button"
                      className="checkout-continue"
                      onClick={() => navigate('/')}
                    >
                      + Adicionar mais produtos
                    </button>
                  </section>

                  <section className="checkout-benefits">
                    <div className="checkout-benefit">
                      <span>✓</span>
                      <div>
                        <strong>Compra segura</strong>
                        <p>Seu pedido é registrado pela plataforma.</p>
                      </div>
                    </div>

                    <div className="checkout-benefit">
                      <span>★</span>
                      <div>
                        <strong>Retirada no CAASO</strong>
                        <p>Retire seus produtos gratuitamente na sede da Atlética.</p>
                      </div>
                    </div>
                  </section>
                </div>

                <aside className="checkout-summary">
                  <span className="checkout-summary-kicker">
                    ATLÉTICA CAASO
                  </span>

                  <h3>Resumo do pedido</h3>

                  <div className="checkout-summary-row">
                    <span>Produtos ({totalItems})</span>
                    <strong>{formatPrice(subtotal)}</strong>
                  </div>

                  <div className="checkout-summary-row">
                    <span>Retirada</span>
                    <strong className="checkout-delivery">
                      No CAASO · Grátis
                    </strong>
                  </div>

                  <div className="checkout-summary-total">
                    <span>Total parcial</span>
                    <strong>{formatPrice(subtotal)}</strong>
                  </div>

                  <p className="checkout-summary-note">
                    Na próxima etapa você escolhe a forma de pagamento para
                    gerar seu comprovante de retirada.
                  </p>

                  <button
                    type="button"
                    className="checkout-primary-button"
                    onClick={handleGoToPayment}
                    disabled={items.length === 0}
                  >
                    Ir para pagamento
                    <span>→</span>
                  </button>

                  <p className="checkout-security">
                    ✓ Compra protegida pela loja oficial
                  </p>
                </aside>
              </div>
            </>
          ) : (
            <>
              <div className="checkout-heading">
                <div>
                  <span className="checkout-eyebrow">PAGAMENTO</span>
                  <h2>Escolha como pagar</h2>
                  <p>
                    Selecione a forma de pagamento para gerar seu pedido e o
                    código de retirada.
                  </p>
                </div>

                <div className="checkout-item-count">
                  <strong>{totalItems}</strong>
                  <span>
                    {totalItems === 1 ? 'produto' : 'produtos'}
                  </span>
                </div>
              </div>

              <div className="checkout-layout">
                <div className="checkout-left-column">
                  <section className="checkout-products">
                    <div className="checkout-section-heading">
                      <h3>Forma de pagamento</h3>
                      <span>Ambiente seguro</span>
                    </div>

                    <div
                      className="checkout-payment-options"
                      role="radiogroup"
                      aria-label="Forma de pagamento"
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={paymentMethod === 'PIX'}
                        className={`checkout-payment-option ${
                          paymentMethod === 'PIX'
                            ? 'checkout-payment-option-active'
                            : ''
                        }`}
                        onClick={() => setPaymentMethod('PIX')}
                      >
                        <div className="checkout-payment-radio">
                          <span />
                        </div>
                        <div className="checkout-payment-copy">
                          <div className="checkout-payment-title">
                            <strong>PIX</strong>
                            <span className="checkout-payment-tag">
                              Instantâneo
                            </span>
                          </div>
                          <p>
                            Aprovação imediata. Libera seu QR Code de retirada
                            assim que o pagamento for confirmado.
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        role="radio"
                        aria-checked={paymentMethod === 'CARD'}
                        className={`checkout-payment-option ${
                          paymentMethod === 'CARD'
                            ? 'checkout-payment-option-active'
                            : ''
                        }`}
                        onClick={() => setPaymentMethod('CARD')}
                      >
                        <div className="checkout-payment-radio">
                          <span />
                        </div>
                        <div className="checkout-payment-copy">
                          <div className="checkout-payment-title">
                            <strong>Cartão de crédito</strong>
                            <span className="checkout-payment-tag checkout-payment-tag-neutral">
                              Checkout seguro
                            </span>
                          </div>
                          <p>
                            Pagamento processado com segurança pelo provedor
                            integrado ao fechar o pedido.
                          </p>
                        </div>
                      </button>
                    </div>

                    <div className="checkout-payment-note">
                      <strong>Como funciona?</strong>
                      <p>
                        {paymentMethod === 'PIX'
                          ? 'Ao clicar em "Finalizar pagamento", seu pedido é registrado e a confirmação segue diretamente para o comprovante com QR Code de retirada.'
                          : 'Ao clicar em "Finalizar pagamento", seu pedido é criado e você segue para a confirmação segura do pagamento.'}
                      </p>
                    </div>
                  </section>

                  <section className="checkout-benefits">
                    <div className="checkout-benefit">
                      <span>✓</span>
                      <div>
                        <strong>Retirada presencial</strong>
                        <p>Retire diretamente na sede da Atlética CAASO.</p>
                      </div>
                    </div>

                    <div className="checkout-benefit">
                      <span>★</span>
                      <div>
                        <strong>Histórico salvo</strong>
                        <p>Acompanhe seu pedido na aba Meus Pedidos.</p>
                      </div>
                    </div>
                  </section>
                </div>

                <aside className="checkout-summary">
                  <span className="checkout-summary-kicker">
                    ATLÉTICA CAASO
                  </span>

                  <h3>Resumo do pagamento</h3>

                  <div className="checkout-summary-items">
                    {items.map((item) => (
                      <div className="checkout-summary-item" key={item.id}>
                        <span>
                          {item.quantity}x {item.name}
                          {item.size ? ` (${item.size})` : ''}
                        </span>
                        <strong>{formatPrice(item.price * item.quantity)}</strong>
                      </div>
                    ))}
                  </div>

                  <div className="checkout-summary-row">
                    <span>Pagamento</span>
                    <strong>{PAYMENT_LABELS[paymentMethod]}</strong>
                  </div>

                  <div className="checkout-summary-row">
                    <span>Retirada</span>
                    <strong className="checkout-delivery">
                      No CAASO · Grátis
                    </strong>
                  </div>

                  <div className="checkout-summary-total">
                    <span>Total a pagar</span>
                    <strong>{formatPrice(subtotal)}</strong>
                  </div>

                  {error && <p className="checkout-error">{error}</p>}

                  <button
                    type="button"
                    className="checkout-primary-button"
                    onClick={handleFinishPayment}
                    disabled={loading || items.length === 0}
                  >
                    {loading ? 'Processando pagamento...' : 'Finalizar pagamento'}
                    {!loading && <span>→</span>}
                  </button>

                  <p className="checkout-security">
                    ✓ Pagamento seguro · Retirada na Atlética
                  </p>
                </aside>
              </div>
            </>
          )}
        </div>
      </main>

      <SiteFooter />
    </>
  )
}

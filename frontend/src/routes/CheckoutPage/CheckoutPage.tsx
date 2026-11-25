import { useState } from 'react'
import { useNavigate } from 'react-router'
import { SiteHeader } from '../../components/SiteHeader'
import { SiteFooter } from '../../components/SiteFooter'
import { useCart } from '../../contexts/CartContext'
import { ordersService, type Order } from '../../services/orders.service'
import './CheckoutPage.css'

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
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [order, setOrder] = useState<Order | null>(null)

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

  async function handleCheckout() {
    if (items.length === 0 || loading) return

    setLoading(true)
    setError('')

    try {
      const createdOrder = await ordersService.create({
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      })

      setOrder(createdOrder)
      clearCart()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível finalizar o pedido.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <SiteHeader
        search={search}
        onSearchChange={setSearch}
        onSearchSubmit={handleSearch}
      />

      {order ? (
        <main className="checkout-page">
          <div className="checkout-success-container">
            <div className="checkout-success">
              <div className="checkout-success-icon">✓</div>

              <span className="checkout-eyebrow">
                ATLÉTICA CAASO
              </span>

              <h1>Pedido realizado!</h1>

              <p>
                Seu pedido foi registrado com sucesso.
                Obrigado por comprar com a gente!
              </p>

              <div className="checkout-success-details">
                <div>
                  <span>Número do pedido</span>
                  <strong>{order.id}</strong>
                </div>

                <div>
                  <span>Total do pedido</span>
                  <strong>{formatPrice(order.totalCents / 100)}</strong>
                </div>

                <div>
                  <span>Status</span>
                  <strong>
                    {order.status === 'PENDING' ? 'Pendente' : order.status}
                  </strong>
                </div>
              </div>

              <button
                className="checkout-primary-button"
                onClick={() => navigate('/')}
              >
                Voltar para a loja
              </button>
            </div>
          </div>
        </main>
      ) : (
        <main className="checkout-page">
          <section className="checkout-brand-strip">
            <div className="checkout-container">
              <span>
                ATLÉTICA CAASO <strong>· LOJA OFICIAL</strong>
              </span>
            </div>
          </section>

          <div className="checkout-container checkout-main">
            <button
              className="checkout-back"
              onClick={() => navigate('/')}
            >
              ← Continuar comprando
            </button>

            <div className="checkout-progress">
              <div className="checkout-progress-step checkout-progress-active">
                <span>01</span>
                <strong>Seu carrinho</strong>
              </div>

              <div className="checkout-progress-line" />

              <div className="checkout-progress-step">
                <span>02</span>
                <strong>Pagamento</strong>
              </div>

              <div className="checkout-progress-line" />

              <div className="checkout-progress-step">
                <span>03</span>
                <strong>Confirmação</strong>
              </div>
            </div>

            {items.length === 0 ? (
              <div className="checkout-empty">
                <div className="checkout-empty-icon">🛍</div>

                <span className="checkout-eyebrow">SUA SACOLA</span>

                <h2>Seu carrinho está vazio</h2>

                <p>
                  Parece que você ainda não escolheu seus produtos.
                  Explore a loja e encontre algo para você!
                </p>

                <button
                  className="checkout-primary-button"
                  onClick={() => navigate('/')}
                >
                  Explorar produtos
                </button>
              </div>
            ) : (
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
                          <strong>Vista as cores do CAASO</strong>
                          <p>Faça parte da nossa torcida.</p>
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
                      <span>Entrega</span>
                      <strong className="checkout-delivery">
                        A definir
                      </strong>
                    </div>

                    <div className="checkout-summary-total">
                      <span>Total parcial</span>
                      <strong>{formatPrice(subtotal)}</strong>
                    </div>

                    <p className="checkout-summary-note">
                      O valor definitivo do pedido é calculado pelo servidor.
                      As informações de entrega serão definidas posteriormente.
                    </p>

                    {error && (
                      <p className="checkout-error">{error}</p>
                    )}

                    <button
                      className="checkout-primary-button"
                      onClick={handleCheckout}
                      disabled={loading || items.length === 0}
                    >
                      {loading ? 'Processando pedido...' : 'Confirmar pedido'}
                      {!loading && <span>→</span>}
                    </button>

                    <p className="checkout-security">
                      ✓ Pedido enviado com segurança
                    </p>
                  </aside>
                </div>
              </>
            )}
          </div>
        </main>
      )}

      <SiteFooter />
    </>
  )
}
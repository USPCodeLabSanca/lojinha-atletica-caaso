import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { SiteHeader } from '../../components/SiteHeader';
import { SiteFooter } from '../../components/SiteFooter';
import { ordersService, type Order } from '../../services/orders.service';
import './MyOrdersPage.css';

function formatPrice(value: number) {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Pendente',
  PAID: 'Pago',
  DELIVERED: 'Entregue',
  CANCELED: 'Cancelado',
};

export default function MyOrdersPage() {
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadOrders() {
      try {
        const data = await ordersService.findMyOrders();
        if (active) setOrders(data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Não foi possível carregar seus pedidos.',
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOrders();
    return () => {
      active = false;
    };
  }, []);

  function handleSearch() {
    navigate(`/?q=${encodeURIComponent(search)}`);
  }

  const activeOrders = orders.filter((o) => o.status !== 'CANCELED');
  const totalSpentCents = activeOrders.reduce(
    (sum, o) => sum + o.totalCents,
    0,
  );
  const totalItemsCount = activeOrders.reduce(
    (sum, o) => sum + o.items.reduce((acc, item) => acc + item.quantity, 0),
    0,
  );

  return (
    <>
      <SiteHeader
        search={search}
        onSearchChange={setSearch}
        onSearchSubmit={handleSearch}
      />

      <main className="orders-page">
        <section className="orders-brand-strip">
          <div className="orders-container">
            <span>
              ATLÉTICA CAASO <strong>· LOJA OFICIAL</strong>
            </span>
          </div>
        </section>

        <div className="orders-container orders-main">
          <button
            type="button"
            className="orders-back"
            onClick={() => navigate('/')}
          >
            ← Voltar para a loja
          </button>

          {loading ? (
            <div className="orders-empty">
              <span className="orders-eyebrow">ÁREA DO TORCEDOR</span>
              <h2>Carregando seus pedidos...</h2>
              <p>Buscando seu histórico na Loja Oficial do CAASO.</p>
            </div>
          ) : error ? (
            <div className="orders-empty">
              <div className="orders-empty-icon">!</div>
              <span className="orders-eyebrow">OPS!</span>
              <h2>Não foi possível carregar</h2>
              <p>{error}</p>
              <button
                type="button"
                className="orders-primary-button"
                onClick={() => navigate('/')}
              >
                Voltar para a loja
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="orders-empty">
              <div className="orders-empty-icon">🛍</div>
              <span className="orders-eyebrow">SEUS PEDIDOS</span>
              <h2>Nenhum pedido encontrado</h2>
              <p>
                Você ainda não realizou nenhuma compra. Explore a loja e
                garanta os produtos da Atlética!
              </p>
              <button
                type="button"
                className="orders-primary-button"
                onClick={() => navigate('/')}
              >
                Explorar produtos
              </button>
            </div>
          ) : (
            <>
              <div className="orders-heading">
                <div>
                  <span className="orders-eyebrow">ÁREA DO TORCEDOR</span>
                  <h2>Meus pedidos</h2>
                  <p>
                    Acompanhe o histórico e o status das suas compras na loja.
                  </p>
                </div>

                <div className="orders-count-box">
                  <strong>{orders.length}</strong>
                  <span>{orders.length === 1 ? 'pedido' : 'pedidos'}</span>
                </div>
              </div>

              <div className="orders-layout">
                <div className="orders-left-column">
                  {orders.map((order) => (
                    <section className="orders-card" key={order.id}>
                      <div className="orders-section-heading">
                        <div>
                          <span className="orders-product-label">
                            PEDIDO #{order.id.slice(-8).toUpperCase()}
                          </span>
                          <h3>
                            {new Date(order.createdAt).toLocaleDateString(
                              'pt-BR',
                              {
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              },
                            )}
                          </h3>
                        </div>

                        <span
                          className={`orders-status orders-status--${order.status.toLowerCase()}`}
                        >
                          {STATUS_LABEL[order.status] ?? order.status}
                        </span>
                      </div>

                      {order.items.map((item) => (
                        <button
                          type="button"
                          className="orders-product orders-product-button"
                          key={`${order.id}-${item.productId}`}
                          onClick={() =>
                            navigate(`/meus-pedidos/${order.id}`, {
                              state: { order },
                            })
                          }
                        >
                          <div className="orders-product-symbol">
                            <span>CAASO</span>
                            <strong>★</strong>
                          </div>

                          <div className="orders-product-info">
                            <span className="orders-product-label">
                              PRODUTO DA ATLÉTICA
                            </span>
                            <h4>{item.productName}</h4>
                            <p>
                              Quantidade: {item.quantity}
                              {item.size ? ` · Tamanho: ${item.size}` : ''}
                            </p>
                            <strong className="orders-unit-price">
                              {formatPrice(item.unitPriceCents / 100)} un.
                            </strong>
                          </div>

                          <div className="orders-product-total">
                            <strong>
                              {formatPrice(item.totalPriceCents / 100)}
                            </strong>
                            <span className="orders-product-qr-hint">
                              Ver QR Code →
                            </span>
                          </div>
                        </button>
                      ))}

                      <div className="orders-card-footer">
                        <button
                          type="button"
                          className="orders-qr-link"
                          onClick={() =>
                            navigate(`/meus-pedidos/${order.id}`, {
                              state: { order },
                            })
                          }
                        >
                          Ver comprovante e QR Code de retirada →
                        </button>
                        <div className="orders-card-total">
                          <span>Total do pedido</span>
                          <strong>{formatPrice(order.totalCents / 100)}</strong>
                        </div>
                      </div>
                    </section>
                  ))}
                </div>

                <aside className="orders-summary">
                  <span className="orders-summary-kicker">ATLÉTICA CAASO</span>
                  <h3>Resumo da conta</h3>

                  <div className="orders-summary-row">
                    <span>Pedidos realizados</span>
                    <strong>{orders.length}</strong>
                  </div>

                  <div className="orders-summary-row">
                    <span>Itens adquiridos</span>
                    <strong>{totalItemsCount}</strong>
                  </div>

                  <div className="orders-summary-row">
                    <span>Retirada / Entrega</span>
                    <strong className="orders-delivery">Na Atlética</strong>
                  </div>

                  <div className="orders-summary-total">
                    <span>Total em pedidos</span>
                    <strong>{formatPrice(totalSpentCents / 100)}</strong>
                  </div>

                  <p className="orders-summary-note">
                    Apresente o código do pedido para acompanhar ou retirar seus
                    produtos com a diretoria do CAASO.
                  </p>

                  <button
                    type="button"
                    className="orders-primary-button"
                    onClick={() => navigate('/')}
                  >
                    Continuar comprando
                    <span>→</span>
                  </button>

                  <p className="orders-security">
                    ✓ Histórico sincronizado com sua conta
                  </p>
                </aside>
              </div>
            </>
          )}
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
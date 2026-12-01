import { useEffect, useMemo, useState } from 'react';
import { AdminSidebar } from '../../components/AdminSidebar';
import { ordersService, type AdminOrder } from '../../services/orders.service';
import './AdminOrdersPage.css';

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pendente',
  PAID: 'Pago',
  PROCESSING: 'Em preparação',
  READY: 'Pronto para retirada',
  COMPLETED: 'Concluído',
  DELIVERED: 'Entregue',
  CANCELLED: 'Cancelado',
  CANCELED: 'Cancelado',
};

function formatPrice(value: number) {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

function formatDateTime(value?: string) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function getOrderTotal(order: AdminOrder): number {
  return (Number(order.totalCents) || 0) / 100;
}

function getCustomerName(order: AdminOrder): string {
  return order.user?.name?.trim() || 'Cliente';
}

function getCustomerEmail(order: AdminOrder): string {
  return order.user?.email || '';
}

function getStatusInfo(status: string) {
  const normalized = status.toUpperCase();
  const label = STATUS_LABELS[normalized] ?? status;

  if (['PAID', 'COMPLETED', 'DELIVERED'].includes(normalized)) {
    return { label, tone: 'success' };
  }
  if (['CANCELLED', 'CANCELED'].includes(normalized)) {
    return { label, tone: 'danger' };
  }
  return { label, tone: 'pending' };
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    ordersService
      .getAllOrders()
      .then((data) => {
        if (active) {
          setOrders(data);
          setError('');
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Erro ao carregar pedidos.');
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const availableStatuses = useMemo(() => {
    const set = new Set(orders.map((order) => order.status.toUpperCase()));
    return Array.from(set);
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('pt-BR');

    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === 'ALL' || order.status.toUpperCase() === statusFilter;
      if (!matchesStatus) return false;

      if (!term) return true;

      const haystack = `${order.id} ${getCustomerName(order)} ${getCustomerEmail(order)} ${order.status}`
        .toLocaleLowerCase('pt-BR');
      return haystack.includes(term);
    });
  }, [orders, search, statusFilter]);

  const totalRevenue = useMemo(
    () =>
      orders
        .filter((order) => !['CANCELLED', 'CANCELED'].includes(order.status.toUpperCase()))
        .reduce((sum, order) => sum + getOrderTotal(order), 0),
    [orders],
  );

  const pendingCount = useMemo(
    () =>
      orders.filter((order) =>
        ['PENDING', 'PROCESSING'].includes(order.status.toUpperCase()),
      ).length,
    [orders],
  );

  return (
    <>
      <AdminSidebar current="orders" />
      <main className="admin-orders">
        <header className="admin-orders-header">
          <h1>Pedidos</h1>
        </header>

        <section className="admin-orders-stats" aria-label="Resumo de pedidos">
          <article>
            <span>Total de pedidos</span>
            <strong>{orders.length}</strong>
          </article>
          <article>
            <span>Pendentes</span>
            <strong>{pendingCount}</strong>
          </article>
          <article>
            <span>Faturamento</span>
            <strong>{formatPrice(totalRevenue)}</strong>
          </article>
        </section>

        <section className="admin-orders-content">
          <div className="admin-orders-filters">
            <input
              type="search"
              placeholder="Filtrar por pedido, cliente ou e-mail..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <select
              aria-label="Filtrar por status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="ALL">Todos os status</option>
              {availableStatuses.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status] ?? status}
                </option>
              ))}
            </select>
          </div>

          {error && <p className="admin-error-message">{error}</p>}

          {isLoading ? (
            <div className="admin-empty-state">
              <p>Carregando pedidos...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="admin-empty-state">
              <h3>Nenhum pedido encontrado</h3>
              <p>
                {search || statusFilter !== 'ALL'
                  ? 'Nenhum pedido corresponde aos filtros aplicados.'
                  : 'Ainda não há pedidos realizados na loja.'}
              </p>
            </div>
          ) : (
            <div className="admin-orders-table-wrapper">
              <table className="admin-orders-table">
                <thead>
                  <tr>
                    <th>Pedido</th>
                    <th>Cliente</th>
                    <th>Data</th>
                    <th>Status</th>
                    <th>Valor</th>
                    <th>Detalhes</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => {
                    const statusInfo = getStatusInfo(order.status);
                    const email = getCustomerEmail(order);

                    return (
                      <tr key={order.id}>
                        <td className="admin-order-id">#{String(order.id).slice(0, 8)}</td>
                        <td>
                          <div className="admin-order-customer">
                            <strong>{getCustomerName(order)}</strong>
                            {email && <small>{email}</small>}
                          </div>
                        </td>
                        <td>{formatDateTime(order.createdAt)}</td>
                        <td>
                          <span className={`admin-order-status ${statusInfo.tone}`}>
                            {statusInfo.label}
                          </span>
                        </td>
                        <td>
                          <strong>{formatPrice(getOrderTotal(order))}</strong>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="admin-order-view-button"
                            onClick={() => setSelectedOrder(order)}
                          >
                            Ver itens
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {selectedOrder && (
          <div
            className="admin-modal-overlay"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setSelectedOrder(null);
            }}
          >
            <section
              className="admin-order-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="admin-order-modal-title"
            >
              <div className="admin-modal-heading">
                <h2 id="admin-order-modal-title">
                  Pedido #{String(selectedOrder.id).slice(0, 8)}
                </h2>
                <button
                  type="button"
                  className="admin-modal-close"
                  onClick={() => setSelectedOrder(null)}
                  aria-label="Fechar"
                >
                  ×
                </button>
              </div>

              <div className="admin-order-detail-meta">
                <div>
                  <span>Cliente</span>
                  <strong>{getCustomerName(selectedOrder)}</strong>
                  {getCustomerEmail(selectedOrder) && (
                    <small>{getCustomerEmail(selectedOrder)}</small>
                  )}
                </div>
                <div>
                  <span>Data</span>
                  <strong>{formatDateTime(selectedOrder.createdAt)}</strong>
                </div>
                <div>
                  <span>Status</span>
                  <strong>{getStatusInfo(selectedOrder.status).label}</strong>
                </div>
              </div>

              <div className="admin-order-items-list">
                {selectedOrder.items && selectedOrder.items.length > 0 ? (
                  selectedOrder.items.map((item, index) => (
                    <div className="admin-order-item-row" key={`${item.productId}-${index}`}>
                      <div>
                        <strong>{item.productName}</strong>
                        <small>
                          Qtd: {item.quantity}
                          {item.size ? ` · Tam: ${item.size}` : ''}
                        </small>
                      </div>
                      <span>{formatPrice((item.totalPriceCents || 0) / 100)}</span>
                    </div>
                  ))
                ) : (
                  <p className="admin-order-no-items">
                    Sem itens registrados neste pedido.
                  </p>
                )}
              </div>

              <div className="admin-order-detail-total">
                <span>Total</span>
                <strong>{formatPrice(getOrderTotal(selectedOrder))}</strong>
              </div>
            </section>
          </div>
        )}
      </main>
    </>
  );
}
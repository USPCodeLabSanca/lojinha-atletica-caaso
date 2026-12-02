import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { OrderConfirmationView } from '../../components/OrderConfirmationView'
import { SiteFooter } from '../../components/SiteFooter'
import { SiteHeader } from '../../components/SiteHeader'
import { ordersService, type Order } from '../../services/orders.service'
import '../CheckoutPage/CheckoutPage.css'

type LocationState = {
  order?: Order
} | null

function LoadedOrderDetail({
  orderId,
  onBackToOrders,
  onBackToStore,
}: {
  orderId: string
  onBackToOrders: () => void
  onBackToStore: () => void
}) {
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    ordersService
      .findById(orderId)
      .then((found) => {
        if (!active) return
        setOrder(found)
        setError('')
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(
          err instanceof Error
            ? err.message
            : 'Não foi possível carregar os detalhes do pedido.',
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [orderId])

  if (loading) {
    return (
      <div className="checkout-empty">
        <span className="checkout-eyebrow">ÁREA DO TORCEDOR</span>
        <h2>Carregando pedido...</h2>
        <p>Buscando o comprovante e o QR Code de retirada.</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="checkout-empty">
        <span className="checkout-eyebrow">OPS!</span>
        <h2>Não foi possível carregar</h2>
        <p>{error}</p>
        <button
          type="button"
          className="checkout-primary-button"
          onClick={onBackToOrders}
        >
          Voltar para meus pedidos
        </button>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="checkout-empty">
        <span className="checkout-eyebrow">PEDIDO</span>
        <h2>Pedido não encontrado</h2>
        <p>
          Não encontramos esse pedido na sua conta. Confira a lista em Meus
          Pedidos.
        </p>
        <button
          type="button"
          className="checkout-primary-button"
          onClick={onBackToOrders}
        >
          Ver meus pedidos
        </button>
      </div>
    )
  }

  return (
    <OrderConfirmationView
      order={order}
      eyebrow={`PEDIDO #${order.id.slice(-8).toUpperCase()}`}
      title="Comprovante e QR Code de retirada"
      subtitle="Apresente este QR Code na sede da Atlética CAASO para retirar seus produtos."
      primaryActionLabel="Voltar para meus pedidos"
      onPrimaryAction={onBackToOrders}
      secondaryActionLabel="Voltar para a loja"
      onSecondaryAction={onBackToStore}
    />
  )
}

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const initialOrder = (location.state as LocationState)?.order ?? null

  const [search, setSearch] = useState('')

  function handleSearch() {
    navigate(`/?q=${encodeURIComponent(search)}`)
  }

  const goToOrders = () => navigate('/meus-pedidos')
  const goToStore = () => navigate('/')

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
          <button
            type="button"
            className="checkout-back"
            onClick={goToOrders}
          >
            ← Voltar para meus pedidos
          </button>

          {!id ? (
            <div className="checkout-empty">
              <span className="checkout-eyebrow">PEDIDO</span>
              <h2>Pedido não encontrado</h2>
              <p>Nenhum pedido foi informado na URL.</p>
              <button
                type="button"
                className="checkout-primary-button"
                onClick={goToOrders}
              >
                Ver meus pedidos
              </button>
            </div>
          ) : initialOrder && initialOrder.id === id ? (
            <OrderConfirmationView
              order={initialOrder}
              eyebrow={`PEDIDO #${initialOrder.id.slice(-8).toUpperCase()}`}
              title="Comprovante e QR Code de retirada"
              subtitle="Apresente este QR Code na sede da Atlética CAASO para retirar seus produtos."
              primaryActionLabel="Voltar para meus pedidos"
              onPrimaryAction={goToOrders}
              secondaryActionLabel="Voltar para a loja"
              onSecondaryAction={goToStore}
            />
          ) : (
            <LoadedOrderDetail
              key={id}
              orderId={id}
              onBackToOrders={goToOrders}
              onBackToStore={goToStore}
            />
          )}
        </div>
      </main>

      <SiteFooter />
    </>
  )
}

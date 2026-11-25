import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from '../../components/Icon'
import './CartDrawer.css'

type CartItem = {
  id: string
  name: string
  price: number
  quantity: number
  imageUrl?: string
}

type Props = {
  isOpen: boolean
  onClose: () => void
  items?: CartItem[]
}

export function CartDrawer({ isOpen, onClose, items = [] }: Props) {
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const total = items.reduce((acc, item) => acc + item.price * item.quantity, 0)

  return createPortal(
    <div className="cart-overlay" onClick={onClose} role="presentation">
      <aside
        className="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Carrinho de compras"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cart-drawer-header">
          <h2>Seu Carrinho ({items.length})</h2>
          <button type="button" onClick={onClose} aria-label="Fechar carrinho">
            <Icon name="close" size={20} />
          </button>
        </div>

        <div className="cart-drawer-body">
          {items.length === 0 ? (
            <p className="cart-empty">Seu carrinho está vazio.</p>
          ) : (
            <ul className="cart-items">
              {items.map((item) => (
                <li key={item.id} className="cart-item">
                  <div>
                    <strong>{item.name}</strong>
                    <span>
                      {item.quantity}x R$ {item.price.toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="cart-drawer-footer">
            <div className="cart-total">
              <span>Total</span>
              <strong>R$ {total.toFixed(2).replace('.', ',')}</strong>
            </div>
            <button type="button" className="cart-checkout-btn">
              Finalizar compra
            </button>
          </div>
        )}
      </aside>
    </div>,
    document.body,
  )
}
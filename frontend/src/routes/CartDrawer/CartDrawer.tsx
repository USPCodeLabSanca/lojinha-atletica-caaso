import { useEffect } from 'react'
import { useNavigate } from 'react-router';
import { createPortal } from 'react-dom'
import { Icon } from '../../components/Icon'
import './CartDrawer.css'
import { useCart } from '../../hooks/useCart'
import { type CartItem } from '../../contexts/cart-context'

type Props = {
  isOpen: boolean
  onClose: () => void
  items?: CartItem[]
}

export function CartDrawer({ isOpen, onClose, items: propItems }: Props) {
  const { items: contextItems, updateQuantity, removeItem, clearCart } = useCart()
  const navigate = useNavigate()
  const items = propItems ?? contextItems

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
  const totalQuantity = items.reduce((acc, item) => acc + item.quantity, 0)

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
          <h2>Seu Carrinho ({totalQuantity})</h2>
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
                  <div className="cart-item-top">
                    <div className="cart-item-info">
                      <strong>
                        {item.name}
                        {item.size ? ` (${item.size})` : ''}
                      </strong>
                      <span className="cart-item-unit">
                        R$ {item.price.toFixed(2).replace('.', ',')} cada
                      </span>
                    </div>

                    <button
                      type="button"
                      className="cart-remove-btn"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remover ${item.name}`}
                      title="Remover item"
                    >
                      <Icon name="close" size={16} />
                    </button>
                  </div>

                  <div className="cart-item-bottom">
                    <div className="cart-item-controls">
                      <button
                        type="button"
                        className="cart-qty-btn"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        aria-label="Diminuir quantidade"
                      >
                        <Icon name="minus" size={14} />
                      </button>
                      <span className="cart-qty-value">{item.quantity}</span>
                      <button
                        type="button"
                        className="cart-qty-btn"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.stock}
                        aria-label="Aumentar quantidade"
                      >
                        <Icon name="plus" size={14} />
                      </button>
                    </div>

                    <strong className="cart-item-subtotal">
                      R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}
                    </strong>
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
            <button
              type="button"
              className="cart-checkout-btn"
              onClick={() => {
                onClose()
                navigate('/checkout')
              }}
            >
              Finalizar compra
            </button>
            <button type="button" className="cart-clear-btn" onClick={clearCart}>
              Limpar carrinho
            </button>
          </div>
        )}
      </aside>
    </div>,
    document.body,
  )
}
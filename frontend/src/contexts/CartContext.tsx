/* eslint-disable react-refresh/only-export-components */

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type CartItem = {
  id: string // ex: `${productId}-${size}`
  productId: string
  name: string
  price: number
  quantity: number
  size?: string | null
  stock: number
}

type AddItemInput = Omit<CartItem, 'id'>

type CartContextData = {
  items: CartItem[]
  totalItems: number
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
  addItem: (item: AddItemInput) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextData>({} as CartContextData)

const STORAGE_KEY = '@loja-caaso:cart'

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  function addItem(newItem: AddItemInput) {
    const id = `${newItem.productId}-${newItem.size ?? 'unico'}`

    setItems((prev) => {
      const existing = prev.find((i) => i.id === id)
      if (existing) {
        return prev.map((i) =>
          i.id === id
            ? { ...i, quantity: Math.min(i.stock, i.quantity + newItem.quantity) }
            : i,
        )
      }
      return [...prev, { ...newItem, id }]
    })
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  function clearCart() {
    setItems([])
  }

  function updateQuantity(id: string, quantity: number) {
    if (quantity <= 0) {
      removeItem(id)
      return
    }
    setItems((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, quantity: Math.min(i.stock, quantity) } : i,
      ),
    )
  }

  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0)

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}
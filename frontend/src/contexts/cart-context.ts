import { createContext } from 'react'

export type CartItem = {
  id: string // ex: `${productId}-${size}`
  productId: string
  name: string
  price: number
  quantity: number
  size?: string | null
  stock: number
}

export type AddItemInput = Omit<CartItem, 'id'>

export type CartContextData = {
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

export const CartContext = createContext<CartContextData>({} as CartContextData)
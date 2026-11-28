import { apiFetch } from './api'

export type OrderStatus = 'PENDING' | 'PAID' | 'DELIVERED' | 'CANCELED'

export interface CreateOrderItem {
  productId: string
  quantity: number
}

export interface CreateOrderData {
  items: CreateOrderItem[]
}

export interface OrderItem {
  productId: string
  productName: string
  quantity: number
  unitPriceCents: number
  totalPriceCents: number
}

export interface Order {
  id: string
  userId: number
  status: OrderStatus
  subtotalCents: number
  totalCents: number
  items: OrderItem[]
  createdAt: string
}

export const ordersService = {
  create(data: CreateOrderData): Promise<Order> {
    return apiFetch<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  findMyOrders(): Promise<Order[]> {
    return apiFetch<Order[]>('/orders')
  },
}
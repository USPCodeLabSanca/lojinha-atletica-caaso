import { apiFetch } from './api'
import type { PaymentMethod } from './payments.service'
import { productsService } from './products.service'

const USE_MOCK_ORDERS = import.meta.env.VITE_USE_MOCK_ORDERS !== 'false'
const MOCK_ORDERS_KEY = '@caaso:mock-orders'

export type OrderStatus = 'PENDING' | 'PAID' | 'DELIVERED' | 'CANCELED'

export interface CreateOrderItem {
  productId: string
  quantity: number
  size?: string | null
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
  size?: string | null
}

export interface Order {
  id: string
  userId: number
  status: OrderStatus
  subtotalCents: number
  totalCents: number
  items: OrderItem[]
  createdAt: string
  paymentMethod?: PaymentMethod
  pickupCode?: string
  qrCodeUrl?: string | null
}

export type AdminOrderItem = {
  id?: string;
  productId: number;
  productName: string;
  quantity: number;
  unitPriceCents: number;
  totalPriceCents: number;
  size?: string | null;
};

export type AdminOrder = {
  id: string;
  userId: number;
  status: string;
  subtotalCents: number;
  totalCents: number;
  createdAt?: string;
  user?: {
    id: number;
    name: string | null;
    email: string;
  };
  items: AdminOrderItem[];
};

function readMockOrders(): Order[] {
  try {
    const saved = localStorage.getItem(MOCK_ORDERS_KEY)
    return saved ? (JSON.parse(saved) as Order[]) : []
  } catch {
    return []
  }
}

function saveMockOrders(orders: Order[]) {
  try {
    localStorage.setItem(MOCK_ORDERS_KEY, JSON.stringify(orders))
  } catch {
    // ignore storage errors
  }
}

async function buildMockOrder(data: CreateOrderData): Promise<Order> {
  const catalog = await productsService.getProducts()
  const items: OrderItem[] = data.items.map((item) => {
    const product = catalog.find((p) => p.id === item.productId)
    const unitPriceCents = Math.round((product?.price ?? 0) * 100)
    return {
      productId: item.productId,
      productName: product?.name ?? 'Produto CAASO',
      quantity: item.quantity,
      unitPriceCents,
      totalPriceCents: unitPriceCents * item.quantity,
      size: item.size ?? null,
    }
  })

  const subtotalCents = items.reduce((sum, item) => sum + item.totalPriceCents, 0)
  const suffix = Math.random().toString(36).slice(2, 8).toUpperCase()

  return {
    id: `ord_${Date.now().toString(36)}_${suffix}`,
    userId: 1,
    status: 'PAID',
    subtotalCents,
    totalCents: subtotalCents,
    items,
    createdAt: new Date().toISOString(),
  }
}

export const ordersService = {
  async create(data: CreateOrderData): Promise<Order> {
    if (USE_MOCK_ORDERS) {
      const created = await buildMockOrder(data)
      saveMockOrders([created, ...readMockOrders()])
      return created
    }

    return apiFetch<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify({
        items: data.items.map(({ productId, quantity }) => ({
          productId,
          quantity,
        })),
      }),
    })
  },

  async findMyOrders(): Promise<Order[]> {
    if (USE_MOCK_ORDERS) {
      return readMockOrders()
    }

    return apiFetch<Order[]>('/orders')
  },

  async findById(id: string): Promise<Order | null> {
    const orders = await this.findMyOrders()
    return orders.find((order) => order.id === id) ?? null
  },

  updateMockOrderPayment(
    orderId: string,
    details: Pick<Order, 'paymentMethod' | 'pickupCode' | 'qrCodeUrl'>,
  ) {
    if (!USE_MOCK_ORDERS) return
    const updated = readMockOrders().map((order) =>
      order.id === orderId ? { ...order, ...details } : order,
    )
    saveMockOrders(updated)
  },

  async getAllOrders(): Promise<AdminOrder[]> {
    return apiFetch<AdminOrder[]>('/orders/all');
  },
}
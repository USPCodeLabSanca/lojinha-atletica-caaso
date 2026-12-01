export type OrderStatus = 'PENDING' | 'PAID' | 'CANCELED' | 'DELIVERED';

export interface OrderItem {
  productId: number;
  productName: string;
  quantity: number;
  unitPriceCents: number;
  totalPriceCents: number;
}

export interface Order {
  id: string;
  userId: number;
  status: OrderStatus;
  subtotalCents: number;
  totalCents: number;
  items: OrderItem[];
  createdAt: string;
}
export type OrderStatus = 'PENDING' | 'PAID' | 'DELIVERED' | 'CANCELED';

export interface OrderItem {
  productId: number;
  productName: string;
  quantity: number;
  unitPriceCents: number;
  totalPriceCents: number;
}

export type OrderUser = {
  id: number;
  name: string | null;
  email: string;
};

export interface Order {
  id: string;
  userId: number;
  status: OrderStatus;
  subtotalCents: number;
  totalCents: number;
  items: OrderItem[];
  createdAt: Date;
  user?: OrderUser;
}

export interface CheckoutItem {
  productId: number;
  quantity: number;
}
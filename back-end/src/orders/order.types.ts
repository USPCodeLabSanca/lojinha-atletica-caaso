export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPriceCents: number;
  totalPriceCents: number;
}

export interface Order {
  id: string;
  userId: number;
  status: 'PENDING';
  subtotalCents: number;
  totalCents: number;
  items: OrderItem[];
  createdAt: Date;
}

export interface CheckoutItem {
  productId: string;
  quantity: number;
}

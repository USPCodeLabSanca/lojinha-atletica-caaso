import type { CheckoutItem, Order } from './order.types.js';

export abstract class OrdersRepository {
  abstract create(userId: number, items: CheckoutItem[]): Promise<Order>;
  abstract findByUserId(userId: number): Promise<Order[]>;
}

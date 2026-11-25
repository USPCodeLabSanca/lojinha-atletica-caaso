import type { CheckoutItem, Order } from './order.types.js';

export abstract class OrdersRepository {
  // Cria um pedido e atualiza o estoque dos produtos.
  abstract create(userId: number, items: CheckoutItem[]): Promise<Order>;
}

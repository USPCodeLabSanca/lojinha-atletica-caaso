import { Injectable } from '@nestjs/common';

import { CreateOrderDto } from './create-order.dto.js';
import type { Order } from './order.types.js';
import { OrdersRepository } from './orders.repository.js';

@Injectable()
export class OrdersService {
  constructor(private readonly ordersRepository: OrdersRepository) {}

  async create(userId: number, dto: CreateOrderDto): Promise<Order> {
    const quantitiesByProduct = new Map<number, number>();
    for (const item of dto.items) {
      quantitiesByProduct.set(
        item.productId,
        (quantitiesByProduct.get(item.productId) ?? 0) + item.quantity,
      );
    }

    return this.ordersRepository.create(
      userId,
      [...quantitiesByProduct].map(([productId, quantity]) => ({
        productId,
        quantity,
      })),
    );
  }
  async findMyOrders(userId: number): Promise<Order[]> {
    return this.ordersRepository.findMyOrders(userId);
  }
  async findAll(): Promise<Order[]> {
    return this.ordersRepository.findAll();
  }
}

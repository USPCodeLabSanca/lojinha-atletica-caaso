import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';

import { PrismaService } from '../prisma/prisma.service.js';
import type { CheckoutItem, Order, OrderItem } from './order.types.js';
import { OrdersRepository } from './orders.repository.js';

type DatabaseProduct = {
  id: number;
  name: string;
  price: Prisma.Decimal;
  stock: number;
};

type DatabaseOrder = {
  id: string;
  userId: number;
  status: 'PENDING';
  subtotal: Prisma.Decimal;
  total: Prisma.Decimal;
  createdAt: Date;
  user?: {
    id: number;
    name: string | null;
    email: string;
  };
  items: Array<{
    productId: number;
    productName: string;
    quantity: number;
    unitPrice: Prisma.Decimal;
    total: Prisma.Decimal;
  }>;
};

type OrderTransaction = {
  product: {
    findMany(args: unknown): Promise<DatabaseProduct[]>;
    updateMany(args: unknown): Promise<{ count: number }>;
  };
  order: {
    create(args: unknown): Promise<DatabaseOrder>;
  };
};

@Injectable()
export class PrismaOrdersRepository extends OrdersRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async create(userId: number, items: CheckoutItem[]): Promise<Order> {
    return this.prisma.$transaction(async (transaction) => {
      const db = transaction as unknown as OrderTransaction;
      const products = await db.product.findMany({
        where: { id: { in: items.map((item) => item.productId) } },
        select: { id: true, name: true, price: true, stock: true },
      });
      const productsById = new Map(products.map((product) => [product.id, product]));

      const orderItems = items.map((item) => {
        const product = productsById.get(item.productId);
        if (!product) {
          throw new NotFoundException('Produto não encontrado');
        }
        if (product.stock < item.quantity) {
          throw new ConflictException('Quantidade indisponível para o produto');
        }

        const unitPriceCents = product.price.mul(100).toNumber();
        return {
          productId: product.id,
          productName: product.name,
          quantity: item.quantity,
          unitPrice: product.price,
          total: product.price.mul(item.quantity),
          unitPriceCents,
          totalPriceCents: unitPriceCents * item.quantity,
        };
      });

      for (const item of orderItems) {
        const result = await db.product.updateMany({
          where: {
            id: item.productId,
            stock: { gte: item.quantity },
          },
          data: { stock: { decrement: item.quantity } },
        });
        if (result.count !== 1) {
          throw new ConflictException('Quantidade indisponível para o produto');
        }
      }

      const subtotal = orderItems.reduce(
        (total, item) => total.plus(item.total),
        new Prisma.Decimal(0),
      );
      const order = await db.order.create({
        data: {
          userId,
          subtotal,
          total: subtotal,
          items: {
            create: orderItems.map((item) => ({
              productId: item.productId,
              productName: item.productName,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              total: item.total,
            })),
          },
        },
        include: { items: true },
      });

      return this.toOrder(order);
    });
  }

  async findMyOrders(userId: number): Promise<Order[]> {
    const orders = await this.prisma.order.findMany({
      where: { userId },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });

    return orders.map((order) => this.toOrder(order));
  }

  async findAll(): Promise<Order[]> {
    const orders = await this.prisma.order.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return orders.map((order) => this.toOrder(order));
  }

  private toOrder(order: DatabaseOrder): Order {
    const items: OrderItem[] = order.items.map((item) => ({
      productId: item.productId,
      productName: item.productName,
      quantity: item.quantity,
      unitPriceCents: item.unitPrice.mul(100).toNumber(),
      totalPriceCents: item.total.mul(100).toNumber(),
    }));

    return {
      id: order.id,
      userId: order.userId,
      status: order.status,
      subtotalCents: order.subtotal.mul(100).toNumber(),
      totalCents: order.total.mul(100).toNumber(),
      items,
      createdAt: order.createdAt,
      ...(order.user ? { user: order.user } : {}),
    };
  }
}

import { ConflictException, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { describe, expect, it, vi } from 'vitest';

import { PrismaOrdersRepository } from './prisma-orders.repository.js';

const price = new Prisma.Decimal('49.90');

function createRepository(options?: { updateCount?: number; products?: unknown[] }) {
  const transaction = {
    product: {
      findMany: vi.fn().mockResolvedValue(
        options?.products ?? [
          { id: 'shirt', name: 'Camiseta CAASO', price, stock: 4 },
        ],
      ),
      updateMany: vi.fn().mockResolvedValue({ count: options?.updateCount ?? 1 }),
    },
    order: {
      create: vi.fn().mockResolvedValue({
        id: 'order-1',
        userId: 7,
        status: 'PENDING',
        subtotal: new Prisma.Decimal('99.80'),
        total: new Prisma.Decimal('99.80'),
        createdAt: new Date(),
        items: [
          {
            productId: 'shirt',
            productName: 'Camiseta CAASO',
            quantity: 2,
            unitPrice: price,
            total: new Prisma.Decimal('99.80'),
          },
        ],
      }),
    },
  };
  const prisma = {
    $transaction: vi.fn(async (callback) => callback(transaction)),
  };

  return {
    repository: new PrismaOrdersRepository(prisma as never),
    transaction,
    prisma,
  };
}

describe('PrismaOrdersRepository', () => {
  it('calcula preços no banco, persiste pedido e baixa estoque dentro da transação', async () => {
    const { repository, transaction, prisma } = createRepository();

    const order = await repository.create(7, [{ productId: 'shirt', quantity: 2 }]);

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(transaction.product.updateMany).toHaveBeenCalledWith({
      where: { id: 'shirt', stock: { gte: 2 } },
      data: { stock: { decrement: 2 } },
    });
    expect(transaction.order.create).toHaveBeenCalledTimes(1);
    expect(order).toMatchObject({
      userId: 7,
      subtotalCents: 9980,
      totalCents: 9980,
      items: [{ productId: 'shirt', quantity: 2, unitPriceCents: 4990 }],
    });
  });

  it('rejeita produto inexistente antes de alterar estoque ou criar pedido', async () => {
    const { repository, transaction } = createRepository({ products: [] });

    await expect(
      repository.create(7, [{ productId: 'missing', quantity: 1 }]),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(transaction.product.updateMany).not.toHaveBeenCalled();
    expect(transaction.order.create).not.toHaveBeenCalled();
  });

  it('rejeita concorrência ou estoque alterado sem criar pedido', async () => {
    const { repository, transaction } = createRepository({ updateCount: 0 });

    await expect(
      repository.create(7, [{ productId: 'shirt', quantity: 2 }]),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(transaction.order.create).not.toHaveBeenCalled();
  });
});

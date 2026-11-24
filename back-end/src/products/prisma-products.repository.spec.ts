import { Prisma } from '../generated/prisma/client.js';
import { describe, expect, it, vi } from 'vitest';

import { PrismaProductsRepository } from './prisma-products.repository.js';

const dbProduct = {
  id: 'shirt',
  name: 'Camiseta',
  description: null,
  price: new Prisma.Decimal('49.90'),
  stock: 5,
  imageUrl: null,
  category: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

function createRepository() {
  const product = {
    findMany: vi.fn().mockResolvedValue([dbProduct]),
    findUnique: vi.fn().mockResolvedValue(dbProduct),
    create: vi.fn().mockResolvedValue(dbProduct),
    update: vi.fn().mockResolvedValue(dbProduct),
    delete: vi.fn().mockResolvedValue(dbProduct),
  };
  return {
    repository: new PrismaProductsRepository({ product } as never),
    product,
  };
}

describe('PrismaProductsRepository', () => {
  it('usa o delegate Prisma e converte Decimal para o contrato HTTP', async () => {
    const { repository, product } = createRepository();

    await expect(repository.findAvailable()).resolves.toEqual([
      expect.objectContaining({ id: 'shirt', price: 49.9 }),
    ]);
    await repository.create({ name: 'Camiseta', price: 49.9, stock: 5 });
    await repository.update('shirt', { price: 59.9 });
    await repository.delete('shirt');

    expect(product.findMany).toHaveBeenCalledWith({
      where: { stock: { gt: 0 } },
      orderBy: { createdAt: 'desc' },
    });
    expect(product.create.mock.calls[0]?.[0].data.price).toBeInstanceOf(
      Prisma.Decimal,
    );
    expect(product.update.mock.calls[0]?.[0].data.price).toBeInstanceOf(
      Prisma.Decimal,
    );
    expect(product.delete).toHaveBeenCalledWith({ where: { id: 'shirt' } });
  });
});

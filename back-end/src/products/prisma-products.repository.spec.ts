import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PrismaProductsRepository } from './prisma-products.repository.js';

describe('PrismaProductsRepository', () => {
  let repository: PrismaProductsRepository;

  const dbProduct = {
    id: 'clx123abc',
    name: 'Camiseta CAASO',
    description: 'Camiseta oficial',
    price: 59.9,
    stock: 5,
    imageUrl: 'camiseta.png',
    category: 'Vestuário',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const prisma = {
    product: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    repository = new PrismaProductsRepository(prisma as any);
  });

  it('deve listar produtos com estoque disponível', async () => {
    prisma.product.findMany.mockResolvedValue([dbProduct]);

    const result = await repository.findAvailable();

    expect(prisma.product.findMany).toHaveBeenCalledWith({
      where: {
        stock: {
          gt: 0,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    expect(result[0].price).toBe(59.9);
  });

  it('deve buscar produto pelo ID', async () => {
    prisma.product.findUnique.mockResolvedValue(dbProduct);

    const result = await repository.findById('clx123abc');

    expect(prisma.product.findUnique).toHaveBeenCalledWith({
      where: { id: 'clx123abc' },
    });

    expect(result?.price).toBe(59.9);
  });

  it('deve retornar null quando produto não existir', async () => {
    prisma.product.findUnique.mockResolvedValue(null);

    const result = await repository.findById('clx999xyz');

    expect(result).toBeNull();
  });

  it('deve criar produto', async () => {
    const data = {
      name: 'Camiseta CAASO',
      description: 'Camiseta oficial',
      price: 59.9,
      stock: 5,
      imageUrl: 'camiseta.png',
      category: 'Vestuário',
    };

    prisma.product.create.mockResolvedValue(dbProduct);

    const result = await repository.create(data);

    expect(prisma.product.create).toHaveBeenCalledWith({ data });
    expect(result.price).toBe(59.9);
  });

  it('deve atualizar produto', async () => {
    const data = {
      name: 'Camiseta Atualizada',
      stock: 10,
    };

    prisma.product.update.mockResolvedValue({
      ...dbProduct,
      ...data,
    });

    const result = await repository.update('clx123abc', data);

    expect(prisma.product.update).toHaveBeenCalledWith({
      where: { id: 'clx123abc' },
      data,
    });

    if (!result) {
      throw new Error('Produto não foi atualizado');
    }
    expect(result.stock).toBe(10);
  });

  it('deve excluir produto', async () => {
    prisma.product.delete.mockResolvedValue(dbProduct);

    await repository.delete('clx123abc');

    expect(prisma.product.delete).toHaveBeenCalledWith({
      where: { id: 'clx123abc' },
    });
  });
});
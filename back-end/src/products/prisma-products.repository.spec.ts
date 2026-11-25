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
    variants: [
      { id: 1, productId: 'clx123abc', name: 'P' },
      { id: 2, productId: 'clx123abc', name: 'M' },
      { id: 3, productId: 'clx123abc', name: 'G' },
    ],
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

  it('deve listar produtos com estoque disponível e suas variantes', async () => {
    prisma.product.findMany.mockResolvedValue([dbProduct]);

    const result = await repository.findAvailable();

    expect(prisma.product.findMany).toHaveBeenCalledWith({
      where: {
        stock: {
          gt: 0,
        },
      },
      include: {
        variants: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    expect(result[0].price).toBe(59.9);
    expect(result[0].variants).toEqual(dbProduct.variants);
  });

  it('deve buscar produto pelo ID com suas variantes', async () => {
    prisma.product.findUnique.mockResolvedValue(dbProduct);

    const result = await repository.findById('clx123abc');

    expect(prisma.product.findUnique).toHaveBeenCalledWith({
      where: { id: 'clx123abc' },
      include: {
        variants: true,
      },
    });

    expect(result?.price).toBe(59.9);
    expect(result?.variants).toEqual(dbProduct.variants);
  });

  it('deve retornar null quando produto não existir', async () => {
    prisma.product.findUnique.mockResolvedValue(null);

    const result = await repository.findById('clx999xyz');

    expect(result).toBeNull();
  });

  it('deve criar produto com variantes', async () => {
    const data = {
      name: 'Camiseta CAASO',
      description: 'Camiseta oficial',
      price: 59.9,
      stock: 5,
      imageUrl: 'camiseta.png',
      category: 'Vestuário',
      variants: ['P', 'M', 'G'],
    };

    prisma.product.create.mockResolvedValue(dbProduct);

    const result = await repository.create(data);

    expect(prisma.product.create).toHaveBeenCalledWith({
      data: {
        name: 'Camiseta CAASO',
        description: 'Camiseta oficial',
        price: 59.9,
        stock: 5,
        imageUrl: 'camiseta.png',
        category: 'Vestuário',
        variants: {
          create: [
            { name: 'P' },
            { name: 'M' },
            { name: 'G' },
          ],
        },
      },
      include: {
        variants: true,
      },
    });

    expect(result.price).toBe(59.9);
    expect(result.variants).toEqual(dbProduct.variants);
  });

  it('deve atualizar produto sem alterar suas variantes', async () => {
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
      include: {
        variants: true,
      },
    });

    expect(result?.stock).toBe(10);
    expect(result?.variants).toEqual(dbProduct.variants);
  });

  it('deve substituir as variantes ao atualizar produto', async () => {
    const data = {
      variants: ['M', 'G', 'GG'],
    };

    const updatedProduct = {
      ...dbProduct,
      variants: [
        { id: 4, productId: 'clx123abc', name: 'M' },
        { id: 5, productId: 'clx123abc', name: 'G' },
        { id: 6, productId: 'clx123abc', name: 'GG' },
      ],
    };

    prisma.product.update.mockResolvedValue(updatedProduct);

    const result = await repository.update('clx123abc', data);

    expect(prisma.product.update).toHaveBeenCalledWith({
      where: { id: 'clx123abc' },
      data: {
        variants: {
          deleteMany: {},
          create: [
            { name: 'M' },
            { name: 'G' },
            { name: 'GG' },
          ],
        },
      },
      include: {
        variants: true,
      },
    });

    expect(result?.variants).toEqual(updatedProduct.variants);
  });

  it('deve excluir produto', async () => {
    prisma.product.delete.mockResolvedValue(dbProduct);

    const result = await repository.delete('clx123abc');

    expect(prisma.product.delete).toHaveBeenCalledWith({
      where: { id: 'clx123abc' },
    });

    expect(result).toBe(true);
  });
});
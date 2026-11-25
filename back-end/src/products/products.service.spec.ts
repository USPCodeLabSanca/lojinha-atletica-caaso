import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NotFoundException } from '@nestjs/common';
import { ProductsService } from './products.service.js';

describe('ProductsService', () => {
  let service: ProductsService;

  const product = {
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
      { id: 4, productId: 'clx123abc', name: 'GG' },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const repository = {
    findAvailable: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    service = new ProductsService(repository as any);
  });

  it('deve listar produtos disponíveis', async () => {
    repository.findAvailable.mockResolvedValue([product]);

    const result = await service.findAvailable();

    expect(result).toEqual([product]);
  });

  it('deve buscar produto pelo ID', async () => {
    repository.findById.mockResolvedValue(product);

    const result = await service.findById('clx123abc');

    expect(result).toEqual(product);
  });

  it('deve lançar erro quando produto não existir', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(service.findById('clx999xyz')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('deve criar produto', async () => {
    const data = {
      name: 'Camiseta CAASO',
      description: 'Camiseta oficial',
      price: 59.9,
      stock: 5,
      imageUrl: 'camiseta.png',
      category: 'Vestuário',
      variants: ['P', 'M', 'G', 'GG'],
    };

    repository.create.mockResolvedValue(product);

    const result = await service.create(data);

    expect(repository.create).toHaveBeenCalledWith(data);
    expect(result).toEqual(product);
  });

  it('deve atualizar produto', async () => {
    const data = {
      name: 'Camiseta Atualizada',
      stock: 10,
    };

    repository.findById.mockResolvedValue(product);
    repository.update.mockResolvedValue({
      ...product,
      ...data,
    });

    const result = await service.update('clx123abc', data);

    expect(repository.update).toHaveBeenCalledWith('clx123abc', data);
    expect(result).toEqual({
      ...product,
      ...data,
    });
  });

  it('deve atualizar variantes do produto', async () => {
    const data = {
      variants: ['M', 'G', 'GG'],
    };

    const updatedProduct = {
      ...product,
      variants: data.variants.map((name, index) => ({
        id: index + 1,
        productId: 'clx123abc',
        name,
      })),
    };

    repository.findById.mockResolvedValue(product);
    repository.update.mockResolvedValue(updatedProduct);

    const result = await service.update('clx123abc', data);

    expect(repository.update).toHaveBeenCalledWith('clx123abc', data);
    expect(result?.variants.map((variant) => variant.name)).toEqual(
      data.variants,
    );
  });

  it('deve impedir atualização de produto inexistente', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(
      service.update('clx999xyz', { stock: 10 }),
    ).rejects.toThrow(NotFoundException);

    expect(repository.update).not.toHaveBeenCalled();
  });

  it('deve excluir produto', async () => {
    repository.findById.mockResolvedValue(product);
    repository.delete.mockResolvedValue(true);

    await service.delete('clx123abc');

    expect(repository.delete).toHaveBeenCalledWith('clx123abc');
  });

  it('deve impedir exclusão de produto inexistente', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(service.delete('clx999xyz')).rejects.toThrow(
      NotFoundException,
    );

    expect(repository.delete).not.toHaveBeenCalled();
  });
});
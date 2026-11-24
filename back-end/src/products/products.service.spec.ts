import { NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';

import type { Product } from './product.types.js';
import { ProductsRepository } from './products.repository.js';
import { ProductsService } from './products.service.js';

const product: Product = {
  id: 'product-1',
  name: 'Camiseta',
  description: null,
  price: 49.9,
  stock: 5,
  imageUrl: null,
  category: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

function repository() {
  return {
    findAvailable: vi.fn().mockResolvedValue([product]),
    findById: vi.fn().mockResolvedValue(product),
    create: vi.fn().mockResolvedValue(product),
    update: vi.fn().mockResolvedValue(product),
    delete: vi.fn().mockResolvedValue(true),
  } as unknown as ProductsRepository;
}

describe('ProductsService', () => {
  it('lista produtos disponíveis e cria um produto', async () => {
    const productsRepository = repository();
    const service = new ProductsService(productsRepository);

    await expect(service.findAvailable()).resolves.toEqual([product]);
    await expect(
      service.create({ name: 'Camiseta', price: 49.9, stock: 5 }),
    ).resolves.toEqual(product);
  });

  it('busca e atualiza um produto existente', async () => {
    const productsRepository = repository();
    const service = new ProductsService(productsRepository);

    await expect(service.findById(product.id)).resolves.toEqual(product);
    await expect(
      service.update(product.id, { stock: 10 }),
    ).resolves.toEqual(product);
  });

  it('retorna 404 para produto inexistente', async () => {
    const productsRepository = repository();
    vi.mocked(productsRepository.findById).mockResolvedValue(null);
    vi.mocked(productsRepository.update).mockResolvedValue(null);
    vi.mocked(productsRepository.delete).mockResolvedValue(false);
    const service = new ProductsService(productsRepository);

    await expect(service.findById('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    await expect(service.update('missing', { stock: 2 })).rejects.toBeInstanceOf(
      NotFoundException,
    );
    await expect(service.delete('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});

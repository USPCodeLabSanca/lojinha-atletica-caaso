import { describe, expect, it, vi } from 'vitest';

import { OrdersRepository } from './orders.repository.js';
import { OrdersService } from './orders.service.js';

function ordersRepository(): OrdersRepository {
  return {
    create: vi.fn().mockResolvedValue({
      id: 'order-1',
      userId: 7,
      status: 'PENDING',
      subtotalCents: 9980,
      totalCents: 9980,
      items: [],
      createdAt: new Date(),
    }),
  } as unknown as OrdersRepository;
}

describe('OrdersService', () => {
  it('agrega produtos repetidos antes de delegar o checkout transacional', async () => {
    const orders = ordersRepository();
    const service = new OrdersService(orders);

    await service.create(7, {
      items: [
        { productId: 'shirt', quantity: 1 },
        { productId: 'shirt', quantity: 2 },
        { productId: 'cap', quantity: 1 },
      ],
    });

    expect(orders.create).toHaveBeenCalledWith(7, [
      { productId: 'shirt', quantity: 3 },
      { productId: 'cap', quantity: 1 },
    ]);
  });

  it('propaga falhas do checkout transacional', async () => {
    const orders = ordersRepository();
    const failure = new Error('Falha na persistência');
    vi.mocked(orders.create).mockRejectedValue(failure);
    const service = new OrdersService(orders);

    await expect(
      service.create(7, { items: [{ productId: 'shirt', quantity: 1 }] }),
    ).rejects.toBe(failure);
  });
});

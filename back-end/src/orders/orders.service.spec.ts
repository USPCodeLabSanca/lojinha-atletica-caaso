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
        { productId: 1, quantity: 1 },
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: 1 },
      ],
    });

    expect(orders.create).toHaveBeenCalledWith(7, [
      { productId: 1, quantity: 3 },
      { productId: 2, quantity: 1 },
    ]);
  });

  it('propaga falhas do checkout transacional', async () => {
    const orders = ordersRepository();
    const failure = new Error('Falha na persistência');
    vi.mocked(orders.create).mockRejectedValue(failure);
    const service = new OrdersService(orders);

    await expect(
      service.create(7, { items: [{ productId: 1, quantity: 1 }] }),
    ).rejects.toBe(failure);
  });
});

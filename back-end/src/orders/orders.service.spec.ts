import { PrismaService } from '../database/prisma.service.js';
import { OrdersService } from './orders.service.js';

describe('OrdersService', () => {
  const db = {
    product: { findMany: vi.fn() },
    order: { create: vi.fn(), findUnique: vi.fn() },
    $transaction: vi.fn(),
  };
  let service: OrdersService;
  beforeEach(() => {
    vi.resetAllMocks();
    db.$transaction.mockImplementation(async (callback) => callback(db));
    db.product.findMany.mockResolvedValue([
      { id: 'product', name: 'Camiseta', price: 49.9 },
    ]);
    service = new OrdersService({ client: db } as unknown as PrismaService);
  });
  it('calculates and freezes item prices from the catalog in cents', async () => {
    await service.create({ items: [{ productId: 'product', quantity: 3 }] });
    expect(db.order.create).toHaveBeenCalledWith({
      data: {
        totalCents: 14970,
        items: {
          create: [
            {
              productId: 'product',
              quantity: 3,
              description: 'Camiseta',
              unitPriceCents: 4990,
            },
          ],
        },
      },
      include: { items: true },
    });
  });
  it('rejects unknown products', async () => {
    await expect(
      service.create({ items: [{ productId: 'unknown', quantity: 1 }] }),
    ).rejects.toMatchObject({ status: 404 });
    expect(db.order.create).not.toHaveBeenCalled();
  });
  it('rejects duplicate products', async () => {
    await expect(
      service.create({
        items: [
          { productId: 'product', quantity: 1 },
          { productId: 'product', quantity: 2 },
        ],
      }),
    ).rejects.toMatchObject({ status: 400 });
  });
  it.each([0, -1, Number.NaN, 0.5, 30_000_000])(
    'rejects invalid or unsupported totals: %s',
    async (price) => {
      db.product.findMany.mockResolvedValue([
        { id: 'product', name: 'Camiseta', price },
      ]);
      await expect(
        service.create({ items: [{ productId: 'product', quantity: 1 }] }),
      ).rejects.toMatchObject({ status: 400 });
      expect(db.order.create).not.toHaveBeenCalled();
    },
  );
});

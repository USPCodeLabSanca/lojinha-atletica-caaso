import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';
import type { CreateOrderDto } from './dto/create-order.dto.js';

/** Calcula pedidos usando o catálogo e preserva os valores da compra. */
@Injectable()
export class OrdersService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  /**
   * Grava pedido e itens em uma transação, com nomes e preços congelados.
   * Rejeita produtos repetidos/ausentes e totais inválidos; não altera estoque.
   */
  async create(dto: CreateOrderDto) {
    const ids = dto.items.map((item) => item.productId);
    if (new Set(ids).size !== ids.length) {
      throw new BadRequestException('Duplicate products are not allowed');
    }
    return this.prisma.client.$transaction(async (tx) => {
      const products = await tx.product.findMany({
        where: { id: { in: ids } },
      });
      const items = dto.items.map((item) => {
        const product = products.find(
          (candidate) => candidate.id === item.productId,
        );
        if (!product) throw new NotFoundException('Product not found');
        // O catálogo usa reais em Float; a compra congela o preço em centavos.
        const unitPriceCents = Math.round(product.price * 100);
        if (!Number.isSafeInteger(unitPriceCents) || unitPriceCents < 1) {
          throw new BadRequestException('Product has an invalid price');
        }
        return { ...item, description: product.name, unitPriceCents };
      });
      const totalCents = items.reduce(
        (sum, item) => sum + item.unitPriceCents * item.quantity,
        0,
      );
      // O mínimo é R$ 1,00; o máximo cabe em um Int do PostgreSQL.
      if (
        !Number.isSafeInteger(totalCents) ||
        totalCents < 100 ||
        totalCents > 2_147_483_647
      ) {
        throw new BadRequestException(
          'Order total must be between 100 and 2147483647 cents',
        );
      }
      return tx.order.create({
        data: { totalCents, items: { create: items } },
        include: { items: true },
      });
    });
  }

  /** Inclui o pagamento (ou null), permitindo acompanhar a confirmação da compra. */
  async findOne(id: string) {
    const order = await this.prisma.client.order.findUnique({
      where: { id },
      include: { items: true, payment: true },
    });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }
}

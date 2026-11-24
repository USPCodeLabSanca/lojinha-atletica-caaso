import { ConflictException, Injectable } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';

import { PrismaService } from '../prisma/prisma.service.js';
import type {
  CreateProductData,
  Product,
  UpdateProductData,
} from './product.types.js';
import { ProductsRepository } from './products.repository.js';

type PrismaProduct = {
  id: string;
  name: string;
  description: string | null;
  price: Prisma.Decimal;
  stock: number;
  imageUrl: string | null;
  category: string | null;
  createdAt: Date;
  updatedAt: Date;
};

@Injectable()
export class PrismaProductsRepository extends ProductsRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async findAvailable(): Promise<Product[]> {
    const products = await this.prisma.product.findMany({
      where: { stock: { gt: 0 } },
      orderBy: { createdAt: 'desc' },
    });
    return products.map((product) => this.toProduct(product));
  }

  async findById(id: string): Promise<Product | null> {
    const product = await this.prisma.product.findUnique({ where: { id } });
    return product ? this.toProduct(product) : null;
  }

  async create(data: CreateProductData): Promise<Product> {
    const product = await this.prisma.product.create({
      data: {
        ...data,
        price: new Prisma.Decimal(data.price),
      },
    });
    return this.toProduct(product);
  }

  async update(id: string, data: UpdateProductData): Promise<Product | null> {
    try {
      const product = await this.prisma.product.update({
        where: { id },
        data: {
          ...data,
          ...(data.price === undefined
            ? {}
            : { price: new Prisma.Decimal(data.price) }),
        },
      });
      return this.toProduct(product);
    } catch (error) {
      if (this.isRecordNotFound(error)) {
        return null;
      }
      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.prisma.product.delete({ where: { id } });
      return true;
    } catch (error) {
      if (this.isRecordNotFound(error)) {
        return false;
      }
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        throw new ConflictException(
          'Não é possível excluir um produto que possui pedidos',
        );
      }
      throw error;
    }
  }

  private toProduct(product: PrismaProduct): Product {
    return {
      ...product,
      price: product.price.toNumber(),
    };
  }

  private isRecordNotFound(error: unknown): boolean {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    );
  }
}

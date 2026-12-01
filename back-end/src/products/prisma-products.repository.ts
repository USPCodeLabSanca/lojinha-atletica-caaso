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
  id: number;
  name: string;
  description: string | null;
  price: Prisma.Decimal;
  stock: number;
  image: string | null;
  category: string | null;
  active: boolean;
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
      where: { stock: { gt: 0 }, active: true },
      orderBy: { createdAt: 'desc' },
    });
    return products.map((product) => this.toProduct(product));
  }

  async findById(id: string): Promise<Product | null> {
    const numericId = Number(id);
    if (!Number.isInteger(numericId)) return null;

    const product = await this.prisma.product.findUnique({
      where: { id: numericId },
    });
    return product ? this.toProduct(product) : null;
  }

  async create(data: CreateProductData): Promise<Product> {
    const { imageUrl, price, ...rest } = data;
    const product = await this.prisma.product.create({
      data: {
        ...rest,
        price: new Prisma.Decimal(price),
        ...(imageUrl !== undefined ? { image: imageUrl } : {}),
      },
    });
    return this.toProduct(product);
  }

  async update(id: string, data: UpdateProductData): Promise<Product | null> {
    const numericId = Number(id);
    if (!Number.isInteger(numericId)) return null;

    const { imageUrl, price, ...rest } = data;

    try {
      const product = await this.prisma.product.update({
        where: { id: numericId },
        data: {
          ...rest,
          ...(price !== undefined ? { price: new Prisma.Decimal(price) } : {}),
          ...(imageUrl !== undefined ? { image: imageUrl } : {}),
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
    const numericId = Number(id);
    if (!Number.isInteger(numericId)) return false;

    try {
      await this.prisma.product.delete({ where: { id: numericId } });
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
      id: String(product.id),
      name: product.name,
      description: product.description,
      price: product.price.toNumber(),
      stock: product.stock,
      imageUrl: product.image,
      category: product.category,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  }

  private isRecordNotFound(error: unknown): boolean {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    );
  }
}
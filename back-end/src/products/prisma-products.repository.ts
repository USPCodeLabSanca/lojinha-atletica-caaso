import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProductsRepository } from './products.repository.js';
import type {
  CreateProductData,
  Product,
  UpdateProductData,
} from './product.types.js';

@Injectable()
export class PrismaProductsRepository extends ProductsRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  private toProduct(product: Prisma.ProductGetPayload<object>): Product {
    return {
      ...product,
      price: Number(product.price),
    };
  }

  async findAvailable(): Promise<Product[]> {
    const products = await this.prisma.product.findMany({
      where: {
        stock: {
          gt: 0,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return products.map((product) => this.toProduct(product));
  }

  async findById(id: string): Promise<Product | null> {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      return null;
    }

    return this.toProduct(product);
  }

  async create(data: CreateProductData): Promise<Product> {
    const product = await this.prisma.product.create({
      data,
    });

    return this.toProduct(product);
  }

  async update(
    id: string,
    data: UpdateProductData,
  ): Promise<Product | null> {
    try {
      const product = await this.prisma.product.update({
        where: { id },
        data,
      });

      return this.toProduct(product);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return null;
      }

      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.prisma.product.delete({
        where: { id },
      });

      return true;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return false;
      }

      throw error;
    }
  }
}
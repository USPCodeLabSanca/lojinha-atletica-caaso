import { Injectable, NotFoundException } from '@nestjs/common';

import { CreateProductDto } from './create-product.dto.js';
import type { Product } from './product.types.js';
import { ProductsRepository } from './products.repository.js';
import { UpdateProductDto } from './update-product.dto.js';

@Injectable()
export class ProductsService {
  constructor(private readonly productsRepository: ProductsRepository) {}

  findAvailable(): Promise<Product[]> {
    return this.productsRepository.findAvailable();
  }

  async findById(id: string): Promise<Product> {
    const product = await this.productsRepository.findById(id);
    if (!product) {
      throw new NotFoundException('Produto não encontrado');
    }
    return product;
  }

  create(dto: CreateProductDto): Promise<Product> {
    return this.productsRepository.create(dto);
  }

  async update(id: string, dto: UpdateProductDto): Promise<Product> {
    const product = await this.productsRepository.update(id, dto);
    if (!product) {
      throw new NotFoundException('Produto não encontrado');
    }
    return product;
  }

  async delete(id: string): Promise<void> {
    const deleted = await this.productsRepository.delete(id);
    if (!deleted) {
      throw new NotFoundException('Produto não encontrado');
    }
  }
}

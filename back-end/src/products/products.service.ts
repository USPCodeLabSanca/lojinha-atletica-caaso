import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductsRepository } from './products.repository.js';
import { CreateProductData, UpdateProductData } from './product.types.js';

@Injectable()
export class ProductsService {
  constructor(
    private readonly productsRepository: ProductsRepository,
  ) {}

  async findAvailable() {
    return this.productsRepository.findAvailable();
  }

  async findById(id: string) {
    const product = await this.productsRepository.findById(id);

    if (!product) {
      throw new NotFoundException('Produto não encontrado');
    }

    return product;
  }

  async create(data: CreateProductData) {
    return this.productsRepository.create(data);
  }

  async update(id: string, data: UpdateProductData) {
    await this.findById(id);

    return this.productsRepository.update(id, data);
  }

  async delete(id: string) {
    await this.findById(id);

    return this.productsRepository.delete(id);
  }
}
import type {
  CreateProductData,
  Product,
  UpdateProductData,
} from './product.types.js';

export abstract class ProductsRepository {
  abstract findAvailable(): Promise<Product[]>;

  abstract findById(id: string): Promise<Product | null>;

  abstract create(data: CreateProductData): Promise<Product>;

  abstract update(
    id: string,
    data: UpdateProductData,
  ): Promise<Product | null>;

  abstract delete(id: string): Promise<boolean>;
}
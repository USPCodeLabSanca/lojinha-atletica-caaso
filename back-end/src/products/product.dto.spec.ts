import 'reflect-metadata';
import { describe, it, expect } from 'vitest';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateProductDto } from './create-product.dto.js';
import { UpdateProductDto } from './update-product.dto.js';

describe('CreateProductDto', () => {
  it('deve aceitar dados válidos', async () => {
    const dto = plainToInstance(CreateProductDto, {
      name: 'Camiseta CAASO',
      description: 'Camiseta oficial',
      price: 59.9,
      stock: 5,
      imageUrl: 'camiseta.png',
      category: 'Vestuário',
    });

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
  });

  it('deve rejeitar dados inválidos', async () => {
    const dto = plainToInstance(CreateProductDto, {
      name: 'Camiseta CAASO',
      price: -10,
    });

    const errors = await validate(dto);
    const properties = errors.map((error) => error.property);

    expect(properties).toContain('price');
    expect(properties).toContain('stock');
  });
});

describe('UpdateProductDto', () => {
  it('deve aceitar atualização parcial', async () => {
    const dto = plainToInstance(UpdateProductDto, {
      stock: 10,
    });

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
  });

  it('deve rejeitar estoque negativo', async () => {
    const dto = plainToInstance(UpdateProductDto, {
      stock: -5,
    });

    const errors = await validate(dto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('stock');
  });
});
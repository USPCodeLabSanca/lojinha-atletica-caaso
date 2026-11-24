import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it } from 'vitest';

import { CreateProductDto } from './create-product.dto.js';

describe('CreateProductDto', () => {
  it('rejeita dados inválidos', async () => {
    const dto = plainToInstance(CreateProductDto, {
      name: 'Camiseta',
      price: -1,
      stock: 1.5,
    });

    const errors = await validate(dto);
    expect(errors.map((error) => error.property)).toEqual(
      expect.arrayContaining(['price', 'stock']),
    );
  });
});

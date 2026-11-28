import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it } from 'vitest';

import { CreateOrderDto } from './create-order.dto.js';

describe('CreateOrderDto', () => {
  it('rejeita quantidade inválida', async () => {
    const dto = plainToInstance(CreateOrderDto, {
      items: [{ productId: 'shirt', quantity: 0 }],
    });

    const errors = await validate(dto);
    expect(errors[0]?.children?.[0]?.children?.[0]?.property).toBe('quantity');
  });
});

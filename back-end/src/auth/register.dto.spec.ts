import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it } from 'vitest';

import { RegisterDto } from './register.dto.js';

describe('RegisterDto', () => {
  it('normaliza nome e e-mail sem alterar a senha', async () => {
    const dto = plainToInstance(RegisterDto, {
      name: '  Henrique Sanchez  ',
      email: '  HENRIQUE@EXAMPLE.COM  ',
      password: '  senha-de-teste-123  ',
    });

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
    expect(dto.name).toBe('Henrique Sanchez');
    expect(dto.email).toBe('henrique@example.com');
    expect(dto.password).toBe('  senha-de-teste-123  ');
  });

  it('rejeita nome composto apenas por espaços', async () => {
    const dto = plainToInstance(RegisterDto, {
      name: '   ',
      email: 'henrique@example.com',
      password: 'senha-de-teste-123',
    });

    const errors = await validate(dto);

    expect(errors.some((error) => error.property === 'name')).toBe(true);
  });

  it('rejeita e-mail inválido e senha curta', async () => {
    const dto = plainToInstance(RegisterDto, {
      name: 'Henrique Sanchez',
      email: 'email-invalido',
      password: '123',
    });

    const errors = await validate(dto);
    const invalidFields = errors.map((error) => error.property);

    expect(invalidFields).toContain('email');
    expect(invalidFields).toContain('password');
  });

  it('rejeita ausência dos campos obrigatórios', async () => {
    const dto = plainToInstance(RegisterDto, {});

    const errors = await validate(dto);
    const invalidFields = errors.map((error) => error.property);

    expect(invalidFields).toContain('name');
    expect(invalidFields).toContain('email');
    expect(invalidFields).toContain('password');
  });
});
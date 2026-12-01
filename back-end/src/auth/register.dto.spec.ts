import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it } from 'vitest';

import { RegisterDto } from './register.dto.js';

describe('RegisterDto', () => {
  it('normaliza nome e credential sem alterar a senha', async () => {
    const dto = plainToInstance(RegisterDto, {
      name: '  Henrique Sanchez  ',
      credential: '  fake-google-id-token  ',
      password: '  senha-de-teste-123  ',
    });

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
    expect(dto.name).toBe('Henrique Sanchez');
    expect(dto.credential).toBe('fake-google-id-token');
    expect(dto.password).toBe('  senha-de-teste-123  ');
  });

  it('rejeita nome e credential compostos apenas por espaços', async () => {
    const dto = plainToInstance(RegisterDto, {
      name: '   ',
      credential: '   ',
      password: 'senha-de-teste-123',
    });

    const errors = await validate(dto);
    const invalidFields = errors.map((error) => error.property);

    expect(invalidFields).toContain('name');
    expect(invalidFields).toContain('credential');
  });

  it('rejeita senha curta', async () => {
    const dto = plainToInstance(RegisterDto, {
      name: 'Henrique Sanchez',
      credential: 'fake-google-id-token',
      password: '123',
    });

    const errors = await validate(dto);
    const invalidFields = errors.map((error) => error.property);

    expect(invalidFields).toContain('password');
  });

  it('rejeita ausência dos campos obrigatórios', async () => {
    const dto = plainToInstance(RegisterDto, {});

    const errors = await validate(dto);
    const invalidFields = errors.map((error) => error.property);

    expect(invalidFields).toContain('name');
    expect(invalidFields).toContain('credential');
    expect(invalidFields).toContain('password');
  });
});
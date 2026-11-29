// Teste Cadastro
import { describe, expect, it, vi } from 'vitest';
import * as argon2 from 'argon2';
import { ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service.js';
import { InMemoryUsersRepository } from './in-memory-users.repository.js';

const jwtServiceMock = {
  signAsync: vi.fn().mockResolvedValue('fake-jwt-token'),
} as unknown as JwtService;

describe('AuthService', () => {
  it('rejeita cadastro com e-mail já existente', async () => {
    const repository = new InMemoryUsersRepository();
    const service = new AuthService(repository, jwtServiceMock);

    await service.register({
      name: 'Henrique Sanchez',
      email: 'henrique@example.com',
      password: 'senha-de-teste-123',
    });

    await expect(
      service.register({
        name: 'Outro Usuário',
        email: 'HENRIQUE@example.com',
        password: 'outra-senha-123',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('cadastra o usuário sem expor dados sensíveis', async () => {
    const repository = new InMemoryUsersRepository();
    const service = new AuthService(repository, jwtServiceMock);

    const password = 'senha-de-teste-123';

    const result = await service.register({
      name: 'Henrique Sanchez',
      email: 'henrique@example.com',
      password,
    });

    expect(result).toEqual({
      id: expect.any(Number),
      name: 'Henrique Sanchez',
      email: 'henrique@example.com',
    });

    const savedUser = await repository.findByEmail('henrique@example.com');

    if (!savedUser) {
      throw new Error('Usuário não foi armazenado');
    }

    expect(savedUser.passwordHash).not.toBe(password);

    const validPassword = await argon2.verify(
      savedUser.passwordHash,
      password,
    );

    expect(validPassword).toBe(true);
  });

  it('permite apenas um cadastro simultâneo por e-mail', async () => {
    const repository = new InMemoryUsersRepository();
    const service = new AuthService(repository, jwtServiceMock);

    const data = {
      name: 'Henrique Sanchez',
      email: 'henrique@example.com',
      password: 'senha-de-teste-123',
    };

    const results = await Promise.allSettled([
      service.register(data),
      service.register(data),
    ]);

    const successes = results.filter(
      (result) => result.status === 'fulfilled',
    );

    const failures = results.filter(
      (result) => result.status === 'rejected',
    );

    expect(successes).toHaveLength(1);
    expect(failures).toHaveLength(1);

    for (const failure of failures) {
      if (failure.status === 'rejected') {
        expect(failure.reason).toBeInstanceOf(ConflictException);
      }
    }
  });
});
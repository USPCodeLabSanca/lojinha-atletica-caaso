// Teste Cadastro
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as argon2 from 'argon2';
import { ConflictException, ForbiddenException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service.js';
import { InMemoryUsersRepository } from './in-memory-users.repository.js';

const verifyIdTokenMock = vi.fn();

vi.mock('google-auth-library', () => ({
  OAuth2Client: class {
    verifyIdToken = verifyIdTokenMock;
  },
}));

const jwtServiceMock = {
  signAsync: vi.fn().mockResolvedValue('fake-jwt-token'),
} as unknown as JwtService;

function mockGoogleToken(email: string, hd = 'usp.br') {
  verifyIdTokenMock.mockResolvedValueOnce({
    getPayload: () => ({
      email,
      email_verified: true,
      hd,
      name: 'Henrique Sanchez',
    }),
  });
}

describe('AuthService', () => {
  beforeEach(() => {
    verifyIdTokenMock.mockReset();
  });

  it('rejeita cadastro com e-mail fora do domínio @usp.br', async () => {
    const repository = new InMemoryUsersRepository();
    const service = new AuthService(repository, jwtServiceMock);

    mockGoogleToken('henrique@gmail.com', 'gmail.com');

    await expect(
      service.register({
        credential: 'token-gmail',
        name: 'Henrique Sanchez',
        password: 'senha-de-teste-123',
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('rejeita cadastro com e-mail já existente', async () => {
    const repository = new InMemoryUsersRepository();
    const service = new AuthService(repository, jwtServiceMock);

    mockGoogleToken('henrique@usp.br');
    await service.register({
      credential: 'token-usp-1',
      name: 'Henrique Sanchez',
      password: 'senha-de-teste-123',
    });

    mockGoogleToken('HENRIQUE@usp.br');
    await expect(
      service.register({
        credential: 'token-usp-2',
        name: 'Outro Usuário',
        password: 'outra-senha-123',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('cadastra o usuário sem expor dados sensíveis', async () => {
    const repository = new InMemoryUsersRepository();
    const service = new AuthService(repository, jwtServiceMock);

    const password = 'senha-de-teste-123';
    mockGoogleToken('henrique@usp.br');

    const result = await service.register({
      credential: 'token-usp',
      name: 'Henrique Sanchez',
      password,
    });

    expect(result).toEqual({
      id: expect.any(Number),
      name: 'Henrique Sanchez',
      email: 'henrique@usp.br',
    });

    const savedUser = await repository.findByEmail('henrique@usp.br');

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

    mockGoogleToken('henrique@usp.br');
    mockGoogleToken('henrique@usp.br');

    const data = {
      credential: 'token-usp',
      name: 'Henrique Sanchez',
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
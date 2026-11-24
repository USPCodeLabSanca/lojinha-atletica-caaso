//Teste Cadastro

import { describe, expect, it } from 'vitest';
import * as argon2 from 'argon2';
import { ConflictException } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { InMemoryUsersRepository } from './in-memory-users.repository.js';
import { JwtService } from '@nestjs/jwt';
import { vi } from 'vitest';
import { createHash } from 'node:crypto';
import { EmailService } from './email/email.service.js';

describe('AuthService', () => {
  it('rejeita cadastro com e-mail já existente', async () => {
    const repository = new InMemoryUsersRepository();
    const service = new AuthService(repository,
      { signAsync: vi.fn() } as unknown as JwtService, //Cria um mock do JWT
      { sendPasswordResetEmail: vi.fn() } as unknown as EmailService, //Cria um mock do serviço de e-mail
    );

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
    const service = new AuthService(repository,
      { signAsync: vi.fn() } as unknown as JwtService,
      { sendPasswordResetEmail: vi.fn() } as unknown as EmailService,
    );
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
      emailVerified: false,
    });

    const savedUser = await repository.findByEmail(
      'henrique@example.com',
    );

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
    const service = new AuthService(repository,
      { signAsync: vi.fn() } as unknown as JwtService,
      { sendPasswordResetEmail: vi.fn() } as unknown as EmailService,
    );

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

  //Testa recuperação de senha quando o e-mail não foi cadastrado

  it('retorna mesma mensagem ao fazer uma solicitação para um e-mail que não foi cadastrado', async () => {
    const repository = new InMemoryUsersRepository();
    const service = new AuthService(
      repository,
      { signAsync: vi.fn() } as unknown as JwtService,
      { sendPasswordResetEmail: vi.fn() } as unknown as EmailService,
    );

    const result = await service.forgotPassword({
      email: 'inexistente@usp.br',
    });

    expect(result.message).toBe(
      'Caso exista uma conta vinculada a esse e-mail, enviaremos um link para redefinir sua senha.',
    );
  });

  //Testa recuperação de senha

  it('redefine a senha com token válido e invalida o token', async () => {
    const repository = new InMemoryUsersRepository();
    const service = new AuthService(repository,
      { signAsync: vi.fn() } as unknown as JwtService,
      { sendPasswordResetEmail: vi.fn() } as unknown as EmailService,
    );

    await service.register({
      name: 'Henrique Sanchez',
      email: 'henrique@usp.br',
      password: 'senha-antiga-123',
    });

    const user = await repository.findByEmail('henrique@usp.br');

    if (!user) throw new Error('Usuário não encontrado');

    const token = 'a'.repeat(64);
    const tokenHash = createHash('sha256').update(token).digest('hex');

    await repository.savePasswordResetToken(
      user.id,
      tokenHash,
      new Date(Date.now() + 15 * 60 * 1000),
    );

    await service.resetPassword({
      token,
      newPassword: 'senha-nova-123',
    });

    const updatedUser = await repository.findByEmail('henrique@usp.br');

    if (!updatedUser) throw new Error('Usuário não encontrado');

    expect(await argon2.verify(updatedUser.passwordHash, 'senha-nova-123'),).toBe(true);
    expect(updatedUser.passwordResetTokenHash).toBeNull();
    expect(updatedUser.passwordResetExpiresAt).toBeNull();
  });
});
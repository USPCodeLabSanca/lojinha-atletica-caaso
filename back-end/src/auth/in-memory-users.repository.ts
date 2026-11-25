import {ConflictException, Injectable, NotFoundException,} from '@nestjs/common';

import { UsersRepository } from './users.repository.js';
import type { CreateUserData, User } from './users.repository.js';

@Injectable()
export class InMemoryUsersRepository extends UsersRepository {
  private users: User[] = [];
  private nextId = 1;

  async findByEmail(email: string): Promise<User | null> {
    const user = this.users.find((user) => user.email === email);

    return user ?? null;
  }

  async create(data: CreateUserData): Promise<User> {
    const existingUser = this.users.find(
      (user) => user.email === data.email,
    );

    if (existingUser) {
      throw new ConflictException('E-mail já cadastrado');
    }

    const user: User = {
      ...data,
      id: this.nextId,
      emailVerified: false,
      emailVerificationTokenHash: null,
      emailVerificationExpiresAt: null,
      passwordResetTokenHash: null,
      passwordResetExpiresAt: null,
      role: 'USER',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.users.push(user);
    this.nextId++;

    return user;
  }

  async savePasswordResetToken(
    userId: number,
    tokenHash: string,
    expiresAt: Date,
  ): Promise<void> {
    const user = this.users.find((user) => user.id === userId);

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    user.passwordResetTokenHash = tokenHash;
    user.passwordResetExpiresAt = expiresAt;
  }

  async findByPasswordResetTokenHash(
    tokenHash: string,
  ): Promise<User | null> {
    const user = this.users.find(
      (user) => user.passwordResetTokenHash === tokenHash,
    );

    return user ?? null;
  }

  async updatePasswordAndClearResetToken(
    userId: number,
    passwordHash: string,
  ): Promise<void> {
    const user = this.users.find((user) => user.id === userId);

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    user.passwordHash = passwordHash;
    user.passwordResetTokenHash = null;
    user.passwordResetExpiresAt = null;
  }
}
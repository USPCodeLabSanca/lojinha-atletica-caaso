// Repositório de usuários em memória, aguardando finalização do banco

import { ConflictException, Injectable } from '@nestjs/common';

import { UsersRepository } from './users.repository.js';
import type { CreateUserData, User } from './users.repository.js';

@Injectable()
export class InMemoryUsersRepository extends UsersRepository {
  private users: User[] = [];
  private nextId = 1;

  async findByEmail(email: string): Promise<User | null> {
    const user = this.users.find((user) => user.email === email);

    if (!user) {
      return null;
    }

    return user;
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
      role: 'USER',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.users.push(user);
    this.nextId++;

    return user;
  }
}
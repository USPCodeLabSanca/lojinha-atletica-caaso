//Repositorio de usuarios em memoria, aguardando finalização do banco

import { Injectable } from '@nestjs/common';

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
    const user: User = {
      ...data,
      id: this.nextId,
      emailVerified: false,
    };

    this.users.push(user);
    this.nextId++;

    return user;
  }
}
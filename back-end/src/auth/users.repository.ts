export interface User {
  id: number;
  email: string;
  name: string | null;
  passwordHash: string;
  role: 'USER' | 'ADMIN';
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserData {
  name: string;
  email: string;
  passwordHash: string;
}

export abstract class UsersRepository {
  abstract findByEmail(email: string): Promise<User | null>;

  abstract create(data: CreateUserData): Promise<User>;
}
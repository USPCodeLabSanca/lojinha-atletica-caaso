export interface User {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  emailVerified: boolean;
  emailVerificationTokenHash: string;
  emailVerificationExpiresAt: Date;
  role: 'USER' | 'ADMIN';
}

export interface CreateUserData {
  name: string;
  email: string;
  passwordHash: string;
  emailVerificationTokenHash: string;
  emailVerificationExpiresAt: Date;
}

export abstract class UsersRepository {
  abstract findByEmail(email: string): Promise<User | null>;

  abstract create(data: CreateUserData): Promise<User>;
}
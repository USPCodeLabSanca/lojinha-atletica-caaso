export interface User {
  id: number;
  email: string;
  name: string | null;
  passwordHash: string;
  role: 'USER' | 'ADMIN';
  createdAt: Date;
  updatedAt: Date;

  // Campos adicionais de autenticação
  emailVerified: boolean;
  emailVerificationTokenHash: string | null;
  emailVerificationExpiresAt: Date | null;
  passwordResetTokenHash: string | null;
  passwordResetExpiresAt: Date | null;
}

export interface CreateUserData {
  name: string;
  email: string;
  passwordHash: string;
}

export abstract class UsersRepository {
  abstract findByEmail(email: string): Promise<User | null>;

  abstract create(data: CreateUserData): Promise<User>;

  abstract savePasswordResetToken(
    userId: number,
    tokenHash: string,
    expiresAt: Date,
  ): Promise<void>;

  abstract findByPasswordResetTokenHash(
    tokenHash: string,
  ): Promise<User | null>;

  abstract updatePasswordAndClearResetToken(
    userId: number,
    passwordHash: string,
  ): Promise<void>;
}
export interface User {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  emailVerified: boolean;
  emailVerificationTokenHash: string | null;
  emailVerificationExpiresAt: Date | null;
  passwordResetTokenHash: string | null;
  passwordResetExpiresAt: Date | null;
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

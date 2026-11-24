export interface AuthenticatedUser {
  id: number;
  role: 'USER' | 'ADMIN';
}

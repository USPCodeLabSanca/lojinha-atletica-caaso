import { createContext, useContext } from 'react';
import type { AuthResponse, LoginPayload } from '../services/auth.service';

export type User = AuthResponse['user'];

export interface AuthContextData {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  signIn: (credentials: LoginPayload) => Promise<void>;
  signOut: () => void;
}

export const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export function useAuth() {
  return useContext(AuthContext);
}
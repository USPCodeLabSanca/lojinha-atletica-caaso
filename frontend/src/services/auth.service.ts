import { apiFetch } from './api';

export interface AuthResponse {
  access_token: string;
  user: {
    id: number;
    email: string;
    name: string | null;
    role: 'USER' | 'ADMIN';
  };
}

export interface RegisterResponse {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
}

export interface RegisterPayload {
  email: string;
  password: string;
  name?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterData {
  credential: string;
  name: string;
  password: string;
}

export const authService = {
  register(data: RegisterData) {
    return apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  login(payload: LoginPayload): Promise<AuthResponse> {
    return apiFetch<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
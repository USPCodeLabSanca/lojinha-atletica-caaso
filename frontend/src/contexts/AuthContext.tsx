import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { authService } from '../services/auth.service';
import type { AuthResponse, LoginPayload } from '../services/auth.service';

type User = AuthResponse['user'];

interface AuthContextData {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  signIn: (credentials: LoginPayload) => Promise<void>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem('@caaso:token'),
  );

  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem('@caaso:user');
    return storedUser ? (JSON.parse(storedUser) as User) : null;
  });

  const signIn = async (credentials: LoginPayload) => {
    const { access_token, user: loggedUser } = await authService.login(credentials);

    localStorage.setItem('@caaso:token', access_token);
    localStorage.setItem('@caaso:user', JSON.stringify(loggedUser));

    setToken(access_token);
    setUser(loggedUser);
  };

  const signOut = () => {
    localStorage.removeItem('@caaso:token');
    localStorage.removeItem('@caaso:user');

    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
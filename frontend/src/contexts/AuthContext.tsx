import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { authService } from '../services/auth.service';
import type { LoginPayload } from '../services/auth.service';
import { AuthContext } from '../hooks/useAuth';
import type { User } from '../hooks/useAuth';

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

  const signOut = useCallback(() => {
    localStorage.removeItem('@caaso:token');
    localStorage.removeItem('@caaso:user');

    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => signOut();
    window.addEventListener('caaso:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('caaso:unauthorized', handleUnauthorized);
  }, [signOut]);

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
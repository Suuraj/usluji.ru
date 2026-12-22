import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, setOnUnauthorized, type TelegramAuthRequest } from '@/shared/api';
import { getJson } from '@/shared/lib/storage';
import { getErrorMessage } from '@/shared/lib/errors';
import { AuthContext } from './context';
import type { AuthUser } from './context';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const queryClient = useQueryClient();
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState<AuthUser | null>(() =>
    localStorage.getItem('token') ? getJson<AuthUser>('user') : null,
  );

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  const login = useCallback(async (data: TelegramAuthRequest) => {
    try {
      const response = await api.auth(data);
      const userData: AuthUser = {
        id: response.user_id,
        name: response.name,
        photo_url: response.photo_url ?? null,
      };
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(userData));
      setToken(response.token);
      setUser(userData);
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error, 'Не удалось войти'));
      return false;
    }
  }, []);

  useEffect(() => {
    function syncAccount(event: StorageEvent) {
      if (event.key !== null && event.key !== 'token' && event.key !== 'user')
        return;
      const nextToken = localStorage.getItem('token');
      queryClient.clear();
      setToken(nextToken);
      setUser(nextToken ? getJson<AuthUser>('user') : null);
    }
    window.addEventListener('storage', syncAccount);
    return () => window.removeEventListener('storage', syncAccount);
  }, [queryClient]);

  useEffect(() => {
    setOnUnauthorized(logout);
    return () => setOnUnauthorized();
  }, [logout]);

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

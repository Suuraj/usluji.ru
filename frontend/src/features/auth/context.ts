import { createContext } from 'react';
import type { Profile, TelegramAuthRequest } from '@/shared/api';

export type AuthUser = Pick<Profile, 'id' | 'name' | 'photo_url'>;

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  login: (data: TelegramAuthRequest) => Promise<boolean>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

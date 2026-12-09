import { createContext, useContext } from 'react';
import type { AuthTokens, AuthUser } from '../../../shared/types/auth';

export interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  login: (tokens: AuthTokens, user: AuthUser) => void;
  logout: () => Promise<void>;
  updateUser: (user: AuthUser) => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

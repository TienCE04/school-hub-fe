/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import api from '../services/api';
import {
  clearAuthSession,
  loadAuthSession,
  getRefreshToken,
  AUTH_EXPIRED_EVENT,
  saveAuthSession,
} from '../services/authStorage';
import type { AuthSession, AuthTokens, AuthUser } from '../types/auth';

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  login: (tokens: AuthTokens, user: AuthUser) => void;
  logout: () => Promise<void>;
  updateUser: (user: AuthUser) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<AuthSession | null>(() => loadAuthSession());

  useEffect(() => {
    const handleExpired = () => setSession(null);
    const handleStorageChange = () => setSession(loadAuthSession());

    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const login = useCallback((tokens: AuthTokens, newUser: AuthUser) => {
    saveAuthSession(tokens, newUser);
    setSession({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken, user: newUser });
  }, []);

  const updateUser = useCallback((user: AuthUser) => {
    const current = loadAuthSession();
    if (!current || current.user.id !== user.id) return;
    localStorage.setItem('user', JSON.stringify(user));
    setSession({ ...current, user });
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = getRefreshToken();

    try {
      if (refreshToken) {
        await api.post('/auth/logout', { refreshToken });
      }
    } catch {
      // Local session must still be cleared when the API is unavailable.
    } finally {
      clearAuthSession();
      setSession(null);
    }
  }, []);

  const value = useMemo<AuthContextType>(() => ({
    user: session?.user || null,
    token: session?.accessToken || null,
    login,
    logout,
    updateUser,
  }), [login, logout, updateUser, session]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { AuthSession, AuthTokens, AuthUser } from '../../../shared/types/auth';
import { authApi } from '../api/authApi';
import {
  AUTH_EXPIRED_EVENT,
  clearAuthSession,
  getRefreshToken,
  loadAuthSession,
  saveAuthSession,
  updateStoredUser,
} from '../services/authStorage';
import { AuthContext, type AuthContextType } from './authContext';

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
    setSession({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: newUser,
    });
  }, []);

  const updateUser = useCallback((user: AuthUser) => {
    const current = loadAuthSession();
    if (!current || current.user.id !== user.id) return;
    updateStoredUser(user);
    setSession({ ...current, user });
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = getRefreshToken();

    try {
      if (refreshToken) {
        await authApi.logout(refreshToken);
      }
    } catch {
      // Local session must still be cleared when the API is unavailable.
    } finally {
      clearAuthSession();
      setSession(null);
    }
  }, []);

  const value = useMemo<AuthContextType>(
    () => ({
      user: session?.user || null,
      token: session?.accessToken || null,
      login,
      logout,
      updateUser,
    }),
    [login, logout, updateUser, session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

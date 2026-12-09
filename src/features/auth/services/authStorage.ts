import type { AuthSession, AuthTokens, AuthUser } from '../../../shared/types/auth';

export const ACCESS_TOKEN_KEY = 'token';
export const REFRESH_TOKEN_KEY = 'refreshToken';
export const USER_KEY = 'user';
export const AUTH_EXPIRED_EVENT = 'auth:expired';

const isAuthUser = (value: unknown): value is AuthUser => {
  if (!value || typeof value !== 'object') return false;

  const user = value as Partial<AuthUser>;
  return (
    typeof user.id === 'number' &&
    typeof user.name === 'string' &&
    typeof user.email === 'string' &&
    (user.role === 'ADMIN' || user.role === 'TEACHER' || user.role === 'STUDENT')
  );
};

export const getAccessToken = () => localStorage.getItem(ACCESS_TOKEN_KEY);

export const getRefreshToken = () => localStorage.getItem(REFRESH_TOKEN_KEY);

export const saveAuthSession = (tokens: AuthTokens, user: AuthUser) => {
  localStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const updateAccessToken = (accessToken: string) => {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
};

export const updateRefreshToken = (refreshToken: string) => {
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
};

export const updateStoredUser = (user: AuthUser) => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const clearAuthSession = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export const loadAuthSession = (): AuthSession | null => {
  const accessToken = getAccessToken();
  const storedUser = localStorage.getItem(USER_KEY);

  if (!accessToken || !storedUser) return null;

  try {
    const user: unknown = JSON.parse(storedUser);
    if (!isAuthUser(user)) throw new Error('Invalid stored user');

    return {
      accessToken,
      refreshToken: getRefreshToken(),
      user,
    };
  } catch {
    clearAuthSession();
    return null;
  }
};

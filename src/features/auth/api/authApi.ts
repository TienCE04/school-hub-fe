import httpClient from '../../../shared/api/httpClient';
import type { AuthTokens, AuthUser } from '../../../shared/types/auth';

export interface LoginResponse extends AuthTokens {
  user: AuthUser;
}

export const authApi = {
  login: async (email: string, password: string) => {
    const { data } = await httpClient.post<LoginResponse>('/auth/login', {
      email,
      password,
    });
    return data;
  },

  logout: async (refreshToken: string, accessToken?: string) => {
    await httpClient.post(
      '/auth/logout',
      { refreshToken },
      accessToken ? { headers: { Authorization: `Bearer ${accessToken}` } } : undefined,
    );
  },

  forgotPassword: async (email: string) => {
    await httpClient.post('/auth/forgot-password', { email });
  },

  resetPassword: async (token: string, newPassword: string) => {
    await httpClient.post('/auth/reset-password', { token, newPassword });
  },

  changePassword: async (oldPassword: string, newPassword: string) => {
    await httpClient.post('/auth/change-password', { oldPassword, newPassword });
  },
};

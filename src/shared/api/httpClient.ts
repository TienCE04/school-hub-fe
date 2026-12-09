import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import {
  AUTH_EXPIRED_EVENT,
  clearAuthSession,
  getAccessToken,
  getRefreshToken,
  updateAccessToken,
  updateRefreshToken,
} from '../../features/auth/services/authStorage';

interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
}

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

const baseURL = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || '/api';

const httpClient = axios.create({ baseURL });
const refreshClient = axios.create({ baseURL });

let refreshPromise: Promise<string> | null = null;

const isAuthRequest = (url?: string) =>
  url?.includes('/auth/login') ||
  url?.includes('/auth/refresh') ||
  url?.includes('/auth/logout') ||
  url?.includes('/auth/forgot-password') ||
  url?.includes('/auth/reset-password');

const clearExpiredSession = () => {
  clearAuthSession();
  window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
};

const refreshAccessToken = async (refreshToken: string) => {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post<RefreshResponse>('/auth/refresh', { refreshToken })
      .then(({ data }) => {
        updateAccessToken(data.accessToken);
        updateRefreshToken(data.refreshToken);
        return data.accessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

httpClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isAuthRequest(originalRequest.url)
    ) {
      return Promise.reject(error);
    }

    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      clearExpiredSession();
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const accessToken = await refreshAccessToken(refreshToken);
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      return httpClient(originalRequest);
    } catch (refreshError) {
      clearExpiredSession();
      return Promise.reject(refreshError);
    }
  },
);

export default httpClient;

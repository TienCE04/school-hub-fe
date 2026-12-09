import httpClient from '../../../shared/api/httpClient';
import type { AuthUser, Role } from '../../../shared/types/auth';
import type { CreateUserPayload, UpdateUserPayload, UsersResponse } from '../types';

export interface ListUsersParams {
  page: number;
  limit: number;
  search?: string;
  role?: Role | '';
}

export const usersApi = {
  list: async ({ page, limit, search, role }: ListUsersParams) => {
    const { data } = await httpClient.get<UsersResponse>('/users', {
      params: {
        page,
        limit,
        search: search || undefined,
        role: role || undefined,
      },
    });
    return data;
  },

  create: async (payload: CreateUserPayload) => {
    await httpClient.post('/users', payload);
  },

  update: async (userId: number, payload: UpdateUserPayload) => {
    await httpClient.put(`/users/${userId}`, payload);
  },

  remove: async (userId: number) => {
    await httpClient.delete(`/users/${userId}`);
  },

  resetPassword: async (userId: number, newPassword: string) => {
    await httpClient.post(`/users/${userId}/reset-password`, { newPassword });
  },

  searchStudents: async (search: string, limit = 15) => {
    const { data } = await httpClient.get<{ users: (AuthUser & { studentCode?: string | null })[] }>(
      '/users',
      {
        params: { role: 'STUDENT', search, limit },
      },
    );
    return data.users || [];
  },

  // The API caps each page at 100; a teacher beyond page one must stay selectable.
  loadTeacherDirectory: async () => {
    const users: AuthUser[] = [];
    let page = 1;
    let totalPages: number;
    do {
      const { data } = await httpClient.get<{ users: AuthUser[]; totalPages: number }>('/users', {
        params: { role: 'TEACHER', limit: 100, page },
      });
      users.push(...data.users);
      totalPages = data.totalPages;
      page += 1;
    } while (page <= totalPages);
    return users;
  },
};

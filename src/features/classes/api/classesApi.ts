import httpClient from '../../../shared/api/httpClient';
import type {
  CandidateUsersResponse,
  ClassesResponse,
  ClassItem,
  CreateClassPayload,
  MemberPageResponse,
  UpdateClassPayload,
} from '../types';

export const classesApi = {
  listAdmin: async (page: number, limit: number, search?: string) => {
    const { data } = await httpClient.get<ClassesResponse>('/classes/admin/all', {
      params: { page, limit, search: search || undefined },
    });
    return data;
  },

  listTeacher: async () => {
    const { data } = await httpClient.get<ClassItem[]>('/classes');
    return data || [];
  },

  create: async (payload: CreateClassPayload) => {
    await httpClient.post('/classes', payload);
  },

  update: async (classId: number, payload: UpdateClassPayload) => {
    await httpClient.put(`/classes/${classId}`, payload);
  },

  remove: async (classId: number) => {
    await httpClient.delete(`/classes/${classId}`);
  },

  getMembersPage: async (classId: number, page: number, limit: number, search?: string) => {
    const { data } = await httpClient.get<MemberPageResponse>(
      `/classes/${classId}/members/manage`,
      {
        params: { page, limit, search: search || undefined },
      },
    );
    return data;
  },

  searchCandidates: async (classId: number, search: string) => {
    const { data } = await httpClient.get<CandidateUsersResponse>(
      `/classes/${classId}/members/candidates`,
      { params: { search } },
    );
    return data.users || [];
  },

  manageMember: async (classId: number, action: 'add' | 'remove', userId: number) => {
    const { data } = await httpClient.post<{ addedCount: number }>(
      `/classes/${classId}/members/manage`,
      { action, userId },
    );
    return data;
  },
};

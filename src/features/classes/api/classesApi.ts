import httpClient from '../../../shared/api/httpClient';
import type {
  ClassesResponse,
  ClassItem,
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

  update: async (classId: number, payload: UpdateClassPayload) => {
    await httpClient.put(`/classes/${classId}`, payload);
  },

  remove: async (classId: number) => {
    await httpClient.delete(`/classes/${classId}`);
  },
};

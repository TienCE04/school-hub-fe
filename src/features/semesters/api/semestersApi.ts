import httpClient from '../../../shared/api/httpClient';
import type { Semester, SemesterPayload, WeekRange } from '../types';

export const semestersApi = {
  list: async () => {
    const { data } = await httpClient.get<Semester[]>('/schedule');
    return data || [];
  },

  getWeekRanges: async (semesterId: number) => {
    const { data } = await httpClient.get<{ weekRanges?: WeekRange[] }>('/schedule/my', {
      params: { semesterId },
    });
    return data.weekRanges;
  },

  create: async (payload: SemesterPayload) => {
    await httpClient.post('/schedule', payload);
  },

  update: async (semesterId: number, payload: SemesterPayload) => {
    await httpClient.put(`/schedule/semesters/${semesterId}`, payload);
  },

  remove: async (semesterId: number) => {
    await httpClient.delete(`/schedule/semesters/${semesterId}`);
  },
};

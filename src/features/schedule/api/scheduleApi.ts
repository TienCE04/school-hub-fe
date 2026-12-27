import httpClient from '../../../shared/api/httpClient';
import type { Semester } from '../types';

export const scheduleApi = {
  listSemesters: async () => {
    const { data } = await httpClient.get<Semester[]>('/schedule');
    return data;
  },

  getMySchedule: async (semesterId: number) => {
    const { data } = await httpClient.get<Semester>('/schedule/my', {
      params: { semesterId },
    });
    return data;
  },
};

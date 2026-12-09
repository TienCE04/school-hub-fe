import httpClient from '../../../shared/api/httpClient';
import type { Semester } from '../types';

export interface ScheduledClassPayload {
  name: string;
  description: string;
  code: string;
  semesterId: number;
}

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

  createClassFromSchedule: async (payload: ScheduledClassPayload) => {
    await httpClient.post('/classes', payload);
  },
};

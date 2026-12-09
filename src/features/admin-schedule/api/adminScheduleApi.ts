import httpClient from '../../../shared/api/httpClient';
import type { ImportRow, Subject, SubjectPayload } from '../types';

export const adminScheduleApi = {
  listSubjects: async (semesterId: number) => {
    const { data } = await httpClient.get<Subject[]>(
      `/schedule/semesters/${semesterId}/subjects`,
    );
    return data || [];
  },

  createSubject: async (semesterId: number, payload: SubjectPayload) => {
    await httpClient.post(`/schedule/${semesterId}/subjects`, payload);
  },

  updateSubject: async (subjectId: number, payload: SubjectPayload) => {
    await httpClient.put(`/schedule/subjects/${subjectId}`, payload);
  },

  deleteSubject: async (subjectId: number) => {
    await httpClient.delete(`/schedule/subjects/${subjectId}`);
  },

  importRows: async (semesterId: number, rows: ImportRow[]) => {
    const { data } = await httpClient.post<{ message: string }>(
      `/schedule/semesters/${semesterId}/import`,
      { rows },
    );
    return data.message;
  },
};

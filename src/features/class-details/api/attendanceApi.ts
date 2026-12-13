import httpClient from '../../../shared/api/httpClient';
import type {
  AttendanceSession,
  AttendanceStatus,
  ClassStats,
  EditableStatus,
  SessionRecords,
  StudentHistoryRecord,
} from '../types/attendance';

export interface SessionRecordsQuery {
  page: number;
  limit: number;
  status?: AttendanceStatus | '';
  studentId?: string;
}

export interface UpdateStatusPayload {
  status: EditableStatus;
  note: string;
  expectedStatus: AttendanceStatus;
  expectedUpdatedAt: string;
}

export const attendanceApi = {
  getClassOverview: async (classId: number) => {
    const [sessionsResponse, statsResponse] = await Promise.all([
      httpClient.get<AttendanceSession[]>(`/attendance/classes/${classId}/sessions`),
      httpClient.get<ClassStats>(`/attendance/classes/${classId}/students`),
    ]);
    return {
      sessions: sessionsResponse.data,
      stats: statsResponse.data,
    };
  },

  getSessionRecords: async (sessionId: number, query: SessionRecordsQuery) => {
    const { data } = await httpClient.get<SessionRecords>(
      `/attendance/sessions/${sessionId}/records`,
      {
        params: {
          page: query.page,
          limit: query.limit,
          status: query.status || undefined,
          studentId: query.studentId || undefined,
        },
      },
    );
    return data;
  },

  getAllSessionRecords: async (sessionId: number) => {
    const allRecords = [];
    let page = 1;

    while (true) {
      const response = await attendanceApi.getSessionRecords(sessionId, {
        page,
        limit: 100,
      });
      allRecords.push(...response.records);
      if (page >= Math.max(1, response.totalPages)) {
        break;
      }
      page += 1;
    }

    return allRecords;
  },

  updateRecordStatus: async (recordId: number, payload: UpdateStatusPayload) => {
    await httpClient.patch(`/attendance/records/${recordId}/status`, payload);
  },

  getStudentHistory: async (classId: number, studentId: number) => {
    const { data } = await httpClient.get<{ records: StudentHistoryRecord[] }>(
      `/attendance/classes/${classId}/students/${studentId}/records`,
    );
    return data.records;
  },
};

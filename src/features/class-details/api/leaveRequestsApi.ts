import httpClient from '../../../shared/api/httpClient';
import type { LeaveRequest, LeaveRequestStats } from '../types/classDetails';

export const leaveRequestsApi = {
  getClassLeaveData: async (classId: string) => {
    const [requestsResponse, statsResponse] = await Promise.all([
      httpClient.get<LeaveRequest[]>(`/leave-requests/class/${classId}`),
      httpClient.get<LeaveRequestStats>(`/leave-requests/statistics/class/${classId}`),
    ]);
    return {
      requests: requestsResponse.data || [],
      stats: statsResponse.data || null,
    };
  },

  updateStatus: async (id: number, status: 'APPROVED' | 'REJECTED') => {
    await httpClient.patch(`/leave-requests/${id}/status`, { status });
  },
};

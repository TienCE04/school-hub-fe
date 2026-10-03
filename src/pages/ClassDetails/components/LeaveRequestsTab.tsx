import { useCallback, useEffect, useState } from 'react';
import api from '../../../services/api';
import { getApiErrorMessage } from '../../../utils/apiError';
import type { LeaveRequest, LeaveRequestStats as LeaveStats } from '../types';
import LeaveRequestStats from './leave/LeaveRequestStats';
import LeaveRequestsTable from './leave/LeaveRequestsTable';

interface LeaveRequestsTabProps { classId: string; }

const LeaveRequestsTab = ({ classId }: LeaveRequestsTabProps) => {
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [stats, setStats] = useState<LeaveStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [requestsResponse, statsResponse] = await Promise.all([api.get<LeaveRequest[]>(`/leave-requests/class/${classId}`), api.get<LeaveStats>(`/leave-requests/statistics/class/${classId}`)]);
      setRequests(requestsResponse.data || []);
      setStats(statsResponse.data || null);
    } catch (error) {
      console.error('Error fetching leave requests:', error);
      window.alert(getApiErrorMessage(error, 'Không thể tải danh sách xin nghỉ.'));
    } finally { setLoading(false); }
  }, [classId]);

  // Loading is tied to the route parameter and intentionally starts after it changes.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { if (classId) void fetchData(); }, [classId, fetchData]);

  const handleStatusChange = async (id: number, status: 'APPROVED' | 'REJECTED') => {
    try {
      await api.patch(`/leave-requests/${id}/status`, { status });
      await fetchData();
    } catch (error) {
      console.error('Error updating status:', error);
      window.alert(getApiErrorMessage(error, 'Cập nhật trạng thái thất bại.'));
    }
  };

  if (loading) return <div className="page-loading">Đang tải danh sách xin nghỉ...</div>;
  return <div className="leave-requests-tab">{stats && <LeaveRequestStats stats={stats} />}<LeaveRequestsTable requests={requests} onStatusChange={handleStatusChange} /></div>;
};

export default LeaveRequestsTab;

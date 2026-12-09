import { useEffect, useState } from 'react';
import { getApiErrorMessage } from '../../../../shared/api/apiError';
import { leaveRequestsApi } from '../../api/leaveRequestsApi';
import type {
  LeaveRequest,
  LeaveRequestStats as LeaveStats,
} from '../../types/classDetails';
import LeaveRequestStats from './LeaveRequestStats';
import LeaveRequestsTable from './LeaveRequestsTable';

interface LeaveRequestsTabProps {
  classId: string;
}

const LeaveRequestsTab = ({ classId }: LeaveRequestsTabProps) => {
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [stats, setStats] = useState<LeaveStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!classId) return;
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const data = await leaveRequestsApi.getClassLeaveData(classId);
        if (!active) return;
        setRequests(data.requests);
        setStats(data.stats);
      } catch (requestError) {
        if (active) {
          window.alert(
            getApiErrorMessage(requestError, 'Không thể tải danh sách xin nghỉ.'),
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [classId, version]);

  const handleStatusChange = async (
    id: number,
    status: 'APPROVED' | 'REJECTED',
  ) => {
    try {
      await leaveRequestsApi.updateStatus(id, status);
      setVersion((value) => value + 1);
    } catch (requestError) {
      window.alert(
        getApiErrorMessage(requestError, 'Cập nhật trạng thái thất bại.'),
      );
    }
  };

  if (loading) {
    return <div className="page-loading">Đang tải danh sách xin nghỉ...</div>;
  }

  return (
    <div className="leave-requests-tab">
      {stats && <LeaveRequestStats stats={stats} />}
      <LeaveRequestsTable
        requests={requests}
        onStatusChange={(id, status) => void handleStatusChange(id, status)}
      />
    </div>
  );
};

export default LeaveRequestsTab;

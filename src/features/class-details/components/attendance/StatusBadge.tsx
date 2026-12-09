import type { AttendanceStatus } from '../../types/attendance';
import { statusLabels } from '../../utils/attendanceUtils';

const StatusBadge = ({ status }: { status: AttendanceStatus }) => (
  <span className={`attendance-badge status-${status.toLowerCase()}`}>
    {statusLabels[status] || status}
  </span>
);

export default StatusBadge;

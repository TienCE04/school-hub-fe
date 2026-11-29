import { statusLabels } from './utils';
import type { AttendanceStatus } from './types';
const StatusBadge = ({ status }: { status: AttendanceStatus }) => <span className={`attendance-badge status-${status.toLowerCase()}`}>{statusLabels[status] || status}</span>;
export default StatusBadge;

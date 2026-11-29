import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import api from '../../../services/api';
import { formatDate, formatTime } from '../../../utils/vietnamDate';
import { getApiErrorMessage } from '../../../utils/apiError';
import StatusBadge from './StatusBadge';
import type { AttendanceSession, StudentHistoryRecord, StudentStats } from './types';

interface Props { classId: number; student: StudentStats; sessions: AttendanceSession[]; onClose: () => void; onSession: (id: number, studentId: string) => void }
const StudentHistoryModal = ({ classId, student, sessions, onClose, onSession }: Props) => {
  const [records, setRecords] = useState<StudentHistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    void api.get<{ records: StudentHistoryRecord[] }>(`/attendance/classes/${classId}/students/${student.studentId}/records`)
      .then(({ data }) => { if (active) setRecords(data.records); })
      .catch((error) => { if (active) setError(getApiErrorMessage(error, 'Không thể tải lịch sử điểm danh.')); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [classId, student.studentId]);
  return <div className="modal-overlay"><section className="modal-content glass attendance-history-modal" role="dialog" aria-modal="true" aria-labelledby="history-title">
    <button className="modal-close" onClick={onClose} aria-label="Đóng"><X size={20} /></button>
    <p className="section-eyebrow">LỊCH SỬ ĐIỂM DANH</p><h3 id="history-title">{student.studentName}</h3><p className="modal-description">{student.studentCode}</p>
    {error && <p className="error-text" role="alert">{error}</p>}
    {loading ? <p role="status">Đang tải lịch sử...</p> : <div className="table-container"><table><thead><tr><th>Buổi học</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>
      {records.map((record) => <tr key={record.recordId}><td>{formatDate(record.attendanceDate)}<small className="cell-secondary">{record.startsAt ? formatTime(record.startsAt) : 'Mở thủ công'}</small></td><td><StatusBadge status={record.status} /></td><td><button className="btn-secondary" disabled={!sessions.some((session) => session.sessionId === record.sessionId && session.canManage !== false)} onClick={() => onSession(record.sessionId, String(student.studentId))}>Xem phiên</button></td></tr>)}
      {!records.length && <tr><td colSpan={3} className="empty-cell">Chưa có bản ghi điểm danh.</td></tr>}
    </tbody></table></div>}
  </section></div>;
};
export default StudentHistoryModal;

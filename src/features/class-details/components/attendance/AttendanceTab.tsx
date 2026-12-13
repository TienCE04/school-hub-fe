import { useMemo, useState } from 'react';
import { CheckCheck, ClipboardCheck, Download, Pencil, RefreshCw } from 'lucide-react';
import { getApiErrorMessage } from '../../../../shared/api/apiError';
import Pagination from '../../../../shared/components/Pagination';
import { formatDate, formatTime } from '../../../../shared/utils/vietnamDate';
import { downloadXlsx } from '../../../../shared/utils/xlsxExport';
import { attendanceApi } from '../../api/attendanceApi';
import { useClassAttendance } from '../../hooks/useClassAttendance';
import type {
  AttendanceRecord,
  AttendanceStatus,
  StudentStats,
} from '../../types/attendance';
import {
  attendanceExportFilename,
  buildAttendanceExportSheets,
} from '../../utils/attendanceExport';
import {
  searchKey,
  sessionLabels,
  statusLabels,
} from '../../utils/attendanceUtils';
import EditStatusModal from './EditStatusModal';
import StatusBadge from './StatusBadge';
import StudentHistoryModal from './StudentHistoryModal';

const STATUS_KEYS = Object.keys(statusLabels) as AttendanceStatus[];

interface AttendanceTabProps {
  classId: number;
  classCode: string;
  className: string;
}

const AttendanceTab = ({ classId, classCode, className }: AttendanceTabProps) => {
  const data = useClassAttendance(classId);
  const [view, setView] = useState<'sessions' | 'students'>('sessions');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<AttendanceRecord | null>(null);
  const [history, setHistory] = useState<StudentStats | null>(null);
  const [notice, setNotice] = useState('');
  const [exporting, setExporting] = useState(false);

  const selected = useMemo(
    () => data.sessions.find((session) => session.sessionId === data.sessionId),
    [data.sessions, data.sessionId],
  );

  const canEdit =
    data.records?.session.canEdit ??
    (!!selected?.config?.allowManualReview &&
      ['ACTIVE', 'ENDED'].includes(data.records?.session.status || ''));

  const students = useMemo(() => {
    const normalizedQuery = searchKey(query.trim());
    if (!normalizedQuery) return data.stats.students;
    return data.stats.students.filter((student) =>
      searchKey(`${student.studentName} ${student.studentCode}`).includes(
        normalizedQuery,
      ),
    );
  }, [data.stats.students, query]);

  const handleExportExcel = async () => {
    if (exporting) return;
    setExporting(true);
    setNotice('');
    try {
      const selectedSessionRecords =
        selected && selected.canManage !== false
          ? await attendanceApi.getAllSessionRecords(selected.sessionId)
          : undefined;
      const sheets = buildAttendanceExportSheets({
        classCode,
        className,
        sessions: data.sessions,
        students: data.stats.students,
        selectedSession: selected && selected.canManage !== false ? selected : null,
        selectedSessionRecords,
      });
      downloadXlsx(attendanceExportFilename(classCode), sheets);
      setNotice('Đã xuất file Excel điểm danh.');
    } catch (requestError) {
      window.alert(
        getApiErrorMessage(requestError, 'Không thể xuất file Excel điểm danh.'),
      );
    } finally {
      setExporting(false);
    }
  };

  if (data.loading && !data.sessions.length && !data.stats.students.length) {
    return (
      <div className="card glass" role="status">
        Đang tải điểm danh...
      </div>
    );
  }

  if (data.error && !data.sessions.length && !data.stats.students.length) {
    return (
      <div className="card glass state-card">
        <h3>Chưa tải được điểm danh</h3>
        <p role="alert">{data.error}</p>
        <button className="btn-secondary" onClick={data.reload}>
          Thử lại
        </button>
      </div>
    );
  }

  return (
    <section className="attendance-workspace" aria-label="Thống kê điểm danh">
      <div className="flex-between page-heading">
        <div>
          <p className="section-eyebrow">THEO DÕI LỚP HỌC</p>
          <h3>Điểm danh &amp; chuyên cần</h3>
          <p className="member-hint">Theo từng phiên học và từng sinh viên.</p>
        </div>
        <div className="button-row">
          <button
            className="btn-primary icon-button"
            disabled={
              data.loading ||
              exporting ||
              (!data.sessions.length && !data.stats.students.length)
            }
            onClick={() => void handleExportExcel()}
          >
            <Download size={16} /> {exporting ? 'Đang xuất...' : 'Xuất Excel'}
          </button>
          <button
            className="btn-secondary icon-button"
            disabled={data.loading || exporting}
            onClick={data.reload}
          >
            <RefreshCw size={16} /> Làm mới
          </button>
        </div>
      </div>

      {notice && (
        <div className="attendance-notice" role="status">
          <CheckCheck size={18} />
          {notice}
        </div>
      )}

      {data.error && (
        <p className="error-text" role="alert">
          Chưa làm mới được số liệu: {data.error}
        </p>
      )}

      <div className="attendance-view-switch" aria-label="Chế độ thống kê">
        <button
          className={view === 'sessions' ? 'active' : ''}
          onClick={() => setView('sessions')}
        >
          Theo phiên học
        </button>
        <button
          className={view === 'students' ? 'active' : ''}
          onClick={() => setView('students')}
        >
          Theo sinh viên
        </button>
      </div>

      {view === 'sessions' ? (
        <div className="attendance-session-layout">
          <aside className="attendance-session-list">
            <div className="attendance-panel-title">
              <h4>Các phiên điểm danh</h4>
              <span>{data.sessions.length}</span>
            </div>
            {!data.sessions.length && (
              <p className="member-hint">Lớp chưa có phiên điểm danh.</p>
            )}
            {data.sessions.map((session) => (
              <button
                key={session.sessionId}
                className={`attendance-session-item ${
                  session.sessionId === data.sessionId ? 'selected' : ''
                }`}
                disabled={session.canManage === false}
                onClick={() => data.selectSession(session.sessionId)}
                aria-pressed={session.sessionId === data.sessionId}
              >
                <span className="session-date">
                  {formatDate(session.attendanceDate)}
                </span>
                <span
                  className={`attendance-session-status session-${session.status.toLowerCase()}`}
                >
                  {sessionLabels[session.status]}
                </span>
                <strong>{session.subjectName}</strong>
                <span>
                  {session.startsAt ? formatTime(session.startsAt) : 'Mở thủ công'}{' '}
                  · {session.countCheckIn}/{session.participantCount} đã điểm danh
                </span>
                {session.canManage === false && (
                  <small>Giảng viên khác phụ trách</small>
                )}
              </button>
            ))}
          </aside>

          <section className="card glass attendance-record-panel">
            {selected ? (
              <>
                <div className="flex-between table-heading">
                  <div>
                    <h3>Điểm danh ngày {formatDate(selected.attendanceDate)}</h3>
                    <p className="member-hint">
                      {selected.subjectName} · {sessionLabels[selected.status]}
                    </p>
                  </div>
                  <span className="badge">
                    {data.records?.total ?? '—'} bản ghi
                  </span>
                </div>

                <div className="attendance-filters">
                  <div>
                    <label htmlFor="attendance-filter-status">Trạng thái</label>
                    <select
                      id="attendance-filter-status"
                      className="form-control"
                      value={data.status}
                      onChange={(event) =>
                        data.filterStatus(
                          event.target.value as AttendanceStatus | '',
                        )
                      }
                    >
                      <option value="">Tất cả trạng thái</option>
                      {STATUS_KEYS.map((status) => (
                        <option key={status} value={status}>
                          {statusLabels[status]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="attendance-filter-student">Sinh viên</label>
                    <select
                      id="attendance-filter-student"
                      className="form-control"
                      value={data.studentId}
                      onChange={(event) => data.filterStudent(event.target.value)}
                    >
                      <option value="">Tất cả sinh viên</option>
                      {data.stats.students.map((student) => (
                        <option key={student.studentId} value={student.studentId}>
                          {student.studentCode} · {student.studentName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {data.recordsError ? (
                  <div className="attendance-panel-state">
                    <p className="error-text" role="alert">
                      {data.recordsError}
                    </p>
                    <button
                      className="btn-secondary"
                      onClick={data.reloadRecords}
                    >
                      Tải lại bảng điểm danh
                    </button>
                  </div>
                ) : data.recordsLoading ? (
                  <p className="attendance-panel-state" role="status">
                    Đang tải bản ghi...
                  </p>
                ) : (
                  <>
                    {data.records && !canEdit && (
                      <p className="member-hint attendance-readonly">
                        {selected.config?.allowManualReview === false
                          ? 'Phiên này không cho phép chỉnh sửa thủ công.'
                          : 'Có thể chỉnh sửa khi phiên đã bắt đầu hoặc đã kết thúc.'}
                      </p>
                    )}
                    <div className="table-container">
                      <table>
                        <thead>
                          <tr>
                            <th>Sinh viên</th>
                            <th>Trạng thái</th>
                            <th>Ghi nhận</th>
                            <th>Chỉnh sửa gần nhất</th>
                            <th></th>
                          </tr>
                        </thead>
                        <tbody>
                          {data.records?.records.map((record) => (
                            <tr key={record.recordId}>
                              <td>
                                <strong>{record.studentName}</strong>
                                <small className="cell-secondary">
                                  {record.studentCode || `#${record.studentId}`}
                                </small>
                              </td>
                              <td>
                                <StatusBadge status={record.status} />
                              </td>
                              <td>
                                {record.checkedInAt
                                  ? `${formatDate(record.checkedInAt)} ${formatTime(record.checkedInAt)}`
                                  : '—'}
                                <small className="cell-secondary">
                                  {record.source === 'MANUAL'
                                    ? 'Thủ công'
                                    : 'Ứng dụng'}
                                </small>
                              </td>
                              <td>
                                {record.reviewNote || '—'}
                                {record.reviewedAt && (
                                  <small className="cell-secondary">
                                    {record.reviewedBy
                                      ? `${record.reviewedBy} · `
                                      : ''}
                                    {formatDate(record.reviewedAt)}{' '}
                                    {formatTime(record.reviewedAt)}
                                  </small>
                                )}
                              </td>
                              <td>
                                <button
                                  className="btn-secondary icon-button"
                                  disabled={!canEdit || !record.updatedAt}
                                  onClick={() => setEditing(record)}
                                  aria-label={`Đổi trạng thái của ${record.studentName}`}
                                >
                                  <Pencil size={14} /> Sửa
                                </button>
                              </td>
                            </tr>
                          ))}
                          {!data.records?.records.length && (
                            <tr>
                              <td colSpan={5} className="empty-cell">
                                Không có bản ghi phù hợp.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                    {data.records && (
                      <Pagination
                        page={data.records.page}
                        totalPages={data.records.totalPages}
                        onPageChange={data.setPage}
                      />
                    )}
                  </>
                )}
              </>
            ) : (
              <div className="attendance-panel-state">
                <ClipboardCheck size={32} />
                <p>Chọn một phiên để xem bảng điểm danh.</p>
              </div>
            )}
          </section>
        </div>
      ) : (
        <section className="card glass">
          <div className="flex-between table-heading">
            <h3>Thống kê theo sinh viên</h3>
          </div>
          <div className="form-group">
            <label htmlFor="attendance-student-search">Tìm sinh viên</label>
            <input
              id="attendance-student-search"
              className="form-control"
              placeholder="Tên hoặc mã sinh viên..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Sinh viên</th>
                  <th>Có mặt / tổng buổi</th>
                  <th>Có phép</th>
                  <th>Đi muộn</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.studentId}>
                    <td>
                      <strong>{student.studentName}</strong>
                      <small className="cell-secondary">
                        {student.studentCode}
                      </small>
                    </td>
                    <td>
                      {student.statusCounts
                        ? `${student.statusCounts.PRESENT}/${student.totalSessions}`
                        : '—'}
                    </td>
                    <td>{student.statusCounts?.EXCUSED ?? '—'}</td>
                    <td>{student.statusCounts?.LATE ?? '—'}</td>
                    <td>
                      <button
                        className="btn-secondary"
                        onClick={() => setHistory(student)}
                      >
                        Lịch sử
                      </button>
                    </td>
                  </tr>
                ))}
                {!students.length && (
                  <tr>
                    <td colSpan={5} className="empty-cell">
                      Không tìm thấy sinh viên.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {editing && (
        <EditStatusModal
          record={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            setNotice('Đã cập nhật trạng thái điểm danh.');
            data.reload();
          }}
          onReload={() => {
            setEditing(null);
            data.reload();
          }}
        />
      )}

      {history && (
        <StudentHistoryModal
          classId={classId}
          student={history}
          sessions={data.sessions}
          onClose={() => setHistory(null)}
          onSession={(id, student) => {
            setHistory(null);
            setView('sessions');
            data.selectSession(id, student);
          }}
        />
      )}
    </section>
  );
};

export default AttendanceTab;

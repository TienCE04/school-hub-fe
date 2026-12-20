import type { WeekRange } from '../../../shared/types/common';
import {
  formatDate,
  formatTime,
  timeInput,
} from '../../../shared/utils/vietnamDate';
import type { Subject } from '../types';
import { formatWeekRanges, resolveSubjectPeriod } from '../utils';

interface SubjectsTableProps {
  subjects: Subject[];
  semesterWeekRanges?: WeekRange[];
  loading: boolean;
  onEdit: (subject: Subject) => void;
  onDelete: (subject: Subject) => void;
}

const SubjectsTable = ({
  subjects,
  semesterWeekRanges,
  loading,
  onEdit,
  onDelete,
}: SubjectsTableProps) => (
  <div className="card glass">
    <div className="flex-between table-heading">
      <div>
        <h3>Lịch học trong học kỳ</h3>
        <p>{subjects.length} môn/lớp đã tạo</p>
      </div>
    </div>
    {loading ? (
      <p>Đang tải...</p>
    ) : (
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Môn học</th>
              <th>Lớp</th>
              <th>Phòng</th>
              <th>Thời gian</th>
              <th>Tuần học</th>
              <th>Giảng viên</th>
              <th>Sinh viên</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {subjects.map((subject) => (
              <tr key={subject.id}>
                <td>
                  <strong>{subject.subjectCode}</strong>
                  <br />
                  {subject.title}
                </td>
                <td>{subject.classCode}</td>
                <td>{subject.location}</td>
                <td>
                  {formatDate(subject.startDate)}
                  <br />
                  {formatTime(subject.startTime)} – {formatTime(subject.endTime)}
                  <br />
                  <span className="badge">
                    {
                      resolveSubjectPeriod(
                        timeInput(subject.startTime),
                        timeInput(subject.endTime),
                      ).label
                    }
                  </span>
                </td>
                <td>
                  {subject.weekRanges
                    ? formatWeekRanges(subject.weekRanges)
                    : `Theo kỳ (${formatWeekRanges(semesterWeekRanges) || '—'})`}
                </td>
                <td>{subject.teacher?.name || 'Chưa gán'}</td>
                <td>
                  <span className="badge">{subject.students?.length || 0}</span>
                </td>
                <td>
                  <div className="button-row">
                    <button
                      className="btn-secondary"
                      onClick={() => onEdit(subject)}
                    >
                      Sửa
                    </button>
                    <button
                      className="btn-secondary btn-danger"
                      onClick={() => onDelete(subject)}
                    >
                      Xóa
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {subjects.length === 0 && (
              <tr>
                <td colSpan={8} className="empty-cell">
                  Chưa có lịch học trong học kỳ.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    )}
  </div>
);

export default SubjectsTable;

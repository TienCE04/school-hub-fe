import { formatDate } from '../../../shared/utils/vietnamDate';
import type { Semester } from '../types';

interface SemestersTableProps {
  semesters: Semester[];
  onSubjects: (semester: Semester) => void;
  onEdit: (semester: Semester) => void;
  onDelete: (semester: Semester) => void;
}

const SemestersTable = ({
  semesters,
  onSubjects,
  onEdit,
  onDelete,
}: SemestersTableProps) => (
  <div className="table-container">
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Tên học kỳ</th>
          <th>Bắt đầu</th>
          <th>Kết thúc</th>
          <th>Số tuần</th>
          <th>Số môn</th>
          <th>Thao tác</th>
        </tr>
      </thead>
      <tbody>
        {semesters.map((semester) => (
          <tr key={semester.id}>
            <td>{semester.id}</td>
            <td>{semester.semesterName}</td>
            <td>{formatDate(semester.startDate)}</td>
            <td>{formatDate(semester.endDate)}</td>
            <td>{semester.totalWeeks}</td>
            <td>{semester.subjectCount || 0}</td>
            <td>
              <div className="button-row-wrap">
                <button className="btn-secondary" onClick={() => onSubjects(semester)}>
                  Môn học
                </button>
                <button className="btn-secondary" onClick={() => onEdit(semester)}>
                  Sửa
                </button>
                <button
                  className="btn-secondary btn-danger"
                  onClick={() => onDelete(semester)}
                >
                  Xóa
                </button>
              </div>
            </td>
          </tr>
        ))}
        {semesters.length === 0 && (
          <tr>
            <td colSpan={7} className="empty-cell">
              Chưa có học kỳ.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
);

export default SemestersTable;

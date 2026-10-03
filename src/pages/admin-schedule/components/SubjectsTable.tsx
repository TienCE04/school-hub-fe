import type { Subject } from '../types';

interface SubjectsTableProps {
  subjects: Subject[];
  loading: boolean;
  onEdit: (subject: Subject) => void;
  onDelete: (subject: Subject) => void;
}

const SubjectsTable = ({ subjects, loading, onEdit, onDelete }: SubjectsTableProps) => (
  <div className="card glass">
    <div className="flex-between table-heading"><div><h3>Lịch học trong học kỳ</h3><p>{subjects.length} môn/lớp đã tạo</p></div></div>
    {loading ? <p>Đang tải...</p> : <div className="table-container"><table><thead><tr><th>Môn học</th><th>Lớp</th><th>Phòng</th><th>Thời gian</th><th>Giảng viên</th><th>Sinh viên</th><th>Thao tác</th></tr></thead><tbody>
      {subjects.map((subject) => <tr key={subject.id}><td><strong>{subject.subjectCode}</strong><br />{subject.title}</td><td>{subject.classCode}</td><td>{subject.location}</td><td>{new Date(subject.startDate).toLocaleDateString('vi-VN')}<br />{new Date(subject.startTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} – {new Date(subject.endTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</td><td>{subject.teacher?.name || 'Chưa gán'}</td><td><span className="badge">{subject.students?.length || 0}</span></td><td><div className="button-row"><button className="btn-secondary" onClick={() => onEdit(subject)}>Sửa</button><button className="btn-secondary btn-danger" onClick={() => onDelete(subject)}>Xóa</button></div></td></tr>)}
      {subjects.length === 0 && <tr><td colSpan={7} className="empty-cell">Chưa có lịch học trong học kỳ.</td></tr>}
    </tbody></table></div>}
  </div>
);

export default SubjectsTable;

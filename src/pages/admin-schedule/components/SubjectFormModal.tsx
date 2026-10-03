import type { FormEvent } from 'react';
import type { Session, Subject, SubjectForm, User } from '../types';

interface SubjectFormModalProps {
  editingSubject: Subject | null;
  form: SubjectForm;
  teachers: User[];
  selectedStudents: User[];
  studentQuery: string;
  studentMatches: User[];
  studentSearchMessage: string;
  studentSearchLoading: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
  onFormChange: (key: keyof SubjectForm, value: string) => void;
  onStudentQueryChange: (value: string) => void;
  onSearchStudents: () => void;
  onAddStudent: (student: User) => void;
  onRemoveStudent: (studentId: number) => void;
}

const SubjectFormModal = ({ editingSubject, form, teachers, selectedStudents, studentQuery, studentMatches, studentSearchMessage, studentSearchLoading, onClose, onSubmit, onFormChange, onStudentQueryChange, onSearchStudents, onAddStudent, onRemoveStudent }: SubjectFormModalProps) => (
  <div className="modal-overlay">
    <div className="modal-content glass schedule-modal-content">
      <button className="modal-close" type="button" onClick={onClose} aria-label="Đóng">✕</button>
      <div className="modal-heading"><h3>{editingSubject ? 'Sửa lịch học' : 'Thêm lịch học thủ công'}</h3><p>Nhập buổi học đầu tiên; lịch sẽ lặp theo tuần trong học kỳ đã chọn.</p></div>
      <form className="schedule-form-grid" onSubmit={onSubmit}>
        <div className="form-group"><label>Tên môn</label><input className="form-control" value={form.title} onChange={(event) => onFormChange('title', event.target.value)} required /></div>
        <div className="form-group"><label>Mã môn</label><input className="form-control" value={form.subjectCode} onChange={(event) => onFormChange('subjectCode', event.target.value)} required /></div>
        <div className="form-group"><label>Mã lớp</label><input className="form-control" value={form.classCode} onChange={(event) => onFormChange('classCode', event.target.value)} placeholder="Để trống để tự sinh" /></div>
        <div className="form-group"><label>Phòng học</label><input className="form-control" value={form.location} onChange={(event) => onFormChange('location', event.target.value)} required /></div>
        <div className="form-group"><label>Ca học</label><select className="form-control" value={form.session} onChange={(event) => onFormChange('session', event.target.value as Session)}><option value="MORNING">Sáng</option><option value="AFTERNOON">Chiều</option><option value="EVENING">Tối</option></select></div>
        <div className="form-group"><label>Ngày học đầu tiên</label><input type="date" className="form-control" value={form.startDate} onChange={(event) => onFormChange('startDate', event.target.value)} required /></div>
        <div className="form-group"><label>Giờ bắt đầu</label><input type="time" className="form-control" value={form.startTime} onChange={(event) => onFormChange('startTime', event.target.value)} required /></div>
        <div className="form-group"><label>Giờ kết thúc</label><input type="time" className="form-control" value={form.endTime} onChange={(event) => onFormChange('endTime', event.target.value)} required /></div>
        <div className="form-group"><label>Giảng viên</label><select className="form-control" value={form.teacherId} onChange={(event) => onFormChange('teacherId', event.target.value)}><option value="">Chưa gán</option>{teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.name} ({teacher.email})</option>)}</select></div>
        <div className="schedule-students-field">
          <div className="flex-between"><div><strong>Sinh viên theo học</strong><p className="member-hint">Tìm theo tên, email hoặc mã SV rồi bấm Thêm.</p></div><span className="badge">{selectedStudents.length} đã chọn</span></div>
          <div className="compact-search"><input className="form-control" value={studentQuery} onChange={(event) => onStudentQueryChange(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); onSearchStudents(); } }} placeholder="Nhập ít nhất 2 ký tự" /><button type="button" className="btn-secondary" onClick={onSearchStudents}>Tìm sinh viên</button></div>
          {studentSearchMessage && <p className="member-hint">{studentSearchMessage}</p>}
          {studentSearchLoading && <p className="member-hint">Đang tìm...</p>}
          {studentMatches.length > 0 && <div className="student-picker-results">{studentMatches.map((student) => <button type="button" key={student.id} className="student-picker-item" onClick={() => onAddStudent(student)}><span><strong>{student.name}</strong><small>{student.studentCode || student.email}</small></span><span>+ Thêm</span></button>)}</div>}
          {selectedStudents.length > 0 ? <div className="selected-students">{selectedStudents.map((student) => <span className="selected-student" key={student.id}>{student.name} · {student.studentCode || student.email}<button type="button" onClick={() => onRemoveStudent(student.id)} aria-label={`Bỏ ${student.name}`}>×</button></span>)}</div> : <p className="member-hint">Chưa gán sinh viên. Có thể tạo môn trước rồi bổ sung sau.</p>}
        </div>
        <button className="btn-primary" type="submit">{editingSubject ? 'Lưu thay đổi' : 'Tạo lịch học'}</button>
      </form>
    </div>
  </div>
);

export default SubjectFormModal;

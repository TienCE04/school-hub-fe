import type { FormEvent } from 'react';
import type { Semester, Subject, SubjectForm, User } from '../types';
import { dateInput, formatWeekRanges, resolveSubjectPeriod } from '../utils';
import Time24hInput from './Time24hInput';

interface SubjectFormModalProps {
  semester: Semester;
  editingSubject: Subject | null;
  saving: boolean;
  error: string;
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

const SubjectFormModal = ({
  semester,
  editingSubject,
  saving,
  error,
  form,
  teachers,
  selectedStudents,
  studentQuery,
  studentMatches,
  studentSearchMessage,
  studentSearchLoading,
  onClose,
  onSubmit,
  onFormChange,
  onStudentQueryChange,
  onSearchStudents,
  onAddStudent,
  onRemoveStudent,
}: SubjectFormModalProps) => {
  const resolvedPeriod = resolveSubjectPeriod(form.startTime, form.endTime);

  return (
  <div className="modal-overlay">
    <div className="modal-content glass schedule-modal-content">
      <button
        className="modal-close"
        type="button"
        onClick={onClose}
        disabled={saving}
        aria-label="Đóng"
      >
        ✕
      </button>
      <div className="modal-heading">
        <h3>{editingSubject ? 'Sửa lịch học' : 'Thêm lịch học thủ công'}</h3>
        <p>Chọn ngày học đầu tiên và các tuần môn này sẽ học trong học kỳ.</p>
      </div>
      <form className="schedule-form-grid" onSubmit={onSubmit}>
        <div className="form-group">
          <label>Tên môn</label>
          <input
            className="form-control"
            value={form.title}
            onChange={(event) => onFormChange('title', event.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label>Mã môn</label>
          <input
            className="form-control"
            value={form.subjectCode}
            onChange={(event) => onFormChange('subjectCode', event.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label>Mã lớp</label>
          <input
            className="form-control"
            required={!!editingSubject}
            value={form.classCode}
            onChange={(event) => onFormChange('classCode', event.target.value)}
            placeholder="Để trống để tự sinh"
          />
        </div>
        <div className="form-group">
          <label>Phòng học</label>
          <input
            className="form-control"
            value={form.location}
            onChange={(event) => onFormChange('location', event.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label>Ca học</label>
          <div className="session-auto-display" aria-live="polite">
            <span className="badge">{resolvedPeriod.label}</span>
            <small>Tự động xác định theo giờ bắt đầu và kết thúc.</small>
          </div>
        </div>
        <div className="form-group">
          <label>Ngày học đầu tiên</label>
          <input
            type="date"
            className="form-control"
            min={dateInput(semester.startDate)}
            max={dateInput(semester.endDate)}
            value={form.startDate}
            onChange={(event) => onFormChange('startDate', event.target.value)}
            required
          />
          <small>Chọn ngày trong khoảng thời gian của học kỳ.</small>
        </div>
        <div className="form-group schedule-week-ranges-field">
          <label htmlFor="subject-week-ranges">
            Các tuần học riêng của môn
          </label>
          <input
            id="subject-week-ranges"
            className="form-control"
            value={form.weekRanges}
            onChange={(event) => onFormChange('weekRanges', event.target.value)}
            placeholder={
              semester.totalWeeks >= 7
                ? `Ví dụ: 1-4, 7-${Math.min(10, semester.totalWeeks)}`
                : `Ví dụ: 1-${Math.min(4, semester.totalWeeks)}`
            }
          />
          <small>
            Để trống: dùng tuần học kỳ (
            {formatWeekRanges(semester.weekRanges) ||
              `1-${semester.totalWeeks}`}
            ). Nhập khoảng riêng để thay thế; tối đa tuần {semester.totalWeeks},
            không trùng tuần. Ngày học đầu tiên phải nằm trong tuần đầu của
            khoảng riêng.
          </small>
        </div>
        <div className="form-group">
          <label htmlFor="subject-start-time">Giờ bắt đầu</label>
          <Time24hInput
            id="subject-start-time"
            value={form.startTime}
            onChange={(value) => onFormChange('startTime', value)}
            labelPrefix="Giờ bắt đầu"
          />
        </div>
        <div className="form-group">
          <label htmlFor="subject-end-time">Giờ kết thúc</label>
          <Time24hInput
            id="subject-end-time"
            value={form.endTime}
            onChange={(value) => onFormChange('endTime', value)}
            labelPrefix="Giờ kết thúc"
          />
        </div>
        <div className="form-group">
          <label>Giảng viên</label>
          <select
            className="form-control"
            value={form.teacherId}
            onChange={(event) => onFormChange('teacherId', event.target.value)}
          >
            <option value="">Chưa gán</option>
            {teachers.map((teacher) => (
              <option key={teacher.id} value={teacher.id}>
                {teacher.name} ({teacher.email})
              </option>
            ))}
          </select>
        </div>
        <div className="schedule-students-field">
          <div className="flex-between">
            <div>
              <strong>Sinh viên theo học</strong>
              <p className="member-hint">
                Tìm theo tên, email hoặc mã SV rồi bấm Thêm.
              </p>
            </div>
            <span className="badge">{selectedStudents.length} đã chọn</span>
          </div>
          <div className="compact-search">
            <input
              className="form-control"
              value={studentQuery}
              onChange={(event) => onStudentQueryChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  onSearchStudents();
                }
              }}
              placeholder="Nhập ít nhất 2 ký tự"
            />
            <button
              type="button"
              className="btn-secondary"
              onClick={onSearchStudents}
            >
              Tìm sinh viên
            </button>
          </div>
          {studentSearchMessage && (
            <p className="member-hint">{studentSearchMessage}</p>
          )}
          {studentSearchLoading && <p className="member-hint">Đang tìm...</p>}
          {studentMatches.length > 0 && (
            <div className="student-picker-results">
              {studentMatches.map((student) => (
                <button
                  type="button"
                  key={student.id}
                  className="student-picker-item"
                  onClick={() => onAddStudent(student)}
                >
                  <span>
                    <strong>{student.name}</strong>
                    <small>{student.studentCode || student.email}</small>
                  </span>
                  <span>+ Thêm</span>
                </button>
              ))}
            </div>
          )}
          {selectedStudents.length > 0 ? (
            <div className="selected-students">
              {selectedStudents.map((student) => (
                <span className="selected-student" key={student.id}>
                  {student.name} · {student.studentCode || student.email}
                  <button
                    type="button"
                    onClick={() => onRemoveStudent(student.id)}
                    aria-label={`Bỏ ${student.name}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <p className="member-hint">
              Chưa gán sinh viên. Có thể tạo môn trước rồi bổ sung sau.
            </p>
          )}
        </div>
        <p className="error-text" role="alert">
          {error}
        </p>
        <button className="btn-primary" disabled={saving} type="submit">
          {saving
            ? 'Đang lưu...'
            : editingSubject
              ? 'Lưu thay đổi'
              : 'Tạo lịch học'}
        </button>
      </form>
    </div>
  </div>
  );
};

export default SubjectFormModal;

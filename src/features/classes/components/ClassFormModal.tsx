import type { FormEvent } from 'react';
import type { ClassMember } from '../types';

interface ClassFormModalProps {
  mode: 'create' | 'edit';
  isAdmin: boolean;
  saving: boolean;
  error: string;
  className: string;
  classCode: string;
  description: string;
  teacherId: string;
  semesterId: string;
  semesters: { id: number; semesterName: string }[];
  teachers: ClassMember[];
  onChange: (
    field: 'name' | 'code' | 'description' | 'teacherId' | 'semesterId',
    value: string,
  ) => void;
  onSubmit: (event: FormEvent) => void;
  onClose: () => void;
}

const ClassFormModal = ({
  mode,
  isAdmin,
  saving,
  error,
  className,
  classCode,
  description,
  teacherId,
  semesterId,
  semesters,
  teachers,
  onChange,
  onSubmit,
  onClose,
}: ClassFormModalProps) => {
  const isEdit = mode === 'edit';

  return (
    <div className="modal-overlay">
      <div className="modal-content glass">
        <button
          className="modal-close"
          type="button"
          onClick={onClose}
          disabled={saving}
          aria-label="Đóng"
        >
          ✕
        </button>
        <h3>{isEdit ? 'Sửa lớp' : 'Tạo lớp mới'}</h3>
        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label htmlFor="class-semester">Học kỳ</label>
            <select
              id="class-semester"
              className="form-control"
              value={semesterId}
              onChange={(event) => onChange('semesterId', event.target.value)}
              disabled={isEdit || saving}
              required
            >
              <option value="">Chọn học kỳ</option>
              {semesters.map((semester) => (
                <option key={semester.id} value={semester.id}>
                  {semester.semesterName}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="class-name">Tên lớp</label>
            <input
              id="class-name"
              className="form-control"
              value={className}
              onChange={(event) => onChange('name', event.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="class-code">
              Mã lớp{!isEdit && ' (để trống để tự sinh)'}
            </label>
            <input
              id="class-code"
              className="form-control"
              value={classCode}
              onChange={(event) => onChange('code', event.target.value)}
              disabled={isEdit || saving}
              required={isEdit}
            />
          </div>
          <div className="form-group">
            <label htmlFor="class-description">Mô tả</label>
            <textarea
              id="class-description"
              className="form-control"
              value={description}
              onChange={(event) => onChange('description', event.target.value)}
              rows={3}
            />
          </div>
          {isEdit && isAdmin && (
            <div className="form-group">
              <label htmlFor="class-teacher">Giảng viên phụ trách</label>
              <select
                id="class-teacher"
                className="form-control"
                value={teacherId}
                onChange={(event) => onChange('teacherId', event.target.value)}
              >
                <option value="">Chưa gán</option>
                {teachers.map((teacher) => (
                  <option key={teacher.id} value={teacher.id}>
                    {teacher.name} ({teacher.email})
                  </option>
                ))}
              </select>
            </div>
          )}
          <p className="error-text" role="alert">
            {error}
          </p>
          <button className="btn-primary" disabled={saving} type="submit">
            {saving ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Tạo lớp'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ClassFormModal;

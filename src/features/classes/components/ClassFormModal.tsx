import type { FormEvent } from 'react';

interface ClassFormModalProps {
  isAdmin: boolean;
  saving: boolean;
  error: string;
  className: string;
  classCode: string;
  description: string;
  semesterId: string;
  semesters: { id: number; semesterName: string }[];
  onChange: (
    field: 'name' | 'code' | 'description' | 'semesterId',
    value: string,
  ) => void;
  onSubmit: (event: FormEvent) => void;
  onClose: () => void;
}

const ClassFormModal = ({
  isAdmin,
  saving,
  error,
  className,
  classCode,
  description,
  semesterId,
  semesters,
  onChange,
  onSubmit,
  onClose,
}: ClassFormModalProps) => (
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
      <h3>Sửa lớp</h3>
      <form onSubmit={onSubmit}>
        <div className="form-group">
          <label htmlFor="class-semester">Học kỳ</label>
          <select
            id="class-semester"
            className="form-control"
            value={semesterId}
            onChange={(event) => onChange('semesterId', event.target.value)}
            disabled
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
          <label htmlFor="class-code">Mã lớp</label>
          <input
            id="class-code"
            className="form-control"
            value={classCode}
            onChange={(event) => onChange('code', event.target.value)}
            disabled
            required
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
        {isAdmin && (
          <p className="member-hint">
            Để thay đổi giảng viên hoặc danh sách sinh viên, vui lòng cập nhật tại mục Quản lý lịch học.
          </p>
        )}
        <p className="error-text" role="alert">
          {error}
        </p>
        <button className="btn-primary" disabled={saving} type="submit">
          {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
        </button>
      </form>
    </div>
  </div>
);

export default ClassFormModal;

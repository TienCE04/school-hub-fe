import type { FormEvent } from 'react';
import type { Subject } from '../types';

interface CreateClassModalProps {
  subject: Subject;
  className: string;
  description: string;
  saving: boolean;
  error?: string;
  onNameChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
}

const CreateClassModal = ({
  subject,
  className,
  description,
  saving,
  error,
  onNameChange,
  onDescriptionChange,
  onClose,
  onSubmit,
}: CreateClassModalProps) => (
  <div className="modal-overlay">
    <div className="modal-content glass">
      <button
        className="modal-close"
        type="button"
        disabled={saving}
        onClick={onClose}
        aria-label="Đóng"
      >
        ✕
      </button>
      <h3>Tạo Lớp cho {subject.subjectCode}</h3>
      <form onSubmit={onSubmit}>
        <div className="form-group">
          <label htmlFor="schedule-class-name">Tên lớp học</label>
          <input
            id="schedule-class-name"
            type="text"
            className="form-control"
            value={className}
            onChange={(event) => onNameChange(event.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="schedule-class-description">Mô tả</label>
          <textarea
            id="schedule-class-description"
            className="form-control"
            value={description}
            onChange={(event) => onDescriptionChange(event.target.value)}
            rows={3}
          />
        </div>
        <div className="schedule-notice">
          <p>
            <strong>Lưu ý:</strong> Mã lớp sẽ được cố định là{' '}
            <strong>{subject.classCode}</strong>. Sinh viên đăng ký môn học này
            sẽ tự động được thêm vào lớp.
          </p>
        </div>
        <div className="modal-actions">
          <button
            type="button"
            className="btn-secondary btn-fit"
            onClick={onClose}
            disabled={saving}
          >
            Hủy
          </button>
          <button
            type="submit"
            className="btn-primary btn-fit"
            disabled={saving}
          >
            {saving ? 'Đang tạo...' : 'Tạo lớp'}
          </button>
        </div>
        {error && (
          <p className="error-text" role="alert">
            {error}
          </p>
        )}
      </form>
    </div>
  </div>
);

export default CreateClassModal;

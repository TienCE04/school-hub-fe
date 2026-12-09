import type { FormEvent } from 'react';

interface ResetPasswordModalProps {
  email: string;
  saving: boolean;
  error: string;
  password: string;
  onPasswordChange: (value: string) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
}

const ResetPasswordModal = ({
  email,
  saving,
  error,
  password,
  onPasswordChange,
  onClose,
  onSubmit,
}: ResetPasswordModalProps) => (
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
      <h3>Đặt lại mật khẩu</h3>
      <p className="modal-description">{email}</p>
      <form onSubmit={onSubmit}>
        <div className="form-group">
          <label htmlFor="reset-password">Mật khẩu mới</label>
          <input
            id="reset-password"
            type="password"
            minLength={6}
            className="form-control"
            value={password}
            onChange={(event) => onPasswordChange(event.target.value)}
            required
          />
        </div>
        <p className="error-text" role="alert">
          {error}
        </p>
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Đang lưu...' : 'Cập nhật mật khẩu'}
        </button>
      </form>
    </div>
  </div>
);

export default ResetPasswordModal;

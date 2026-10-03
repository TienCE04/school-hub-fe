import type { FormEvent } from 'react';

interface ResetPasswordModalProps {
  email: string;
  password: string;
  onPasswordChange: (value: string) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
}

const ResetPasswordModal = ({ email, password, onPasswordChange, onClose, onSubmit }: ResetPasswordModalProps) => (
  <div className="modal-overlay">
    <div className="modal-content glass">
      <button className="modal-close" type="button" onClick={onClose} aria-label="Đóng">✕</button>
      <h3>Đặt lại mật khẩu</h3>
      <p className="modal-description">{email}</p>
      <form onSubmit={onSubmit}>
        <div className="form-group"><label htmlFor="reset-password">Mật khẩu mới</label><input id="reset-password" type="password" minLength={6} className="form-control" value={password} onChange={(event) => onPasswordChange(event.target.value)} required /></div>
        <button type="submit" className="btn-primary">Cập nhật mật khẩu</button>
      </form>
    </div>
  </div>
);

export default ResetPasswordModal;

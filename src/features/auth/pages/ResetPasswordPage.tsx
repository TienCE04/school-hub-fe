import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../../../shared/api/apiError';
import { authApi } from '../api/authApi';

const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const [token] = useState(() => new URLSearchParams(window.location.search).get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (token) navigate('/reset-password', { replace: true });
  }, [navigate, token]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (loading) return;
    setError('');
    if (!token) {
      setError('Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận chưa khớp.');
      return;
    }

    setLoading(true);
    try {
      await authApi.resetPassword(token, newPassword);
      setComplete(true);
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          'Không thể đặt lại mật khẩu. Liên kết có thể đã hết hạn.',
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card glass">
        <h2>Đặt lại mật khẩu</h2>
        {complete ? (
          <>
            <p role="status">Đã đổi mật khẩu. Bạn có thể đăng nhập bằng mật khẩu mới.</p>
            <Link className="auth-link" to="/login">
              Đăng nhập
            </Link>
          </>
        ) : (
          <>
            <p className="modal-description">Mật khẩu mới cần có ít nhất 6 ký tự.</p>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="reset-password">Mật khẩu mới</label>
                <input
                  id="reset-password"
                  className="form-control"
                  type="password"
                  autoComplete="new-password"
                  minLength={6}
                  maxLength={72}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="confirm-password">Nhập lại mật khẩu mới</label>
                <input
                  id="confirm-password"
                  className="form-control"
                  type="password"
                  autoComplete="new-password"
                  minLength={6}
                  maxLength={72}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  required
                />
              </div>
              {error && (
                <p className="error-text" role="alert">
                  {error}
                </p>
              )}
              <button type="submit" className="btn-primary" disabled={loading || !token}>
                {loading ? 'Đang cập nhật...' : 'Đặt lại mật khẩu'}
              </button>
            </form>
            {!token && (
              <Link className="auth-link" to="/forgot-password">
                Gửi liên kết mới
              </Link>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ResetPasswordPage;

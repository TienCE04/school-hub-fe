import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { getApiErrorMessage } from '../../../shared/api/apiError';
import { authApi } from '../api/authApi';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setError('');
    try {
      await authApi.forgotPassword(email.trim());
      setSent(true);
    } catch (requestError) {
      setError(
        getApiErrorMessage(requestError, 'Chưa thể gửi hướng dẫn. Vui lòng thử lại sau.'),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card glass">
        <h2>Khôi phục mật khẩu</h2>
        {sent ? (
          <>
            <p role="status">
              Nếu email tồn tại, hướng dẫn đặt lại mật khẩu sẽ được gửi đến hộp thư của bạn.
            </p>
            <Link className="auth-link" to="/login">
              Quay lại đăng nhập
            </Link>
          </>
        ) : (
          <>
            <p className="modal-description">
              Nhập email tài khoản. Chúng tôi sẽ gửi liên kết đặt lại mật khẩu nếu email đó tồn tại.
            </p>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="forgot-email">Email</label>
                <input
                  id="forgot-email"
                  className="form-control"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>
              {error && (
                <p className="error-text" role="alert">
                  {error}
                </p>
              )}
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Đang gửi...' : 'Gửi hướng dẫn'}
              </button>
            </form>
            <Link className="auth-link" to="/login">
              Quay lại đăng nhập
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordPage;

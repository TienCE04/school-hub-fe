import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { getApiErrorMessage } from '../utils/apiError';
import type { AuthUser, AuthTokens } from '../types/auth';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);

    try {
      const response = await api.post<AuthTokens & { user: AuthUser }>('/auth/login', { email, password });
      const { user } = response.data;
      
      if (user.role === 'STUDENT') {
        await api.post('/auth/logout', { refreshToken: response.data.refreshToken }, { headers: { Authorization: `Bearer ${response.data.accessToken}` } });
        setError('Cổng quản lý dành cho admin và giảng viên.');
        return;
      }

      login(response.data, user);
      navigate('/');
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Login failed. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card glass">
        <h2>School Hub</h2>
        <p className="modal-description">Cổng quản lý dành cho admin và giảng viên</p>
        {location.state?.message && <p role="status">{location.state.message}</p>}
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Mật khẩu</label>
            <input
              type="password"
              id="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p className="error-text">{error}</p>}
          <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: '1rem' }}>
            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
          <Link className="auth-link" to="/forgot-password">Quên mật khẩu?</Link>
        </form>
      </div>
    </div>
  );
};

export default Login;

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../../../shared/api/apiError';
import { emptyProfile, type StudentProfile } from '../../../shared/types/profile';
import { authApi } from '../../auth/api/authApi';
import { useAuth } from '../../auth/context/authContext';
import { accountApi } from '../api/accountApi';

const PROFILE_FIELDS: {
  key: keyof StudentProfile;
  label: string;
  type?: string;
  max: number;
}[] = [
  { key: 'phone', label: 'Số điện thoại', type: 'tel', max: 32 },
  { key: 'birthDate', label: 'Ngày sinh', type: 'date', max: 10 },
  { key: 'emailPersonal', label: 'Email cá nhân', type: 'email', max: 254 },
  { key: 'nameSchool', label: 'Trường', max: 255 },
  { key: 'nameClass', label: 'Lớp', max: 255 },
  { key: 'major', label: 'Ngành', max: 255 },
  { key: 'department', label: 'Khoa', max: 255 },
  { key: 'title', label: 'Chức danh', max: 255 },
  { key: 'story', label: 'Giới thiệu', max: 1000 },
];

const normalizeProfile = (data: Partial<StudentProfile>): StudentProfile =>
  Object.fromEntries(
    (Object.keys(emptyProfile) as (keyof StudentProfile)[]).map((key) => [
      key,
      data[key] || '',
    ]),
  ) as unknown as StudentProfile;

const AccountPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<StudentProfile>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    let active = true;

    void accountApi
      .getMyProfile()
      .then((data) => {
        if (active) {
          setProfile(normalizeProfile(data));
          setProfileLoaded(true);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(getApiErrorMessage(requestError, 'Không thể tải hồ sơ.'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault();
    if (saving || loading || !profileLoaded) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await accountApi.updateMyProfile(profile);
      setNotice('Đã lưu hồ sơ.');
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Không thể lưu hồ sơ.'));
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (event: FormEvent) => {
    event.preventDefault();
    if (passwordSaving) return;
    setPasswordError('');
    if (newPassword !== confirmPassword) {
      setPasswordError('Mật khẩu xác nhận chưa khớp.');
      return;
    }

    setPasswordSaving(true);
    try {
      await authApi.changePassword(oldPassword, newPassword);
      await logout();
      navigate('/login', {
        replace: true,
        state: { message: 'Đã đổi mật khẩu. Đăng nhập lại bằng mật khẩu mới.' },
      });
    } catch (requestError) {
      setPasswordError(getApiErrorMessage(requestError, 'Không thể đổi mật khẩu.'));
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <div>
      <div className="page-heading">
        <h2>Tài khoản của tôi</h2>
        <p>
          {user?.name} · {user?.email}
        </p>
      </div>
      <div className="management-columns">
        <section className="card glass">
          <h3>Hồ sơ cá nhân</h3>
          {loading ? (
            <p>Đang tải...</p>
          ) : (
            <form onSubmit={saveProfile}>
              <fieldset disabled={saving || !profileLoaded} className="plain-fieldset">
                {PROFILE_FIELDS.map(({ key, label, type, max }) => (
                  <div className="form-group" key={key}>
                    <label htmlFor={`profile-${key}`}>{label}</label>
                    {key === 'story' ? (
                      <textarea
                        id={`profile-${key}`}
                        className="form-control"
                        rows={3}
                        maxLength={max}
                        value={profile[key]}
                        onChange={(event) =>
                          setProfile((current) => ({ ...current, [key]: event.target.value }))
                        }
                      />
                    ) : (
                      <input
                        id={`profile-${key}`}
                        className="form-control"
                        type={type || 'text'}
                        maxLength={max}
                        value={profile[key]}
                        onChange={(event) =>
                          setProfile((current) => ({ ...current, [key]: event.target.value }))
                        }
                      />
                    )}
                  </div>
                ))}
              </fieldset>
              {error && (
                <p className="error-text" role="alert">
                  {error}
                </p>
              )}
              {notice && <p role="status">{notice}</p>}
              <button
                className="btn-primary"
                disabled={saving || !profileLoaded}
                type="submit"
              >
                {saving ? 'Đang lưu...' : 'Lưu hồ sơ'}
              </button>
            </form>
          )}
        </section>

        <section className="card glass">
          <h3>Đổi mật khẩu</h3>
          <p className="modal-description">Sau khi đổi mật khẩu, bạn sẽ đăng nhập lại.</p>
          <form onSubmit={changePassword}>
            <div className="form-group">
              <label htmlFor="old-password">Mật khẩu hiện tại</label>
              <input
                id="old-password"
                type="password"
                autoComplete="current-password"
                className="form-control"
                value={oldPassword}
                onChange={(event) => setOldPassword(event.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="new-password">Mật khẩu mới</label>
              <input
                id="new-password"
                type="password"
                minLength={6}
                autoComplete="new-password"
                className="form-control"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="confirm-password">Nhập lại mật khẩu mới</label>
              <input
                id="confirm-password"
                type="password"
                minLength={6}
                autoComplete="new-password"
                className="form-control"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
              />
            </div>
            {passwordError && (
              <p className="error-text" role="alert">
                {passwordError}
              </p>
            )}
            <button className="btn-primary" disabled={passwordSaving} type="submit">
              {passwordSaving ? 'Đang đổi...' : 'Đổi mật khẩu'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};

export default AccountPage;

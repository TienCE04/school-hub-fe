import type { FormEvent } from 'react';
import type { Role, StudentProfile } from '../types';
import UserRoleFields from './UserRoleFields';

interface UserFormModalProps {
  mode: 'create' | 'edit';
  saving: boolean;
  error: string;
  lockRole?: boolean;
  name: string;
  email: string;
  password: string;
  role: Role;
  studentCode: string;
  profile: StudentProfile;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
  onFieldChange: (field: 'name' | 'email' | 'password', value: string) => void;
  onRoleChange: (role: Role) => void;
  onStudentCodeChange: (value: string) => void;
  onProfileChange: (key: keyof StudentProfile, value: string) => void;
}

const UserFormModal = ({
  mode,
  saving,
  error,
  lockRole,
  name,
  email,
  password,
  role,
  studentCode,
  profile,
  onClose,
  onSubmit,
  onFieldChange,
  onRoleChange,
  onStudentCodeChange,
  onProfileChange,
}: UserFormModalProps) => {
  const isCreate = mode === 'create';

  return (
    <div className="modal-overlay">
      <div className="modal-content glass user-edit-modal">
        <button
          className="modal-close"
          type="button"
          onClick={onClose}
          disabled={saving}
          aria-label="Đóng"
        >
          ✕
        </button>
        <h3>{isCreate ? 'Tạo tài khoản' : 'Sửa tài khoản'}</h3>
        <form className="user-account-form" onSubmit={onSubmit}>
          <div className="form-group">
            <label htmlFor="user-name">Họ tên</label>
            <input
              id="user-name"
              className="form-control"
              value={name}
              onChange={(event) => onFieldChange('name', event.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="user-email">Email</label>
            <input
              id="user-email"
              type="email"
              className="form-control"
              value={email}
              onChange={(event) => onFieldChange('email', event.target.value)}
              required
            />
          </div>
          {isCreate && (
            <div className="form-group">
              <label htmlFor="user-password">Mật khẩu</label>
              <input
                id="user-password"
                type="password"
                minLength={6}
                className="form-control"
                value={password}
                onChange={(event) => onFieldChange('password', event.target.value)}
                required
              />
            </div>
          )}
          <UserRoleFields
            lockRole={lockRole}
            role={role}
            studentCode={studentCode}
            profile={profile}
            onRoleChange={onRoleChange}
            onStudentCodeChange={onStudentCodeChange}
            onProfileChange={onProfileChange}
          />
          <p className="error-text" role="alert">
            {error}
          </p>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Đang lưu...' : isCreate ? 'Tạo' : 'Lưu thay đổi'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UserFormModal;

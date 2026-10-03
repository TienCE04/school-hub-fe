import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../utils/apiError';

/* Data-fetch effects intentionally synchronize local state after an API response. */
/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */

type Role = 'ADMIN' | 'TEACHER' | 'STUDENT';
type StudentProfile = { phone: string; birthDate: string; emailPersonal: string; nameSchool: string; nameClass: string; major: string; department: string; title: string; story: string };
const emptyProfile: StudentProfile = { phone: '', birthDate: '', emailPersonal: '', nameSchool: '', nameClass: '', major: '', department: '', title: '', story: '' };

interface User {
  id: number;
  name: string;
  email: string;
  studentCode: string | null;
  role: Role;
  createdAt?: string;
  profile?: Partial<StudentProfile> | null;
}

interface UsersResponse {
  users: User[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const emptyResponse: UsersResponse = { users: [], total: 0, page: 1, limit: 10, totalPages: 1 };

const Users = () => {
  const { user: currentUser } = useAuth();
  const [data, setData] = useState<UsersResponse>(emptyResponse);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<Role | ''>('');
  const [page, setPage] = useState(1);

  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('STUDENT');
  const [studentCode, setStudentCode] = useState('');
  const [profile, setProfile] = useState<StudentProfile>(emptyProfile);
  const [resetPassword, setResetPassword] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get<UsersResponse>('/users', {
        params: { page, limit: data.limit, search: search.trim() || undefined, role: roleFilter || undefined },
      });
      setData(response.data);
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, 'Không thể tải danh sách tài khoản.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchUsers();
  }, [page, roleFilter]);

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    if (page !== 1) setPage(1);
    else void fetchUsers();
  };

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await api.post('/users', {
        name: name.trim(), email: email.trim(), password, role,
        ...(role === 'STUDENT' ? { studentCode: studentCode.trim(), profile } : {}),
      });
      setShowCreate(false);
      setName(''); setEmail(''); setPassword(''); setRole('STUDENT'); setStudentCode(''); setProfile(emptyProfile);
      await fetchUsers();
    } catch (requestError: unknown) {
      window.alert(getApiErrorMessage(requestError, 'Không thể tạo tài khoản.'));
    }
  };

  const openEdit = (user: User) => {
    setSelectedUser(user);
    setName(user.name);
    setEmail(user.email);
    setRole(user.role);
    setStudentCode(user.studentCode || '');
    setProfile({ ...emptyProfile, ...user.profile, birthDate: user.profile?.birthDate?.slice(0, 10) || '' });
    setShowEdit(true);
  };

  const handleEdit = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedUser) return;
    try {
      await api.put(`/users/${selectedUser.id}`, {
        name: name.trim(),
        email: email.trim(),
        role,
        studentCode: role === 'STUDENT' ? studentCode.trim() : null,
        ...(role === 'STUDENT' ? { profile } : {}),
      });
      setShowEdit(false);
      setSelectedUser(null);
      await fetchUsers();
    } catch (requestError: unknown) {
      window.alert(getApiErrorMessage(requestError, 'Không thể cập nhật tài khoản.'));
    }
  };

  const handleDelete = async (user: User) => {
    if (user.id === currentUser?.id) return;
    if (!window.confirm(`Xóa tài khoản ${user.email}?`)) return;
    try {
      await api.delete(`/users/${user.id}`);
      if (data.users.length === 1 && page > 1) setPage(page - 1);
      else await fetchUsers();
    } catch (requestError: unknown) {
      window.alert(getApiErrorMessage(requestError, 'Không thể xóa tài khoản.'));
    }
  };

  const openReset = (user: User) => {
    setSelectedUser(user);
    setResetPassword('');
    setShowReset(true);
  };

  const handleReset = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedUser) return;
    try {
      await api.post(`/users/${selectedUser.id}/reset-password`, { newPassword: resetPassword });
      setShowReset(false);
      setSelectedUser(null);
      setResetPassword('');
      window.alert('Đã đặt lại mật khẩu.');
    } catch (requestError: unknown) {
      window.alert(getApiErrorMessage(requestError, 'Không thể đặt lại mật khẩu.'));
    }
  };

  const closeModal = () => {
    setShowCreate(false);
    setShowEdit(false);
    setShowReset(false);
    setSelectedUser(null);
  };
  const openCreate = () => {
    setName(''); setEmail(''); setPassword(''); setRole('STUDENT'); setStudentCode(''); setProfile(emptyProfile);
    setShowCreate(true);
  };
  const updateProfile = (key: keyof StudentProfile, value: string) => setProfile((current) => ({ ...current, [key]: value }));

  return (
    <div>
      <div className="flex-between" style={{ marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
          <h2>Quản lý tài khoản</h2>
          <p style={{ color: 'var(--text-muted)' }}>{data.total} tài khoản</p>
        </div>
        <button className="btn-primary" style={{ width: 'auto' }} onClick={openCreate}>+ Tạo tài khoản</button>
      </div>

      <div className="card glass" style={{ marginBottom: '1.5rem' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <input className="form-control" style={{ flex: 1, minWidth: '220px' }} placeholder="Tìm theo tên, email, mã sinh viên..." value={search} onChange={(event) => setSearch(event.target.value)} />
          <select className="form-control" style={{ width: '180px' }} value={roleFilter} onChange={(event) => { setRoleFilter(event.target.value as Role | ''); setPage(1); }}>
            <option value="">Tất cả vai trò</option>
            <option value="ADMIN">Admin</option>
            <option value="TEACHER">Giảng viên</option>
            <option value="STUDENT">Sinh viên</option>
          </select>
          <button type="submit" className="btn-secondary">Tìm kiếm</button>
        </form>
      </div>

      <div className="card glass">
        {error && <p className="error-text">{error}</p>}
        {loading ? <p>Đang tải...</p> : (
          <>
            <div className="table-container">
              <table>
                <thead><tr><th>ID</th><th>Họ tên</th><th>Email</th><th>Vai trò</th><th>Mã SV</th><th>Thông tin SV</th><th>Thao tác</th></tr></thead>
                <tbody>
                  {data.users.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td><td>{item.name}</td><td>{item.email}</td>
                      <td><span className="badge">{item.role}</span></td><td>{item.studentCode || '-'}</td>
                      <td>{item.role === 'STUDENT' ? <span>{item.profile?.major || item.profile?.department || '—'}<br /><small>{item.profile?.phone || item.profile?.nameClass || ''}</small></span> : '—'}</td>
                      <td><div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <button className="btn-secondary" onClick={() => openEdit(item)}>Sửa</button>
                        <button className="btn-secondary" onClick={() => openReset(item)}>Đặt lại MK</button>
                        <button className="btn-secondary" style={{ borderColor: '#ef4444', color: '#ef4444' }} disabled={item.id === currentUser?.id} onClick={() => void handleDelete(item)}>Xóa</button>
                      </div></td>
                    </tr>
                  ))}
                  {data.users.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center' }}>Không có tài khoản.</td></tr>}
                </tbody>
              </table>
            </div>
            {data.totalPages > 1 && <div className="flex-between" style={{ marginTop: '1rem' }}>
              <span>Trang {data.page}/{data.totalPages}</span>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Trước</button>
                <button className="btn-secondary" disabled={page >= data.totalPages} onClick={() => setPage(page + 1)}>Sau</button>
              </div>
            </div>}
          </>
        )}
      </div>

      {showCreate && <div className="modal-overlay"><div className="modal-content glass user-edit-modal"><button className="modal-close" onClick={closeModal}>✕</button><h3>Tạo tài khoản</h3>
        <form className="user-account-form" onSubmit={handleCreate}>
          <div className="form-group"><label>Họ tên</label><input className="form-control" value={name} onChange={(event) => setName(event.target.value)} required /></div>
          <div className="form-group"><label>Email</label><input type="email" className="form-control" value={email} onChange={(event) => setEmail(event.target.value)} required /></div>
          <div className="form-group"><label>Mật khẩu</label><input type="password" minLength={6} className="form-control" value={password} onChange={(event) => setPassword(event.target.value)} required /></div>
          <UserRoleFields role={role} setRole={setRole} studentCode={studentCode} setStudentCode={setStudentCode} profile={profile} updateProfile={updateProfile} />
          <button type="submit" className="btn-primary">Tạo</button>
        </form>
      </div></div>}

      {showEdit && <div className="modal-overlay"><div className="modal-content glass user-edit-modal"><button className="modal-close" onClick={closeModal}>✕</button><h3>Sửa tài khoản</h3>
        <form className="user-account-form" onSubmit={handleEdit}>
          <div className="form-group"><label>Họ tên</label><input className="form-control" value={name} onChange={(event) => setName(event.target.value)} required /></div>
          <div className="form-group"><label>Email</label><input type="email" className="form-control" value={email} onChange={(event) => setEmail(event.target.value)} required /></div>
          <UserRoleFields role={role} setRole={setRole} studentCode={studentCode} setStudentCode={setStudentCode} profile={profile} updateProfile={updateProfile} />
          <button type="submit" className="btn-primary">Lưu thay đổi</button>
        </form>
      </div></div>}

      {showReset && <div className="modal-overlay"><div className="modal-content glass"><button className="modal-close" onClick={closeModal}>✕</button><h3>Đặt lại mật khẩu</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>{selectedUser?.email}</p>
        <form onSubmit={handleReset}><div className="form-group"><label>Mật khẩu mới</label><input type="password" minLength={6} className="form-control" value={resetPassword} onChange={(event) => setResetPassword(event.target.value)} required /></div><button type="submit" className="btn-primary">Cập nhật mật khẩu</button></form>
      </div></div>}
    </div>
  );
};

const UserRoleFields = ({ role, setRole, studentCode, setStudentCode, profile, updateProfile }: { role: Role; setRole: (role: Role) => void; studentCode: string; setStudentCode: (value: string) => void; profile: StudentProfile; updateProfile: (key: keyof StudentProfile, value: string) => void }) => (
  <>
    <div className="form-group"><label>Vai trò</label><select className="form-control" value={role} onChange={(event) => setRole(event.target.value as Role)}><option value="STUDENT">Sinh viên</option><option value="TEACHER">Giảng viên</option><option value="ADMIN">Admin</option></select></div>
    {role === 'STUDENT' && <>
      <div className="form-group"><label>Mã sinh viên</label><input className="form-control" value={studentCode} onChange={(event) => setStudentCode(event.target.value)} required /></div>
      <div className="student-profile-fields">
        <div className="form-group"><label>Số điện thoại</label><input className="form-control" value={profile.phone} onChange={(event) => updateProfile('phone', event.target.value)} /></div>
        <div className="form-group"><label>Ngày sinh</label><input type="date" className="form-control" value={profile.birthDate} onChange={(event) => updateProfile('birthDate', event.target.value)} /></div>
        <div className="form-group"><label>Email cá nhân</label><input type="email" className="form-control" value={profile.emailPersonal} onChange={(event) => updateProfile('emailPersonal', event.target.value)} /></div>
        <div className="form-group"><label>Trường</label><input className="form-control" value={profile.nameSchool} onChange={(event) => updateProfile('nameSchool', event.target.value)} /></div>
        <div className="form-group"><label>Lớp</label><input className="form-control" value={profile.nameClass} onChange={(event) => updateProfile('nameClass', event.target.value)} /></div>
        <div className="form-group"><label>Ngành</label><input className="form-control" value={profile.major} onChange={(event) => updateProfile('major', event.target.value)} /></div>
        <div className="form-group"><label>Khoa</label><input className="form-control" value={profile.department} onChange={(event) => updateProfile('department', event.target.value)} /></div>
        <div className="form-group"><label>Chức danh</label><input className="form-control" value={profile.title} onChange={(event) => updateProfile('title', event.target.value)} /></div>
        <div className="form-group student-profile-story"><label>Giới thiệu</label><textarea className="form-control" rows={2} value={profile.story} onChange={(event) => updateProfile('story', event.target.value)} /></div>
      </div>
    </>}
  </>
);

export default Users;

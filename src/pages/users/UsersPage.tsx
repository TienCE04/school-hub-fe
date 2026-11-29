/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { getApiErrorMessage } from '../../utils/apiError';
import ResetPasswordModal from './components/ResetPasswordModal';
import UserFormModal from './components/UserFormModal';
import UsersTable from './components/UsersTable';
import { emptyProfile, emptyResponse } from './types';
import type { Role, StudentProfile, UserItem, UsersResponse } from './types';

const UsersPage = () => {
  const { user: currentUser, updateUser } = useAuth();
  const [searchParams] = useSearchParams();
  const [data, setData] = useState<UsersResponse>(emptyResponse);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<Role | ''>(() => { const role = searchParams.get('role'); return role === 'TEACHER' || role === 'STUDENT' || role === 'ADMIN' ? role : ''; });
  const [page, setPage] = useState(1);

  const [modal, setModal] = useState<'create' | 'edit' | 'reset' | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('STUDENT');
  const [studentCode, setStudentCode] = useState('');
  const [profile, setProfile] = useState<StudentProfile>(emptyProfile);
  const [resetPassword, setResetPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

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

  useEffect(() => { void fetchUsers(); }, [page, roleFilter]);

  const resetForm = () => {
    setFormError('');
    setName('');
    setEmail('');
    setPassword('');
    setRole('STUDENT');
    setStudentCode('');
    setProfile(emptyProfile);
    setResetPassword('');
  };

  const closeModal = () => {
    setModal(null);
    setSelectedUser(null);
    resetForm();
  };

  const openCreate = () => {
    resetForm();
    setModal('create');
  };

  const openEdit = (user: UserItem) => {
    setFormError('');
    setSelectedUser(user);
    setName(user.name);
    setEmail(user.email);
    setRole(user.role);
    setStudentCode(user.studentCode || '');
    setProfile({ ...emptyProfile, ...user.profile, birthDate: user.profile?.birthDate?.slice(0, 10) || '' });
    setModal('edit');
  };

  const openReset = (user: UserItem) => {
    setFormError('');
    setSelectedUser(user);
    setResetPassword('');
    setModal('reset');
  };

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    if (page !== 1) setPage(1);
    else void fetchUsers();
  };

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true); setFormError('');
    try {
      await api.post('/users', {
        name: name.trim(), email: email.trim(), password, role,
        ...(role === 'STUDENT' ? { studentCode: studentCode.trim(), profile } : {}),
      });
      closeModal();
      await fetchUsers();
    } catch (requestError: unknown) {
      setFormError(getApiErrorMessage(requestError, 'Không thể tạo tài khoản.'));
    } finally { setSaving(false); }
  };

  const handleEdit = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedUser || saving) return;
    setSaving(true); setFormError('');
    try {
      await api.put(`/users/${selectedUser.id}`, {
        name: name.trim(),
        email: email.trim(),
        role,
        studentCode: role === 'STUDENT' ? studentCode.trim() : null,
        ...(role === 'STUDENT' ? { profile } : {}),
      });
      if (selectedUser.id === currentUser?.id) updateUser({ ...currentUser, name: name.trim(), email: email.trim() });
      closeModal();
      await fetchUsers();
    } catch (requestError: unknown) {
      setFormError(getApiErrorMessage(requestError, 'Không thể cập nhật tài khoản.'));
    } finally { setSaving(false); }
  };

  const handleDelete = async (user: UserItem) => {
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

  const handleReset = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedUser || saving) return;
    setSaving(true); setFormError('');
    try {
      await api.post(`/users/${selectedUser.id}/reset-password`, { newPassword: resetPassword });
      closeModal();
      window.alert('Đã đặt lại mật khẩu.');
    } catch (requestError: unknown) {
      setFormError(getApiErrorMessage(requestError, 'Không thể đặt lại mật khẩu.'));
    } finally { setSaving(false); }
  };

  const updateProfile = (key: keyof StudentProfile, value: string) => {
    setProfile((current) => ({ ...current, [key]: value }));
  };

  const updateField = (field: 'name' | 'email' | 'password', value: string) => {
    if (field === 'name') setName(value);
    if (field === 'email') setEmail(value);
    if (field === 'password') setPassword(value);
  };

  return (
    <div>
      <div className="flex-between page-heading">
        <div><h2>Quản lý tài khoản</h2><p>{data.total} tài khoản</p></div>
        <button className="btn-primary btn-fit" onClick={openCreate}>+ Tạo tài khoản</button>
      </div>

      <div className="card glass search-card">
        <form className="toolbar-form" onSubmit={handleSearch}>
          <input className="form-control" placeholder="Tìm theo tên, email, mã sinh viên..." value={search} onChange={(event) => setSearch(event.target.value)} />
          <select className="form-control filter-select" value={roleFilter} onChange={(event) => { setRoleFilter(event.target.value as Role | ''); setPage(1); }}>
            <option value="">Tất cả vai trò</option>
            <option value="ADMIN">Admin</option>
            <option value="TEACHER">Giảng viên</option>
            <option value="STUDENT">Sinh viên</option>
          </select>
          <button type="submit" className="btn-secondary">Tìm kiếm</button>
        </form>
      </div>

      <UsersTable data={data} loading={loading} error={error} currentUserId={currentUser?.id} page={page} onEdit={openEdit} onReset={openReset} onDelete={(user) => void handleDelete(user)} onPageChange={setPage} />

      {modal === 'create' && <UserFormModal saving={saving} error={formError} mode="create" name={name} email={email} password={password} role={role} studentCode={studentCode} profile={profile} onClose={closeModal} onSubmit={handleCreate} onFieldChange={updateField} onRoleChange={setRole} onStudentCodeChange={setStudentCode} onProfileChange={updateProfile} />}
      {modal === 'edit' && <UserFormModal saving={saving} error={formError} lockRole={selectedUser?.id === currentUser?.id} mode="edit" name={name} email={email} password={password} role={role} studentCode={studentCode} profile={profile} onClose={closeModal} onSubmit={handleEdit} onFieldChange={updateField} onRoleChange={setRole} onStudentCodeChange={setStudentCode} onProfileChange={updateProfile} />}
      {modal === 'reset' && selectedUser && <ResetPasswordModal saving={saving} error={formError} email={selectedUser.email} password={resetPassword} onPasswordChange={setResetPassword} onClose={closeModal} onSubmit={handleReset} />}
    </div>
  );
};

export default UsersPage;

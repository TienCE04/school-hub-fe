import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getApiErrorMessage } from '../../../shared/api/apiError';
import { useAuth } from '../../auth/context/authContext';
import { usersApi } from '../api/usersApi';
import {
  emptyProfile,
  emptyUsersResponse,
  type Role,
  type StudentProfile,
  type UserItem,
  type UsersResponse,
} from '../types';

const PAGE_LIMIT = 10;

export function useUsers() {
  const { user: currentUser, updateUser } = useAuth();
  const [searchParams] = useSearchParams();

  const [data, setData] = useState<UsersResponse>(emptyUsersResponse);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<Role | ''>(() => {
    const role = searchParams.get('role');
    return role === 'TEACHER' || role === 'STUDENT' || role === 'ADMIN' ? role : '';
  });
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);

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

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const result = await usersApi.list({
          page,
          limit: PAGE_LIMIT,
          search: appliedSearch,
          role: roleFilter,
        });
        if (active) setData(result);
      } catch (requestError: unknown) {
        if (active) {
          setError(getApiErrorMessage(requestError, 'Không thể tải danh sách tài khoản.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [page, roleFilter, appliedSearch, version]);

  const reload = useCallback(() => {
    setVersion((value) => value + 1);
  }, []);

  const resetForm = useCallback(() => {
    setFormError('');
    setName('');
    setEmail('');
    setPassword('');
    setRole('STUDENT');
    setStudentCode('');
    setProfile(emptyProfile);
    setResetPassword('');
  }, []);

  const closeModal = useCallback(() => {
    setModal(null);
    setSelectedUser(null);
    resetForm();
  }, [resetForm]);

  const openCreate = useCallback(() => {
    resetForm();
    setModal('create');
  }, [resetForm]);

  const openEdit = useCallback((user: UserItem) => {
    setFormError('');
    setSelectedUser(user);
    setName(user.name);
    setEmail(user.email);
    setRole(user.role);
    setStudentCode(user.studentCode || '');
    setProfile({
      ...emptyProfile,
      ...user.profile,
      birthDate: user.profile?.birthDate?.slice(0, 10) || '',
    });
    setModal('edit');
  }, []);

  const openReset = useCallback((user: UserItem) => {
    setFormError('');
    setSelectedUser(user);
    setResetPassword('');
    setModal('reset');
  }, []);

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = search.trim();
    setAppliedSearch(trimmed);
    if (page !== 1) setPage(1);
    else reload();
  };

  const handleRoleFilterChange = (nextRole: Role | '') => {
    setRoleFilter(nextRole);
    setPage(1);
  };

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setFormError('');
    try {
      await usersApi.create({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        ...(role === 'STUDENT' ? { studentCode: studentCode.trim(), profile } : {}),
      });
      closeModal();
      reload();
    } catch (requestError: unknown) {
      setFormError(getApiErrorMessage(requestError, 'Không thể tạo tài khoản.'));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedUser || saving) return;
    setSaving(true);
    setFormError('');
    try {
      await usersApi.update(selectedUser.id, {
        name: name.trim(),
        email: email.trim(),
        role,
        studentCode: role === 'STUDENT' ? studentCode.trim() : null,
        ...(role === 'STUDENT' ? { profile } : {}),
      });
      if (selectedUser.id === currentUser?.id) {
        updateUser({ ...currentUser, name: name.trim(), email: email.trim() });
      }
      closeModal();
      reload();
    } catch (requestError: unknown) {
      setFormError(getApiErrorMessage(requestError, 'Không thể cập nhật tài khoản.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (user: UserItem) => {
    if (user.id === currentUser?.id) return;
    if (!window.confirm(`Xóa tài khoản ${user.email}?`)) return;
    try {
      await usersApi.remove(user.id);
      if (data.users.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (requestError: unknown) {
      window.alert(getApiErrorMessage(requestError, 'Không thể xóa tài khoản.'));
    }
  };

  const handleReset = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedUser || saving) return;
    setSaving(true);
    setFormError('');
    try {
      await usersApi.resetPassword(selectedUser.id, resetPassword);
      closeModal();
      window.alert('Đã đặt lại mật khẩu.');
    } catch (requestError: unknown) {
      setFormError(getApiErrorMessage(requestError, 'Không thể đặt lại mật khẩu.'));
    } finally {
      setSaving(false);
    }
  };

  const updateProfile = useCallback((key: keyof StudentProfile, value: string) => {
    setProfile((current) => ({ ...current, [key]: value }));
  }, []);

  const updateField = useCallback((field: 'name' | 'email' | 'password', value: string) => {
    if (field === 'name') setName(value);
    if (field === 'email') setEmail(value);
    if (field === 'password') setPassword(value);
  }, []);

  return {
    currentUser,
    data,
    loading,
    error,
    search,
    setSearch,
    roleFilter,
    handleRoleFilterChange,
    page,
    setPage,
    modal,
    selectedUser,
    name,
    email,
    password,
    role,
    setRole,
    studentCode,
    setStudentCode,
    profile,
    resetPassword,
    setResetPassword,
    saving,
    formError,
    closeModal,
    openCreate,
    openEdit,
    openReset,
    handleSearch,
    handleCreate,
    handleEdit,
    handleDelete,
    handleReset,
    updateProfile,
    updateField,
  };
}

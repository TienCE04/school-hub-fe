import ResetPasswordModal from '../components/ResetPasswordModal';
import UserFormModal from '../components/UserFormModal';
import UsersTable from '../components/UsersTable';
import { useUsers } from '../hooks/useUsers';
import type { Role } from '../types';

const UsersPage = () => {
  const {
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
  } = useUsers();

  return (
    <div>
      <div className="flex-between page-heading">
        <div>
          <h2>Quản lý tài khoản</h2>
          <p>{data.total} tài khoản</p>
        </div>
        <button className="btn-primary btn-fit" onClick={openCreate}>
          + Tạo tài khoản
        </button>
      </div>

      <div className="card glass search-card">
        <form className="toolbar-form" onSubmit={handleSearch}>
          <input
            className="form-control"
            placeholder="Tìm theo tên, email, mã sinh viên..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select
            className="form-control filter-select"
            value={roleFilter}
            onChange={(event) => handleRoleFilterChange(event.target.value as Role | '')}
          >
            <option value="">Tất cả vai trò</option>
            <option value="ADMIN">Admin</option>
            <option value="TEACHER">Giảng viên</option>
            <option value="STUDENT">Sinh viên</option>
          </select>
          <button type="submit" className="btn-secondary">
            Tìm kiếm
          </button>
        </form>
      </div>

      <UsersTable
        data={data}
        loading={loading}
        error={error}
        currentUserId={currentUser?.id}
        page={page}
        onEdit={openEdit}
        onReset={openReset}
        onDelete={(user) => void handleDelete(user)}
        onPageChange={setPage}
      />

      {modal === 'create' && (
        <UserFormModal
          saving={saving}
          error={formError}
          mode="create"
          name={name}
          email={email}
          password={password}
          role={role}
          studentCode={studentCode}
          profile={profile}
          onClose={closeModal}
          onSubmit={handleCreate}
          onFieldChange={updateField}
          onRoleChange={setRole}
          onStudentCodeChange={setStudentCode}
          onProfileChange={updateProfile}
        />
      )}

      {modal === 'edit' && (
        <UserFormModal
          saving={saving}
          error={formError}
          lockRole={selectedUser?.id === currentUser?.id}
          mode="edit"
          name={name}
          email={email}
          password={password}
          role={role}
          studentCode={studentCode}
          profile={profile}
          onClose={closeModal}
          onSubmit={handleEdit}
          onFieldChange={updateField}
          onRoleChange={setRole}
          onStudentCodeChange={setStudentCode}
          onProfileChange={updateProfile}
        />
      )}

      {modal === 'reset' && selectedUser && (
        <ResetPasswordModal
          saving={saving}
          error={formError}
          email={selectedUser.email}
          password={resetPassword}
          onPasswordChange={setResetPassword}
          onClose={closeModal}
          onSubmit={handleReset}
        />
      )}
    </div>
  );
};

export default UsersPage;

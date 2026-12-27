import { useNavigate } from 'react-router-dom';
import Pagination from '../../../shared/components/Pagination';
import ClassCard from '../components/ClassCard';
import ClassFormModal from '../components/ClassFormModal';
import { useClasses } from '../hooks/useClasses';

const ClassesPage = () => {
  const navigate = useNavigate();
  const {
    isAdmin,
    classes,
    loading,
    error,
    search,
    setSearch,
    page,
    setPage,
    totalPages,
    total,
    editingClass,
    className,
    classCode,
    classDescription,
    saving,
    formError,
    semesterId,
    semesters,
    openEdit,
    updateClassForm,
    handleEdit,
    handleDelete,
    submitSearch,
    closeModals,
  } = useClasses();

  return (
    <div>
      <div className="flex-between page-heading">
        <div>
          <h2>{isAdmin ? 'Quản lý lớp học' : 'Lớp học của tôi'}</h2>
          <p>
            {isAdmin
              ? `${total} lớp trong hệ thống · Lớp và thành viên được tạo và đồng bộ từ Quản lý lịch học`
              : `${total} lớp`}
          </p>
        </div>
      </div>

      {isAdmin && (
        <div className="card glass search-card">
          <form className="toolbar-form" onSubmit={submitSearch}>
            <input
              className="form-control"
              placeholder="Tìm theo tên hoặc mã lớp..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <button className="btn-secondary" type="submit">
              Tìm kiếm
            </button>
          </form>
        </div>
      )}

      <div className="card glass">
        {error && <p className="error-text">{error}</p>}
        {loading ? (
          <p>Đang tải...</p>
        ) : (
          <div className="grid">
            {classes.map((classItem) => (
              <ClassCard
                key={classItem.id}
                classItem={classItem}
                isAdmin={isAdmin}
                onView={(item) => navigate(`/classes/${item.code}`)}
                onEdit={openEdit}
                onDelete={(item) => void handleDelete(item)}
              />
            ))}
            {classes.length === 0 && <p>Chưa có lớp học.</p>}
          </div>
        )}
        {isAdmin && (
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        )}
      </div>

      {editingClass && (
        <ClassFormModal
          isAdmin={isAdmin}
          saving={saving}
          error={formError}
          className={className}
          classCode={classCode}
          description={classDescription}
          semesterId={semesterId}
          semesters={semesters}
          onChange={updateClassForm}
          onSubmit={handleEdit}
          onClose={closeModals}
        />
      )}
    </div>
  );
};

export default ClassesPage;

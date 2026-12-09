import { useNavigate } from 'react-router-dom';
import Pagination from '../../../shared/components/Pagination';
import ClassCard from '../components/ClassCard';
import ClassFormModal from '../components/ClassFormModal';
import MemberManagementModal from '../components/MemberManagementModal';
import { useClasses } from '../hooks/useClasses';

const ClassesPage = () => {
  const navigate = useNavigate();
  const {
    user,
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
    teachers,
    showCreate,
    editingClass,
    memberClass,
    className,
    classCode,
    classDescription,
    teacherId,
    saving,
    formError,
    semesterId,
    semesters,
    memberQuery,
    setMemberQuery,
    appliedMemberQuery,
    memberPage,
    memberResult,
    memberLoading,
    memberError,
    memberNotice,
    studentQuery,
    studentCandidates,
    candidateLoading,
    candidateSearched,
    savingMemberId,
    openCreate,
    openEdit,
    openMembers,
    updateClassForm,
    handleCreate,
    handleEdit,
    handleDelete,
    fetchMemberPage,
    submitSearch,
    submitMemberSearch,
    searchStudents,
    changeMember,
    closeModals,
    handleStudentQueryChange,
  } = useClasses();

  return (
    <div>
      <div className="flex-between page-heading">
        <div>
          <h2>{isAdmin ? 'Quản lý lớp học' : 'Lớp học của tôi'}</h2>
          <p>{isAdmin ? `${total} lớp trong hệ thống` : `${total} lớp`}</p>
        </div>
        {isAdmin && (
          <button className="btn-primary btn-fit" onClick={openCreate}>
            + Tạo lớp
          </button>
        )}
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
                onManageMembers={openMembers}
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

      {showCreate && (
        <ClassFormModal
          isAdmin={isAdmin}
          saving={saving}
          error={formError}
          mode="create"
          className={className}
          classCode={classCode}
          description={classDescription}
          teacherId={teacherId}
          semesterId={semesterId}
          semesters={semesters}
          teachers={teachers}
          onChange={updateClassForm}
          onSubmit={handleCreate}
          onClose={closeModals}
        />
      )}

      {editingClass && (
        <ClassFormModal
          isAdmin={isAdmin}
          saving={saving}
          error={formError}
          mode="edit"
          className={className}
          classCode={classCode}
          description={classDescription}
          teacherId={teacherId}
          semesterId={semesterId}
          semesters={semesters}
          teachers={teachers}
          onChange={updateClassForm}
          onSubmit={handleEdit}
          onClose={closeModals}
        />
      )}

      {memberClass && (
        <MemberManagementModal
          classItem={memberClass}
          currentUser={user}
          memberQuery={memberQuery}
          appliedQuery={appliedMemberQuery}
          memberPage={memberPage}
          memberResult={memberResult}
          memberLoading={memberLoading}
          memberError={memberError}
          memberNotice={memberNotice}
          studentQuery={studentQuery}
          studentCandidates={studentCandidates}
          candidateLoading={candidateLoading}
          candidateSearched={candidateSearched}
          savingMemberId={savingMemberId}
          onClose={closeModals}
          onSelfAdd={() => user && void changeMember('add', user)}
          onMemberSearchChange={setMemberQuery}
          onMemberSearch={submitMemberSearch}
          onMemberPage={(nextPage, query) =>
            void fetchMemberPage(memberClass.id, nextPage, query)
          }
          onStudentSearchChange={handleStudentQueryChange}
          onStudentSearch={(event) => void searchStudents(event)}
          onMemberChange={(action, member) => void changeMember(action, member)}
        />
      )}
    </div>
  );
};

export default ClassesPage;

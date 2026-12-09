import { useNavigate } from 'react-router-dom';
import SemesterFormModal from '../components/SemesterFormModal';
import SemestersTable from '../components/SemestersTable';
import { useSemesters } from '../hooks/useSemesters';

const SemestersPage = () => {
  const navigate = useNavigate();
  const {
    semesters,
    loading,
    error,
    editingSemester,
    showForm,
    openCreate,
    closeForm,
    saveSemester,
    editSemester,
    deleteSemester,
  } = useSemesters();

  return (
    <div>
      <div
        className="flex-between"
        style={{ marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}
      >
        <div>
          <h2>Quản lý học kỳ</h2>
          <p style={{ color: 'var(--text-muted)' }}>{semesters.length} học kỳ</p>
        </div>
        <button className="btn-primary" onClick={openCreate}>
          + Tạo học kỳ
        </button>
      </div>

      <div className="card glass">
        {error && <p className="error-text">{error}</p>}
        {loading ? (
          <p>Đang tải...</p>
        ) : (
          <SemestersTable
            semesters={semesters}
            onSubjects={(semester) => navigate(`/admin/schedule?semesterId=${semester.id}`)}
            onEdit={(semester) => void editSemester(semester)}
            onDelete={(semester) => void deleteSemester(semester)}
          />
        )}
      </div>

      {showForm && (
        <SemesterFormModal
          semester={editingSemester}
          onClose={closeForm}
          onSubmit={saveSemester}
        />
      )}
    </div>
  );
};

export default SemestersPage;

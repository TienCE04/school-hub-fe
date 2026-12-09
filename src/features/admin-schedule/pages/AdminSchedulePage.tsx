import ImportScheduleCard from '../components/ImportScheduleCard';
import SubjectFormModal from '../components/SubjectFormModal';
import SubjectsTable from '../components/SubjectsTable';
import { useAdminSchedule } from '../hooks/useAdminSchedule';
import { formatWeekRanges } from '../utils';

const AdminSchedulePage = () => {
  const {
    semesters,
    semesterId,
    selectedSemester,
    handleSemesterChange,
    subjects,
    teachers,
    loading,
    error,
    showModal,
    saving,
    formError,
    editingSubject,
    form,
    selectedStudents,
    studentQuery,
    studentMatches,
    studentSearchMessage,
    studentSearchLoading,
    importRows,
    importing,
    readingImport,
    importMessage,
    importFileName,
    importFileRef,
    scheduleDataReady,
    importValidation,
    importTemplate,
    openAdd,
    openEdit,
    closeModal,
    updateForm,
    handleStudentQueryChange,
    searchStudents,
    addStudent,
    removeStudent,
    handleSubmit,
    handleDelete,
    handleImportFile,
    downloadImportTemplate,
    submitImport,
  } = useAdminSchedule();

  return (
    <div>
      <div className="flex-between page-heading">
        <div>
          <h2>Quản lý lịch học &amp; môn học</h2>
          <p>Tạo lịch thủ công, chọn tuần riêng cho môn hoặc nhập từ file.</p>
        </div>
        <button
          className="btn-primary btn-fit"
          disabled={!semesterId}
          onClick={openAdd}
        >
          + Thêm lịch thủ công
        </button>
      </div>

      <div className="card glass semester-selector">
        <label htmlFor="schedule-semester">Học kỳ</label>
        <select
          id="schedule-semester"
          disabled={importing}
          className="form-control"
          value={semesterId}
          onChange={(event) =>
            handleSemesterChange(
              event.target.value ? Number(event.target.value) : '',
            )
          }
        >
          <option value="">Chọn học kỳ</option>
          {semesters.map((semester) => (
            <option key={semester.id} value={semester.id}>
              {semester.semesterName}
            </option>
          ))}
        </select>
      </div>

      {selectedSemester && (
        <p className="member-hint schedule-semester-weeks">
          Học kỳ {selectedSemester.semesterName}: tuần 1–
          {selectedSemester.totalWeeks}. Tuần học chung:{' '}
          {formatWeekRanges(selectedSemester.weekRanges) || 'chưa cấu hình'}.
          Môn có thể chọn khoảng tuần riêng khi tạo hoặc sửa lịch.
        </p>
      )}

      <ImportScheduleCard
        key={`${semesterId}-${importFileName}`}
        semester={selectedSemester}
        rows={importRows}
        validation={importValidation}
        templateExamples={importTemplate?.exampleRows.length || 0}
        dataReady={scheduleDataReady}
        reading={readingImport}
        importing={importing}
        message={importMessage}
        fileName={importFileName}
        fileRef={importFileRef}
        onFileChange={(event) => void handleImportFile(event)}
        onDownloadTemplate={downloadImportTemplate}
        onChooseFile={() => importFileRef.current?.click()}
        onSubmit={() => void submitImport()}
      />

      {error && <p className="error-text schedule-page-error">{error}</p>}

      <SubjectsTable
        subjects={subjects}
        semesterWeekRanges={selectedSemester?.weekRanges}
        loading={loading}
        onEdit={openEdit}
        onDelete={(subject) => void handleDelete(subject)}
      />

      {showModal && selectedSemester && (
        <SubjectFormModal
          semester={selectedSemester}
          saving={saving}
          error={formError}
          editingSubject={editingSubject}
          form={form}
          teachers={teachers}
          selectedStudents={selectedStudents}
          studentQuery={studentQuery}
          studentMatches={studentMatches}
          studentSearchMessage={studentSearchMessage}
          studentSearchLoading={studentSearchLoading}
          onClose={closeModal}
          onSubmit={handleSubmit}
          onFormChange={updateForm}
          onStudentQueryChange={handleStudentQueryChange}
          onSearchStudents={() => void searchStudents()}
          onAddStudent={addStudent}
          onRemoveStudent={removeStudent}
        />
      )}
    </div>
  );
};

export default AdminSchedulePage;

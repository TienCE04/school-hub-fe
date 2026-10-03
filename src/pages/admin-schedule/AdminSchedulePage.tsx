/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { getApiErrorMessage } from '../../utils/apiError';
import ImportScheduleCard from './components/ImportScheduleCard';
import SubjectFormModal from './components/SubjectFormModal';
import SubjectsTable from './components/SubjectsTable';
import { blankForm, dateInput, parseCsv, timeInput } from './utils';
import type { ImportRow, Semester, Subject, SubjectForm, User, UserResponse } from './types';

const AdminSchedulePage = () => {
  const [searchParams] = useSearchParams();
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [semesterId, setSemesterId] = useState<number | ''>('');
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [teachers, setTeachers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [form, setForm] = useState<SubjectForm>(blankForm());
  const [selectedStudents, setSelectedStudents] = useState<User[]>([]);
  const [studentQuery, setStudentQuery] = useState('');
  const [studentMatches, setStudentMatches] = useState<User[]>([]);
  const [studentSearchMessage, setStudentSearchMessage] = useState('');
  const [studentSearchLoading, setStudentSearchLoading] = useState(false);
  const [studentSelectionChanged, setStudentSelectionChanged] = useState(false);
  const [importRows, setImportRows] = useState<ImportRow[]>([]);
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState('');
  const [importFileName, setImportFileName] = useState('');
  const importFileRef = useRef<HTMLInputElement>(null);

  const fetchSemesters = async () => {
    try {
      const response = await api.get<Semester[]>('/schedule');
      const items = response.data || [];
      setSemesters(items);
      const queryId = Number(searchParams.get('semesterId'));
      setSemesterId(items.some((item) => item.id === queryId) ? queryId : (items[0]?.id || ''));
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, 'Không thể tải học kỳ.'));
    }
  };

  const fetchTeachers = async () => {
    try {
      const response = await api.get<UserResponse>('/users', { params: { role: 'TEACHER', limit: 100 } });
      setTeachers(response.data.users || []);
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, 'Không thể tải danh sách giảng viên.'));
    }
  };

  const fetchSubjects = async (id: number) => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get<Subject[]>(`/schedule/semesters/${id}/subjects`);
      setSubjects(response.data || []);
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, 'Không thể tải danh sách môn học.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void fetchSemesters(); void fetchTeachers(); }, []);
  useEffect(() => { if (semesterId) void fetchSubjects(semesterId); else { setSubjects([]); setLoading(false); } }, [semesterId]);

  const resetStudentSearch = () => {
    setStudentQuery('');
    setStudentMatches([]);
    setStudentSearchMessage('');
    setStudentSelectionChanged(false);
  };

  const openAdd = () => {
    setEditingSubject(null);
    setForm(blankForm());
    setSelectedStudents([]);
    resetStudentSearch();
    setShowModal(true);
  };

  const openEdit = (subject: Subject) => {
    setEditingSubject(subject);
    setForm({ title: subject.title, subjectCode: subject.subjectCode, classCode: subject.classCode, location: subject.location, session: subject.session, startTime: timeInput(subject.startTime), endTime: timeInput(subject.endTime), startDate: dateInput(new Date(subject.startDate)), teacherId: String(subject.teacher?.id || '') });
    setSelectedStudents(subject.students || []);
    resetStudentSearch();
    setShowModal(true);
  };

  const updateForm = (key: keyof SubjectForm, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const searchStudents = async () => {
    const query = studentQuery.trim();
    if (query.length < 2) {
      setStudentSearchMessage('Nhập ít nhất 2 ký tự để tìm sinh viên.');
      setStudentMatches([]);
      return;
    }
    setStudentSearchLoading(true);
    setStudentSearchMessage('');
    try {
      const response = await api.get<UserResponse>('/users', { params: { role: 'STUDENT', search: query, limit: 15 } });
      setStudentMatches((response.data.users || []).filter((student) => !selectedStudents.some((selected) => selected.id === student.id)));
      if (response.data.users.length === 0) setStudentSearchMessage('Không tìm thấy sinh viên phù hợp.');
    } catch (requestError: unknown) {
      setStudentSearchMessage(getApiErrorMessage(requestError, 'Không thể tìm sinh viên.'));
    } finally {
      setStudentSearchLoading(false);
    }
  };

  const addStudent = (student: User) => {
    setSelectedStudents((current) => current.some((item) => item.id === student.id) ? current : [...current, student]);
    setStudentMatches((current) => current.filter((item) => item.id !== student.id));
    setStudentSelectionChanged(true);
  };

  const removeStudent = (studentId: number) => {
    setSelectedStudents((current) => current.filter((student) => student.id !== studentId));
    setStudentSelectionChanged(true);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!semesterId) return;
    const startTime = new Date(`${form.startDate}T${form.startTime}`);
    const endTime = new Date(`${form.startDate}T${form.endTime}`);
    if (endTime <= startTime) { window.alert('Giờ kết thúc phải sau giờ bắt đầu.'); return; }

    const payload = {
      title: form.title.trim(), subjectCode: form.subjectCode.trim(), classCode: form.classCode.trim() || undefined,
      location: form.location.trim(), session: form.session, startTime: startTime.toISOString(), endTime: endTime.toISOString(),
      startDate: new Date(`${form.startDate}T00:00:00`).toISOString(), teacherId: form.teacherId ? Number(form.teacherId) : null,
      ...(!editingSubject || studentSelectionChanged ? { studentIds: selectedStudents.map((student) => student.id) } : {}),
    };

    try {
      if (editingSubject) await api.put(`/schedule/subjects/${editingSubject.id}`, payload);
      else await api.post(`/schedule/${semesterId}/subjects`, payload);
      setShowModal(false);
      await fetchSubjects(semesterId);
    } catch (requestError: unknown) {
      window.alert(getApiErrorMessage(requestError, 'Không thể lưu môn học.'));
    }
  };

  const handleDelete = async (subject: Subject) => {
    if (!window.confirm(`Xóa môn ${subject.subjectCode} - ${subject.title}?`)) return;
    try {
      await api.delete(`/schedule/subjects/${subject.id}`);
      if (semesterId) await fetchSubjects(semesterId);
    } catch (requestError: unknown) {
      window.alert(getApiErrorMessage(requestError, 'Không thể xóa môn học.'));
    }
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setImportFileName(file.name);
    setImportMessage('');
    try {
      const rows = parseCsv(await file.text());
      if (rows.length === 0) throw new Error('File chưa có dòng dữ liệu.');
      if (rows.length > 2000) throw new Error('Mỗi lần chỉ nhập tối đa 2.000 dòng.');
      setImportRows(rows);
      setImportMessage(`Đã đọc ${rows.length} dòng từ ${file.name}. Kiểm tra dữ liệu xem trước rồi bấm Nhập lịch.`);
    } catch (requestError: unknown) {
      setImportRows([]);
      setImportFileName('');
      setImportMessage(getApiErrorMessage(requestError, 'Không đọc được file CSV.'));
    } finally {
      event.target.value = '';
    }
  };

  const downloadImportTemplate = () => {
    const content = '\uFEFFstudentCode,subjectCode,title,classCode,location,session,startDate,startTime,endTime,teacherEmail\nSV001,IT101,Lập trình cơ bản,IT101-01,Phòng A101,MORNING,2026-09-07,07:00,09:00,teacher@example.edu.vn\n';
    const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url; anchor.download = 'mau-lich-sinh-vien.csv'; anchor.click();
    URL.revokeObjectURL(url);
  };

  const submitImport = async () => {
    if (!semesterId || importRows.length === 0) return;
    setImporting(true);
    setImportMessage('');
    try {
      const response = await api.post<{ message: string }>(`/schedule/semesters/${semesterId}/import`, { rows: importRows });
      setImportMessage(response.data.message);
      setImportRows([]);
      await fetchSubjects(semesterId);
    } catch (requestError: unknown) {
      setImportMessage(getApiErrorMessage(requestError, 'Không thể nhập lịch sinh viên.'));
    } finally {
      setImporting(false);
    }
  };

  return (
    <div>
      <div className="flex-between page-heading">
        <div><h2>Quản lý lịch học & môn học</h2><p>Tạo lịch thủ công, gán sinh viên hoặc nhập từ file.</p></div>
        <button className="btn-primary btn-fit" disabled={!semesterId} onClick={openAdd}>+ Thêm lịch thủ công</button>
      </div>
      <div className="card glass semester-selector">
        <label htmlFor="schedule-semester">Học kỳ</label>
        <select id="schedule-semester" className="form-control" value={semesterId} onChange={(event) => setSemesterId(event.target.value ? Number(event.target.value) : '')}>
          <option value="">Chọn học kỳ</option>
          {semesters.map((semester) => <option key={semester.id} value={semester.id}>{semester.semesterName}</option>)}
        </select>
      </div>
      <ImportScheduleCard semesterId={semesterId} rows={importRows} importing={importing} message={importMessage} fileName={importFileName} fileRef={importFileRef} onFileChange={(event) => void handleImportFile(event)} onDownloadTemplate={downloadImportTemplate} onChooseFile={() => importFileRef.current?.click()} onSubmit={() => void submitImport()} />
      {error && <p className="error-text schedule-page-error">{error}</p>}
      <SubjectsTable subjects={subjects} loading={loading} onEdit={openEdit} onDelete={(subject) => void handleDelete(subject)} />
      {showModal && <SubjectFormModal editingSubject={editingSubject} form={form} teachers={teachers} selectedStudents={selectedStudents} studentQuery={studentQuery} studentMatches={studentMatches} studentSearchMessage={studentSearchMessage} studentSearchLoading={studentSearchLoading} onClose={() => setShowModal(false)} onSubmit={handleSubmit} onFormChange={updateForm} onStudentQueryChange={(value) => { setStudentQuery(value); setStudentMatches([]); setStudentSearchMessage(''); }} onSearchStudents={() => void searchStudents()} onAddStudent={addStudent} onRemoveStudent={removeStudent} />}
    </div>
  );
};

export default AdminSchedulePage;

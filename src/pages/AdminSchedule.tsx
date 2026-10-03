import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { getApiErrorMessage } from '../utils/apiError';

/* Data-fetch effects intentionally synchronize local state after an API response. */
/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */

type Session = 'MORNING' | 'AFTERNOON' | 'EVENING';
interface Semester { id: number; semesterName: string; }
interface User { id: number; name: string; email: string; role: string; studentCode?: string | null; }
interface Subject { id: number; title: string; subjectCode: string; classCode: string; location: string; startTime: string; endTime: string; startDate: string; session: Session; teacher: User | null; students: User[]; class?: { id: number; name: string; code: string } | null; }
interface UserResponse { users: User[]; }
interface SubjectForm { title: string; subjectCode: string; classCode: string; location: string; session: Session; startTime: string; endTime: string; startDate: string; teacherId: string; }
type ImportRow = Record<string, string>;

const parseCsv = (text: string): ImportRow[] => {
  const delimiter = (text.split(/\r?\n/, 1)[0].match(/\t/g) || []).length > (text.split(/\r?\n/, 1)[0].match(/,/g) || []).length ? '\t' : ',';
  const matrix: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === '"') {
      if (quoted && text[index + 1] === '"') { cell += '"'; index += 1; }
      else quoted = !quoted;
    } else if (char === delimiter && !quoted) {
      row.push(cell); cell = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && text[index + 1] === '\n') index += 1;
      row.push(cell); matrix.push(row); row = []; cell = '';
    } else cell += char;
  }
  if (cell || row.length) { row.push(cell); matrix.push(row); }
  const headers = (matrix.shift() || []).map((header) => header.replace(/^\uFEFF/, '').trim());
  const required = ['studentCode', 'subjectCode', 'title', 'classCode', 'startDate', 'startTime', 'endTime'];
  const missing = required.filter((header) => !headers.includes(header));
  if (missing.length) throw new Error(`Thiếu cột bắt buộc: ${missing.join(', ')}`);
  return matrix
    .filter((values) => values.some((value) => value.trim()))
    .map((values) => Object.fromEntries(headers.map((header, index) => [header, (values[index] || '').trim()])));
};

const dateInput = (value: Date) => {
  const pad = (number: number) => String(number).padStart(2, '0');
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
};
const timeInput = (value: string) => {
  const date = new Date(value);
  const pad = (number: number) => String(number).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
const blankForm = (): SubjectForm => {
  const today = new Date();
  const date = dateInput(today);
  return { title: '', subjectCode: '', classCode: '', location: '', session: 'MORNING', startTime: '07:00', endTime: '09:00', startDate: date, teacherId: '' };
};

const AdminSchedule = () => {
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
    } catch (requestError: unknown) { setError(getApiErrorMessage(requestError, 'Không thể tải học kỳ.')); }
  };
  const fetchTeachers = async () => {
    try { const response = await api.get<UserResponse>('/users', { params: { role: 'TEACHER', limit: 100 } }); setTeachers(response.data.users || []); }
    catch (requestError: unknown) { setError(getApiErrorMessage(requestError, 'Không thể tải danh sách giảng viên.')); }
  };
  const fetchSubjects = async (id: number) => {
    setLoading(true); setError('');
    try { const response = await api.get<Subject[]>(`/schedule/semesters/${id}/subjects`); setSubjects(response.data || []); }
    catch (requestError: unknown) { setError(getApiErrorMessage(requestError, 'Không thể tải danh sách môn học.')); }
    finally { setLoading(false); }
  };

  useEffect(() => { void fetchSemesters(); void fetchTeachers(); }, []);
  useEffect(() => { if (semesterId) void fetchSubjects(semesterId); else { setSubjects([]); setLoading(false); } }, [semesterId]);

  const openAdd = () => {
    setEditingSubject(null); setForm(blankForm()); setSelectedStudents([]);
    setStudentQuery(''); setStudentMatches([]); setStudentSearchMessage(''); setStudentSelectionChanged(false);
    setShowModal(true);
  };
  const openEdit = (subject: Subject) => {
    setEditingSubject(subject);
    setForm({ title: subject.title, subjectCode: subject.subjectCode, classCode: subject.classCode, location: subject.location, session: subject.session, startTime: timeInput(subject.startTime), endTime: timeInput(subject.endTime), startDate: dateInput(new Date(subject.startDate)), teacherId: String(subject.teacher?.id || '') });
    setSelectedStudents(subject.students || []);
    setStudentQuery(''); setStudentMatches([]); setStudentSearchMessage(''); setStudentSelectionChanged(false);
    setShowModal(true);
  };
  const updateForm = (key: keyof SubjectForm, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const searchStudents = async () => {
    const query = studentQuery.trim();
    if (query.length < 2) { setStudentSearchMessage('Nhập ít nhất 2 ký tự để tìm sinh viên.'); setStudentMatches([]); return; }
    setStudentSearchLoading(true); setStudentSearchMessage('');
    try {
      const response = await api.get<UserResponse>('/users', { params: { role: 'STUDENT', search: query, limit: 15 } });
      setStudentMatches((response.data.users || []).filter((student) => !selectedStudents.some((selected) => selected.id === student.id)));
      if (response.data.users.length === 0) setStudentSearchMessage('Không tìm thấy sinh viên phù hợp.');
    } catch (requestError: unknown) {
      setStudentSearchMessage(getApiErrorMessage(requestError, 'Không thể tìm sinh viên.'));
    } finally { setStudentSearchLoading(false); }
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
    const payload = { title: form.title.trim(), subjectCode: form.subjectCode.trim(), classCode: form.classCode.trim() || undefined, location: form.location.trim(), session: form.session, startTime: startTime.toISOString(), endTime: endTime.toISOString(), startDate: new Date(`${form.startDate}T00:00:00`).toISOString(), teacherId: form.teacherId ? Number(form.teacherId) : null, ...(!editingSubject || studentSelectionChanged ? { studentIds: selectedStudents.map((student) => student.id) } : {}) };
    try {
      if (editingSubject) await api.put(`/schedule/subjects/${editingSubject.id}`, payload);
      else await api.post(`/schedule/${semesterId}/subjects`, payload);
      setShowModal(false); await fetchSubjects(semesterId);
    } catch (requestError: unknown) { window.alert(getApiErrorMessage(requestError, 'Không thể lưu môn học.')); }
  };
  const handleDelete = async (subject: Subject) => {
    if (!window.confirm(`Xóa môn ${subject.subjectCode} - ${subject.title}?`)) return;
    try { await api.delete(`/schedule/subjects/${subject.id}`); if (semesterId) await fetchSubjects(semesterId); }
    catch (requestError: unknown) { window.alert(getApiErrorMessage(requestError, 'Không thể xóa môn học.')); }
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
    setImporting(true); setImportMessage('');
    try {
      const response = await api.post<{ message: string }>(`/schedule/semesters/${semesterId}/import`, { rows: importRows });
      setImportMessage(response.data.message);
      setImportRows([]);
      await fetchSubjects(semesterId);
    } catch (requestError: unknown) {
      setImportMessage(getApiErrorMessage(requestError, 'Không thể nhập lịch sinh viên.'));
    } finally { setImporting(false); }
  };

  return <div>
    <div className="flex-between" style={{ marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}><div><h2>Quản lý lịch học & môn học</h2><p style={{ color: 'var(--text-muted)' }}>Tạo lịch thủ công, gán sinh viên hoặc nhập từ file.</p></div><button className="btn-primary" style={{ width: 'auto' }} disabled={!semesterId} onClick={openAdd}>+ Thêm lịch thủ công</button></div>
    <div className="card glass" style={{ marginBottom: '1.5rem' }}><label>Học kỳ</label><select className="form-control" value={semesterId} onChange={(event) => setSemesterId(event.target.value ? Number(event.target.value) : '')}><option value="">Chọn học kỳ</option>{semesters.map((semester) => <option key={semester.id} value={semester.id}>{semester.semesterName}</option>)}</select></div>
    <div className="card glass" style={{ marginBottom: '1.5rem' }}>
      <div className="flex-between" style={{ gap: '1rem', flexWrap: 'wrap' }}><div><strong>Nhập lịch sinh viên từ CSV</strong><p style={{ color: 'var(--text-muted)', marginTop: '.25rem' }}>Mỗi dòng là một sinh viên trong một lớp môn. Các dòng cùng mã môn, mã lớp và khung giờ được gom chung.</p></div><button type="button" className="btn-secondary" onClick={downloadImportTemplate}>Tải file mẫu</button></div>
      <div style={{ display: 'flex', gap: '.75rem', alignItems: 'center', flexWrap: 'wrap', marginTop: '1rem' }}><input ref={importFileRef} hidden type="file" accept=".csv,.tsv,text/csv,text/tab-separated-values" onChange={(event) => void handleImportFile(event)} /><button type="button" className="btn-secondary" disabled={!semesterId || importing} onClick={() => importFileRef.current?.click()}>Chọn file lịch</button><span style={{ color: 'var(--text-muted)' }}>{importFileName || 'Chưa chọn file CSV/TSV'}</span><button type="button" className="btn-primary" style={{ width: 'auto' }} disabled={!semesterId || importRows.length === 0 || importing} onClick={() => void submitImport()}>{importing ? 'Đang nhập…' : `Nhập ${importRows.length || ''} dòng`}</button></div>
      <small style={{ display: 'block', color: 'var(--text-muted)', marginTop: '.5rem' }}>Cột bắt buộc: studentCode, subjectCode, title, classCode, startDate (YYYY-MM-DD, ngày học đầu tiên), startTime, endTime. Lịch sẽ lặp theo tuần trong học kỳ. Có thể thêm location, session và teacherEmail.</small>
      {importMessage && <p style={{ marginTop: '.75rem' }}>{importMessage}</p>}
      {importRows.length > 0 && <div className="table-container" style={{ marginTop: '1rem' }}><table><thead><tr><th>Mã SV</th><th>Mã môn</th><th>Tên môn</th><th>Lớp</th><th>Ngày</th><th>Giờ</th></tr></thead><tbody>{importRows.slice(0, 5).map((row, index) => <tr key={`${row.studentCode}-${row.subjectCode}-${index}`}><td>{row.studentCode}</td><td>{row.subjectCode}</td><td>{row.title}</td><td>{row.classCode}</td><td>{row.startDate}</td><td>{row.startTime}–{row.endTime}</td></tr>)}</tbody></table>{importRows.length > 5 && <small>Hiển thị 5/{importRows.length} dòng.</small>}</div>}
    </div>
    <div className="card glass">
      <div className="flex-between" style={{ marginBottom: '1rem' }}><div><h3>Lịch học trong học kỳ</h3><p style={{ color: 'var(--text-muted)' }}>{subjects.length} môn/lớp đã tạo</p></div></div>
      {error && <p className="error-text">{error}</p>}
      {loading ? <p>Đang tải...</p> : <div className="table-container"><table><thead><tr><th>Môn học</th><th>Lớp</th><th>Phòng</th><th>Thời gian</th><th>Giảng viên</th><th>Sinh viên</th><th>Thao tác</th></tr></thead><tbody>
        {subjects.map((subject) => <tr key={subject.id}><td><strong>{subject.subjectCode}</strong><br />{subject.title}</td><td>{subject.classCode}</td><td>{subject.location}</td><td>{new Date(subject.startDate).toLocaleDateString('vi-VN')}<br />{new Date(subject.startTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} – {new Date(subject.endTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</td><td>{subject.teacher?.name || 'Chưa gán'}</td><td><span className="badge">{subject.students?.length || 0}</span></td><td><div style={{ display: 'flex', gap: '0.5rem' }}><button className="btn-secondary" onClick={() => openEdit(subject)}>Sửa</button><button className="btn-secondary" style={{ borderColor: '#ef4444', color: '#ef4444' }} onClick={() => void handleDelete(subject)}>Xóa</button></div></td></tr>)}
        {subjects.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center' }}>Chưa có lịch học trong học kỳ.</td></tr>}
      </tbody></table></div>}
    </div>

    {showModal && <div className="modal-overlay"><div className="modal-content glass schedule-modal-content">
      <button className="modal-close" type="button" onClick={() => setShowModal(false)} aria-label="Đóng">✕</button>
      <div className="modal-heading"><h3>{editingSubject ? 'Sửa lịch học' : 'Thêm lịch học thủ công'}</h3><p>Nhập buổi học đầu tiên; lịch sẽ lặp theo tuần trong học kỳ đã chọn.</p></div>
      <form className="schedule-form-grid" onSubmit={handleSubmit}>
        <div className="form-group"><label>Tên môn</label><input className="form-control" value={form.title} onChange={(event) => updateForm('title', event.target.value)} required /></div>
        <div className="form-group"><label>Mã môn</label><input className="form-control" value={form.subjectCode} onChange={(event) => updateForm('subjectCode', event.target.value)} required /></div>
        <div className="form-group"><label>Mã lớp</label><input className="form-control" value={form.classCode} onChange={(event) => updateForm('classCode', event.target.value)} placeholder="Để trống để tự sinh" /></div>
        <div className="form-group"><label>Phòng học</label><input className="form-control" value={form.location} onChange={(event) => updateForm('location', event.target.value)} required /></div>
        <div className="form-group"><label>Ca học</label><select className="form-control" value={form.session} onChange={(event) => updateForm('session', event.target.value)}><option value="MORNING">Sáng</option><option value="AFTERNOON">Chiều</option><option value="EVENING">Tối</option></select></div>
        <div className="form-group"><label>Ngày học đầu tiên</label><input type="date" className="form-control" value={form.startDate} onChange={(event) => updateForm('startDate', event.target.value)} required /></div>
        <div className="form-group"><label>Giờ bắt đầu</label><input type="time" className="form-control" value={form.startTime} onChange={(event) => updateForm('startTime', event.target.value)} required /></div>
        <div className="form-group"><label>Giờ kết thúc</label><input type="time" className="form-control" value={form.endTime} onChange={(event) => updateForm('endTime', event.target.value)} required /></div>
        <div className="form-group"><label>Giảng viên</label><select className="form-control" value={form.teacherId} onChange={(event) => updateForm('teacherId', event.target.value)}><option value="">Chưa gán</option>{teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.name} ({teacher.email})</option>)}</select></div>
        <div className="schedule-students-field">
          <div className="flex-between"><div><strong>Sinh viên theo học</strong><p className="member-hint">Tìm theo tên, email hoặc mã SV rồi bấm Thêm.</p></div><span className="badge">{selectedStudents.length} đã chọn</span></div>
          <div className="compact-search"><input className="form-control" value={studentQuery} onChange={(event) => { setStudentQuery(event.target.value); setStudentMatches([]); setStudentSearchMessage(''); }} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); void searchStudents(); } }} placeholder="Nhập ít nhất 2 ký tự" /><button type="button" className="btn-secondary" onClick={() => void searchStudents()}>Tìm sinh viên</button></div>
          {studentSearchMessage && <p className="member-hint">{studentSearchMessage}</p>}
          {studentSearchLoading && <p className="member-hint">Đang tìm...</p>}
          {studentMatches.length > 0 && <div className="student-picker-results">{studentMatches.map((student) => <button type="button" key={student.id} className="student-picker-item" onClick={() => addStudent(student)}><span><strong>{student.name}</strong><small>{student.studentCode || student.email}</small></span><span>+ Thêm</span></button>)}</div>}
          {selectedStudents.length > 0 ? <div className="selected-students">{selectedStudents.map((student) => <span className="selected-student" key={student.id}>{student.name} · {student.studentCode || student.email}<button type="button" onClick={() => removeStudent(student.id)} aria-label={`Bỏ ${student.name}`}>×</button></span>)}</div> : <p className="member-hint">Chưa gán sinh viên. Có thể tạo môn trước rồi bổ sung sau.</p>}
        </div>
        <button className="btn-primary" type="submit">{editingSubject ? 'Lưu thay đổi' : 'Tạo lịch học'}</button>
      </form>
    </div></div>}
  </div>;
};

export default AdminSchedule;

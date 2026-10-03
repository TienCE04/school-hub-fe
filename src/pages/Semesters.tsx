import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { getApiErrorMessage } from '../utils/apiError';

/* Data-fetch effects intentionally synchronize local state after an API response. */
/* eslint-disable react-hooks/set-state-in-effect */

interface Semester {
  id: number;
  semesterName: string;
  startDate: string;
  endDate: string;
  totalWeeks: number;
  subjectCount?: number;
}

const toDateInput = (value: string) => value ? value.slice(0, 10) : '';

const calculateWeeks = (startDate: string, endDate: string) => {
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  return Math.max(1, Math.ceil((end.getTime() - start.getTime() + 24 * 60 * 60 * 1000) / (7 * 24 * 60 * 60 * 1000)));
};

const Semesters = () => {
  const navigate = useNavigate();
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editingSemester, setEditingSemester] = useState<Semester | null>(null);

  const [semesterName, setSemesterName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchSemesters = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get<Semester[]>('/schedule');
      setSemesters(response.data || []);
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, 'Không thể tải danh sách học kỳ.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void fetchSemesters(); }, []);

  const validateDates = (start: string, end: string) => {
    if (!start || !end || end < start) {
      window.alert('Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.');
      return false;
    }
    return true;
  };

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    if (!validateDates(startDate, endDate)) return;
    try {
      const totalWeeks = calculateWeeks(startDate, endDate);
      await api.post('/schedule', { semesterName: semesterName.trim(), startDate, endDate, totalWeeks, weekRanges: [{ startWeek: 1, endWeek: totalWeeks }] });
      setShowCreate(false);
      setSemesterName(''); setStartDate(''); setEndDate('');
      await fetchSemesters();
    } catch (requestError: unknown) {
      window.alert(getApiErrorMessage(requestError, 'Không thể tạo học kỳ.'));
    }
  };

  const openEdit = (semester: Semester) => {
    setEditingSemester(semester);
    setSemesterName(semester.semesterName);
    setStartDate(toDateInput(semester.startDate));
    setEndDate(toDateInput(semester.endDate));
    setShowEdit(true);
  };

  const handleEdit = async (event: FormEvent) => {
    event.preventDefault();
    if (!editingSemester || !validateDates(startDate, endDate)) return;
    try {
      const totalWeeks = calculateWeeks(startDate, endDate);
      await api.put(`/schedule/semesters/${editingSemester.id}`, { semesterName: semesterName.trim(), startDate, endDate, totalWeeks, weekRanges: [{ startWeek: 1, endWeek: totalWeeks }] });
      setShowEdit(false);
      setEditingSemester(null);
      await fetchSemesters();
    } catch (requestError: unknown) {
      window.alert(getApiErrorMessage(requestError, 'Không thể cập nhật học kỳ.'));
    }
  };

  const handleDelete = async (semester: Semester) => {
    if (!window.confirm(`Xóa học kỳ ${semester.semesterName}? Học kỳ có môn học sẽ không được xóa.`)) return;
    try {
      await api.delete(`/schedule/semesters/${semester.id}`);
      await fetchSemesters();
    } catch (requestError: unknown) {
      window.alert(getApiErrorMessage(requestError, 'Không thể xóa học kỳ.'));
    }
  };

  const closeModal = () => { setShowCreate(false); setShowEdit(false); setEditingSemester(null); };

  return (
    <div>
      <div className="flex-between" style={{ marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
        <div><h2>Quản lý học kỳ</h2><p style={{ color: 'var(--text-muted)' }}>{semesters.length} học kỳ</p></div>
        <button className="btn-primary" style={{ width: 'auto' }} onClick={() => { setSemesterName(''); setStartDate(''); setEndDate(''); setShowCreate(true); }}>+ Tạo học kỳ</button>
      </div>

      <div className="card glass">
        {error && <p className="error-text">{error}</p>}
        {loading ? <p>Đang tải...</p> : <div className="table-container"><table>
          <thead><tr><th>ID</th><th>Tên học kỳ</th><th>Bắt đầu</th><th>Kết thúc</th><th>Số tuần</th><th>Số môn</th><th>Thao tác</th></tr></thead>
          <tbody>
            {semesters.map((semester) => <tr key={semester.id}>
              <td>{semester.id}</td><td>{semester.semesterName}</td><td>{new Date(semester.startDate).toLocaleDateString()}</td><td>{new Date(semester.endDate).toLocaleDateString()}</td><td>{semester.totalWeeks}</td><td>{semester.subjectCount || 0}</td>
              <td><div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button className="btn-secondary" onClick={() => navigate(`/admin/schedule?semesterId=${semester.id}`)}>Môn học</button>
                <button className="btn-secondary" onClick={() => openEdit(semester)}>Sửa</button>
                <button className="btn-secondary" style={{ borderColor: '#ef4444', color: '#ef4444' }} onClick={() => void handleDelete(semester)}>Xóa</button>
              </div></td>
            </tr>)}
            {semesters.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center' }}>Chưa có học kỳ.</td></tr>}
          </tbody>
        </table></div>}
      </div>

      {(showCreate || showEdit) && <div className="modal-overlay"><div className="modal-content glass"><button className="modal-close" onClick={closeModal}>✕</button><h3>{showEdit ? 'Sửa học kỳ' : 'Tạo học kỳ'}</h3>
        <form onSubmit={showEdit ? handleEdit : handleCreate}>
          <div className="form-group"><label>Tên học kỳ</label><input className="form-control" value={semesterName} onChange={(event) => setSemesterName(event.target.value)} placeholder="Ví dụ: 2026.1" required /></div>
          <div className="form-group"><label>Ngày bắt đầu</label><input type="date" className="form-control" value={startDate} onChange={(event) => setStartDate(event.target.value)} required /></div>
          <div className="form-group"><label>Ngày kết thúc</label><input type="date" className="form-control" value={endDate} onChange={(event) => setEndDate(event.target.value)} required /></div>
          <button type="submit" className="btn-primary">{showEdit ? 'Lưu thay đổi' : 'Tạo học kỳ'}</button>
        </form>
      </div></div>}
    </div>
  );
};

export default Semesters;

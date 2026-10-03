import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { getApiErrorMessage } from '../../utils/apiError';
import SemesterFormModal from './components/SemesterFormModal';
import SemestersTable from './components/SemestersTable';
import type { Semester, SemesterFormValues } from './types';

const calculateWeeks = (startDate: string, endDate: string) => {
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  return Math.max(1, Math.ceil((end.getTime() - start.getTime() + 24 * 60 * 60 * 1000) / (7 * 24 * 60 * 60 * 1000)));
};

const SemestersPage = () => {
  const navigate = useNavigate();
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingSemester, setEditingSemester] = useState<Semester | null>(null);
  const [showForm, setShowForm] = useState(false);

  const fetchSemesters = useCallback(async () => {
    setLoading(true);
    setError('');
    try { const response = await api.get<Semester[]>('/schedule'); setSemesters(response.data || []); }
    catch (requestError: unknown) { setError(getApiErrorMessage(requestError, 'Không thể tải danh sách học kỳ.')); }
    finally { setLoading(false); }
  }, []);

  // Initial data loading is tied to this page lifecycle.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void fetchSemesters(); }, [fetchSemesters]);

  const saveSemester = async (values: SemesterFormValues) => {
    const totalWeeks = calculateWeeks(values.startDate, values.endDate);
    try {
      if (editingSemester) await api.put(`/schedule/semesters/${editingSemester.id}`, { ...values, totalWeeks, weekRanges: [{ startWeek: 1, endWeek: totalWeeks }] });
      else await api.post('/schedule', { ...values, totalWeeks, weekRanges: [{ startWeek: 1, endWeek: totalWeeks }] });
      setShowForm(false); setEditingSemester(null); await fetchSemesters();
    } catch (requestError: unknown) { window.alert(getApiErrorMessage(requestError, editingSemester ? 'Không thể cập nhật học kỳ.' : 'Không thể tạo học kỳ.')); }
  };

  const deleteSemester = async (semester: Semester) => {
    if (!window.confirm(`Xóa học kỳ ${semester.semesterName}? Học kỳ có môn học sẽ không được xóa.`)) return;
    try { await api.delete(`/schedule/semesters/${semester.id}`); await fetchSemesters(); }
    catch (requestError: unknown) { window.alert(getApiErrorMessage(requestError, 'Không thể xóa học kỳ.')); }
  };

  return <div><div className="flex-between" style={{ marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}><div><h2>Quản lý học kỳ</h2><p style={{ color: 'var(--text-muted)' }}>{semesters.length} học kỳ</p></div><button className="btn-primary" onClick={() => { setEditingSemester(null); setShowForm(true); }}>+ Tạo học kỳ</button></div><div className="card glass">{error && <p className="error-text">{error}</p>}{loading ? <p>Đang tải...</p> : <SemestersTable semesters={semesters} onSubjects={(semester) => navigate(`/admin/schedule?semesterId=${semester.id}`)} onEdit={(semester) => { setEditingSemester(semester); setShowForm(true); }} onDelete={(semester) => void deleteSemester(semester)} />}</div>{showForm && <SemesterFormModal semester={editingSemester} onClose={() => { setShowForm(false); setEditingSemester(null); }} onSubmit={saveSemester} />}</div>;
};

export default SemestersPage;

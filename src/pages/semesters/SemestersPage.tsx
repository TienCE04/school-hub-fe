import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { getApiErrorMessage } from '../../utils/apiError';
import SemesterFormModal from './components/SemesterFormModal';
import SemestersTable from './components/SemestersTable';
import type { Semester, SemesterFormValues } from './types';
import { semesterPayload } from './utils';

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
    const payload = semesterPayload(values);
    try {
      if (editingSemester) await api.put(`/schedule/semesters/${editingSemester.id}`, payload);
      else await api.post('/schedule', payload);
      setShowForm(false); setEditingSemester(null); await fetchSemesters();
    } catch (requestError: unknown) { throw new Error(getApiErrorMessage(requestError, editingSemester ? 'Không thể cập nhật học kỳ.' : 'Không thể tạo học kỳ.'), { cause: requestError }); }
  };

  const editSemester = async (semester: Semester) => {
    try {
      const { data } = await api.get<{ weekRanges: Semester['weekRanges'] }>('/schedule/my', { params: { semesterId: semester.id } });
      setEditingSemester({ ...semester, weekRanges: data.weekRanges }); setShowForm(true);
    } catch (requestError) { setError(getApiErrorMessage(requestError, 'Không thể tải cấu hình tuần của học kỳ.')); }
  };

  const deleteSemester = async (semester: Semester) => {
    if (!window.confirm(`Xóa học kỳ ${semester.semesterName}? Học kỳ có môn học sẽ không được xóa.`)) return;
    try { await api.delete(`/schedule/semesters/${semester.id}`); await fetchSemesters(); }
    catch (requestError: unknown) { window.alert(getApiErrorMessage(requestError, 'Không thể xóa học kỳ.')); }
  };

  return <div><div className="flex-between" style={{ marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}><div><h2>Quản lý học kỳ</h2><p style={{ color: 'var(--text-muted)' }}>{semesters.length} học kỳ</p></div><button className="btn-primary" onClick={() => { setEditingSemester(null); setShowForm(true); }}>+ Tạo học kỳ</button></div><div className="card glass">{error && <p className="error-text">{error}</p>}{loading ? <p>Đang tải...</p> : <SemestersTable semesters={semesters} onSubjects={(semester) => navigate(`/admin/schedule?semesterId=${semester.id}`)} onEdit={(semester) => void editSemester(semester)} onDelete={(semester) => void deleteSemester(semester)} />}</div>{showForm && <SemesterFormModal semester={editingSemester} onClose={() => { setShowForm(false); setEditingSemester(null); }} onSubmit={saveSemester} />}</div>;
};

export default SemestersPage;

import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { formatDate } from '../utils/vietnamDate';
import { getApiErrorMessage } from '../utils/apiError';
import type { Semester } from './semesters/types';

type Stat = { label: string; count: number; to: string };
const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stat[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const isAdmin = user?.role === 'ADMIN';
  const fetchOverview = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [{ data: semesters }, { data: classes }] = await Promise.all([
        api.get<Semester[]>('/schedule'), api.get(isAdmin ? '/classes/admin/all?limit=1' : '/classes'),
      ]);
      setSemesters(semesters);
      if (isAdmin) {
        const [{ data: users }, { data: teachers }, { data: students }] = await Promise.all([
          api.get('/users?limit=1'), api.get('/users?limit=1&role=TEACHER'), api.get('/users?limit=1&role=STUDENT'),
        ]);
        setStats([
          { label: 'Tài khoản', count: users.total, to: '/users' },
          { label: 'Giảng viên', count: teachers.total, to: '/users?role=TEACHER' },
          { label: 'Sinh viên', count: students.total, to: '/users?role=STUDENT' },
          { label: 'Lớp học', count: classes.total, to: '/classes' },
          { label: 'Học kỳ', count: semesters.length, to: '/semesters' },
          { label: 'Môn / lịch học', count: semesters.reduce((sum, semester) => sum + (semester.subjectCount || 0), 0), to: '/admin/schedule' },
        ]);
      } else {
        const current = semesters.find((semester) => Date.parse(semester.startDate) <= Date.now() && Date.parse(semester.endDate) >= Date.now()) || semesters[0];
        const { data: schedule } = current ? await api.get('/schedule/my', { params: { semesterId: current.id } }) : { data: { subjects: [] } };
        setStats([{ label: 'Lớp tôi phụ trách', count: classes.length, to: '/classes' },
          { label: `Môn giảng dạy${current ? ` · ${current.semesterName}` : ''}`, count: schedule.subjects.length, to: '/schedule' }]);
      }
    } catch (error) { setError(getApiErrorMessage(error, 'Không thể tải tổng quan.')); }
    finally { setLoading(false); }
  }, [isAdmin]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void fetchOverview(); }, [fetchOverview]);
  return <div>
    <div className="flex-between page-heading"><div><h2>Tổng quan quản lý</h2><p>Số liệu hiện tại từ hệ thống School Hub</p></div><button className="btn-secondary" disabled={loading} onClick={() => void fetchOverview()}>Làm mới</button></div>
    {error && <p className="error-text" role="alert">{error}</p>}
    {loading ? <p>Đang tải số liệu...</p> : <>
      <div className="grid">{stats.map((stat) => <Link className="card glass overview-stat" key={stat.label} to={stat.to}><p>{stat.label}</p><strong>{stat.count}</strong><span>Xem chi tiết →</span></Link>)}</div>
      <section className="card glass overview-semesters"><h3>Thời gian học kỳ</h3><div className="table-container"><table><thead><tr><th>Học kỳ</th><th>Bắt đầu</th><th>Kết thúc</th><th>Số tuần</th></tr></thead><tbody>{semesters.map((semester) => <tr key={semester.id}><td><Link to={isAdmin ? `/admin/schedule?semesterId=${semester.id}` : `/schedule?semesterId=${semester.id}`}>{semester.semesterName}</Link></td><td>{formatDate(semester.startDate)}</td><td>{formatDate(semester.endDate)}</td><td>{semester.totalWeeks}</td></tr>)}{semesters.length === 0 && <tr><td colSpan={4}>Chưa có học kỳ.</td></tr>}</tbody></table></div></section>
    </>}
  </div>;
};
export default Dashboard;

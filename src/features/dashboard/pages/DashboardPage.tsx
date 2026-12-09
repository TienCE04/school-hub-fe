import { Link } from 'react-router-dom';
import { formatDate } from '../../../shared/utils/vietnamDate';
import { useAuth } from '../../auth/context/authContext';
import { useDashboard } from '../hooks/useDashboard';

const DashboardPage = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const { stats, semesters, loading, error, refresh } = useDashboard(isAdmin);

  return (
    <div>
      <div className="flex-between page-heading">
        <div>
          <h2>Tổng quan quản lý</h2>
          <p>Số liệu hiện tại từ hệ thống School Hub</p>
        </div>
        <button className="btn-secondary" disabled={loading} onClick={refresh}>
          Làm mới
        </button>
      </div>

      {error && (
        <p className="error-text" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p>Đang tải số liệu...</p>
      ) : (
        <>
          <div className="grid">
            {stats.map((stat) => (
              <Link className="card glass overview-stat" key={stat.label} to={stat.to}>
                <p>{stat.label}</p>
                <strong>{stat.count}</strong>
                <span>Xem chi tiết →</span>
              </Link>
            ))}
          </div>

          <section className="card glass overview-semesters">
            <h3>Thời gian học kỳ</h3>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Học kỳ</th>
                    <th>Bắt đầu</th>
                    <th>Kết thúc</th>
                    <th>Số tuần</th>
                  </tr>
                </thead>
                <tbody>
                  {semesters.map((semester) => (
                    <tr key={semester.id}>
                      <td>
                        <Link
                          to={
                            isAdmin
                              ? `/admin/schedule?semesterId=${semester.id}`
                              : `/schedule?semesterId=${semester.id}`
                          }
                        >
                          {semester.semesterName}
                        </Link>
                      </td>
                      <td>{formatDate(semester.startDate)}</td>
                      <td>{formatDate(semester.endDate)}</td>
                      <td>{semester.totalWeeks}</td>
                    </tr>
                  ))}
                  {semesters.length === 0 && (
                    <tr>
                      <td colSpan={4}>Chưa có học kỳ.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default DashboardPage;

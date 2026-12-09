import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { Book, Calendar, Home, LogOut, Users } from 'lucide-react';
import { useAuth } from '../../features/auth/context/authContext';

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className={`layout-container ${user?.role === 'TEACHER' ? 'teacher-workspace' : ''}`}>
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>School Hub</h2>
          <p>{user?.role === 'TEACHER' ? 'Không gian giảng viên' : user?.role}</p>
        </div>
        <nav className="sidebar-nav">
          <ul>
            <li>
              <NavLink to="/" end>
                <Home className="icon" /> Tổng quan
              </NavLink>
            </li>
            {user?.role === 'ADMIN' && (
              <>
                <li>
                  <NavLink to="/users">
                    <Users className="icon" /> Tài khoản
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/semesters">
                    <Calendar className="icon" /> Học kỳ
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/classes">
                    <Book className="icon" /> Lớp học
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/admin/schedule">
                    <Calendar className="icon" /> Môn và lịch học
                  </NavLink>
                </li>
              </>
            )}
            {user?.role === 'TEACHER' && (
              <>
                <li>
                  <NavLink to="/schedule">
                    <Calendar className="icon" /> Lịch giảng dạy
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/classes">
                    <Book className="icon" /> Lớp của tôi
                  </NavLink>
                </li>
              </>
            )}
            <li>
              <NavLink to="/account">
                <Users className="icon" /> Tài khoản của tôi
              </NavLink>
            </li>
          </ul>
        </nav>
        <div className="sidebar-footer">
          <button className="btn-logout" onClick={handleLogout}>
            <LogOut className="icon" /> Đăng xuất
          </button>
        </div>
      </aside>
      <main className="main-content">
        <header className="main-header">
          <div>
            {user?.role === 'TEACHER' && (
              <p className="section-eyebrow">GIẢNG DẠY &amp; CHUYÊN CẦN</p>
            )}
            <h1>Xin chào, {user?.name}</h1>
          </div>
        </header>
        <div className="content-area">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;

import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Book, Calendar, Users, Home } from 'lucide-react';

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="layout-container">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>School Hub</h2>
          <p>{user?.role}</p>
        </div>
        <nav className="sidebar-nav">
          <ul>
            <li>
              <Link to="/"><Home className="icon" /> Dashboard</Link>
            </li>
            {user?.role === 'ADMIN' && (
              <>
                <li>
                  <Link to="/users"><Users className="icon" /> Users</Link>
                </li>
                <li>
                  <Link to="/semesters"><Calendar className="icon" /> Semesters</Link>
                </li>
                <li>
                  <Link to="/classes"><Book className="icon" /> Classes</Link>
                </li>
                <li>
                  <Link to="/admin/schedule"><Calendar className="icon" /> Schedule</Link>
                </li>
              </>
            )}
            {user?.role === 'TEACHER' && (
              <>
                <li>
                  <Link to="/schedule"><Calendar className="icon" /> My Schedule</Link>
                </li>
                <li>
                  <Link to="/classes"><Book className="icon" /> My Classes</Link>
                </li>
              </>
            )}
          </ul>
        </nav>
        <div className="sidebar-footer">
          <button className="btn-logout" onClick={handleLogout}>
            <LogOut className="icon" /> Logout
          </button>
        </div>
      </aside>
      <main className="main-content">
        <header className="main-header">
          <h1>Welcome, {user?.name}</h1>
        </header>
        <div className="content-area">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;

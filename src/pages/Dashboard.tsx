import { useAuth } from '../context/AuthContext';
import { Users, Calendar, Book, Activity } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem', fontWeight: 500 }}>Overview</h2>
      <div className="grid">
        {user?.role === 'ADMIN' && (
          <>
            <div className="card glass">
              <div className="flex-between">
                <div>
                  <h3>Total Users</h3>
                  <p>Manage system users</p>
                </div>
                <Users size={32} color="var(--primary-color)" />
              </div>
            </div>
            <div className="card glass">
              <div className="flex-between">
                <div>
                  <h3>Semesters</h3>
                  <p>Manage academic semesters</p>
                </div>
                <Calendar size={32} color="var(--secondary-color)" />
              </div>
            </div>
          </>
        )}
        
        {user?.role === 'TEACHER' && (
          <>
            <div className="card glass">
              <div className="flex-between">
                <div>
                  <h3>My Classes</h3>
                  <p>View and manage your classes</p>
                </div>
                <Book size={32} color="var(--primary-color)" />
              </div>
            </div>
            <div className="card glass">
              <div className="flex-between">
                <div>
                  <h3>Recent Activity</h3>
                  <p>View assignments and submissions</p>
                </div>
                <Activity size={32} color="var(--secondary-color)" />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

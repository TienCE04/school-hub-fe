import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

interface Class {
  id: number;
  name: string;
  description: string;
  code: string;
}

const Classes = () => {
  const navigate = useNavigate();
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const res = await api.get('/classes');
      setClasses(res.data || []);
    } catch (error) {
      console.error('Error fetching classes:', error);
    } finally {
      setLoading(false);
    }
  };



  return (
    <div>
      <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
        <h2>My Classes</h2>

      </div>

      <div className="grid">
        {loading ? (
          <p>Loading classes...</p>
        ) : (
          classes.length > 0 ? classes.map((c) => (
            <div key={c.id} className="card glass">
              <h3>{c.name}</h3>
              <p>{c.description || 'No description provided.'}</p>
              <div className="flex-between" style={{ marginTop: '1rem' }}>
                <span className="badge">Code: {c.code}</span>
                <button className="btn-secondary" onClick={() => navigate(`/classes/${c.code}`)}>
                  View
                </button>
              </div>
            </div>
          )) : (
            <p>No classes found.</p>
          )
        )}
      </div>


    </div>
  );
};

export default Classes;

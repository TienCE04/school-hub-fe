import React, { useEffect, useState } from 'react';
import api from '../services/api';

interface Semester {
  id: number;
  semesterName: string;
  startDate: string;
  endDate: string;
  totalWeeks: number;
}

const Semesters = () => {
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // New semester form state
  const [semesterName, setSemesterName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
  useEffect(() => {
    fetchSemesters();
  }, []);

  const fetchSemesters = async () => {
    try {
      const res = await api.get('/schedule');
      setSemesters(res.data || []);
    } catch (error) {
      console.error('Error fetching semesters:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSemester = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/schedule', {
        semesterName,
        startDate,
        endDate
      });
      setShowModal(false);
      fetchSemesters();
      // Reset form
      setSemesterName('');
      setStartDate('');
      setEndDate('');
    } catch (error) {
      console.error('Error creating semester:', error);
      alert('Failed to create semester');
    }
  };

  return (
    <div>
      <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
        <h2>Semesters Management</h2>
        <button className="btn-primary" style={{ width: 'auto', padding: '0.5rem 1rem' }} onClick={() => setShowModal(true)}>
          + Create Semester
        </button>
      </div>

      <div className="card glass">
        {loading ? (
          <p>Loading semesters...</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Total Weeks</th>
                </tr>
              </thead>
              <tbody>
                {semesters.map((s) => (
                  <tr key={s.id}>
                    <td>{s.id}</td>
                    <td>{s.semesterName}</td>
                    <td>{new Date(s.startDate).toLocaleDateString()}</td>
                    <td>{new Date(s.endDate).toLocaleDateString()}</td>
                    <td>{s.totalWeeks}</td>
                  </tr>
                ))}
                {semesters.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center' }}>No semesters found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content glass">
            <button className="modal-close" onClick={() => setShowModal(false)}>✖</button>
            <h3 style={{ marginBottom: '1.5rem' }}>Create New Semester</h3>
            <form onSubmit={handleCreateSemester}>
              <div className="form-group">
                <label>Semester Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={semesterName}
                  onChange={e => setSemesterName(e.target.value)}
                  placeholder="e.g. 2023.1"
                  required 
                />
              </div>
              <div className="form-group">
                <label>Start Date</label>
                <input 
                  type="date" 
                  className="form-control" 
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  required 
                />
              </div>
              <div className="form-group">
                <label>End Date</label>
                <input 
                  type="date" 
                  className="form-control" 
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  required 
                />
              </div>
              <button type="submit" className="btn-primary" style={{ marginTop: '1rem' }}>
                Create
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Semesters;

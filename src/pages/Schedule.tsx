/* eslint-disable react-hooks/immutability, react-hooks/set-state-in-effect, @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar as CalendarIcon, Clock, MapPin, Plus, ArrowRight, AlertCircle, RefreshCw, X } from 'lucide-react';
import api from '../services/api';

interface Subject {
  id: number;
  title: string;
  subjectCode: string;
  classCode: string;
  location: string;
  startTime: string;
  endTime: string;
  startDate: string;
  session: number;
  classId: number | null;
}

interface Semester {
  id: number;
  semesterName: string;
  startDate?: string;
  endDate?: string;
  semesterStartDate?: string;
  semesterEndDate?: string;
  totalWeeks: number;
  subjects?: Subject[];
}

const Schedule = () => {
  const navigate = useNavigate();
  
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [selectedSemesterId, setSelectedSemesterId] = useState<number | ''>('');
  
  const [semesterDetails, setSemesterDetails] = useState<Semester | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [creatingClassId, setCreatingClassId] = useState<number | null>(null);
  const [targetSubject, setTargetSubject] = useState<Subject | null>(null);
  const [className, setClassName] = useState('');
  const [classDescription, setClassDescription] = useState('');

  useEffect(() => {
    fetchSemesters();
  }, []);

  useEffect(() => {
    if (selectedSemesterId) {
      fetchSchedule(selectedSemesterId);
    } else {
      setSemesterDetails(null);
    }
  }, [selectedSemesterId]);

  const fetchSemesters = async () => {
    setLoading(true);
    try {
      const res = await api.get('/schedule');
      const sems = res.data || [];
      setSemesters(sems);
      if (sems.length > 0) {
        setSelectedSemesterId(sems[0].id);
      }
    } catch (err) {
      console.error('Error fetching semesters:', err);
      setError('Failed to load semesters.');
      setLoading(false);
    }
  };

  const fetchSchedule = async (semesterId: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/schedule/my?semesterId=${semesterId}`);
      setSemesterDetails(res.data);
    } catch (err: any) {
      console.error('Error fetching schedule:', err);
      setError(err.response?.data?.message || 'Failed to load schedule. Make sure an active semester exists.');
    } finally {
      setLoading(false);
    }
  };

  const openCreateClassModal = (subject: Subject) => {
    setTargetSubject(subject);
    setClassName(`${subject.subjectCode} - ${subject.title}`);
    setClassDescription(`Class automatically generated for ${subject.title} (Session ${subject.session})`);
    setShowModal(true);
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetSubject) return;

    setCreatingClassId(targetSubject.id);
    try {
      await api.post('/classes', {
        name: className,
        description: classDescription,
        code: targetSubject.classCode
      });
      
      setShowModal(false);
      setTargetSubject(null);
      // Refresh schedule to reflect the new classId
      if (selectedSemesterId) {
        await fetchSchedule(selectedSemesterId as number);
      }
    } catch (err: any) {
      console.error('Error creating class from schedule:', err);
      alert(err.response?.data?.message || 'Failed to create class.');
    } finally {
      setCreatingClassId(null);
    }
  };

  if (loading && !semesterDetails && semesters.length === 0) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <p style={{ color: 'var(--text-muted)' }}>Loading schedule...</p>
      </div>
    );
  }

  return (
    <div className="schedule-page">
      <div className="flex-between" style={{ marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '2rem', fontWeight: 600, color: 'var(--text-main)' }}>My Schedule</h2>
          {semesterDetails && (
            <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem', fontSize: '1.05rem' }}>
              {new Date(semesterDetails.semesterStartDate || '').toLocaleDateString()} - {new Date(semesterDetails.semesterEndDate || '').toLocaleDateString()}
            </p>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <label style={{ fontWeight: 500, color: 'var(--text-muted)' }}>Select Semester:</label>
          <select 
            className="form-control" 
            style={{ width: '250px', margin: 0 }}
            value={selectedSemesterId}
            onChange={(e) => setSelectedSemesterId(Number(e.target.value))}
            disabled={loading}
          >
            {semesters.map((sem) => (
              <option key={sem.id} value={sem.id}>
                {sem.semesterName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error ? (
        <div className="card glass" style={{ padding: '2rem', textAlign: 'center' }}>
          <AlertCircle size={48} color="#ef4444" style={{ marginBottom: '1rem', opacity: 0.8 }} />
          <h3 style={{ marginBottom: '0.5rem', color: '#ef4444' }}>Notice</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{error}</p>
          <button className="btn-secondary" onClick={() => selectedSemesterId && fetchSchedule(selectedSemesterId as number)} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      ) : loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}>
          <p style={{ color: 'var(--text-muted)' }}>Loading subjects...</p>
        </div>
      ) : !semesterDetails || !semesterDetails.subjects || semesterDetails.subjects.length === 0 ? (
        <div className="card glass" style={{ padding: '3rem', textAlign: 'center' }}>
          <CalendarIcon size={48} style={{ marginBottom: '1rem', color: 'var(--text-muted)', opacity: 0.5, margin: '0 auto' }} />
          <h3 style={{ color: 'var(--text-main)' }}>No Subjects Assigned</h3>
          <p style={{ color: 'var(--text-muted)' }}>You have no subjects in your schedule for this semester.</p>
        </div>
      ) : (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {semesterDetails.subjects.map((subject) => (
            <div key={subject.id} className="card glass" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', borderRadius: '16px', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '4px', background: subject.classId ? '#10b981' : '#f59e0b' }} />
              
              <div className="flex-between" style={{ marginBottom: '1rem' }}>
                <span className="badge" style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary-color)', fontWeight: 600 }}>
                  {subject.subjectCode}
                </span>
                {subject.classId ? (
                  <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
                    Đang hoạt động
                  </span>
                ) : (
                  <span className="badge" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
                    Chưa tạo lớp
                  </span>
                )}
              </div>

              <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-main)' }}>
                {subject.title}
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <MapPin size={16} />
                  <span>{subject.location || 'TBA'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Clock size={16} />
                  <span>
                    {new Date(subject.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                    {new Date(subject.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem', padding: '0.4rem 0.6rem', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '6px', width: 'fit-content' }}>
                  <span style={{ fontWeight: 500 }}>Code:</span>
                  <span style={{ fontFamily: 'monospace', letterSpacing: '1px', color: 'var(--text-main)' }}>{subject.classCode}</span>
                </div>
              </div>

              <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                {subject.classId ? (
                  <button 
                    className="btn-secondary" 
                    style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', borderColor: '#10b981', color: '#10b981' }}
                    onClick={() => navigate(`/classes/${subject.classCode}`)}
                  >
                    Go to Class <ArrowRight size={16} />
                  </button>
                ) : (
                  <button 
                    className="btn-primary" 
                    style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                    onClick={() => openCreateClassModal(subject)}
                  >
                    <Plus size={16} /> Create Class
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Class Modal */}
      {showModal && targetSubject && (
        <div className="modal-overlay">
          <div className="modal-content glass" style={{ maxWidth: '500px', borderRadius: '16px' }}>
            <button className="modal-close" onClick={() => setShowModal(false)}>
              <X size={20} />
            </button>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 600, marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
              Tạo Lớp cho {targetSubject.subjectCode}
            </h3>
            
            <form onSubmit={handleCreateClass}>
              <div className="form-group">
                <label>Tên lớp học</label>
                <input
                  type="text"
                  className="form-control"
                  value={className}
                  onChange={e => setClassName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Mô tả</label>
                <textarea
                  className="form-control"
                  value={classDescription}
                  onChange={e => setClassDescription(e.target.value)}
                  rows={3}
                ></textarea>
              </div>
              
              <div style={{ padding: '0.75rem', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '8px', border: '1px solid rgba(245, 158, 11, 0.2)', marginBottom: '1.5rem' }}>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#f59e0b' }}>
                  <strong>Lưu ý:</strong> Mã lớp sẽ được cố định là <strong>{targetSubject.classCode}</strong>. Sinh viên đăng ký môn học này sẽ tự động được thêm vào lớp.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowModal(false)}
                  style={{ width: 'auto' }}
                  disabled={creatingClassId === targetSubject.id}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ width: 'auto', padding: '0.5rem 1.5rem' }}
                  disabled={creatingClassId === targetSubject.id}
                >
                  {creatingClassId === targetSubject.id ? 'Đang tạo...' : 'Tạo lớp'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Schedule;

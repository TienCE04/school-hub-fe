import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

import type { ClassDetailsData, Member, JoinRequest } from './types';
import StreamTab from './components/StreamTab';
import ClassworkTab from './components/ClassworkTab';
import PeopleTab from './components/PeopleTab';
import LeaveRequestsTab from './components/LeaveRequestsTab';

const ClassDetails = () => {
  const { classCode } = useParams<{ classCode: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<'stream' | 'classwork' | 'people' | 'leaveRequests'>('stream');
  const [classDetails, setClassDetails] = useState<ClassDetailsData | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (classCode && user) {
      fetchClassData();
    }
  }, [classCode, user]);

  const fetchClassData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/classes/${classCode}`);
      setClassDetails(res.data);

      const membersRes = await api.get(`/classes/${classCode}/members`);
      setMembers(membersRes.data || []);

      if (user?.role === 'TEACHER' || user?.role === 'ADMIN') {
        try {
          const reqRes = await api.get(`/classes/${classCode}/join-requests`);
          setJoinRequests(reqRes.data || []);
        } catch (e) {
          console.error('Error fetching join requests', e);
        }
      }
    } catch (err: any) {
      console.error('Error fetching class details:', err);
      setError(err.response?.data?.message || 'Failed to load class details.');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinRequestAction = async (requestId: number, status: 'APPROVED' | 'REJECTED') => {
    try {
      await api.post(`/classes/${classCode}/join-requests/${requestId}/handle`, { status });
      setJoinRequests((prev) => prev.filter((req) => req.id !== requestId));
      if (status === 'APPROVED') {
        const membersRes = await api.get(`/classes/${classCode}/members`);
        setMembers(membersRes.data || []);
      }
    } catch (err: any) {
      console.error('Error handling join request:', err);
      alert(err.response?.data?.message || 'Failed to handle request.');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <p style={{ color: 'var(--text-muted)' }}>Loading class details...</p>
      </div>
    );
  }

  if (error || !classDetails || !classCode) {
    return (
      <div className="card glass" style={{ padding: '2rem', textAlign: 'center' }}>
        <AlertCircle size={48} color="#ef4444" style={{ marginBottom: '1rem' }} />
        <h3 style={{ marginBottom: '0.5rem', color: '#ef4444' }}>Error</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{error || 'Class not found.'}</p>
        <button className="btn-secondary" onClick={() => navigate('/classes')}>
          Back to Classes
        </button>
      </div>
    );
  }

  const isTeacher = user?.role === 'TEACHER' || user?.role === 'ADMIN';
  const assignments = classDetails.posts.filter((post) => post.type === 'ASSIGNMENT');

  return (
    <div className="class-details-page">
      {/* Header */}
      <div className="class-details-header card glass" style={{ padding: '2rem', marginBottom: '2rem', borderRadius: '16px' }}>
        <button
          className="btn-secondary"
          onClick={() => navigate('/classes')}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.8rem', width: 'fit-content', marginBottom: '1rem' }}
        >
          <ArrowLeft size={16} /> Back to Classes
        </button>
        <div className="flex-between">
          <div>
            <h2 style={{ fontSize: '2rem', fontWeight: 600, background: 'linear-gradient(to right, #818cf8, #e879f9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {classDetails.name}
            </h2>
            <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Classroom Hub</p>
          </div>
          <span className="badge" style={{ fontSize: '1rem', padding: '0.4rem 1rem' }}>
            Code: {classCode}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs-container" style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', marginBottom: '2rem', paddingBottom: '0.5rem' }}>
        <button
          className={`tab-btn ${activeTab === 'stream' ? 'active' : ''}`}
          onClick={() => setActiveTab('stream')}
          style={{
            background: 'none',
            border: 'none',
            color: activeTab === 'stream' ? 'var(--primary-color)' : 'var(--text-muted)',
            fontWeight: 600,
            fontSize: '1.05rem',
            cursor: 'pointer',
            padding: '0.5rem 1rem',
            borderBottom: activeTab === 'stream' ? '3px solid var(--primary-color)' : '3px solid transparent',
            transition: 'all 0.3s'
          }}
        >
          Stream
        </button>
        <button
          className={`tab-btn ${activeTab === 'classwork' ? 'active' : ''}`}
          onClick={() => setActiveTab('classwork')}
          style={{
            background: 'none',
            border: 'none',
            color: activeTab === 'classwork' ? 'var(--primary-color)' : 'var(--text-muted)',
            fontWeight: 600,
            fontSize: '1.05rem',
            cursor: 'pointer',
            padding: '0.5rem 1rem',
            borderBottom: activeTab === 'classwork' ? '3px solid var(--primary-color)' : '3px solid transparent',
            transition: 'all 0.3s'
          }}
        >
          Classwork
        </button>
        <button
          className={`tab-btn ${activeTab === 'people' ? 'active' : ''}`}
          onClick={() => setActiveTab('people')}
          style={{
            background: 'none',
            border: 'none',
            color: activeTab === 'people' ? 'var(--primary-color)' : 'var(--text-muted)',
            fontWeight: 600,
            fontSize: '1.05rem',
            cursor: 'pointer',
            padding: '0.5rem 1rem',
            borderBottom: activeTab === 'people' ? '3px solid var(--primary-color)' : '3px solid transparent',
            transition: 'all 0.3s'
          }}
        >
          People
        </button>
        {isTeacher && (
          <button
            className={`tab-btn ${activeTab === 'leaveRequests' ? 'active' : ''}`}
            onClick={() => setActiveTab('leaveRequests')}
            style={{
              background: 'none',
              border: 'none',
              color: activeTab === 'leaveRequests' ? 'var(--primary-color)' : 'var(--text-muted)',
              fontWeight: 600,
              fontSize: '1.05rem',
              cursor: 'pointer',
              padding: '0.5rem 1rem',
              borderBottom: activeTab === 'leaveRequests' ? '3px solid var(--primary-color)' : '3px solid transparent',
              transition: 'all 0.3s'
            }}
          >
            Xin nghỉ học
          </button>
        )}
      </div>

      {activeTab === 'stream' && (
        <StreamTab
          posts={classDetails.posts}
          classCode={classCode}
          isTeacher={isTeacher}
          user={user}
          fetchClassData={fetchClassData}
        />
      )}

      {activeTab === 'classwork' && (
        <ClassworkTab
          assignments={assignments}
          isTeacher={isTeacher}
          classCode={classCode}
          fetchClassData={fetchClassData}
        />
      )}

      {activeTab === 'people' && (
        <PeopleTab
          members={members}
          joinRequests={joinRequests}
          isTeacher={isTeacher}
          handleJoinRequestAction={handleJoinRequestAction}
        />
      )}

      {activeTab === 'leaveRequests' && isTeacher && (
        <LeaveRequestsTab classId={classDetails.id} />
      )}
    </div>
  );
};

export default ClassDetails;

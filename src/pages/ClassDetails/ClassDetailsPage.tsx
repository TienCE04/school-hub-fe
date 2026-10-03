import { AlertCircle } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import ClassHeader from './components/ClassHeader';
import ClassTabs from './components/ClassTabs';
import ClassworkTab from './components/ClassworkTab';
import LeaveRequestsTab from './components/LeaveRequestsTab';
import PeopleTab from './components/PeopleTab';
import StreamTab from './components/StreamTab';
import { useClassDetails } from './hooks/useClassDetails';

const ClassDetailsPage = () => {
  const { classCode } = useParams<{ classCode: string }>();
  const navigate = useNavigate();
  const { user, activeTab, setActiveTab, classDetails, rosterRefreshKey, joinRequests, loading, error, isTeacher, fetchClassData, handleJoinRequestAction } = useClassDetails(classCode);

  if (loading) return <div className="page-loading">Loading class details...</div>;

  if (error || !classDetails || !classCode) {
    return (
      <div className="card glass state-card">
        <AlertCircle size={48} color="#ef4444" />
        <h3 className="state-card-error-title">Error</h3>
        <p>{error || 'Class not found.'}</p>
        <button className="btn-secondary btn-fit" onClick={() => navigate('/classes')}>Back to Classes</button>
      </div>
    );
  }

  const assignments = classDetails.posts.filter((post) => post.type === 'ASSIGNMENT');

  return (
    <div className="class-details-page">
      <ClassHeader className={classDetails.name} classCode={classCode} onBack={() => navigate('/classes')} />
      <ClassTabs activeTab={activeTab} isTeacher={isTeacher} onChange={setActiveTab} />
      {activeTab === 'stream' && <StreamTab posts={classDetails.posts} classCode={classCode} isTeacher={isTeacher} user={user} fetchClassData={fetchClassData} />}
      {activeTab === 'classwork' && <ClassworkTab assignments={assignments} isTeacher={isTeacher} classCode={classCode} fetchClassData={fetchClassData} />}
      {activeTab === 'people' && <PeopleTab classCode={classCode} refreshKey={rosterRefreshKey} joinRequests={joinRequests} isTeacher={isTeacher} handleJoinRequestAction={handleJoinRequestAction} />}
      {activeTab === 'leaveRequests' && isTeacher && <LeaveRequestsTab classId={classDetails.id} />}
    </div>
  );
};

export default ClassDetailsPage;

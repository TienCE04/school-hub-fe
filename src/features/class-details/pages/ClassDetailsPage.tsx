import { lazy, Suspense } from 'react';
import { AlertCircle } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import ClassHeader from '../components/ClassHeader';
import ClassTabs from '../components/ClassTabs';
import AttendanceTab from '../components/attendance/AttendanceTab';
import { useClassDetails } from '../hooks/useClassDetails';

const LeaveRequestsTab = lazy(
  () => import('../components/leave/LeaveRequestsTab'),
);
const PeopleTab = lazy(() => import('../components/PeopleTab'));
const StreamTab = lazy(() => import('../components/stream/StreamTab'));

const TabFallback = () => (
  <div className="page-loading" role="status">
    Đang tải...
  </div>
);

const ClassDetailsPage = () => {
  const { classCode } = useParams<{ classCode: string }>();
  const navigate = useNavigate();
  const {
    user,
    activeTab,
    setActiveTab,
    classDetails,
    rosterRefreshKey,
    joinRequests,
    loading,
    error,
    isTeacher,
    fetchClassData,
    handleJoinRequestAction,
  } = useClassDetails(classCode);

  if (loading) {
    return <div className="page-loading">Đang tải lớp học...</div>;
  }

  if (error || !classDetails || !classCode) {
    return (
      <div className="card glass state-card">
        <AlertCircle size={48} color="#ef4444" />
        <h3 className="state-card-error-title">Không thể tải lớp học</h3>
        <p>{error || 'Không tìm thấy lớp học.'}</p>
        <button
          className="btn-secondary btn-fit"
          onClick={() => navigate('/classes')}
        >
          Về danh sách lớp
        </button>
      </div>
    );
  }

  return (
    <div className="class-details-page">
      <ClassHeader
        className={classDetails.name}
        classCode={classCode}
        onBack={() => navigate('/classes')}
      />
      <ClassTabs
        activeTab={activeTab}
        isTeacher={isTeacher}
        onChange={setActiveTab}
      />
      <Suspense fallback={<TabFallback />}>
        {activeTab === 'attendance' && isTeacher && (
          <AttendanceTab key={classDetails.id} classId={Number(classDetails.id)} />
        )}
        {activeTab === 'stream' && (
          <StreamTab
            posts={classDetails.posts}
            classCode={classCode}
            isTeacher={isTeacher}
            user={user}
            fetchClassData={fetchClassData}
          />
        )}
        {activeTab === 'people' && (
          <PeopleTab
            classCode={classCode}
            refreshKey={rosterRefreshKey}
            joinRequests={joinRequests}
            isTeacher={isTeacher}
            handleJoinRequestAction={handleJoinRequestAction}
          />
        )}
        {activeTab === 'leaveRequests' && isTeacher && (
          <LeaveRequestsTab classId={classDetails.id} />
        )}
      </Suspense>
    </div>
  );
};

export default ClassDetailsPage;

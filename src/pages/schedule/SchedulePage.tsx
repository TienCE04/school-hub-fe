/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Calendar as CalendarIcon, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import { getApiErrorMessage } from '../../utils/apiError';
import CreateClassModal from './components/CreateClassModal';
import ScheduleCard from './components/ScheduleCard';
import type { Semester, Subject } from './types';

const SchedulePage = () => {
  const navigate = useNavigate();
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [selectedSemesterId, setSelectedSemesterId] = useState<number | ''>('');
  const [semesterDetails, setSemesterDetails] = useState<Semester | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [targetSubject, setTargetSubject] = useState<Subject | null>(null);
  const [creatingClassId, setCreatingClassId] = useState<number | null>(null);
  const [className, setClassName] = useState('');
  const [classDescription, setClassDescription] = useState('');

  const fetchSemesters = async () => {
    setLoading(true);
    try {
      const response = await api.get<Semester[]>('/schedule');
      const items = response.data || [];
      setSemesters(items);
      if (items.length > 0) setSelectedSemesterId(items[0].id);
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, 'Failed to load semesters.'));
      setLoading(false);
    }
  };

  const fetchSchedule = async (semesterId: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<Semester>('/schedule/my', { params: { semesterId } });
      setSemesterDetails(response.data);
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, 'Failed to load schedule. Make sure an active semester exists.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void fetchSemesters(); }, []);
  useEffect(() => { if (selectedSemesterId) void fetchSchedule(selectedSemesterId); else setSemesterDetails(null); }, [selectedSemesterId]);

  const openCreateClass = (subject: Subject) => {
    setTargetSubject(subject);
    setClassName(`${subject.subjectCode} - ${subject.title}`);
    setClassDescription(`Class automatically generated for ${subject.title} (Session ${subject.session})`);
  };

  const handleCreateClass = async (event: FormEvent) => {
    event.preventDefault();
    if (!targetSubject) return;
    setCreatingClassId(targetSubject.id);
    try {
      await api.post('/classes', { name: className, description: classDescription, code: targetSubject.classCode });
      setTargetSubject(null);
      if (selectedSemesterId) await fetchSchedule(selectedSemesterId);
    } catch (requestError: unknown) {
      window.alert(getApiErrorMessage(requestError, 'Failed to create class.'));
    } finally {
      setCreatingClassId(null);
    }
  };

  const subjects = semesterDetails?.subjects || [];

  if (loading && !semesterDetails && semesters.length === 0) return <div className="page-loading">Loading schedule...</div>;

  return (
    <div className="schedule-page">
      <div className="flex-between page-heading schedule-header">
        <div><h2>My Schedule</h2>{semesterDetails && <p>{new Date(semesterDetails.semesterStartDate || '').toLocaleDateString()} - {new Date(semesterDetails.semesterEndDate || '').toLocaleDateString()}</p>}</div>
        <div className="schedule-semester-select"><label htmlFor="my-semester">Select Semester:</label><select id="my-semester" className="form-control" value={selectedSemesterId} onChange={(event) => setSelectedSemesterId(Number(event.target.value))} disabled={loading}>{semesters.map((semester) => <option key={semester.id} value={semester.id}>{semester.semesterName}</option>)}</select></div>
      </div>

      {error ? <div className="card glass state-card"><AlertCircle size={48} color="#ef4444" /><h3>Notice</h3><p>{error}</p><button className="btn-secondary btn-fit" onClick={() => selectedSemesterId && void fetchSchedule(selectedSemesterId)}><RefreshCw size={16} /> Retry</button></div> : loading ? <div className="page-loading">Loading subjects...</div> : subjects.length === 0 ? <div className="card glass state-card"><CalendarIcon size={48} /><h3>No Subjects Assigned</h3><p>You have no subjects in your schedule for this semester.</p></div> : <div className="schedule-grid">{subjects.map((subject) => <ScheduleCard key={subject.id} subject={subject} onOpenClass={(item) => navigate(`/classes/${item.classCode}`)} onCreateClass={openCreateClass} />)}</div>}

      {targetSubject && <CreateClassModal subject={targetSubject} className={className} description={classDescription} saving={creatingClassId === targetSubject.id} onNameChange={setClassName} onDescriptionChange={setClassDescription} onClose={() => setTargetSubject(null)} onSubmit={handleCreateClass} />}
    </div>
  );
};

export default SchedulePage;

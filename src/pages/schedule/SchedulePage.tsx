import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CalendarDays, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import { dateInput, formatDate } from '../../utils/vietnamDate';
import { getApiErrorMessage } from '../../utils/apiError';
import CreateClassModal from './components/CreateClassModal';
import ScheduleCard from './components/ScheduleCard';
import TeachingCalendar from './components/TeachingCalendar';
import DayAgenda from './components/DayAgenda';
import { buildLessonPlan } from './lessonPlan';
import type { Semester, Subject } from './types';
import { scheduledClassPayload } from './utils';

const SchedulePage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const querySemesterId = Number(searchParams.get('semesterId'));
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [selectedSemesterId, setSelectedSemesterId] = useState<number | ''>('');
  const [semesterDetails, setSemesterDetails] = useState<Semester | null>(null);
  const [selectedDate, setSelectedDate] = useState(() => dateInput(new Date()));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);
  const [targetSubject, setTargetSubject] = useState<Subject | null>(null);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [className, setClassName] = useState('');
  const [classDescription, setClassDescription] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true); setError('');
      try {
        const { data } = await api.get<Semester[]>('/schedule');
        if (!active) return;
        setSemesters(data);
        const current = data.find((semester) => Date.parse(semester.startDate || '') <= Date.now() && Date.parse(semester.endDate || '') >= Date.now());
        setSelectedSemesterId(data.some((semester) => semester.id === querySemesterId) ? querySemesterId : current?.id || data[0]?.id || '');
        if (!data.length) setLoading(false);
      } catch (error) { if (active) { setError(getApiErrorMessage(error, 'Không thể tải học kỳ.')); setLoading(false); } }
    }
    void load(); return () => { active = false; };
  }, [querySemesterId]);
  useEffect(() => {
    if (!selectedSemesterId) return;
    let active = true;
    async function load() {
      setLoading(true); setError('');
      try {
        const { data } = await api.get<Semester>('/schedule/my', { params:{ semesterId:selectedSemesterId } });
        if (active) {
          setSemesterDetails(data);
          const start = dateInput(data.semesterStartDate || data.startDate || '');
          const end = dateInput(data.semesterEndDate || data.endDate || '');
          setSelectedDate((date) => {
            const candidate = start && end && date >= start && date <= end ? date : dateInput(new Date());
            return start && candidate < start ? start : end && candidate > end ? end : candidate;
          });
        }
      } catch (error) { if (active) { setSemesterDetails(null); setError(getApiErrorMessage(error, 'Không thể tải lịch giảng dạy.')); } }
      finally { if (active) setLoading(false); }
    }
    void load(); return () => { active = false; };
  }, [selectedSemesterId, version]);

  const plans = useMemo(() => (semesterDetails?.subjects || []).map((subject) => ({ subject, lessons:buildLessonPlan(subject, semesterDetails!) })), [semesterDetails]);
  const activeWeeks = new Set(plans.flatMap(({ lessons }) => lessons.map((lesson) => lesson.week))).size;
  const allLessons = plans.flatMap(({ lessons }) => lessons);
  const dayItems = plans.flatMap(({ subject, lessons }) => lessons.filter((lesson) => lesson.date === selectedDate).map((lesson) => ({ subject, lesson }))).sort((a,b) => a.lesson.startsAt.localeCompare(b.lesson.startsAt));
  const start = dateInput(semesterDetails?.semesterStartDate || semesterDetails?.startDate || '');
  const end = dateInput(semesterDetails?.semesterEndDate || semesterDetails?.endDate || '');
  const openClass = (subject: Subject) => navigate(`/classes/${subject.classCode}`);
  const openCreateClass = (subject: Subject) => { setCreateError(''); setTargetSubject(subject); setClassName(`${subject.subjectCode} - ${subject.title}`); setClassDescription(`Lớp học phần ${subject.title}`); };
  const createClass = async (event: FormEvent) => {
    event.preventDefault(); if (!targetSubject || !selectedSemesterId || creating) return;
    setCreating(true); setCreateError('');
    try { await api.post('/classes', scheduledClassPayload(targetSubject, selectedSemesterId, className, classDescription)); setTargetSubject(null); setVersion((value) => value + 1); }
    catch (error) { setCreateError(getApiErrorMessage(error, 'Không thể tạo lớp.')); }
    finally { setCreating(false); }
  };
  return <div className="schedule-page teaching-schedule">
    <header className="teaching-schedule-hero"><div><p className="section-eyebrow">KẾ HOẠCH GIẢNG DẠY</p><h2>Lịch của tôi</h2><p>{semesterDetails ? `${formatDate(semesterDetails.semesterStartDate || '')} – ${formatDate(semesterDetails.semesterEndDate || '')}` : 'Theo dõi buổi giảng theo từng tuần học.'}</p></div>
      <div className="schedule-semester-select"><label htmlFor="my-semester">Học kỳ</label><select id="my-semester" className="form-control" value={selectedSemesterId} onChange={(event) => { setSemesterDetails(null); setSelectedSemesterId(Number(event.target.value)); }} disabled={loading}><option value="">Chọn học kỳ</option>{semesters.map((semester) => <option key={semester.id} value={semester.id}>{semester.semesterName}</option>)}</select></div>
    </header>
    {error ? <div className="card glass state-card"><h3>Chưa tải được lịch giảng</h3><p className="error-text" role="alert">{error}</p><button className="btn-secondary icon-button" onClick={() => selectedSemesterId ? setVersion((value) => value + 1) : window.location.reload()}><RefreshCw size={16} /> Thử lại</button></div> : loading ? <p className="page-loading" role="status">Đang tải lịch giảng dạy...</p> : !semesterDetails ? <div className="card glass state-card"><CalendarDays size={32} /><p>Chưa có học kỳ để hiển thị.</p></div> : <>
      <div className="teaching-plan-summary"><div><strong>{plans.length}</strong><span>Môn giảng dạy</span></div><div><strong>{activeWeeks}</strong><span>Tuần có lịch</span></div></div>
      {start && end ? <div className="teaching-calendar-layout"><TeachingCalendar selectedDate={selectedDate} lessons={allLessons} startDate={start} endDate={end} onDateChange={setSelectedDate} /><DayAgenda date={selectedDate} items={dayItems} onOpenClass={openClass} /></div> : <div className="card glass teaching-config-empty"><CalendarDays size={24} /><p>Chưa có ngày bắt đầu và kết thúc học kỳ.</p></div>}
      <div className="teaching-subjects-heading"><h3>Môn giảng dạy</h3></div>
      <div className="schedule-grid">{plans.map(({ subject }) => <ScheduleCard key={subject.id} subject={subject} onOpenClass={openClass} onCreateClass={openCreateClass} />)}{!plans.length && <p>Bạn chưa được phân công môn trong học kỳ này.</p>}</div>
    </>}
    {targetSubject && <CreateClassModal subject={targetSubject} className={className} description={classDescription} saving={creating} error={createError} onNameChange={setClassName} onDescriptionChange={setClassDescription} onClose={() => { if (!creating) setTargetSubject(null); }} onSubmit={createClass} />}
  </div>;
};
export default SchedulePage;

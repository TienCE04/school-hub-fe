import { CalendarDays, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatDate } from '../../../shared/utils/vietnamDate';
import CreateClassModal from '../components/CreateClassModal';
import DayAgenda from '../components/DayAgenda';
import ScheduleCard from '../components/ScheduleCard';
import TeachingCalendar from '../components/TeachingCalendar';
import { useTeachingSchedule } from '../hooks/useTeachingSchedule';
import type { Subject } from '../types';

const SchedulePage = () => {
  const navigate = useNavigate();
  const {
    semesters,
    selectedSemesterId,
    selectSemester,
    semesterDetails,
    selectedDate,
    setSelectedDate,
    loading,
    error,
    retry,
    plans,
    activeWeeks,
    allLessons,
    dayItems,
    start,
    end,
    targetSubject,
    creating,
    createError,
    className,
    setClassName,
    classDescription,
    setClassDescription,
    openCreateClass,
    closeCreateClass,
    createClass,
  } = useTeachingSchedule();

  const openClass = (subject: Subject) => navigate(`/classes/${subject.classCode}`);

  return (
    <div className="schedule-page teaching-schedule">
      <header className="teaching-schedule-hero">
        <div>
          <p className="section-eyebrow">KẾ HOẠCH GIẢNG DẠY</p>
          <h2>Lịch của tôi</h2>
          <p>
            {semesterDetails
              ? `${formatDate(semesterDetails.semesterStartDate || '')} – ${formatDate(
                  semesterDetails.semesterEndDate || '',
                )}`
              : 'Theo dõi buổi giảng theo từng tuần học.'}
          </p>
        </div>
        <div className="schedule-semester-select">
          <label htmlFor="my-semester">Học kỳ</label>
          <select
            id="my-semester"
            className="form-control"
            value={selectedSemesterId}
            onChange={(event) =>
              selectSemester(event.target.value ? Number(event.target.value) : '')
            }
            disabled={loading}
          >
            <option value="">Chọn học kỳ</option>
            {semesters.map((semester) => (
              <option key={semester.id} value={semester.id}>
                {semester.semesterName}
              </option>
            ))}
          </select>
        </div>
      </header>

      {error ? (
        <div className="card glass state-card">
          <h3>Chưa tải được lịch giảng</h3>
          <p className="error-text" role="alert">
            {error}
          </p>
          <button className="btn-secondary icon-button" onClick={retry}>
            <RefreshCw size={16} /> Thử lại
          </button>
        </div>
      ) : loading ? (
        <p className="page-loading" role="status">
          Đang tải lịch giảng dạy...
        </p>
      ) : !semesterDetails ? (
        <div className="card glass state-card">
          <CalendarDays size={32} />
          <p>Chưa có học kỳ để hiển thị.</p>
        </div>
      ) : (
        <>
          <div className="teaching-plan-summary">
            <div>
              <strong>{plans.length}</strong>
              <span>Môn giảng dạy</span>
            </div>
            <div>
              <strong>{activeWeeks}</strong>
              <span>Tuần có lịch</span>
            </div>
          </div>

          {start && end ? (
            <div className="teaching-calendar-layout">
              <TeachingCalendar
                selectedDate={selectedDate}
                lessons={allLessons}
                startDate={start}
                endDate={end}
                onDateChange={setSelectedDate}
              />
              <DayAgenda
                date={selectedDate}
                items={dayItems}
                onOpenClass={openClass}
              />
            </div>
          ) : (
            <div className="card glass teaching-config-empty">
              <CalendarDays size={24} />
              <p>Chưa có ngày bắt đầu và kết thúc học kỳ.</p>
            </div>
          )}

          <div className="teaching-subjects-heading">
            <h3>Môn giảng dạy</h3>
          </div>
          <div className="schedule-grid">
            {plans.map(({ subject }) => (
              <ScheduleCard
                key={subject.id}
                subject={subject}
                onOpenClass={openClass}
                onCreateClass={openCreateClass}
              />
            ))}
            {!plans.length && (
              <p>Bạn chưa được phân công môn trong học kỳ này.</p>
            )}
          </div>
        </>
      )}

      {targetSubject && (
        <CreateClassModal
          subject={targetSubject}
          className={className}
          description={classDescription}
          saving={creating}
          error={createError}
          onNameChange={setClassName}
          onDescriptionChange={setClassDescription}
          onClose={closeCreateClass}
          onSubmit={createClass}
        />
      )}
    </div>
  );
};

export default SchedulePage;

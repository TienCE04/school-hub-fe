import { ChevronLeft, ChevronRight } from 'lucide-react';
import { dateInput } from '../../../utils/vietnamDate';
import { calendarMonthDays, shiftCalendarDate } from '../lessonPlan';
import type { Lesson } from '../lessonPlan';

interface Props {
  selectedDate: string;
  lessons: Lesson[];
  startDate: string;
  endDate: string;
  onDateChange: (date: string) => void;
}

const weekdays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

const TeachingCalendar = ({ selectedDate, lessons, startDate, endDate, onDateChange }: Props) => {
  const month = selectedDate.slice(0, 7);
  const today = dateInput(new Date());
  const scheduled = new Map<string, number>();
  for (const lesson of lessons) scheduled.set(lesson.date, (scheduled.get(lesson.date) || 0) + 1);
  const monthLabel = new Date(`${month}-01T12:00:00+07:00`).toLocaleDateString('vi-VN', {
    month: 'long', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh',
  });
  const previousDisabled = month <= startDate.slice(0, 7);
  const nextDisabled = month >= endDate.slice(0, 7);

  return <section className="card glass teaching-calendar" aria-label="Lịch giảng dạy theo tháng">
    <div className="teaching-calendar-header">
      <button type="button" className="btn-secondary" aria-label="Tháng trước" disabled={previousDisabled} onClick={() => onDateChange(shiftCalendarDate(selectedDate, -1, startDate, endDate))}><ChevronLeft size={18} /></button>
      <h3>{monthLabel}</h3>
      <button type="button" className="btn-secondary" aria-label="Tháng sau" disabled={nextDisabled} onClick={() => onDateChange(shiftCalendarDate(selectedDate, 1, startDate, endDate))}><ChevronRight size={18} /></button>
    </div>
    <div className="teaching-calendar-grid" role="group" aria-label={monthLabel}>
      {weekdays.map((weekday) => <span className="teaching-calendar-weekday" key={weekday}>{weekday}</span>)}
      {calendarMonthDays(month).map((date) => {
        const inMonth = date.startsWith(month);
        const inSemester = date >= startDate && date <= endDate;
        const count = scheduled.get(date) || 0;
        return <div className="teaching-calendar-cell" key={date}>
          {inMonth && <button type="button" className={`teaching-calendar-day ${selectedDate === date ? 'selected' : ''} ${today === date ? 'today' : ''}`} disabled={!inSemester} aria-label={`${date.split('-').reverse().join('/')} · ${count ? `${count} buổi giảng` : 'không có buổi giảng'}`} aria-pressed={selectedDate === date} onClick={() => onDateChange(date)}><span>{Number(date.slice(8, 10))}</span>{count > 0 && <i aria-hidden="true" />}</button>}
        </div>;
      })}
    </div>
    <p className="teaching-calendar-hint"><span aria-hidden="true" /> Ngày có buổi giảng</p>
  </section>;
};

export default TeachingCalendar;

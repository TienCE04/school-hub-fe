import { ArrowRight, CalendarDays, MapPin } from 'lucide-react';
import { formatDate, formatTime } from '../../../utils/vietnamDate';
import type { Lesson } from '../lessonPlan';
import type { Subject } from '../types';

interface Item { subject: Subject; lesson: Lesson }
interface Props { date: string; items: Item[]; onOpenClass: (subject: Subject) => void }

const DayAgenda = ({ date, items, onOpenClass }: Props) => <section className="card glass teaching-agenda" aria-label={`Buổi giảng ngày ${formatDate(`${date}T00:00:00+07:00`)}`}>
  <div className="flex-between table-heading"><div><p className="section-eyebrow">BUỔI GIẢNG TRONG NGÀY</p><h3>{formatDate(`${date}T00:00:00+07:00`)}</h3></div><span className="agenda-count">{items.length} buổi</span></div>
  {items.length ? <div className="agenda-list">{items.map(({ subject, lesson }) => <article className="agenda-row" key={`${subject.id}-${lesson.date}`}>
    <div className="agenda-date"><strong>{formatTime(lesson.startsAt)}</strong><span>{formatTime(lesson.endsAt)}</span></div>
    <div className="agenda-subject"><span>{subject.subjectCode} · {subject.classCode}</span><h4>{subject.title}</h4><div><span><MapPin size={14} />{subject.location || 'Chưa có phòng'}</span></div></div>
    {subject.classId ? <button className="btn-secondary icon-button" onClick={() => onOpenClass(subject)}>Vào lớp <ArrowRight size={15} /></button> : <span className="member-hint">Chưa mở lớp</span>}
  </article>)}</div> : <div className="agenda-empty"><CalendarDays size={28} /><strong>Không có buổi giảng</strong><p>Chọn ngày có dấu chấm trên lịch để xem buổi học.</p></div>}
</section>;

export default DayAgenda;

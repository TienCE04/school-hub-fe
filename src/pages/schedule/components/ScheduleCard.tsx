import { ArrowRight, Clock, MapPin, Plus } from 'lucide-react';
import type { Subject } from '../types';

interface ScheduleCardProps {
  subject: Subject;
  onOpenClass: (subject: Subject) => void;
  onCreateClass: (subject: Subject) => void;
}

const ScheduleCard = ({ subject, onOpenClass, onCreateClass }: ScheduleCardProps) => (
  <article className={`card glass schedule-card ${subject.classId ? 'is-active' : 'is-pending'}`}>
    <div className="flex-between schedule-card-heading">
      <span className="badge">{subject.subjectCode}</span>
      <span className={`badge schedule-status ${subject.classId ? 'active' : 'pending'}`}>{subject.classId ? 'Đang hoạt động' : 'Chưa tạo lớp'}</span>
    </div>
    <h3>{subject.title}</h3>
    <div className="schedule-card-meta">
      <div><MapPin size={16} /><span>{subject.location || 'TBA'}</span></div>
      <div><Clock size={16} /><span>{new Date(subject.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(subject.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span></div>
      <div className="schedule-class-code"><span>Code:</span><strong>{subject.classCode}</strong></div>
    </div>
    <div className="schedule-card-action">
      {subject.classId ? <button className="btn-secondary btn-block-inline" onClick={() => onOpenClass(subject)}>Go to Class <ArrowRight size={16} /></button> : <button className="btn-primary btn-block-inline" onClick={() => onCreateClass(subject)}><Plus size={16} /> Create Class</button>}
    </div>
  </article>
);

export default ScheduleCard;

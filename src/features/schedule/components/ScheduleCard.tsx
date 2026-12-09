import { ArrowRight, Clock, MapPin, Plus } from 'lucide-react';
import { formatTime } from '../../../shared/utils/vietnamDate';
import type { Subject } from '../types';

interface ScheduleCardProps {
  subject: Subject;
  onOpenClass: (subject: Subject) => void;
  onCreateClass: (subject: Subject) => void;
}

const ScheduleCard = ({
  subject,
  onOpenClass,
  onCreateClass,
}: ScheduleCardProps) => (
  <article className="card glass teaching-subject-card">
    <div>
      <span className="badge">{subject.subjectCode}</span>
      <h3>{subject.title}</h3>
      <p className="member-hint">Lớp {subject.classCode}</p>
    </div>
    <div className="teaching-subject-meta">
      <span>
        <Clock size={15} />
        {formatTime(subject.startTime)} – {formatTime(subject.endTime)}
      </span>
      <span>
        <MapPin size={15} />
        {subject.location || 'Chưa có phòng'}
      </span>
    </div>
    <div className="schedule-card-action">
      {subject.classId ? (
        <button
          className="btn-secondary icon-button"
          onClick={() => onOpenClass(subject)}
        >
          Theo dõi lớp <ArrowRight size={16} />
        </button>
      ) : (
        <button
          className="btn-primary icon-button"
          onClick={() => onCreateClass(subject)}
        >
          <Plus size={16} /> Tạo lớp học
        </button>
      )}
    </div>
  </article>
);

export default ScheduleCard;

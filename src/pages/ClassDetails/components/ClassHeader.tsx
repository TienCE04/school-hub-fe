import { ArrowLeft } from 'lucide-react';

interface ClassHeaderProps {
  className: string;
  classCode: string;
  onBack: () => void;
}

const ClassHeader = ({ className, classCode, onBack }: ClassHeaderProps) => (
  <header className="class-details-header card glass">
    <button className="btn-secondary class-back-button" onClick={onBack}>
      <ArrowLeft size={16} /> Back to Classes
    </button>
    <div className="flex-between class-header-main">
      <div><h2>{className}</h2><p>Classroom Hub</p></div>
      <span className="badge class-code-badge">Code: {classCode}</span>
    </div>
  </header>
);

export default ClassHeader;

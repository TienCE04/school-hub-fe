import { ArrowLeft } from 'lucide-react';

interface ClassHeaderProps {
  className: string;
  classCode: string;
  onBack: () => void;
}

const ClassHeader = ({ className, classCode, onBack }: ClassHeaderProps) => (
  <header className="class-details-header card glass">
    <button className="btn-secondary class-back-button" onClick={onBack}>
      <ArrowLeft size={16} /> Danh sách lớp
    </button>
    <div className="flex-between class-header-main">
      <div>
        <p className="section-eyebrow">KHÔNG GIAN LỚP HỌC</p>
        <h2>{className}</h2>
        <p>Theo dõi chuyên cần và quản lý sinh viên.</p>
      </div>
      <span className="badge class-code-badge">Mã lớp: {classCode}</span>
    </div>
  </header>
);

export default ClassHeader;

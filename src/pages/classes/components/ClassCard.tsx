import type { ClassItem } from '../types';

interface ClassCardProps {
  classItem: ClassItem;
  isAdmin: boolean;
  onView: (classItem: ClassItem) => void;
  onEdit: (classItem: ClassItem) => void;
  onManageMembers: (classItem: ClassItem) => void;
  onDelete: (classItem: ClassItem) => void;
}

const ClassCard = ({
  classItem,
  isAdmin,
  onView,
  onEdit,
  onManageMembers,
  onDelete,
}: ClassCardProps) => (
  <article className="card glass class-card">
    <h3>{classItem.name}</h3>
    <p>{classItem.description || 'Chưa có mô tả.'}</p>
    <div className="class-card-meta">
      <span className="badge">Mã: {classItem.code}</span>
      {isAdmin && <span className="badge">{classItem.membersCount || 0} thành viên</span>}
    </div>
    <div className="class-card-actions">
      <button className="btn-secondary" onClick={() => onView(classItem)}>
        {isAdmin ? 'Xem' : 'Xem lớp'}
      </button>
      {isAdmin && (
        <>
          <button className="btn-secondary" onClick={() => onEdit(classItem)}>Sửa</button>
          <button className="btn-secondary" onClick={() => onManageMembers(classItem)}>Thành viên</button>
          <button className="btn-secondary btn-danger" onClick={() => onDelete(classItem)}>Xóa</button>
        </>
      )}
    </div>
  </article>
);

export default ClassCard;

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
      <span className="badge">{classItem.membersCount || 0} thành viên</span>
      {classItem.studentCount !== undefined && (
        <span className="badge">{classItem.studentCount} sinh viên</span>
      )}
    </div>
    {(classItem.subject?.title || classItem.subjectName) && (
      <p>{classItem.subject?.title || classItem.subjectName}</p>
    )}
    {classItem.subjectSessionCount !== undefined && (
      <p>{classItem.subjectSessionCount} buổi theo lịch học kỳ</p>
    )}
    {isAdmin && classItem.members?.length ? (
      <p>Giảng viên: {classItem.members.map((member) => member.name).join(', ')}</p>
    ) : null}
    <div className="class-card-actions">
      <button className="btn-secondary" onClick={() => onView(classItem)}>
        {isAdmin ? 'Xem' : 'Xem lớp'}
      </button>
      {!isAdmin && (
        <button className="btn-secondary" onClick={() => onEdit(classItem)}>
          Sửa lớp
        </button>
      )}
      {isAdmin && (
        <>
          <button className="btn-secondary" onClick={() => onEdit(classItem)}>
            Sửa
          </button>
          <button className="btn-secondary" onClick={() => onManageMembers(classItem)}>
            Thành viên
          </button>
          <button
            className="btn-secondary btn-danger"
            onClick={() => onDelete(classItem)}
          >
            Xóa
          </button>
        </>
      )}
    </div>
  </article>
);

export default ClassCard;

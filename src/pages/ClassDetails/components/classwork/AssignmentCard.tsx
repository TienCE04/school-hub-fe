import { Award, ChevronDown, ChevronUp, Edit, FileCheck, MoreVertical, Trash2 } from 'lucide-react';
import type { AssignmentStudentDetail, AssignmentStats, Post, Submission } from '../../types';

interface AssignmentCardProps {
  assignment: Post;
  isTeacher: boolean;
  isExpanded: boolean;
  loading: boolean;
  activeDropdownId: number | null;
  details: { stats: AssignmentStats; students: AssignmentStudentDetail[] } | null;
  onSelect: () => void;
  onToggleMenu: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onGrade: (submission: Submission) => void;
}

const AssignmentCard = ({ assignment, isTeacher, isExpanded, loading, activeDropdownId, details, onSelect, onToggleMenu, onEdit, onDelete, onGrade }: AssignmentCardProps) => (
  <article className="assignment-item-collapsible glass" style={{ borderRadius: '12px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 1.5rem', background: isExpanded ? 'rgba(255, 255, 255, 0.02)' : 'transparent' }}>
      <button type="button" onClick={onSelect} style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, cursor: 'pointer', border: 0, background: 'none', color: 'inherit', textAlign: 'left' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(236, 72, 153, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--secondary-color)' }}><FileCheck size={20} /></div>
        <div><h4 style={{ fontWeight: 600, fontSize: '1.05rem', margin: 0 }}>{assignment.title}</h4><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.15rem' }}>Đã đăng: {new Date(assignment.createdAt).toLocaleDateString()} &bull;{assignment.dueDate ? ` Hạn nộp: ${new Date(assignment.dueDate).toLocaleString()}` : ' Không có hạn nộp'}</span></div>
      </button>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        {isTeacher && <div style={{ position: 'relative' }}><button className="btn-icon" aria-label="Assignment actions" onClick={(event) => { event.stopPropagation(); onToggleMenu(); }} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.25rem' }}><MoreVertical size={20} /></button>{activeDropdownId === assignment.id && <div className="glass dropdown-menu" style={{ position: 'absolute', top: '100%', right: 0, marginTop: '0.5rem', borderRadius: '8px', border: '1px solid var(--border-color)', minWidth: '150px', zIndex: 10, padding: '0.5rem 0' }}><button onClick={onEdit} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%', padding: '0.5rem 1rem', background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer', textAlign: 'left' }}><Edit size={16} /> Chỉnh sửa</button><button onClick={onDelete} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%', padding: '0.5rem 1rem', background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', textAlign: 'left' }}><Trash2 size={16} /> Xóa</button></div>}</div>}
        <button type="button" onClick={onSelect} aria-label={isExpanded ? 'Collapse assignment' : 'Expand assignment'} style={{ cursor: 'pointer', padding: '0.25rem', border: 0, background: 'none', color: 'var(--text-muted)' }}>{loading ? <span style={{ fontSize: '0.85rem' }}>Đang tải...</span> : isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}</button>
      </div>
    </div>
    {isExpanded && <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-color)', background: 'rgba(15, 23, 42, 0.2)' }}><div style={{ marginBottom: '1.5rem', color: 'var(--text-muted)', fontSize: '0.95rem', whiteSpace: 'pre-wrap', lineHeight: '1.6' }}><h5 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Mô tả:</h5>{assignment.content}</div>{details && <AssignmentDetails details={details} isTeacher={isTeacher} onGrade={onGrade} />}</div>}
  </article>
);

const AssignmentDetails = ({ details, isTeacher, onGrade }: { details: { stats: AssignmentStats; students: AssignmentStudentDetail[] }; isTeacher: boolean; onGrade: (submission: Submission) => void }) => (
  <div style={{ marginTop: '1.5rem' }}>
    <h5 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Thống Kê & Trạng Thái Bài Nộp</h5>
    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>{[['Sĩ số', details.stats.totalStudents, 'var(--primary-color)'], ['Đã nộp', details.stats.submittedCount, '#10b981'], ['Nộp muộn', details.stats.lateCount, '#f59e0b'], ['Chưa nộp', details.stats.notSubmittedCount, '#ef4444']].map(([label, value, color]) => <div key={label} className="card glass" style={{ padding: '1rem', textAlign: 'center' }}><span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{label}</span><span style={{ display: 'block', fontSize: '1.75rem', fontWeight: 'bold', color: String(color) }}>{value}</span></div>)}</div>
    <div className="table-container glass" style={{ borderRadius: '8px', border: '1px solid var(--border-color)' }}><table style={{ width: '100%' }}><thead><tr><th>Sinh viên</th><th>Trạng thái</th><th>Điểm</th><th>Ngày nộp</th><th style={{ textAlign: 'right' }}>Thao tác</th></tr></thead><tbody>{details.students.length === 0 ? <tr><td colSpan={5} className="empty-cell">Chưa có sinh viên nào trong lớp.</td></tr> : details.students.map((studentDetail) => { const submission = studentDetail.submission; return <tr key={studentDetail.student.id}><td style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>{studentDetail.student.name.charAt(0).toUpperCase()}</div><div><span style={{ display: 'block', fontWeight: 500 }}>{studentDetail.student.name}</span><span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{studentDetail.student.email}</span></div></td><td>{!submission ? <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>Thiếu</span> : submission.grade !== null ? <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>Đã chấm điểm</span> : submission.status === 'LATE' ? <span className="badge" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>Nộp muộn</span> : <span className="badge" style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary-color)' }}>Đã nộp</span>}</td><td>{submission?.grade !== null && submission ? <strong style={{ color: 'var(--primary-color)' }}>{submission.grade} / 10</strong> : <span style={{ color: 'var(--text-muted)' }}>--</span>}</td><td>{submission?.submittedAt ? new Date(submission.submittedAt).toLocaleString() : <span style={{ color: 'var(--text-muted)' }}>--</span>}</td><td style={{ textAlign: 'right' }}>{submission && isTeacher ? <button className="btn-secondary" onClick={() => onGrade(submission)} style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}><Award size={14} /> {submission.grade !== null ? 'Chấm lại' : 'Chấm điểm'}</button> : <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{submission ? 'Xem xét' : 'Chưa có bài nộp'}</span>}</td></tr>; })}</tbody></table></div>
  </div>
);

export default AssignmentCard;

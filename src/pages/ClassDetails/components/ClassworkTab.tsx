import { useState } from 'react';
import { BookOpen, Plus } from 'lucide-react';
import api from '../../../services/api';
import { getApiErrorMessage } from '../../../utils/apiError';
import type { AssignmentStats, AssignmentStudentDetail, Post, Submission } from '../types';
import AssignmentCard from './classwork/AssignmentCard';
import AssignmentFormModal from './classwork/AssignmentFormModal';
import GradeSubmissionModal from './classwork/GradeSubmissionModal';

interface ClassworkTabProps { assignments: Post[]; isTeacher?: boolean; classCode?: string; fetchClassData?: () => void; }
type AssignmentDetails = { stats: AssignmentStats; students: AssignmentStudentDetail[] };

const ClassworkTab = ({ assignments, isTeacher = false, classCode = '', fetchClassData = () => undefined }: ClassworkTabProps) => {
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<number | null>(null);
  const [selectedAssignmentDetails, setSelectedAssignmentDetails] = useState<AssignmentDetails | null>(null);
  const [loadingAssignmentDetails, setLoadingAssignmentDetails] = useState<number | null>(null);
  const [activeDropdownId, setActiveDropdownId] = useState<number | null>(null);
  const [gradingSubmission, setGradingSubmission] = useState<Submission | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Post | null>(null);

  const handleSelectAssignment = async (postId: number) => {
    if (loadingAssignmentDetails === postId) return;
    if (selectedAssignmentId === postId) { setSelectedAssignmentId(null); setSelectedAssignmentDetails(null); return; }
    setSelectedAssignmentId(postId);
    setLoadingAssignmentDetails(postId);
    try {
      const response = await api.get<AssignmentDetails>(`/assignments/${postId}`);
      setSelectedAssignmentDetails(response.data);
    } catch (error) {
      console.error('Error fetching assignment details:', error);
      window.alert(getApiErrorMessage(error, 'Failed to load assignment details.'));
    } finally { setLoadingAssignmentDetails(null); }
  };

  const handleDeleteAssignment = async (postId: number) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa bài tập này?')) return;
    try {
      await api.delete(`/classes/posts/${postId}`);
      setActiveDropdownId(null);
      if (selectedAssignmentId === postId) { setSelectedAssignmentId(null); setSelectedAssignmentDetails(null); }
      fetchClassData();
    } catch (error) {
      console.error('Error deleting assignment:', error);
      window.alert(getApiErrorMessage(error, 'Xóa bài tập thất bại.'));
    }
  };

  return (
    <div className="tab-content">
      <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}><h3 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Bài tập</h3><span className="badge" style={{ background: 'rgba(236, 72, 153, 0.1)', color: 'var(--secondary-color)' }}>{assignments.length} Tổng</span></div>
        {isTeacher && <button className="btn-primary" onClick={() => setShowCreateModal(true)}><Plus size={16} /> Tạo Bài Tập</button>}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {assignments.length === 0 ? <div className="card glass" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}><BookOpen size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} /><h3>Chưa có bài tập nào</h3><p>Bạn chưa tạo bài tập nào.</p>{isTeacher && <button className="btn-primary" onClick={() => setShowCreateModal(true)}>Tạo Bài Tập Đầu Tiên</button>}</div> : assignments.map((assignment) => <AssignmentCard key={assignment.id} assignment={assignment} isTeacher={isTeacher} isExpanded={selectedAssignmentId === assignment.id} loading={loadingAssignmentDetails === assignment.id} activeDropdownId={activeDropdownId} details={selectedAssignmentId === assignment.id ? selectedAssignmentDetails : null} onSelect={() => void handleSelectAssignment(assignment.id)} onToggleMenu={() => setActiveDropdownId((current) => current === assignment.id ? null : assignment.id)} onEdit={() => { setEditingAssignment(assignment); setActiveDropdownId(null); }} onDelete={() => void handleDeleteAssignment(assignment.id)} onGrade={setGradingSubmission} />)}
      </div>
      {gradingSubmission && selectedAssignmentId && <GradeSubmissionModal submission={gradingSubmission} assignmentId={selectedAssignmentId} onClose={() => setGradingSubmission(null)} onSaved={async () => { setGradingSubmission(null); const response = await api.get<AssignmentDetails>(`/assignments/${selectedAssignmentId}`); setSelectedAssignmentDetails(response.data); }} />}
      {(showCreateModal || editingAssignment) && <AssignmentFormModal classCode={classCode} assignment={editingAssignment} onClose={() => { setShowCreateModal(false); setEditingAssignment(null); }} onSaved={() => { setShowCreateModal(false); setEditingAssignment(null); fetchClassData(); }} />}
    </div>
  );
};

export default ClassworkTab;

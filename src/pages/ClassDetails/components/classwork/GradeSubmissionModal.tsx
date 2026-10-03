import { useState } from 'react';
import { Award, FileText, X } from 'lucide-react';
import api from '../../../../services/api';
import { getApiErrorMessage } from '../../../../utils/apiError';
import type { Submission } from '../../types';
import { formatFileSize } from '../stream/streamUtils';

interface GradeSubmissionModalProps { submission: Submission; assignmentId: number; onClose: () => void; onSaved: () => void; }

const GradeSubmissionModal = ({ submission, assignmentId, onClose, onSaved }: GradeSubmissionModalProps) => {
  const [grade, setGrade] = useState(submission.grade?.toString() ?? '');
  const [feedback, setFeedback] = useState(submission.feedback ?? '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const gradeValue = Number.parseFloat(grade);
    if (Number.isNaN(gradeValue) || gradeValue < 0 || gradeValue > 10) { window.alert('Điểm phải là số từ 0 đến 10.'); return; }
    setSaving(true);
    try {
      await api.post(`/assignments/submissions/${submission.id}/grade`, { grade: gradeValue, feedback });
      await api.get(`/assignments/${assignmentId}`);
      onSaved();
      window.alert('Đã lưu điểm thành công!');
    } catch (error) {
      console.error('Error grading submission:', error);
      window.alert(getApiErrorMessage(error, 'Lưu điểm thất bại.'));
    } finally { setSaving(false); }
  };

  return <div className="modal-overlay"><div className="modal-content glass" style={{ maxWidth: '600px', borderRadius: '16px' }}><button className="modal-close" aria-label="Close" onClick={onClose}><X size={20} /></button><h3 style={{ fontSize: '1.4rem', fontWeight: 600, marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Award color="var(--primary-color)" /> Chấm điểm bài nộp</h3><div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', padding: '0.75rem', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '8px' }}><div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>{submission.student.name.charAt(0).toUpperCase()}</div><div><span style={{ display: 'block', fontWeight: 600 }}>{submission.student.name}</span><span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{submission.student.email}</span></div></div><div style={{ marginBottom: '1.5rem' }}><h5 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Tệp đính kèm</h5>{submission.attachments?.length ? <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>{submission.attachments.map((file, index) => <a key={`${file.name}-${index}`} href={file.url} target="_blank" rel="noopener noreferrer" className="glass" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}><FileText size={18} color="var(--primary-color)" /><div style={{ minWidth: 0, flex: 1 }}><span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</span><span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{formatFileSize(file.size)}</span></div></a>)}</div> : <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>Không có tệp đính kèm nào với bài nộp này.</p>}</div><div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', fontSize: '0.85rem' }}><div><span style={{ color: 'var(--text-muted)' }}>Trạng thái:</span> <strong style={{ color: submission.status === 'LATE' ? '#f59e0b' : '#10b981' }}>{submission.status === 'LATE' ? 'Nộp muộn' : 'Đúng hạn'}</strong></div>{submission.submittedAt && <div><span style={{ color: 'var(--text-muted)' }}>Ngày nộp:</span> {new Date(submission.submittedAt).toLocaleString()}</div>}</div><form onSubmit={handleSubmit}><div className="form-group"><label>Điểm (0.0 đến 10.0)</label><input type="number" step="0.1" min="0" max="10" className="form-control" value={grade} onChange={(event) => setGrade(event.target.value)} required /></div><div className="form-group"><label>Nhận xét</label><textarea className="form-control" rows={4} value={feedback} onChange={(event) => setFeedback(event.target.value)} /></div><div className="button-row" style={{ justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem', marginTop: '1.5rem' }}><button type="button" className="btn-secondary" onClick={onClose}>Hủy</button><button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu Điểm'}</button></div></form></div></div>;
};

export default GradeSubmissionModal;

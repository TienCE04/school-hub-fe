import { useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import api from '../../../../services/api';
import { getApiErrorMessage } from '../../../../utils/apiError';
import type { Post } from '../../types';

interface AssignmentFormModalProps { classCode: string; assignment: Post | null; onClose: () => void; onSaved: () => void; }

const toLocalDateTime = (value?: string) => {
  if (!value) return '';
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

const AssignmentFormModal = ({ classCode, assignment, onClose, onSaved }: AssignmentFormModalProps) => {
  const [title, setTitle] = useState(assignment?.title ?? '');
  const [content, setContent] = useState(assignment?.content ?? '');
  const [dueDate, setDueDate] = useState(toLocalDateTime(assignment?.dueDate));
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !content.trim() || !dueDate) { window.alert('Vui lòng điền đầy đủ các trường yêu cầu, bao gồm cả Hạn nộp.'); return; }
    setSaving(true);
    try {
      const payload = { title, content, dueDate: new Date(dueDate).toISOString() };
      if (assignment) await api.put(`/classes/posts/${assignment.id}`, payload);
      else await api.post('/classes/posts', { ...payload, type: 'ASSIGNMENT', classCode });
      onSaved();
    } catch (error) {
      console.error('Error saving assignment:', error);
      window.alert(getApiErrorMessage(error, 'Lưu bài tập thất bại.'));
    } finally { setSaving(false); }
  };

  return <div className="modal-overlay"><div className="modal-content glass" style={{ maxWidth: '600px', borderRadius: '16px' }}><button className="modal-close" aria-label="Close" onClick={onClose}><X size={20} /></button><h3 style={{ fontSize: '1.4rem', fontWeight: 600, marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><BookOpen color="var(--primary-color)" /> {assignment ? 'Chỉnh sửa bài tập' : 'Tạo Bài Tập'}</h3><form onSubmit={handleSubmit}><div className="form-group"><label>Tiêu đề bài tập</label><input className="form-control" placeholder="VD: Bài tập tuần 1" value={title} onChange={(event) => setTitle(event.target.value)} required /></div><div className="form-group"><label>Mô tả & Hướng dẫn</label><textarea className="form-control" rows={5} value={content} onChange={(event) => setContent(event.target.value)} required /></div><div className="form-group" style={{ maxWidth: '300px' }}><label>Hạn nộp & Thời gian</label><input type="datetime-local" className="form-control" value={dueDate} onChange={(event) => setDueDate(event.target.value)} required /></div><div className="button-row" style={{ justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem', marginTop: '1.5rem' }}><button type="button" className="btn-secondary" onClick={onClose} disabled={saving}>Hủy</button><button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Đang lưu...' : assignment ? 'Lưu Thay Đổi' : 'Tạo Bài Tập'}</button></div></form></div></div>;
};

export default AssignmentFormModal;

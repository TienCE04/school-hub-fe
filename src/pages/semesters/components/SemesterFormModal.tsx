import { useState } from 'react';
import { X } from 'lucide-react';
import type { Semester, SemesterFormValues } from '../types';

interface SemesterFormModalProps { semester: Semester | null; onClose: () => void; onSubmit: (values: SemesterFormValues) => Promise<void>; }

const toDateInput = (value: string) => value ? value.slice(0, 10) : '';

const SemesterFormModal = ({ semester, onClose, onSubmit }: SemesterFormModalProps) => {
  const [semesterName, setSemesterName] = useState(semester?.semesterName ?? '');
  const [startDate, setStartDate] = useState(toDateInput(semester?.startDate ?? ''));
  const [endDate, setEndDate] = useState(toDateInput(semester?.endDate ?? ''));
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!startDate || !endDate || endDate < startDate) { window.alert('Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.'); return; }
    setSaving(true);
    try { await onSubmit({ semesterName: semesterName.trim(), startDate, endDate }); } finally { setSaving(false); }
  };

  return <div className="modal-overlay"><div className="modal-content glass"><button className="modal-close" aria-label="Close" onClick={onClose}><X size={18} /></button><h3>{semester ? 'Sửa học kỳ' : 'Tạo học kỳ'}</h3><form onSubmit={handleSubmit}><div className="form-group"><label>Tên học kỳ</label><input className="form-control" value={semesterName} onChange={(event) => setSemesterName(event.target.value)} placeholder="Ví dụ: 2026.1" required /></div><div className="form-group"><label>Ngày bắt đầu</label><input type="date" className="form-control" value={startDate} onChange={(event) => setStartDate(event.target.value)} required /></div><div className="form-group"><label>Ngày kết thúc</label><input type="date" className="form-control" value={endDate} onChange={(event) => setEndDate(event.target.value)} required /></div><button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Đang lưu...' : semester ? 'Lưu thay đổi' : 'Tạo học kỳ'}</button></form></div></div>;
};

export default SemesterFormModal;

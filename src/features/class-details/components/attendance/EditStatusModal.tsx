import { useState } from 'react';
import type { FormEvent } from 'react';
import axios from 'axios';
import { X } from 'lucide-react';
import { getApiErrorMessage } from '../../../../shared/api/apiError';
import { attendanceApi } from '../../api/attendanceApi';
import type { AttendanceRecord, EditableStatus } from '../../types/attendance';
import {
  editableStatuses,
  statusLabels,
  statusUpdatePayload,
} from '../../utils/attendanceUtils';
import StatusBadge from './StatusBadge';

interface EditStatusModalProps {
  record: AttendanceRecord;
  onClose: () => void;
  onSaved: () => void;
  onReload: () => void;
}

const EditStatusModal = ({
  record,
  onClose,
  onSaved,
  onReload,
}: EditStatusModalProps) => {
  const [status, setStatus] = useState<EditableStatus | ''>('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [conflict, setConflict] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving || !status || conflict) return;
    setError('');
    setSaving(true);
    try {
      await attendanceApi.updateRecordStatus(
        record.recordId,
        statusUpdatePayload(record, status, note),
      );
      onSaved();
    } catch (requestError) {
      setError(
        getApiErrorMessage(requestError, 'Không thể cập nhật trạng thái điểm danh.'),
      );
      setConflict(
        axios.isAxiosError(requestError) && requestError.response?.status === 409,
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay">
      <section
        className="modal-content glass attendance-edit-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="attendance-edit-title"
      >
        <button
          className="modal-close"
          disabled={saving}
          onClick={onClose}
          aria-label="Đóng"
        >
          <X size={20} />
        </button>
        <p className="section-eyebrow">ĐIỀU CHỈNH ĐIỂM DANH</p>
        <h3 id="attendance-edit-title">{record.studentName}</h3>
        <p className="modal-description">
          {record.studentCode || `Sinh viên #${record.studentId}`}
        </p>
        <div className="attendance-current-status">
          <span>Trạng thái hiện tại</span>
          <StatusBadge status={record.status} />
        </div>
        <form onSubmit={handleSubmit}>
          <fieldset className="plain-fieldset" disabled={saving || conflict}>
            <div className="form-group">
              <label htmlFor="attendance-new-status">Trạng thái mới</label>
              <select
                id="attendance-new-status"
                className="form-control"
                value={status}
                required
                onChange={(event) => setStatus(event.target.value as EditableStatus)}
              >
                <option value="">Chọn trạng thái</option>
                {editableStatuses.map((value) => (
                  <option
                    key={value}
                    value={value}
                    disabled={value === record.status}
                  >
                    {statusLabels[value]}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="attendance-note">Lý do chỉnh sửa</label>
              <textarea
                id="attendance-note"
                className="form-control"
                rows={3}
                maxLength={500}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                required
                placeholder="Ví dụ: sinh viên đến muộn, đã đối chiếu tại lớp"
              />
              <small>{note.length}/500 ký tự</small>
            </div>
          </fieldset>
          <p className="member-hint">
            Thay đổi được lưu cùng người chỉnh sửa, thời gian và lý do.
          </p>
          {error && (
            <p className="error-text" role="alert">
              {error}
            </p>
          )}
          {conflict ? (
            <button className="btn-primary" type="button" onClick={onReload}>
              Tải lại bản ghi
            </button>
          ) : (
            <button
              className="btn-primary"
              type="submit"
              disabled={saving || !status || !note.trim()}
            >
              {saving ? 'Đang lưu...' : 'Lưu trạng thái'}
            </button>
          )}
        </form>
      </section>
    </div>
  );
};

export default EditStatusModal;

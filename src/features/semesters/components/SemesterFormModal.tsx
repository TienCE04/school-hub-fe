import { useState } from 'react';
import type { FormEvent } from 'react';
import { X } from 'lucide-react';
import { dateInput } from '../../../shared/utils/vietnamDate';
import type { Semester, SemesterFormValues } from '../types';
import { calculateSemesterEndDate, semesterPayload } from '../utils';

interface SemesterFormModalProps {
  semester: Semester | null;
  onClose: () => void;
  onSubmit: (values: SemesterFormValues) => Promise<void>;
}

const SemesterFormModal = ({ semester, onClose, onSubmit }: SemesterFormModalProps) => {
  const [values, setValues] = useState<SemesterFormValues>({
    semesterName: semester?.semesterName || '',
    startDate: dateInput(semester?.startDate || ''),
    totalWeeks: semester?.totalWeeks || 1,
    weekRanges: (semester?.weekRanges || [{ startWeek: 1, endWeek: semester?.totalWeeks || 1 }])
      .map((range) => `${range.startWeek}-${range.endWeek}`)
      .join(', '),
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field: keyof SemesterFormValues, value: string | number) => {
    setValues((current) => {
      if (field !== 'totalWeeks') return { ...current, [field]: value };
      const totalWeeks = Number(value);
      const followsFullRange = current.weekRanges.trim() === `1-${current.totalWeeks}`;
      return {
        ...current,
        totalWeeks,
        weekRanges: followsFullRange ? `1-${totalWeeks}` : current.weekRanges,
      };
    });
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    setError('');
    setSaving(true);
    try {
      semesterPayload(values);
      await onSubmit(values);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Không thể lưu học kỳ.');
    } finally {
      setSaving(false);
    }
  };

  let endDay = '';
  try {
    if (values.startDate) {
      endDay = calculateSemesterEndDate(values.startDate, values.totalWeeks);
    }
  } catch {
    // Show the form error on submit.
  }

  return (
    <div className="modal-overlay">
      <div
        className="modal-content glass"
        role="dialog"
        aria-modal="true"
        aria-labelledby="semester-title"
      >
        <button
          className="modal-close"
          type="button"
          aria-label="Đóng"
          disabled={saving}
          onClick={onClose}
        >
          <X size={18} />
        </button>
        <h3 id="semester-title">{semester ? 'Sửa học kỳ' : 'Tạo học kỳ'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="semester-name">Tên học kỳ</label>
            <input
              id="semester-name"
              className="form-control"
              value={values.semesterName}
              onChange={(event) => handleChange('semesterName', event.target.value)}
              placeholder="Ví dụ: 2026.1"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="semester-start">Ngày bắt đầu</label>
            <input
              id="semester-start"
              type="date"
              className="form-control"
              value={values.startDate}
              onChange={(event) => handleChange('startDate', event.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="semester-weeks">Tổng số tuần</label>
            <input
              id="semester-weeks"
              type="number"
              min={1}
              step={1}
              className="form-control"
              value={values.totalWeeks}
              onChange={(event) => handleChange('totalWeeks', Number(event.target.value))}
              required
            />
          </div>
          <div className="form-group">
            <label>Ngày kết thúc (tự tính)</label>
            <output className="form-control semester-end-preview" aria-live="polite">
              {endDay
                ? `Chủ nhật, ${endDay.split('-').reverse().join('/')}`
                : 'Chọn ngày bắt đầu và số tuần'}
            </output>
            <small>
              Tính đủ số tuần từ ngày bắt đầu, rồi kết thúc vào Chủ nhật lúc 23:59 theo giờ Việt
              Nam.
            </small>
          </div>
          <div className="form-group">
            <label htmlFor="semester-ranges">Các tuần học</label>
            <input
              id="semester-ranges"
              className="form-control"
              value={values.weekRanges}
              onChange={(event) => handleChange('weekRanges', event.target.value)}
              placeholder="1-7, 9-14"
              required
            />
            <small>Ví dụ 1-7, 9-14: nghỉ tuần 8. Ngày giờ tính theo Việt Nam.</small>
          </div>
          {error && (
            <p className="error-text" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Đang lưu...' : semester ? 'Lưu thay đổi' : 'Tạo học kỳ'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SemesterFormModal;

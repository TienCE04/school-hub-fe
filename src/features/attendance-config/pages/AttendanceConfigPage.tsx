import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Bluetooth, Clock, RotateCcw, Save, ShieldCheck } from 'lucide-react';
import { getApiErrorMessage } from '../../../shared/api/apiError';
import {
  fetchAdminAttendanceConfig,
  resetAdminAttendanceConfig,
  updateAdminAttendanceConfig,
} from '../api/attendanceConfigApi';
import type { AdminAttendanceConfigResponse, AttendanceGlobalConfig } from '../types';
import './AttendanceConfigPage.css';

type NumericFieldKey = Exclude<
  keyof AttendanceGlobalConfig,
  'faceLivenessEnabled' | 'faceChallengeEnabled' | 'faceEvidenceCloudinaryEnabled'
>;

type BooleanFieldKey =
  | 'faceLivenessEnabled'
  | 'faceChallengeEnabled'
  | 'faceEvidenceCloudinaryEnabled';

interface NumberFieldMeta {
  key: NumericFieldKey;
  label: string;
  description: string;
  min: number;
  max: number;
  step: number;
  nullable?: boolean;
  unit?: string;
}

interface BooleanFieldMeta {
  key: BooleanFieldKey;
  label: string;
  description: string;
}

const FACE_NUMBER_FIELDS: NumberFieldMeta[] = [
  {
    key: 'faceSimilarityThreshold',
    label: 'Ngưỡng tương đồng khuôn mặt',
    description: 'Độ khớp cosine tối thiểu (0 – 1). Để trống để dùng cấu hình mặc định từ server.',
    min: 0,
    max: 1,
    step: 0.01,
    nullable: true,
  },
  {
    key: 'faceChallengeTtlSeconds',
    label: 'Thời gian hiệu lực thử thách (TTL)',
    description: 'Thời gian sinh viên phải hoàn thành hành động xác thực khuôn mặt.',
    min: 15,
    max: 180,
    step: 1,
    unit: 'giây',
  },
  {
    key: 'faceCapturesPerRound',
    label: 'Số ảnh chụp mỗi lượt',
    description: 'Số khung hình gửi lên trong mỗi lượt kiểm tra khuôn mặt.',
    min: 1,
    max: 10,
    step: 1,
    unit: 'ảnh',
  },
  {
    key: 'faceAutomaticRounds',
    label: 'Số lượt xác thực tự động',
    description: 'Số lượt chụp tự động trước khi chuyển sang chế độ thủ công.',
    min: 1,
    max: 5,
    step: 1,
    unit: 'lượt',
  },
  {
    key: 'faceAutoCaptureCount',
    label: 'Giới hạn số lần chụp tự động',
    description: 'Tùy chọn ghi đè tổng số lần chụp tự động tối đa (0 – 20). Để trống để dùng mặc định.',
    min: 0,
    max: 20,
    step: 1,
    nullable: true,
    unit: 'lần',
  },
  {
    key: 'faceManualMaxAttempts',
    label: 'Số lần chụp thủ công tối đa',
    description: 'Tùy chọn giới hạn số lần sinh viên chụp lại thủ công (1 – 20). Để trống để dùng mặc định.',
    min: 1,
    max: 20,
    step: 1,
    nullable: true,
    unit: 'lần',
  },
];

const FACE_BOOLEAN_FIELDS: BooleanFieldMeta[] = [
  {
    key: 'faceLivenessEnabled',
    label: 'Bật kiểm tra thực thể sống (Liveness)',
    description: 'Yêu cầu xác minh khuôn mặt thật chống giả mạo bằng ảnh/video khi tạo phiên.',
  },
  {
    key: 'faceChallengeEnabled',
    label: 'Bật thử thách hành động khuôn mặt',
    description: 'Yêu cầu sinh viên thực hiện hành động ngẫu nhiên (chớp mắt, cười, quay đầu...).',
  },
];

const BLE_NUMBER_FIELDS: NumberFieldMeta[] = [
  {
    key: 'bleRssiThreshold',
    label: 'Ngưỡng cường độ tín hiệu BLE (RSSI)',
    description: 'Giá trị dBm tối thiểu chấp nhận (-127 đến 0). Để trống để không giới hạn mặc định.',
    min: -127,
    max: 0,
    step: 1,
    nullable: true,
    unit: 'dBm',
  },
  {
    key: 'bleMinScanCount',
    label: 'Số lần quét BLE tối thiểu',
    description: 'Số gói tin beacon hợp lệ sinh viên cần thu được trong một phiên điểm danh.',
    min: 1,
    max: 20,
    step: 1,
    unit: 'lần',
  },
  {
    key: 'bleScanDurationSeconds',
    label: 'Thời lượng quét BLE',
    description: 'Thời gian quét tín hiệu Bluetooth mỗi lần điểm danh.',
    min: 1,
    max: 60,
    step: 1,
    unit: 'giây',
  },
  {
    key: 'bleTokenTtlSeconds',
    label: 'Thời gian sống token BLE (TTL)',
    description: 'Thời gian hiệu lực của một token BLE trước khi hết hạn.',
    min: 30,
    max: 300,
    step: 1,
    unit: 'giây',
  },
  {
    key: 'bleTokenRotateSeconds',
    label: 'Chu kỳ xoay token BLE',
    description: 'Khoảng thời gian đổi token BLE mới để chống chia sẻ mã.',
    min: 15,
    max: 240,
    step: 1,
    unit: 'giây',
  },
];

const GENERAL_NUMBER_FIELDS: NumberFieldMeta[] = [
  {
    key: 'maxAttemptSeconds',
    label: 'Thời gian tối đa một lượt điểm danh',
    description: 'Giới hạn tổng thời gian từ lúc bắt đầu đến khi hoàn tất xác thực.',
    min: 10,
    max: 180,
    step: 1,
    unit: 'giây',
  },
  {
    key: 'faceRetentionDays',
    label: 'Số ngày lưu trữ dữ liệu khuôn mặt',
    description: 'Thời gian lưu trữ ảnh/embedding khuôn mặt trước khi tự động dọn dẹp.',
    min: 1,
    max: 3650,
    step: 1,
    unit: 'ngày',
  },
];

const GENERAL_BOOLEAN_FIELDS: BooleanFieldMeta[] = [
  {
    key: 'faceEvidenceCloudinaryEnabled',
    label: 'Lưu ảnh bằng chứng điểm danh lên Cloudinary',
    description: 'Khi bật, ảnh xác thực điểm danh sẽ được tải lên Cloudinary thay vì chỉ lưu nội bộ.',
  },
];

const toDraft = (config: AttendanceGlobalConfig): Record<string, string | boolean> => {
  const draft: Record<string, string | boolean> = {};
  for (const [key, value] of Object.entries(config)) {
    if (typeof value === 'boolean') {
      draft[key] = value;
    } else if (value === null || value === undefined) {
      draft[key] = '';
    } else {
      draft[key] = String(value);
    }
  }
  return draft;
};

const formatDateTime = (iso: string | null) => {
  if (!iso) return 'Chưa từng cập nhật (đang dùng mặc định)';
  try {
    return new Date(iso).toLocaleString('vi-VN');
  } catch {
    return iso;
  }
};

const AttendanceConfigPage = () => {
  const [draft, setDraft] = useState<Record<string, string | boolean>>({});
  const [defaults, setDefaults] = useState<AttendanceGlobalConfig | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const applyResponse = (data: AdminAttendanceConfigResponse) => {
    setDraft(toDraft(data.config));
    setDefaults(data.defaults);
    setUpdatedAt(data.updatedAt);
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    void fetchAdminAttendanceConfig()
      .then((data) => {
        if (active) applyResponse(data);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, 'Không thể tải cấu hình điểm danh.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const buildPayload = (): Partial<AttendanceGlobalConfig> => {
    const allNumberFields = [...FACE_NUMBER_FIELDS, ...BLE_NUMBER_FIELDS, ...GENERAL_NUMBER_FIELDS];
    const allBooleanFields = [...FACE_BOOLEAN_FIELDS, ...GENERAL_BOOLEAN_FIELDS];
    const payload: Record<string, number | boolean | null> = {};

    for (const field of allNumberFields) {
      const raw = String(draft[field.key] ?? '').trim();
      if (raw === '') {
        if (field.nullable) {
          payload[field.key] = null;
          continue;
        }
        throw new Error(`${field.label} không được để trống.`);
      }
      const num = Number(raw);
      if (Number.isNaN(num) || num < field.min || num > field.max) {
        throw new Error(`${field.label} phải nằm trong khoảng ${field.min} – ${field.max}.`);
      }
      if (field.step === 1 && !Number.isInteger(num)) {
        throw new Error(`${field.label} phải là số nguyên.`);
      }
      payload[field.key] = num;
    }

    for (const field of allBooleanFields) {
      payload[field.key] = Boolean(draft[field.key]);
    }

    return payload as Partial<AttendanceGlobalConfig>;
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (saving || resetting || loading) return;
    setError('');
    setNotice('');

    let payload: Partial<AttendanceGlobalConfig>;
    try {
      payload = buildPayload();
    } catch (validationErr) {
      setError(validationErr instanceof Error ? validationErr.message : 'Dữ liệu không hợp lệ.');
      return;
    }

    setSaving(true);
    try {
      const data = await updateAdminAttendanceConfig(payload);
      applyResponse(data);
      setNotice('Đã lưu cấu hình. Backend đã được cập nhật ngay lập tức.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Không thể lưu cấu hình điểm danh.'));
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (saving || resetting || loading) return;
    const confirmed = window.confirm('Khôi phục toàn bộ tham số về giá trị mặc định?');
    if (!confirmed) return;

    setError('');
    setNotice('');
    setResetting(true);
    try {
      const data = await resetAdminAttendanceConfig();
      applyResponse(data);
      setNotice('Đã khôi phục toàn bộ cấu hình về mặc định.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Không thể khôi phục cấu hình mặc định.'));
    } finally {
      setResetting(false);
    }
  };

  const renderNumberField = (field: NumberFieldMeta) => {
    const defaultVal = defaults ? defaults[field.key] : null;
    const value = String(draft[field.key] ?? '');
    return (
      <div className="config-field" key={field.key}>
        <div className="config-field-header">
          <label htmlFor={`cfg-${field.key}`}>{field.label}</label>
          <span className="config-badge">
            {field.min} – {field.max}{field.unit ? ` ${field.unit}` : ''}
          </span>
        </div>
        <p className="config-field-desc">{field.description}</p>
        <div className="config-input-row">
          <input
            id={`cfg-${field.key}`}
            type="number"
            className="form-control"
            min={field.min}
            max={field.max}
            step={field.step}
            value={value}
            placeholder={field.nullable ? 'Để trống (mặc định)' : ''}
            onChange={(e) => setDraft((prev) => ({ ...prev, [field.key]: e.target.value }))}
          />
          {field.nullable && value !== '' && (
            <button
              type="button"
              className="btn-clear-field"
              onClick={() => setDraft((prev) => ({ ...prev, [field.key]: '' }))}
            >
              Xóa
            </button>
          )}
        </div>
        <span className="config-default-hint">
          Mặc định: {defaultVal === null || defaultVal === undefined ? 'Không đặt' : `${defaultVal}${field.unit ? ` ${field.unit}` : ''}`}
        </span>
      </div>
    );
  };

  const renderBooleanField = (field: BooleanFieldMeta) => {
    const checked = Boolean(draft[field.key]);
    const defaultVal = defaults ? defaults[field.key] : null;
    return (
      <label className="config-toggle-card" htmlFor={`cfg-${field.key}`} key={field.key}>
        <div className="config-toggle-info">
          <span className="config-toggle-label">{field.label}</span>
          <span className="config-field-desc">{field.description}</span>
          <span className="config-default-hint">
            Mặc định: {defaultVal === null ? '—' : defaultVal ? 'Bật' : 'Tắt'}
          </span>
        </div>
        <input
          id={`cfg-${field.key}`}
          type="checkbox"
          className="config-toggle-input"
          checked={checked}
          onChange={(e) => setDraft((prev) => ({ ...prev, [field.key]: e.target.checked }))}
        />
      </label>
    );
  };

  return (
    <div className="attendance-config-page">
      <div className="page-heading">
        <div>
          <h2>Cấu hình phiên điểm danh</h2>
          <p>Quản lý các tham số xác thực khuôn mặt, BLE và lưu trữ. Mọi thay đổi có hiệu lực ngay trên backend.</p>
          {!loading && (
            <p className="config-updated-at">Cập nhật lần cuối: {formatDateTime(updatedAt)}</p>
          )}
        </div>
      </div>

      {error && <div className="config-alert config-alert-error" role="alert">{error}</div>}
      {notice && <div className="config-alert config-alert-success" role="status">{notice}</div>}

      {loading ? (
        <div className="card glass">Đang tải cấu hình...</div>
      ) : (
        <form onSubmit={handleSave} className="config-form">
          <section className="card glass config-section">
            <div className="config-section-title">
              <ShieldCheck size={20} />
              <h3>Xác thực khuôn mặt</h3>
            </div>
            <div className="config-toggle-grid">
              {FACE_BOOLEAN_FIELDS.map(renderBooleanField)}
            </div>
            <div className="config-fields-grid">
              {FACE_NUMBER_FIELDS.map(renderNumberField)}
            </div>
          </section>

          <section className="card glass config-section">
            <div className="config-section-title">
              <Bluetooth size={20} />
              <h3>Bluetooth (BLE)</h3>
            </div>
            <div className="config-fields-grid">
              {BLE_NUMBER_FIELDS.map(renderNumberField)}
            </div>
          </section>

          <section className="card glass config-section">
            <div className="config-section-title">
              <Clock size={20} />
              <h3>Phiên điểm danh &amp; Lưu trữ dữ liệu</h3>
            </div>
            <div className="config-toggle-grid">
              {GENERAL_BOOLEAN_FIELDS.map(renderBooleanField)}
            </div>
            <div className="config-fields-grid">
              {GENERAL_NUMBER_FIELDS.map(renderNumberField)}
            </div>
          </section>

          <div className="config-actions">
            <button
              type="button"
              className="btn-secondary config-btn"
              onClick={handleReset}
              disabled={saving || resetting}
            >
              <RotateCcw size={16} />
              {resetting ? 'Đang khôi phục...' : 'Khôi phục mặc định'}
            </button>
            <button
              type="submit"
              className="btn-primary config-btn"
              disabled={saving || resetting}
            >
              <Save size={16} />
              {saving ? 'Đang lưu...' : 'Lưu cấu hình'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default AttendanceConfigPage;

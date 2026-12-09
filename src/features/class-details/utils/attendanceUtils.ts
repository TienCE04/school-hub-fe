import type { AttendanceRecord, EditableStatus, StatusCounts } from '../types/attendance';

export const statusLabels = {
  PRESENT: 'Có mặt',
  LATE: 'Đi muộn',
  ABSENT: 'Vắng',
  EXCUSED: 'Có phép',
  PENDING: 'Chưa điểm danh',
  REVIEW: 'Chờ duyệt',
  REJECTED: 'Bị từ chối',
};

export const editableStatuses: EditableStatus[] = [
  'PRESENT',
  'LATE',
  'ABSENT',
  'EXCUSED',
];

export const emptyCounts = (): StatusCounts => ({
  PRESENT: 0,
  LATE: 0,
  ABSENT: 0,
  EXCUSED: 0,
  PENDING: 0,
  REVIEW: 0,
  REJECTED: 0,
});

export const sessionLabels = {
  DRAFT: 'Chưa mở',
  SCHEDULED: 'Đã hẹn giờ',
  ACTIVE: 'Đang mở',
  ENDED: 'Đã kết thúc',
  CANCELLED: 'Đã hủy',
};

export const searchKey = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();

export function statusUpdatePayload(
  record: AttendanceRecord,
  status: EditableStatus,
  note: string,
) {
  if (!editableStatuses.includes(status)) {
    throw new Error('Chọn trạng thái điểm danh hợp lệ.');
  }
  if (record.status === status) {
    throw new Error('Chọn trạng thái khác trạng thái hiện tại.');
  }
  if (!note.trim() || note.trim().length > 500) {
    throw new Error('Nhập lý do chỉnh sửa từ 1 đến 500 ký tự.');
  }
  if (!record.updatedAt) {
    throw new Error('Hãy tải lại bản ghi trước khi chỉnh sửa.');
  }

  return {
    status,
    note: note.trim(),
    expectedStatus: record.status,
    expectedUpdatedAt: record.updatedAt,
  };
}

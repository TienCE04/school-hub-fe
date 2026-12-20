const VIETNAM_UTC_OFFSET_MS = 7 * 60 * 60 * 1000;

export const dateInput = (value: string | Date): string => {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ''
    : new Date(date.getTime() + VIETNAM_UTC_OFFSET_MS).toISOString().slice(0, 10);
};

export const timeInput = (value: string): string => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ''
    : new Date(date.getTime() + VIETNAM_UTC_OFFSET_MS).toISOString().slice(11, 16);
};

export const vietnamDateTime = (date: string, time = '00:00:00'): string => {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !/^\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?$/.test(time)
  ) {
    throw new Error('Ngày hoặc giờ không hợp lệ.');
  }

  const value = new Date(`${date}T${time}+07:00`);
  if (Number.isNaN(value.getTime()) || dateInput(value) !== date) {
    throw new Error('Ngày hoặc giờ không hợp lệ.');
  }

  return value.toISOString();
};

export const formatDate = (value: string): string =>
  value
    ? new Date(value).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
    : '—';

export const formatTime = (value: string): string =>
  value
    ? new Date(value).toLocaleTimeString('vi-VN', {
        timeZone: 'Asia/Ho_Chi_Minh',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
    : '—';

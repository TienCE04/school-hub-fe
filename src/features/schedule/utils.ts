import type { Subject } from './types';

export function scheduledClassPayload(
  subject: Pick<Subject, 'classCode'>,
  semesterId: number,
  name: string,
  description: string,
) {
  if (!Number.isSafeInteger(semesterId) || semesterId < 1) {
    throw new Error('Chọn học kỳ trước khi tạo lớp.');
  }
  if (!name.trim() || !subject.classCode) {
    throw new Error('Thiếu tên hoặc mã lớp.');
  }
  return {
    name: name.trim(),
    description: description.trim(),
    code: subject.classCode,
    semesterId,
  };
}

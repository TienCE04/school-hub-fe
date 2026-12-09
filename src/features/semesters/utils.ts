import { vietnamDateTime } from '../../shared/utils/vietnamDate.ts';
import type { SemesterFormValues, SemesterPayload, WeekRange } from './types';

export function calculateSemesterEndDate(start: string, totalWeeks: number): string {
  vietnamDateTime(start);
  if (!Number.isSafeInteger(totalWeeks) || totalWeeks < 1) {
    throw new Error('Số tuần phải là số nguyên dương.');
  }

  const lastDay = new Date(`${start}T00:00:00Z`);
  lastDay.setUTCDate(lastDay.getUTCDate() + totalWeeks * 7 - 1);
  if (Number.isNaN(lastDay.getTime())) {
    throw new Error('Số tuần quá lớn.');
  }

  lastDay.setUTCDate(lastDay.getUTCDate() + ((7 - lastDay.getUTCDay()) % 7));
  return lastDay.toISOString().slice(0, 10);
}

export function parseWeekRanges(text: string, totalWeeks: number): WeekRange[] {
  let previousEnd = 0;

  return text.split(',').map((part) => {
    const match = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) {
      throw new Error('Khoảng tuần có dạng 1-7, 9-14.');
    }

    const startWeek = Number(match[1]);
    const endWeek = Number(match[2] || match[1]);
    if (
      startWeek < 1 ||
      endWeek < startWeek ||
      startWeek <= previousEnd ||
      endWeek > totalWeeks
    ) {
      throw new Error(
        'Khoảng tuần phải tăng dần, không trùng nhau và nằm trong tổng số tuần.',
      );
    }

    previousEnd = endWeek;
    return { startWeek, endWeek };
  });
}

export function semesterPayload(values: SemesterFormValues): SemesterPayload {
  if (!values.semesterName.trim()) {
    throw new Error('Nhập tên học kỳ.');
  }

  const endDay = calculateSemesterEndDate(values.startDate, values.totalWeeks);
  const startDate = vietnamDateTime(values.startDate);
  const endDate = vietnamDateTime(endDay, '23:59:59.999');
  const weekRanges = parseWeekRanges(values.weekRanges, values.totalWeeks);

  return {
    semesterName: values.semesterName.trim(),
    startDate,
    endDate,
    totalWeeks: values.totalWeeks,
    weekRanges,
  };
}

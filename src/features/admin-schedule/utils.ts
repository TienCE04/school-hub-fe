import { dateInput, timeInput } from '../../shared/utils/vietnamDate.ts';
import type { WeekRange } from '../../shared/types/common';
import { parseWeekRanges } from '../semesters/utils.ts';
import type { Semester, SubjectForm } from './types';

export { dateInput, timeInput };
export { parseCsv } from './importSchedule.ts';

export const formatWeekRanges = (ranges?: WeekRange[] | null) =>
  (ranges || [])
    .map(({ startWeek, endWeek }) =>
      startWeek === endWeek ? String(startWeek) : `${startWeek}-${endWeek}`,
    )
    .join(', ');

export function subjectWeekRangesPayload(
  text: string,
  semester: Semester,
  firstDate: string,
) {
  const semesterStart = dateInput(semester.startDate);
  const semesterEnd = dateInput(semester.endDate);
  if (!firstDate || firstDate < semesterStart || firstDate > semesterEnd) {
    throw new Error(
      'Ngày học đầu tiên phải nằm trong khoảng thời gian của học kỳ.',
    );
  }
  if (!text.trim()) return null;

  const ranges = parseWeekRanges(text, semester.totalWeeks);
  const dayOffset = Math.floor(
    (Date.parse(`${firstDate}T00:00:00Z`) -
      Date.parse(`${semesterStart}T00:00:00Z`)) /
      86400000,
  );
  if (Math.floor(dayOffset / 7) + 1 !== ranges[0].startWeek) {
    throw new Error(
      `Ngày học đầu tiên phải nằm trong tuần ${ranges[0].startWeek} của học kỳ.`,
    );
  }
  return ranges;
}

export const blankForm = (): SubjectForm => ({
  title: '',
  subjectCode: '',
  classCode: '',
  location: '',
  session: 'MORNING',
  startTime: '07:00',
  endTime: '09:00',
  startDate: dateInput(new Date()),
  weekRanges: '',
  teacherId: '',
});

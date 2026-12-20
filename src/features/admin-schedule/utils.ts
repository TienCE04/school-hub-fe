import { dateInput, timeInput } from '../../shared/utils/vietnamDate.ts';
import type { SessionPeriod, WeekRange } from '../../shared/types/common';
import { parseWeekRanges } from '../semesters/utils.ts';
import type { Semester, SubjectForm } from './types';

export { dateInput, timeInput };
export { parseCsv } from './importSchedule.ts';

export type DisplayPeriod = 'Sáng' | 'Chiều' | 'Tối' | 'Cả ngày';

export interface ResolvedSubjectPeriod {
  session: SessionPeriod;
  label: DisplayPeriod;
}

const parseClockMinutes = (clock: string): number | null => {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(clock.trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
};

export function to24HourParts(clock: string): { hour: string; minute: string } {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(clock.trim());
  if (!match) {
    return { hour: '07', minute: '00' };
  }
  return { hour: match[1], minute: match[2] };
}

export function resolveSubjectPeriod(
  startTime: string,
  endTime: string,
): ResolvedSubjectPeriod {
  const startMinutes = parseClockMinutes(startTime);
  const endMinutes = parseClockMinutes(endTime);

  if (startMinutes === null) {
    return { session: 'MORNING', label: 'Sáng' };
  }

  const startHour = Math.floor(startMinutes / 60);
  const session: SessionPeriod =
    startHour < 12 ? 'MORNING' : startHour < 17 ? 'AFTERNOON' : 'EVENING';

  if (
    startHour < 12 &&
    endMinutes !== null &&
    endMinutes > startMinutes &&
    endMinutes > 12 * 60
  ) {
    return { session, label: 'Cả ngày' };
  }

  const label: DisplayPeriod =
    session === 'MORNING'
      ? 'Sáng'
      : session === 'AFTERNOON'
        ? 'Chiều'
        : 'Tối';

  return { session, label };
}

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

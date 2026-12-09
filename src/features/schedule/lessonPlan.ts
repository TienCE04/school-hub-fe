import {
  dateInput,
  timeInput,
  vietnamDateTime,
} from '../../shared/utils/vietnamDate.ts';
import type { Semester, Subject } from './types';

export interface Lesson {
  week: number;
  date: string;
  startsAt: string;
  endsAt: string;
}

export const addDays = (date: string, days: number) => {
  const value = new Date(`${date}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
};

export function calendarMonthDays(month: string) {
  const first = `${month}-01`;
  const mondayOffset = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7;
  const gridStart = addDays(first, -mondayOffset);
  return Array.from({ length: 42 }, (_, index) => addDays(gridStart, index));
}

export function shiftCalendarDate(
  date: string,
  offset: number,
  minDate: string,
  maxDate: string,
) {
  const target = new Date(`${date.slice(0, 7)}-01T00:00:00Z`);
  target.setUTCMonth(target.getUTCMonth() + offset);
  const month = target.toISOString().slice(0, 7);
  const lastDay = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0),
  ).getUTCDate();
  const candidate = `${month}-${String(
    Math.min(Number(date.slice(8, 10)), lastDay),
  ).padStart(2, '0')}`;
  return candidate < minDate ? minDate : candidate > maxDate ? maxDate : candidate;
}

export const teachingRanges = (semester: Semester) =>
  (semester.weekRanges || [])
    .filter(
      (range) =>
        Number.isInteger(range.startWeek) &&
        Number.isInteger(range.endWeek) &&
        range.startWeek > 0 &&
        range.endWeek >= range.startWeek,
    )
    .sort((a, b) => a.startWeek - b.startWeek);

// Matches the backend's getSubjectLessonWindows: a subject range replaces the
// semester range, and startDate anchors its first configured teaching week.
export function buildLessonPlan(subject: Subject, semester: Semester): Lesson[] {
  const ranges = subject.weekRanges
    ? [...subject.weekRanges].sort((a, b) => a.startWeek - b.startWeek)
    : teachingRanges(semester);
  const firstDate = dateInput(subject.startDate);
  const semesterStart = dateInput(
    semester.semesterStartDate || semester.startDate || '',
  );
  const semesterEnd = dateInput(
    semester.semesterEndDate || semester.endDate || '',
  );
  if (!ranges.length || !firstDate || !semesterStart || !semesterEnd) return [];

  const lessons = new Map<number, Lesson>();
  for (const range of ranges) {
    for (let week = range.startWeek; week <= range.endWeek; week += 1) {
      const date = addDays(firstDate, (week - ranges[0].startWeek) * 7);
      if (date < semesterStart || date > semesterEnd) continue;
      const startsAt = vietnamDateTime(date, timeInput(subject.startTime));
      let endsAt = vietnamDateTime(date, timeInput(subject.endTime));
      if (endsAt <= startsAt) {
        endsAt = new Date(Date.parse(endsAt) + 86400000).toISOString();
      }
      if (dateInput(endsAt) > semesterEnd) continue;
      lessons.set(week, { week, date, startsAt, endsAt });
    }
  }

  return [...lessons.values()].sort((a, b) =>
    a.startsAt.localeCompare(b.startsAt),
  );
}

export function teachingWeeks(semester: Semester) {
  const ranges = teachingRanges(semester);
  if (!ranges.length) return [];
  const first = ranges[0].startWeek;
  const last = Math.max(
    semester.totalWeeks || 0,
    ...ranges.map((range) => range.endWeek),
  );
  return Array.from({ length: last - first + 1 }, (_, index) => first + index);
}

export function currentTeachingWeek(semester: Semester, now = new Date()) {
  const weeks = teachingWeeks(semester);
  const start = dateInput(
    semester.semesterStartDate || semester.startDate || '',
  );
  if (!weeks.length || !start) return null;
  const elapsed = Math.floor(
    (Date.parse(`${dateInput(now)}T00:00:00Z`) -
      Date.parse(`${start}T00:00:00Z`)) /
      604800000,
  );
  return Math.min(weeks.at(-1)!, Math.max(weeks[0], weeks[0] + elapsed));
}

export function formatWeekList(weeks: number[]) {
  const values = [...new Set(weeks)].sort((a, b) => a - b);
  const labels: string[] = [];
  for (let index = 0; index < values.length; index += 1) {
    const start = values[index];
    let end = start;
    while (values[index + 1] === end + 1) {
      end = values[index + 1];
      index += 1;
    }
    labels.push(start === end ? String(start) : `${start}–${end}`);
  }
  return labels.join(', ');
}

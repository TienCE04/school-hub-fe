export type SessionPeriod = 'MORNING' | 'AFTERNOON' | 'EVENING';

export interface WeekRange {
  startWeek: number;
  endWeek: number;
}

export interface SemesterSummary {
  id: number;
  semesterName: string;
  startDate: string;
  endDate: string;
  totalWeeks: number;
  subjectCount?: number;
  weekRanges?: WeekRange[];
}

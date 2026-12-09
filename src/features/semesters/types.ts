import type { SemesterSummary, WeekRange } from '../../shared/types/common';

export type Semester = SemesterSummary;
export type { WeekRange };

export interface SemesterFormValues {
  semesterName: string;
  startDate: string;
  totalWeeks: number;
  weekRanges: string;
}

export interface SemesterPayload {
  semesterName: string;
  startDate: string;
  endDate: string;
  totalWeeks: number;
  weekRanges: WeekRange[];
}

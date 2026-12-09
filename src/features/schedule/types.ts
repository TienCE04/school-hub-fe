import type { SessionPeriod, WeekRange } from '../../shared/types/common';

export interface Subject {
  id: number;
  title: string;
  subjectCode: string;
  classCode: string;
  location: string;
  startTime: string;
  endTime: string;
  startDate: string;
  weekRanges?: WeekRange[] | null;
  session: SessionPeriod;
  classId: number | null;
}

export interface Semester {
  id: number;
  semesterName: string;
  startDate?: string;
  endDate?: string;
  semesterStartDate?: string;
  semesterEndDate?: string;
  totalWeeks: number;
  weekRanges?: WeekRange[];
  subjects?: Subject[];
}

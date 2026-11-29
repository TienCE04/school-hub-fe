export interface Semester {
  id: number;
  semesterName: string;
  startDate: string;
  endDate: string;
  totalWeeks: number;
  subjectCount?: number;
  weekRanges?: { startWeek: number; endWeek: number }[];
}

export interface SemesterFormValues {
  semesterName: string;
  startDate: string;
  totalWeeks: number;
  weekRanges: string;
}

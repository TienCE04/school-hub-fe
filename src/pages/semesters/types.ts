export interface Semester {
  id: number;
  semesterName: string;
  startDate: string;
  endDate: string;
  totalWeeks: number;
  subjectCount?: number;
}

export interface SemesterFormValues {
  semesterName: string;
  startDate: string;
  endDate: string;
}

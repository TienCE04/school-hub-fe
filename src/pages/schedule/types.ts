export interface Subject {
  id: number;
  title: string;
  subjectCode: string;
  classCode: string;
  location: string;
  startTime: string;
  endTime: string;
  startDate: string;
  weekRanges?: { startWeek: number; endWeek: number }[] | null;
  session: 'MORNING' | 'AFTERNOON' | 'EVENING';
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
  weekRanges?: { startWeek: number; endWeek: number }[];
  subjects?: Subject[];
}

export interface Subject {
  id: number;
  title: string;
  subjectCode: string;
  classCode: string;
  location: string;
  startTime: string;
  endTime: string;
  startDate: string;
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
  subjects?: Subject[];
}

export type Session = 'MORNING' | 'AFTERNOON' | 'EVENING';

export interface Semester {
  id: number;
  semesterName: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  studentCode?: string | null;
}

export interface Subject {
  id: number;
  title: string;
  subjectCode: string;
  classCode: string;
  location: string;
  startTime: string;
  endTime: string;
  startDate: string;
  session: Session;
  teacher: User | null;
  students: User[];
  class?: { id: number; name: string; code: string } | null;
}

export interface SubjectForm {
  title: string;
  subjectCode: string;
  classCode: string;
  location: string;
  session: Session;
  startTime: string;
  endTime: string;
  startDate: string;
  teacherId: string;
}

export type ImportRow = Record<string, string>;

export interface UserResponse {
  users: User[];
}

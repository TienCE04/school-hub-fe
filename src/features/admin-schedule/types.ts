import type {
  SemesterSummary,
  SessionPeriod,
  WeekRange,
} from '../../shared/types/common';

export type Session = SessionPeriod;
export type Semester = SemesterSummary;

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
  weekRanges?: WeekRange[] | null;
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
  weekRanges: string;
  teacherId: string;
}

export type ImportRow = Record<string, string>;

export interface SubjectPayload {
  title: string;
  subjectCode: string;
  classCode?: string;
  location: string;
  session: Session;
  startTime: string;
  endTime: string;
  startDate: string;
  weekRanges: WeekRange[] | null;
  teacherId: number | null;
  studentIds?: number[];
}

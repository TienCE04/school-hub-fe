import type { Role } from '../../shared/types/auth';

export interface ClassMember {
  id: number;
  name: string;
  email: string;
  role: Role;
  studentCode?: string | null;
}

export interface ClassItem {
  id: number;
  name: string;
  description: string | null;
  code: string;
  semesterId?: number | null;
  membersCount?: number;
  studentCount?: number;
  subjectName?: string | null;
  subjectSessionCount?: number;
  members?: ClassMember[];
  subject?: { title: string; subjectCode: string } | null;
}

export interface ClassesResponse {
  classes: ClassItem[];
  total: number;
  page: number;
  totalPages: number;
}

export interface UpdateClassPayload {
  name: string;
  description: string;
  code: string;
  semesterId: number;
}

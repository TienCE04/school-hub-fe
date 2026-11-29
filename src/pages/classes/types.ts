import type { Role } from '../../types/auth';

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

export interface MemberPageResponse {
  members: ClassMember[];
  total: number;
  page: number;
  totalPages: number;
}

export interface UsersResponse {
  users: ClassMember[];
}

export const emptyMemberPage: MemberPageResponse = {
  members: [],
  total: 0,
  page: 1,
  totalPages: 0,
};

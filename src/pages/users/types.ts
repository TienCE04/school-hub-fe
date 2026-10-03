import type { Role } from '../../types/auth';

export type { Role };

export interface StudentProfile {
  phone: string;
  birthDate: string;
  emailPersonal: string;
  nameSchool: string;
  nameClass: string;
  major: string;
  department: string;
  title: string;
  story: string;
}

export interface UserItem {
  id: number;
  name: string;
  email: string;
  studentCode: string | null;
  role: Role;
  createdAt?: string;
  profile?: Partial<StudentProfile> | null;
}

export interface UsersResponse {
  users: UserItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const emptyProfile: StudentProfile = {
  phone: '',
  birthDate: '',
  emailPersonal: '',
  nameSchool: '',
  nameClass: '',
  major: '',
  department: '',
  title: '',
  story: '',
};

export const emptyResponse: UsersResponse = {
  users: [],
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 1,
};

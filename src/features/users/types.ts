import type { Role } from '../../shared/types/auth';
import { emptyProfile, type StudentProfile } from '../../shared/types/profile';

export type { Role, StudentProfile };
export { emptyProfile };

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

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role: Role;
  studentCode?: string;
  profile?: StudentProfile;
}

export interface UpdateUserPayload {
  name: string;
  email: string;
  role: Role;
  studentCode: string | null;
  profile?: StudentProfile;
}

export const emptyUsersResponse: UsersResponse = {
  users: [],
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 1,
};

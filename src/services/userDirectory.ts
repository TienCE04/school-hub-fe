import api from './api';
import type { AuthUser } from '../types/auth';

// The API caps each page at 100; a teacher beyond page one must stay selectable.
export async function loadTeacherDirectory() {
  const users: AuthUser[] = [];
  let page = 1;
  let totalPages: number;
  do {
    const { data } = await api.get<{ users: AuthUser[]; totalPages: number }>('/users', { params: { role: 'TEACHER', limit: 100, page } });
    users.push(...data.users);
    totalPages = data.totalPages;
    page += 1;
  } while (page <= totalPages);
  return users;
}

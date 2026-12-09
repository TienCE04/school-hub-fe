import httpClient from '../../../shared/api/httpClient';
import type { StudentProfile } from '../../../shared/types/profile';

export const accountApi = {
  getMyProfile: async () => {
    const { data } = await httpClient.get<Partial<StudentProfile>>('/profile/me');
    return data;
  },

  updateMyProfile: async (profile: StudentProfile) => {
    await httpClient.patch('/profile/me', profile);
  },
};

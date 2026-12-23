import httpClient from '../../../shared/api/httpClient';
import type { AdminAttendanceConfigResponse, AttendanceGlobalConfig } from '../types';

export const fetchAdminAttendanceConfig = async () => {
  const { data } = await httpClient.get<AdminAttendanceConfigResponse>('/attendance/admin/config');
  return data;
};

export const updateAdminAttendanceConfig = async (payload: Partial<AttendanceGlobalConfig>) => {
  const { data } = await httpClient.patch<AdminAttendanceConfigResponse>('/attendance/admin/config', payload);
  return data;
};

export const resetAdminAttendanceConfig = async () => {
  const { data } = await httpClient.post<AdminAttendanceConfigResponse>('/attendance/admin/config/reset');
  return data;
};

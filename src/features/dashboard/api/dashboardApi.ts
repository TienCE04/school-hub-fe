import httpClient from '../../../shared/api/httpClient';
import type { SemesterSummary } from '../../../shared/types/common';

export interface DashboardStat {
  label: string;
  count: number;
  to: string;
}

export interface DashboardData {
  semesters: SemesterSummary[];
  stats: DashboardStat[];
}

export const dashboardApi = {
  fetchOverview: async (isAdmin: boolean): Promise<DashboardData> => {
    if (isAdmin) {
      const [
        { data: semesters },
        { data: classes },
        { data: users },
        { data: teachers },
        { data: students },
      ] = await Promise.all([
        httpClient.get<SemesterSummary[]>('/schedule'),
        httpClient.get<{ total: number }>('/classes/admin/all?limit=1'),
        httpClient.get<{ total: number }>('/users?limit=1'),
        httpClient.get<{ total: number }>('/users?limit=1&role=TEACHER'),
        httpClient.get<{ total: number }>('/users?limit=1&role=STUDENT'),
      ]);

      return {
        semesters,
        stats: [
          { label: 'Tài khoản', count: users.total, to: '/users' },
          { label: 'Giảng viên', count: teachers.total, to: '/users?role=TEACHER' },
          { label: 'Sinh viên', count: students.total, to: '/users?role=STUDENT' },
          { label: 'Lớp học', count: classes.total, to: '/classes' },
          { label: 'Học kỳ', count: semesters.length, to: '/semesters' },
          {
            label: 'Môn / lịch học',
            count: semesters.reduce((sum, semester) => sum + (semester.subjectCount || 0), 0),
            to: '/admin/schedule',
          },
        ],
      };
    }

    const [{ data: semesters }, { data: classes }] = await Promise.all([
      httpClient.get<SemesterSummary[]>('/schedule'),
      httpClient.get<unknown[]>('/classes'),
    ]);

    const now = Date.now();
    const current =
      semesters.find(
        (semester) =>
          Date.parse(semester.startDate) <= now && Date.parse(semester.endDate) >= now,
      ) || semesters[0];

    const { data: schedule } = current
      ? await httpClient.get<{ subjects: unknown[] }>('/schedule/my', {
          params: { semesterId: current.id },
        })
      : { data: { subjects: [] } };

    return {
      semesters,
      stats: [
        { label: 'Lớp tôi phụ trách', count: classes.length, to: '/classes' },
        {
          label: `Môn giảng dạy${current ? ` · ${current.semesterName}` : ''}`,
          count: schedule.subjects.length,
          to: '/schedule',
        },
      ],
    };
  },
};

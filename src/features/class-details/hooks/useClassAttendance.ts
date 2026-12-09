import { useCallback, useEffect, useState } from 'react';
import { getApiErrorMessage } from '../../../shared/api/apiError';
import { attendanceApi } from '../api/attendanceApi';
import type {
  AttendanceSession,
  AttendanceStatus,
  ClassStats,
  SessionRecords,
} from '../types/attendance';

export function useClassAttendance(classId: number) {
  const [sessions, setSessions] = useState<AttendanceSession[]>([]);
  const [stats, setStats] = useState<ClassStats>({ students: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [overviewVersion, setOverviewVersion] = useState(0);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<AttendanceStatus | ''>('');
  const [studentId, setStudentId] = useState('');
  const [records, setRecords] = useState<SessionRecords | null>(null);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [recordsError, setRecordsError] = useState('');
  const [recordsVersion, setRecordsVersion] = useState(0);

  const live = sessions.some((session) => session.status === 'ACTIVE');

  useEffect(() => {
    if (!live) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setOverviewVersion((value) => value + 1);
        setRecordsVersion((value) => value + 1);
      }
    }, 15000);
    return () => window.clearInterval(timer);
  }, [live]);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const overview = await attendanceApi.getClassOverview(classId);
        if (!active) return;
        setSessions(overview.sessions);
        setStats(overview.stats);
        setSessionId((current) =>
          overview.sessions.some(
            (session) =>
              session.sessionId === current && session.canManage !== false,
          )
            ? current
            : overview.sessions.find((session) => session.canManage !== false)
                ?.sessionId || null,
        );
      } catch (requestError) {
        if (active) {
          setError(
            getApiErrorMessage(requestError, 'Không thể tải thống kê điểm danh.'),
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [classId, overviewVersion]);

  useEffect(() => {
    if (!sessionId) return;
    let active = true;

    async function load() {
      setRecordsLoading(true);
      setRecordsError('');
      try {
        const data = await attendanceApi.getSessionRecords(sessionId!, {
          page,
          limit: 20,
          status,
          studentId,
        });
        if (!active) return;
        if (page > Math.max(1, data.totalPages)) {
          setPage(Math.max(1, data.totalPages));
        } else {
          setRecords(data);
        }
      } catch (requestError) {
        if (active) {
          setRecords(null);
          setRecordsError(
            getApiErrorMessage(requestError, 'Không thể tải bảng điểm danh.'),
          );
        }
      } finally {
        if (active) setRecordsLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [sessionId, page, status, studentId, recordsVersion]);

  const selectSession = useCallback((id: number, student = '') => {
    setSessionId(id);
    setPage(1);
    setStatus('');
    setStudentId(student);
    setRecords(null);
    setRecordsLoading(true);
    setRecordsVersion((value) => value + 1);
  }, []);

  const filterStatus = useCallback((value: AttendanceStatus | '') => {
    setStatus(value);
    setPage(1);
  }, []);

  const filterStudent = useCallback((value: string) => {
    setStudentId(value);
    setPage(1);
  }, []);

  const reloadRecords = useCallback(() => {
    setRecordsVersion((value) => value + 1);
  }, []);

  const reload = useCallback(() => {
    setOverviewVersion((value) => value + 1);
    setRecordsVersion((value) => value + 1);
  }, []);

  return {
    sessions,
    stats,
    loading,
    error,
    sessionId,
    selectSession,
    page,
    setPage,
    status,
    filterStatus,
    studentId,
    filterStudent,
    records,
    recordsLoading,
    recordsError,
    reload,
    reloadRecords,
  };
}

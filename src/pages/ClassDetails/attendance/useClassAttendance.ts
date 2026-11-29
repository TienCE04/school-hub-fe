import { useEffect, useState } from 'react';
import api from '../../../services/api';
import { getApiErrorMessage } from '../../../utils/apiError';
import type { AttendanceSession, AttendanceStatus, ClassStats, SessionRecords } from './types';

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
      setLoading(true); setError('');
      try {
        const [sessions, stats] = await Promise.all([
          api.get<AttendanceSession[]>(`/attendance/classes/${classId}/sessions`),
          api.get<ClassStats>(`/attendance/classes/${classId}/students`),
        ]);
        if (!active) return;
        setSessions(sessions.data); setStats(stats.data);
        setSessionId((current) => sessions.data.some((session) => session.sessionId === current && session.canManage !== false)
          ? current : sessions.data.find((session) => session.canManage !== false)?.sessionId || null);
      } catch (error) { if (active) setError(getApiErrorMessage(error, 'Không thể tải thống kê điểm danh.')); }
      finally { if (active) setLoading(false); }
    }
    void load(); return () => { active = false; };
  }, [classId, overviewVersion]);

  useEffect(() => {
    if (!sessionId) return;
    let active = true;
    async function load() {
      setRecordsLoading(true); setRecordsError('');
      try {
        const { data } = await api.get<SessionRecords>(`/attendance/sessions/${sessionId}/records`, {
          params: { page, limit: 20, status: status || undefined, studentId: studentId || undefined },
        });
        if (active) {
          if (page > Math.max(1, data.totalPages)) setPage(Math.max(1, data.totalPages));
          else setRecords(data);
        }
      } catch (error) { if (active) { setRecords(null); setRecordsError(getApiErrorMessage(error, 'Không thể tải bảng điểm danh.')); } }
      finally { if (active) setRecordsLoading(false); }
    }
    void load(); return () => { active = false; };
  }, [sessionId, page, status, studentId, recordsVersion]);

  const selectSession = (id: number, student = '') => {
    setSessionId(id); setPage(1); setStatus(''); setStudentId(student); setRecords(null); setRecordsLoading(true);
    setRecordsVersion((value) => value + 1);
  };
  const filterStatus = (value: AttendanceStatus | '') => { setStatus(value); setPage(1); };
  const filterStudent = (value: string) => { setStudentId(value); setPage(1); };
  const reloadRecords = () => setRecordsVersion((value) => value + 1);
  const reload = () => { setOverviewVersion((value) => value + 1); reloadRecords(); };
  return { sessions, stats, loading, error, sessionId, selectSession, page, setPage, status, filterStatus,
    studentId, filterStudent, records, recordsLoading, recordsError, reload, reloadRecords };
}

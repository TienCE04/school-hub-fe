import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../services/api';
import { getApiErrorMessage } from '../../../utils/apiError';
import type { ClassDetailsData, JoinRequest } from '../types';

export type ClassDetailsTab = 'attendance' | 'stream' | 'people' | 'leaveRequests';

export const useClassDetails = (classCode?: string) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<ClassDetailsTab>('attendance');
  const [classDetails, setClassDetails] = useState<ClassDetailsData | null>(null);
  const [rosterRefreshKey, setRosterRefreshKey] = useState(0);
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isTeacher = user?.role === 'TEACHER' || user?.role === 'ADMIN';

  const fetchClassData = useCallback(async () => {
    if (!classCode || !user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await api.get<ClassDetailsData>(`/classes/${classCode}`);
      setClassDetails(response.data);

      if (isTeacher) {
        try {
          const requestResponse = await api.get<JoinRequest[]>(`/classes/${classCode}/join-requests`);
          setJoinRequests(requestResponse.data || []);
        } catch {
          setJoinRequests([]);
        }
      } else {
        setJoinRequests([]);
      }
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, 'Failed to load class details.'));
    } finally {
      setLoading(false);
    }
  }, [classCode, isTeacher, user]);

  // Data loading is intentionally started when the route changes.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void fetchClassData(); }, [fetchClassData]);

  const handleJoinRequestAction = useCallback(async (requestId: number, status: 'APPROVED' | 'REJECTED') => {
    if (!classCode) return;
    try {
      await api.post(`/classes/${classCode}/join-requests/${requestId}/handle`, { status });
      setJoinRequests((current) => current.filter((request) => request.id !== requestId));
      if (status === 'APPROVED') setRosterRefreshKey((current) => current + 1);
    } catch (requestError: unknown) {
      window.alert(getApiErrorMessage(requestError, 'Failed to handle request.'));
    }
  }, [classCode]);

  return { user, activeTab, setActiveTab, classDetails, rosterRefreshKey, joinRequests, loading, error, isTeacher, fetchClassData, handleJoinRequestAction };
};

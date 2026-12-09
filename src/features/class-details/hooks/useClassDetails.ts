import { useCallback, useEffect, useState } from 'react';
import { getApiErrorMessage } from '../../../shared/api/apiError';
import { useAuth } from '../../auth/context/authContext';
import { classDetailsApi } from '../api/classDetailsApi';
import type { ClassDetailsData, JoinRequest } from '../types/classDetails';

export type ClassDetailsTab =
  | 'attendance'
  | 'stream'
  | 'people'
  | 'leaveRequests';

export const useClassDetails = (classCode?: string) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<ClassDetailsTab>('attendance');
  const [classDetails, setClassDetails] = useState<ClassDetailsData | null>(null);
  const [rosterRefreshKey, setRosterRefreshKey] = useState(0);
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  const isTeacher = user?.role === 'TEACHER' || user?.role === 'ADMIN';

  useEffect(() => {
    if (!classCode || !user) return;

    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const details = await classDetailsApi.getDetails(classCode!);
        if (!active) return;
        setClassDetails(details);

        if (isTeacher) {
          try {
            const requests = await classDetailsApi.getJoinRequests(classCode!);
            if (active) setJoinRequests(requests);
          } catch {
            if (active) setJoinRequests([]);
          }
        } else {
          setJoinRequests([]);
        }
      } catch (requestError: unknown) {
        if (active) {
          setError(getApiErrorMessage(requestError, 'Failed to load class details.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [classCode, isTeacher, user, version]);

  const fetchClassData = useCallback(() => {
    setVersion((value) => value + 1);
  }, []);

  const handleJoinRequestAction = useCallback(
    async (requestId: number, status: 'APPROVED' | 'REJECTED') => {
      if (!classCode) return;
      try {
        await classDetailsApi.handleJoinRequest(classCode, requestId, status);
        setJoinRequests((current) =>
          current.filter((request) => request.id !== requestId),
        );
        if (status === 'APPROVED') {
          setRosterRefreshKey((current) => current + 1);
        }
      } catch (requestError: unknown) {
        window.alert(getApiErrorMessage(requestError, 'Failed to handle request.'));
      }
    },
    [classCode],
  );

  return {
    user,
    activeTab,
    setActiveTab,
    classDetails,
    rosterRefreshKey,
    joinRequests,
    loading: Boolean(classCode && user) && loading,
    error,
    isTeacher,
    fetchClassData,
    handleJoinRequestAction,
  };
};

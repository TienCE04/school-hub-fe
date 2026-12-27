import { useCallback, useEffect, useState } from 'react';
import { getApiErrorMessage } from '../../../shared/api/apiError';
import { useAuth } from '../../auth/context/authContext';
import { classDetailsApi } from '../api/classDetailsApi';
import type { ClassDetailsData } from '../types/classDetails';

export type ClassDetailsTab =
  | 'attendance'
  | 'stream'
  | 'people';

export const useClassDetails = (classCode?: string) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<ClassDetailsTab>('attendance');
  const [classDetails, setClassDetails] = useState<ClassDetailsData | null>(null);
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
  }, [classCode, user, version]);

  const fetchClassData = useCallback(() => {
    setVersion((value) => value + 1);
  }, []);

  return {
    user,
    activeTab,
    setActiveTab,
    classDetails,
    loading: Boolean(classCode && user) && loading,
    error,
    isTeacher,
    fetchClassData,
  };
};

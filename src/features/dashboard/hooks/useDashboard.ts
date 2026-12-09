import { useCallback, useEffect, useState } from 'react';
import { getApiErrorMessage } from '../../../shared/api/apiError';
import type { SemesterSummary } from '../../../shared/types/common';
import { dashboardApi, type DashboardStat } from '../api/dashboardApi';

export function useDashboard(isAdmin: boolean) {
  const [stats, setStats] = useState<DashboardStat[]>([]);
  const [semesters, setSemesters] = useState<SemesterSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await dashboardApi.fetchOverview(isAdmin);
        if (!active) return;
        setSemesters(data.semesters);
        setStats(data.stats);
      } catch (requestError) {
        if (active) {
          setError(getApiErrorMessage(requestError, 'Không thể tải tổng quan.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [isAdmin, version]);

  const refresh = useCallback(() => {
    setVersion((value) => value + 1);
  }, []);

  return { stats, semesters, loading, error, refresh };
}

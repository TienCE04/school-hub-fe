import { useCallback, useEffect, useState } from 'react';
import { getApiErrorMessage } from '../../../shared/api/apiError';
import { semestersApi } from '../api/semestersApi';
import type { Semester, SemesterFormValues } from '../types';
import { semesterPayload } from '../utils';

export function useSemesters() {
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);
  const [editingSemester, setEditingSemester] = useState<Semester | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const items = await semestersApi.list();
        if (active) setSemesters(items);
      } catch (requestError: unknown) {
        if (active) {
          setError(getApiErrorMessage(requestError, 'Không thể tải danh sách học kỳ.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [version]);

  const reload = useCallback(() => {
    setVersion((value) => value + 1);
  }, []);

  const openCreate = useCallback(() => {
    setEditingSemester(null);
    setShowForm(true);
  }, []);

  const closeForm = useCallback(() => {
    setShowForm(false);
    setEditingSemester(null);
  }, []);

  const saveSemester = useCallback(
    async (values: SemesterFormValues) => {
      const payload = semesterPayload(values);
      try {
        if (editingSemester) {
          await semestersApi.update(editingSemester.id, payload);
        } else {
          await semestersApi.create(payload);
        }
        closeForm();
        reload();
      } catch (requestError: unknown) {
        throw new Error(
          getApiErrorMessage(
            requestError,
            editingSemester ? 'Không thể cập nhật học kỳ.' : 'Không thể tạo học kỳ.',
          ),
          { cause: requestError },
        );
      }
    },
    [closeForm, editingSemester, reload],
  );

  const editSemester = useCallback(async (semester: Semester) => {
    try {
      const weekRanges = await semestersApi.getWeekRanges(semester.id);
      setEditingSemester({ ...semester, weekRanges });
      setShowForm(true);
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, 'Không thể tải cấu hình tuần của học kỳ.'));
    }
  }, []);

  const deleteSemester = useCallback(
    async (semester: Semester) => {
      if (
        !window.confirm(
          `Xóa học kỳ ${semester.semesterName}? Học kỳ có môn học sẽ không được xóa.`,
        )
      ) {
        return;
      }
      try {
        await semestersApi.remove(semester.id);
        reload();
      } catch (requestError: unknown) {
        window.alert(getApiErrorMessage(requestError, 'Không thể xóa học kỳ.'));
      }
    },
    [reload],
  );

  return {
    semesters,
    loading,
    error,
    editingSemester,
    showForm,
    openCreate,
    closeForm,
    saveSemester,
    editSemester,
    deleteSemester,
  };
}

import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { getApiErrorMessage } from '../../../shared/api/apiError';
import { useAuth } from '../../auth/context/authContext';
import { semestersApi } from '../../semesters/api/semestersApi';
import { classesApi } from '../api/classesApi';
import type { ClassItem } from '../types';

const PAGE_LIMIT = 12;

export function useClasses() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [version, setVersion] = useState(0);

  const [editingClass, setEditingClass] = useState<ClassItem | null>(null);
  const [className, setClassName] = useState('');
  const [classCode, setClassCode] = useState('');
  const [classDescription, setClassDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [semesterId, setSemesterId] = useState('');
  const [semesters, setSemesters] = useState<{ id: number; semesterName: string }[]>([]);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      try {
        if (isAdmin) {
          const data = await classesApi.listAdmin(page, PAGE_LIMIT, appliedSearch);
          if (!active) return;
          setClasses(data.classes || []);
          setTotal(data.total);
          setTotalPages(data.totalPages);
        } else {
          const items = await classesApi.listTeacher();
          if (!active) return;
          setClasses(items);
          setTotal(items.length);
          setTotalPages(1);
        }
      } catch (requestError: unknown) {
        if (active) {
          setError(getApiErrorMessage(requestError, 'Không thể tải danh sách lớp.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [isAdmin, page, appliedSearch, version]);

  useEffect(() => {
    let active = true;
    void semestersApi
      .list()
      .then((data) => {
        if (active) {
          setSemesters(
            [...data].sort((a, b) => b.startDate.localeCompare(a.startDate)),
          );
        }
      })
      .catch(() => {
        if (active) setSemesters([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const reload = useCallback(() => {
    setVersion((value) => value + 1);
  }, []);

  const openEdit = useCallback((classItem: ClassItem) => {
    setFormError('');
    setEditingClass(classItem);
    setClassName(classItem.name);
    setClassCode(classItem.code);
    setClassDescription(classItem.description || '');
    setSemesterId(String(classItem.semesterId || ''));
  }, []);

  const updateClassForm = useCallback(
    (field: 'name' | 'code' | 'description' | 'semesterId', value: string) => {
      if (field === 'name') setClassName(value);
      if (field === 'code') setClassCode(value);
      if (field === 'description') setClassDescription(value);
      if (field === 'semesterId') setSemesterId(value);
    },
    [],
  );

  const handleEdit = async (event: FormEvent) => {
    event.preventDefault();
    if (!editingClass || saving) return;
    setSaving(true);
    setFormError('');
    try {
      await classesApi.update(editingClass.id, {
        name: className.trim(),
        description: classDescription.trim(),
        code: classCode.trim(),
        semesterId: Number(semesterId),
      });
      setEditingClass(null);
      reload();
    } catch (requestError: unknown) {
      setFormError(getApiErrorMessage(requestError, 'Không thể cập nhật lớp.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (classItem: ClassItem) => {
    if (
      !window.confirm(
        `Xóa lớp ${classItem.name}? Dữ liệu bài đăng và lịch học gắn kèm của lớp sẽ bị xóa.`,
      )
    ) {
      return;
    }

    try {
      await classesApi.remove(classItem.id);
      reload();
    } catch (requestError: unknown) {
      window.alert(getApiErrorMessage(requestError, 'Không thể xóa lớp.'));
    }
  };

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    setAppliedSearch(search.trim());
    if (page !== 1) setPage(1);
    else reload();
  };

  const closeModals = useCallback(() => {
    if (saving) return;
    setEditingClass(null);
  }, [saving]);

  return {
    isAdmin,
    classes,
    loading,
    error,
    search,
    setSearch,
    page,
    setPage,
    totalPages,
    total,
    editingClass,
    className,
    classCode,
    classDescription,
    saving,
    formError,
    semesterId,
    semesters,
    openEdit,
    updateClassForm,
    handleEdit,
    handleDelete,
    submitSearch,
    closeModals,
  };
}

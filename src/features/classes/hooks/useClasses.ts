import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { getApiErrorMessage } from '../../../shared/api/apiError';
import { useAuth } from '../../auth/context/authContext';
import { semestersApi } from '../../semesters/api/semestersApi';
import { usersApi } from '../../users/api/usersApi';
import { classesApi } from '../api/classesApi';
import {
  emptyMemberPage,
  type ClassItem,
  type ClassMember,
  type MemberPageResponse,
} from '../types';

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

  const [teachers, setTeachers] = useState<ClassMember[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassItem | null>(null);
  const [memberClass, setMemberClass] = useState<ClassItem | null>(null);
  const [className, setClassName] = useState('');
  const [classCode, setClassCode] = useState('');
  const [classDescription, setClassDescription] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [semesterId, setSemesterId] = useState('');
  const [semesters, setSemesters] = useState<{ id: number; semesterName: string }[]>([]);

  const [memberQuery, setMemberQuery] = useState('');
  const [appliedMemberQuery, setAppliedMemberQuery] = useState('');
  const [memberPage, setMemberPage] = useState(1);
  const [memberResult, setMemberResult] = useState<MemberPageResponse>(emptyMemberPage);
  const [memberLoading, setMemberLoading] = useState(false);
  const [memberError, setMemberError] = useState('');
  const [memberNotice, setMemberNotice] = useState('');
  const [studentQuery, setStudentQuery] = useState('');
  const [studentCandidates, setStudentCandidates] = useState<ClassMember[]>([]);
  const [candidateLoading, setCandidateLoading] = useState(false);
  const [candidateSearched, setCandidateSearched] = useState(false);
  const [savingMemberId, setSavingMemberId] = useState<number | null>(null);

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

  const loadTeachers = useCallback(async () => {
    try {
      setTeachers(await usersApi.loadTeacherDirectory());
    } catch (requestError: unknown) {
      window.alert(getApiErrorMessage(requestError, 'Không thể tải danh sách người dùng.'));
    }
  }, []);

  const openCreate = useCallback(() => {
    setFormError('');
    setClassName('');
    setClassCode('');
    setClassDescription('');
    setTeacherId('');
    setSemesterId(String(semesters[0]?.id || ''));
    setShowCreate(true);
  }, [semesters]);

  const openEdit = useCallback(
    (classItem: ClassItem) => {
      setFormError('');
      setEditingClass(classItem);
      setClassName(classItem.name);
      setClassCode(classItem.code);
      setClassDescription(classItem.description || '');
      setTeacherId(
        String(classItem.members?.find((member) => member.role === 'TEACHER')?.id || ''),
      );
      setSemesterId(String(classItem.semesterId || ''));
      if (isAdmin) void loadTeachers();
    },
    [isAdmin, loadTeachers],
  );

  const updateClassForm = useCallback(
    (field: 'name' | 'code' | 'description' | 'teacherId' | 'semesterId', value: string) => {
      if (field === 'name') setClassName(value);
      if (field === 'code') setClassCode(value);
      if (field === 'description') setClassDescription(value);
      if (field === 'teacherId') setTeacherId(value);
      if (field === 'semesterId') setSemesterId(value);
    },
    [],
  );

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setFormError('');
    try {
      await classesApi.create({
        name: className.trim(),
        description: classDescription.trim(),
        code: classCode.trim() || undefined,
        semesterId: Number(semesterId),
      });
      setShowCreate(false);
      reload();
    } catch (requestError: unknown) {
      setFormError(getApiErrorMessage(requestError, 'Không thể tạo lớp.'));
    } finally {
      setSaving(false);
    }
  };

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
        ...(isAdmin ? { teacherId: teacherId ? Number(teacherId) : null } : {}),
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
        `Xóa lớp ${classItem.name}? Dữ liệu bài đăng của lớp sẽ bị dọn dẹp.`,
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

  const fetchMemberPage = useCallback(
    async (classId: number, nextPage: number, query: string) => {
      setMemberLoading(true);
      setMemberError('');
      try {
        let resolvedPage = nextPage;
        let data = await classesApi.getMembersPage(
          classId,
          resolvedPage,
          PAGE_LIMIT,
          query,
        );

        if (data.total > 0 && resolvedPage > data.totalPages) {
          resolvedPage = data.totalPages;
          data = await classesApi.getMembersPage(
            classId,
            resolvedPage,
            PAGE_LIMIT,
            query,
          );
        }

        setMemberResult(data);
        setMemberPage(resolvedPage);
      } catch (requestError: unknown) {
        setMemberError(getApiErrorMessage(requestError, 'Không thể tải thành viên lớp.'));
      } finally {
        setMemberLoading(false);
      }
    },
    [],
  );

  const openMembers = useCallback(
    (classItem: ClassItem) => {
      setMemberClass(classItem);
      setMemberQuery('');
      setAppliedMemberQuery('');
      setMemberPage(1);
      setMemberResult(emptyMemberPage);
      setStudentQuery('');
      setStudentCandidates([]);
      setCandidateSearched(false);
      setMemberError('');
      setMemberNotice('');
      void fetchMemberPage(classItem.id, 1, '');
    },
    [fetchMemberPage],
  );

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    setAppliedSearch(search.trim());
    if (page !== 1) setPage(1);
    else reload();
  };

  const submitMemberSearch = (event: FormEvent) => {
    event.preventDefault();
    if (!memberClass) return;
    const query = memberQuery.trim();
    setAppliedMemberQuery(query);
    void fetchMemberPage(memberClass.id, 1, query);
  };

  const searchStudents = async (event: FormEvent) => {
    event.preventDefault();
    if (!memberClass) return;
    const query = studentQuery.trim();

    if (query.length < 2) {
      setMemberError('Nhập ít nhất 2 ký tự để tìm sinh viên.');
      setStudentCandidates([]);
      setCandidateSearched(false);
      return;
    }

    setCandidateLoading(true);
    setMemberError('');
    try {
      const users = await classesApi.searchCandidates(memberClass.id, query);
      setStudentCandidates(users);
      setCandidateSearched(true);
    } catch (requestError: unknown) {
      setMemberError(getApiErrorMessage(requestError, 'Không thể tìm sinh viên.'));
    } finally {
      setCandidateLoading(false);
    }
  };

  const changeMember = async (action: 'add' | 'remove', member: ClassMember) => {
    if (!memberClass) return;
    if (
      action === 'remove' &&
      !window.confirm(`Xóa ${member.name} khỏi lớp ${memberClass.name}?`)
    ) {
      return;
    }

    setSavingMemberId(member.id);
    setMemberError('');
    setMemberNotice('');
    try {
      const data = await classesApi.manageMember(memberClass.id, action, member.id);
      if (action === 'add') {
        setStudentCandidates((current) => current.filter((item) => item.id !== member.id));
      }
      await fetchMemberPage(memberClass.id, memberPage, appliedMemberQuery);
      reload();
      if (action === 'add' && member.id === user?.id) {
        setMemberNotice(
          data.addedCount ? 'Đã thêm bạn vào lớp.' : 'Bạn đã là thành viên của lớp.',
        );
      }
    } catch (requestError: unknown) {
      setMemberError(getApiErrorMessage(requestError, 'Không thể cập nhật thành viên.'));
    } finally {
      setSavingMemberId(null);
    }
  };

  const closeModals = useCallback(() => {
    if (saving || savingMemberId !== null) return;
    setShowCreate(false);
    setEditingClass(null);
    setMemberClass(null);
  }, [saving, savingMemberId]);

  const handleStudentQueryChange = useCallback((value: string) => {
    setStudentQuery(value);
    setCandidateSearched(false);
    setStudentCandidates([]);
  }, []);

  return {
    user,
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
    teachers,
    showCreate,
    editingClass,
    memberClass,
    className,
    classCode,
    classDescription,
    teacherId,
    saving,
    formError,
    semesterId,
    semesters,
    memberQuery,
    setMemberQuery,
    appliedMemberQuery,
    memberPage,
    memberResult,
    memberLoading,
    memberError,
    memberNotice,
    studentQuery,
    studentCandidates,
    candidateLoading,
    candidateSearched,
    savingMemberId,
    openCreate,
    openEdit,
    openMembers,
    updateClassForm,
    handleCreate,
    handleEdit,
    handleDelete,
    fetchMemberPage,
    submitSearch,
    submitMemberSearch,
    searchStudents,
    changeMember,
    closeModals,
    handleStudentQueryChange,
  };
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getApiErrorMessage } from '../../../shared/api/apiError';
import { vietnamDateTime } from '../../../shared/utils/vietnamDate';
import { semestersApi } from '../../semesters/api/semestersApi';
import { usersApi } from '../../users/api/usersApi';
import { adminScheduleApi } from '../api/adminScheduleApi';
import {
  buildScheduleImportTemplate,
  validateScheduleImport,
} from '../importSchedule';
import type {
  ImportRow,
  Semester,
  Subject,
  SubjectForm,
  User,
} from '../types';
import {
  blankForm,
  dateInput,
  formatWeekRanges,
  parseCsv,
  resolveSubjectPeriod,
  subjectWeekRangesPayload,
  timeInput,
} from '../utils';

export function useAdminSchedule() {
  const [searchParams] = useSearchParams();
  const initialQuerySemesterId = Number(searchParams.get('semesterId'));

  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [semesterId, setSemesterId] = useState<number | ''>('');
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectsSemesterId, setSubjectsSemesterId] = useState<number | null>(
    null,
  );
  const [subjectsVersion, setSubjectsVersion] = useState(0);
  const [teachers, setTeachers] = useState<User[]>([]);
  const [teachersLoaded, setTeachersLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [form, setForm] = useState<SubjectForm>(blankForm);

  const [selectedStudents, setSelectedStudents] = useState<User[]>([]);
  const [studentQuery, setStudentQuery] = useState('');
  const [studentMatches, setStudentMatches] = useState<User[]>([]);
  const [studentSearchMessage, setStudentSearchMessage] = useState('');
  const [studentSearchLoading, setStudentSearchLoading] = useState(false);
  const [studentSelectionChanged, setStudentSelectionChanged] = useState(false);

  const [importRows, setImportRows] = useState<ImportRow[]>([]);
  const [importing, setImporting] = useState(false);
  const [readingImport, setReadingImport] = useState(false);
  const [importMessage, setImportMessage] = useState('');
  const [importFileName, setImportFileName] = useState('');

  const importFileRef = useRef<HTMLInputElement>(null);
  const importReadRef = useRef(0);

  const selectedSemester = useMemo(
    () => semesters.find((semester) => semester.id === semesterId),
    [semesters, semesterId],
  );

  const scheduleDataReady = !loading && subjectsSemesterId === semesterId;

  const importValidation = useMemo(
    () =>
      selectedSemester && importFileName
        ? validateScheduleImport(importRows, selectedSemester, {
            subjects: scheduleDataReady ? subjects : [],
            teachers: teachersLoaded ? teachers : undefined,
          })
        : null,
    [
      importRows,
      importFileName,
      selectedSemester,
      scheduleDataReady,
      subjects,
      teachersLoaded,
      teachers,
    ],
  );

  const importTemplate = useMemo(
    () =>
      selectedSemester && scheduleDataReady
        ? buildScheduleImportTemplate(selectedSemester, subjects)
        : null,
    [selectedSemester, scheduleDataReady, subjects],
  );

  useEffect(() => {
    let active = true;

    async function loadInitial() {
      const [semestersResult, teachersResult] = await Promise.allSettled([
        semestersApi.list(),
        usersApi.loadTeacherDirectory(),
      ]);

      if (!active) return;

      if (semestersResult.status === 'fulfilled') {
        const items = semestersResult.value;
        setSemesters(items);
        const nextId = items.some((item) => item.id === initialQuerySemesterId)
          ? initialQuerySemesterId
          : items[0]?.id || '';
        setSemesterId(nextId);
        if (!nextId) setLoading(false);
      } else {
        setError(getApiErrorMessage(semestersResult.reason, 'Không thể tải học kỳ.'));
        setLoading(false);
      }

      if (teachersResult.status === 'fulfilled') {
        setTeachers(teachersResult.value);
        setTeachersLoaded(true);
      } else {
        setError(
          getApiErrorMessage(
            teachersResult.reason,
            'Không thể tải danh sách giảng viên.',
          ),
        );
      }
    }

    void loadInitial();
    return () => {
      active = false;
    };
  }, [initialQuerySemesterId]);

  useEffect(() => {
    if (!semesterId) return;

    let active = true;
    const targetSemesterId = semesterId;

    async function loadSubjects() {
      setLoading(true);
      setSubjectsSemesterId(null);
      setError('');
      try {
        const items = await adminScheduleApi.listSubjects(targetSemesterId);
        if (!active) return;
        setSubjects(items);
        setSubjectsSemesterId(targetSemesterId);
      } catch (requestError: unknown) {
        if (!active) return;
        setError(
          getApiErrorMessage(requestError, 'Không thể tải danh sách môn học.'),
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadSubjects();
    return () => {
      active = false;
    };
  }, [semesterId, subjectsVersion]);

  useEffect(
    () => () => {
      importReadRef.current += 1;
    },
    [],
  );

  const reloadSubjects = useCallback(() => {
    setSubjectsVersion((value) => value + 1);
  }, []);

  const handleSemesterChange = useCallback((nextId: number | '') => {
    importReadRef.current += 1;
    setReadingImport(false);
    setImportRows([]);
    setImportMessage('');
    setImportFileName('');
    setSemesterId(nextId);
    if (!nextId) {
      setSubjects([]);
      setSubjectsSemesterId(null);
      setLoading(false);
    }
  }, []);

  const resetStudentSearch = useCallback(() => {
    setStudentQuery('');
    setStudentMatches([]);
    setStudentSearchMessage('');
    setStudentSelectionChanged(false);
  }, []);

  const openAdd = useCallback(() => {
    setFormError('');
    setEditingSubject(null);
    const today = dateInput(new Date());
    const firstDay = selectedSemester
      ? dateInput(selectedSemester.startDate)
      : today;
    const lastDay = selectedSemester
      ? dateInput(selectedSemester.endDate)
      : today;
    setForm({
      ...blankForm(),
      startDate: today >= firstDay && today <= lastDay ? today : firstDay,
    });
    setSelectedStudents([]);
    resetStudentSearch();
    setShowModal(true);
  }, [resetStudentSearch, selectedSemester]);

  const openEdit = useCallback(
    (subject: Subject) => {
      setFormError('');
      setEditingSubject(subject);
      setForm({
        title: subject.title,
        subjectCode: subject.subjectCode,
        classCode: subject.classCode,
        location: subject.location,
        session: subject.session,
        startTime: timeInput(subject.startTime),
        endTime: timeInput(subject.endTime),
        startDate: dateInput(new Date(subject.startDate)),
        weekRanges: formatWeekRanges(subject.weekRanges),
        teacherId: String(subject.teacher?.id || ''),
      });
      setSelectedStudents(subject.students || []);
      resetStudentSearch();
      setShowModal(true);
    },
    [resetStudentSearch],
  );

  const updateForm = useCallback((key: keyof SubjectForm, value: string) => {
    setForm((current) => {
      const next = { ...current, [key]: value };
      if (key === 'startTime' || key === 'endTime') {
        next.session = resolveSubjectPeriod(
          next.startTime,
          next.endTime,
        ).session;
      }
      return next;
    });
  }, []);

  const handleStudentQueryChange = useCallback((value: string) => {
    setStudentQuery(value);
    setStudentMatches([]);
    setStudentSearchMessage('');
  }, []);

  const searchStudents = useCallback(async () => {
    const query = studentQuery.trim();
    if (query.length < 2) {
      setStudentSearchMessage('Nhập ít nhất 2 ký tự để tìm sinh viên.');
      setStudentMatches([]);
      return;
    }

    setStudentSearchLoading(true);
    setStudentSearchMessage('');
    try {
      const users = await usersApi.searchStudents(query, 15);
      setStudentMatches(
        users.filter(
          (student) =>
            !selectedStudents.some((selected) => selected.id === student.id),
        ),
      );
      if (users.length === 0) {
        setStudentSearchMessage('Không tìm thấy sinh viên phù hợp.');
      }
    } catch (requestError: unknown) {
      setStudentSearchMessage(
        getApiErrorMessage(requestError, 'Không thể tìm sinh viên.'),
      );
    } finally {
      setStudentSearchLoading(false);
    }
  }, [selectedStudents, studentQuery]);

  const addStudent = useCallback((student: User) => {
    setSelectedStudents((current) =>
      current.some((item) => item.id === student.id)
        ? current
        : [...current, student],
    );
    setStudentMatches((current) =>
      current.filter((item) => item.id !== student.id),
    );
    setStudentSelectionChanged(true);
  }, []);

  const removeStudent = useCallback((studentId: number) => {
    setSelectedStudents((current) =>
      current.filter((student) => student.id !== studentId),
    );
    setStudentSelectionChanged(true);
  }, []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedSemester || saving) return;
    setFormError('');

    let startTime: Date;
    let endTime: Date;
    let weekRanges: ReturnType<typeof subjectWeekRangesPayload>;
    try {
      startTime = new Date(vietnamDateTime(form.startDate, form.startTime));
      endTime = new Date(vietnamDateTime(form.startDate, form.endTime));
      weekRanges = subjectWeekRangesPayload(
        form.weekRanges,
        selectedSemester,
        form.startDate,
      );
    } catch (validationError) {
      setFormError(
        validationError instanceof Error
          ? validationError.message
          : 'Lịch học không hợp lệ.',
      );
      return;
    }

    if (endTime <= startTime) {
      setFormError('Giờ kết thúc phải sau giờ bắt đầu.');
      return;
    }

    const { session } = resolveSubjectPeriod(form.startTime, form.endTime);

    const payload = {
      title: form.title.trim(),
      subjectCode: form.subjectCode.trim(),
      classCode: form.classCode.trim() || undefined,
      location: form.location.trim(),
      session,
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      startDate: vietnamDateTime(form.startDate),
      weekRanges,
      teacherId: form.teacherId ? Number(form.teacherId) : null,
      ...(!editingSubject || studentSelectionChanged
        ? { studentIds: selectedStudents.map((student) => student.id) }
        : {}),
    };

    setSaving(true);
    try {
      if (editingSubject) {
        await adminScheduleApi.updateSubject(editingSubject.id, payload);
      } else {
        await adminScheduleApi.createSubject(selectedSemester.id, payload);
      }
      setShowModal(false);
      reloadSubjects();
    } catch (requestError: unknown) {
      setFormError(getApiErrorMessage(requestError, 'Không thể lưu môn học.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (subject: Subject) => {
    if (!window.confirm(`Xóa môn ${subject.subjectCode} - ${subject.title}?`)) {
      return;
    }
    try {
      await adminScheduleApi.deleteSubject(subject.id);
      if (semesterId) reloadSubjects();
    } catch (requestError: unknown) {
      window.alert(getApiErrorMessage(requestError, 'Không thể xóa môn học.'));
    }
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !selectedSemester || !scheduleDataReady || importing) return;
    const request = ++importReadRef.current;
    setReadingImport(true);
    setImportRows([]);
    setImportFileName(file.name);
    setImportMessage('');
    try {
      const rows = parseCsv(await file.text());
      if (request !== importReadRef.current) return;
      setImportRows(rows);
    } catch (requestError: unknown) {
      if (request !== importReadRef.current) return;
      setImportRows([]);
      setImportFileName('');
      setImportMessage(
        getApiErrorMessage(requestError, 'Không đọc được file CSV.'),
      );
    } finally {
      if (request === importReadRef.current) setReadingImport(false);
      event.target.value = '';
    }
  };

  const downloadImportTemplate = useCallback(() => {
    if (!selectedSemester || !importTemplate) return;
    const url = URL.createObjectURL(
      new Blob([importTemplate.content], { type: 'text/csv;charset=utf-8' }),
    );
    const anchor = document.createElement('a');
    const safeSemesterName = selectedSemester.semesterName.replace(
      /[^\p{L}\p{N}._-]/gu,
      '-',
    );
    anchor.href = url;
    anchor.download = `mau-lich-${safeSemesterName}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [importTemplate, selectedSemester]);

  const submitImport = async () => {
    if (
      !semesterId ||
      !scheduleDataReady ||
      readingImport ||
      importing ||
      !importValidation ||
      importValidation.errors.length
    ) {
      return;
    }

    setImporting(true);
    setImportMessage('');
    try {
      const message = await adminScheduleApi.importRows(
        semesterId,
        importValidation.rows,
      );
      setImportMessage(message);
      setImportRows([]);
      setImportFileName('');
      reloadSubjects();
    } catch (requestError: unknown) {
      setImportMessage(
        getApiErrorMessage(requestError, 'Không thể nhập lịch sinh viên.'),
      );
    } finally {
      setImporting(false);
    }
  };

  const closeModal = useCallback(() => {
    if (!saving) setShowModal(false);
  }, [saving]);

  return {
    semesters,
    semesterId,
    selectedSemester,
    handleSemesterChange,
    subjects,
    teachers,
    loading,
    error,
    showModal,
    saving,
    formError,
    editingSubject,
    form,
    selectedStudents,
    studentQuery,
    studentMatches,
    studentSearchMessage,
    studentSearchLoading,
    importRows,
    importing,
    readingImport,
    importMessage,
    importFileName,
    importFileRef,
    scheduleDataReady,
    importValidation,
    importTemplate,
    openAdd,
    openEdit,
    closeModal,
    updateForm,
    handleStudentQueryChange,
    searchStudents,
    addStudent,
    removeStudent,
    handleSubmit,
    handleDelete,
    handleImportFile,
    downloadImportTemplate,
    submitImport,
  };
}

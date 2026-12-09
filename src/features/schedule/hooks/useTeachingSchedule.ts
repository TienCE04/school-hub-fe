import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getApiErrorMessage } from '../../../shared/api/apiError';
import { dateInput } from '../../../shared/utils/vietnamDate';
import { scheduleApi } from '../api/scheduleApi';
import { buildLessonPlan } from '../lessonPlan';
import type { Semester, Subject } from '../types';
import { scheduledClassPayload } from '../utils';

export function useTeachingSchedule() {
  const [searchParams] = useSearchParams();
  const querySemesterId = Number(searchParams.get('semesterId'));

  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [selectedSemesterId, setSelectedSemesterId] = useState<number | ''>('');
  const [semesterDetails, setSemesterDetails] = useState<Semester | null>(null);
  const [selectedDate, setSelectedDate] = useState(() => dateInput(new Date()));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  const [targetSubject, setTargetSubject] = useState<Subject | null>(null);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [className, setClassName] = useState('');
  const [classDescription, setClassDescription] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await scheduleApi.listSemesters();
        if (!active) return;
        setSemesters(data);
        const now = Date.now();
        const current = data.find(
          (semester) =>
            Date.parse(semester.startDate || '') <= now &&
            Date.parse(semester.endDate || '') >= now,
        );
        setSelectedSemesterId(
          data.some((semester) => semester.id === querySemesterId)
            ? querySemesterId
            : current?.id || data[0]?.id || '',
        );
        if (!data.length) setLoading(false);
      } catch (requestError) {
        if (active) {
          setError(getApiErrorMessage(requestError, 'Không thể tải học kỳ.'));
          setLoading(false);
        }
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [querySemesterId]);

  useEffect(() => {
    if (!selectedSemesterId) return;
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await scheduleApi.getMySchedule(selectedSemesterId as number);
        if (!active) return;
        setSemesterDetails(data);
        const start = dateInput(data.semesterStartDate || data.startDate || '');
        const end = dateInput(data.semesterEndDate || data.endDate || '');
        setSelectedDate((date) => {
          const candidate =
            start && end && date >= start && date <= end
              ? date
              : dateInput(new Date());
          return start && candidate < start
            ? start
            : end && candidate > end
              ? end
              : candidate;
        });
      } catch (requestError) {
        if (active) {
          setSemesterDetails(null);
          setError(
            getApiErrorMessage(requestError, 'Không thể tải lịch giảng dạy.'),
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
  }, [selectedSemesterId, version]);

  const plans = useMemo(
    () =>
      semesterDetails
        ? (semesterDetails.subjects || []).map((subject) => ({
            subject,
            lessons: buildLessonPlan(subject, semesterDetails),
          }))
        : [],
    [semesterDetails],
  );

  const activeWeeks = useMemo(
    () => new Set(plans.flatMap(({ lessons }) => lessons.map((lesson) => lesson.week))).size,
    [plans],
  );

  const allLessons = useMemo(
    () => plans.flatMap(({ lessons }) => lessons),
    [plans],
  );

  const dayItems = useMemo(
    () =>
      plans
        .flatMap(({ subject, lessons }) =>
          lessons
            .filter((lesson) => lesson.date === selectedDate)
            .map((lesson) => ({ subject, lesson })),
        )
        .sort((a, b) => a.lesson.startsAt.localeCompare(b.lesson.startsAt)),
    [plans, selectedDate],
  );

  const start = dateInput(
    semesterDetails?.semesterStartDate || semesterDetails?.startDate || '',
  );
  const end = dateInput(
    semesterDetails?.semesterEndDate || semesterDetails?.endDate || '',
  );

  const selectSemester = useCallback((nextId: number | '') => {
    setSemesterDetails(null);
    setSelectedSemesterId(nextId);
  }, []);

  const retry = useCallback(() => {
    if (selectedSemesterId) setVersion((value) => value + 1);
    else window.location.reload();
  }, [selectedSemesterId]);

  const openCreateClass = useCallback((subject: Subject) => {
    setCreateError('');
    setTargetSubject(subject);
    setClassName(`${subject.subjectCode} - ${subject.title}`);
    setClassDescription(`Lớp học phần ${subject.title}`);
  }, []);

  const closeCreateClass = useCallback(() => {
    if (!creating) setTargetSubject(null);
  }, [creating]);

  const createClass = async (event: FormEvent) => {
    event.preventDefault();
    if (!targetSubject || !selectedSemesterId || creating) return;
    setCreating(true);
    setCreateError('');
    try {
      await scheduleApi.createClassFromSchedule(
        scheduledClassPayload(
          targetSubject,
          selectedSemesterId,
          className,
          classDescription,
        ),
      );
      setTargetSubject(null);
      setVersion((value) => value + 1);
    } catch (requestError) {
      setCreateError(getApiErrorMessage(requestError, 'Không thể tạo lớp.'));
    } finally {
      setCreating(false);
    }
  };

  return {
    semesters,
    selectedSemesterId,
    selectSemester,
    semesterDetails,
    selectedDate,
    setSelectedDate,
    loading,
    error,
    retry,
    plans,
    activeWeeks,
    allLessons,
    dayItems,
    start,
    end,
    targetSubject,
    creating,
    createError,
    className,
    setClassName,
    classDescription,
    setClassDescription,
    openCreateClass,
    closeCreateClass,
    createClass,
  };
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { dateInput, timeInput, vietnamDateTime } from '../src/utils/vietnamDate.ts';
import { calculateSemesterEndDate, semesterPayload } from '../src/pages/semesters/utils.ts';
import { parseCsv } from '../src/pages/admin-schedule/utils.ts';
import { scheduledClassPayload } from '../src/pages/schedule/utils.ts';
import { subjectWeekRangesPayload } from '../src/pages/admin-schedule/utils.ts';
import { buildLessonPlan, calendarMonthDays, currentTeachingWeek, formatWeekList, shiftCalendarDate, teachingWeeks } from '../src/pages/schedule/lessonPlan.ts';
import { statusUpdatePayload } from '../src/pages/ClassDetails/attendance/utils.ts';

test('Vietnam dates round-trip UTC timestamps without shifting the semester day', () => {
  assert.equal(dateInput('2026-10-31T17:00:00Z'), '2026-11-01');
  assert.equal(timeInput('2026-11-01T00:00:00Z'), '07:00');
  assert.equal(vietnamDateTime('2026-11-01', '07:00'), '2026-11-01T00:00:00.000Z');
  assert.throws(() => vietnamDateTime('2026-02-30'), /không hợp lệ/);
});

test('semester end is the Sunday after its final full week', () => {
  const values = { semesterName: '2026.1', startDate: '2026-11-01', totalWeeks: 14, weekRanges: '1-7, 9-14' };
  const payload = semesterPayload(values);
  assert.equal(payload.startDate, '2026-10-31T17:00:00.000Z');
  assert.equal(payload.endDate, '2027-02-07T16:59:59.999Z');
  assert.equal(payload.totalWeeks, 14);
  assert.deepEqual(payload.weekRanges, [{startWeek:1,endWeek:7},{startWeek:9,endWeek:14}]);
  assert.equal(calculateSemesterEndDate('2026-11-02', 14), '2027-02-07');
  assert.equal(calculateSemesterEndDate('2026-11-04', 14), '2027-02-14');
  for (const weekRanges of ['0-14', '1-8, 8-14', '1-15', '', '8-1']) assert.throws(() => semesterPayload({...values,weekRanges}));
  assert.throws(() => semesterPayload({...values,totalWeeks:0}));
  assert.throws(() => semesterPayload({...values,startDate:'2026-02-30'}));
});

test('CSV import handles BOM, quoted commas, newlines and rejects broken quoting', () => {
  const header = '\uFEFFstudentCode,subjectCode,title,classCode,startDate,startTime,endTime\r\n';
  const rows = parseCsv(header + 'SV001,IT101,"Môn, học\nphần",123456,2026-11-01,07:00,09:00');
  assert.equal(rows[0].title, 'Môn, học\nphần');
  assert.equal(rows[0].studentCode, 'SV001');
  assert.throws(() => parseCsv(header + 'SV001,IT101,"unclosed'), /chưa đóng/);
  assert.throws(() => parseCsv('name,email\nA,a@example.test'), /Thiếu cột/);
});

test('teacher class creation sends the semester and exact subject class code required by the backend', () => {
  assert.deepEqual(scheduledClassPayload({classCode: '654321'}, 3, ' Database class ', ' New class '),
    {name:'Database class',description:'New class',code:'654321',semesterId:3});
  assert.throws(() => scheduledClassPayload({classCode:'654321'}, 0, 'Class', ''), /học kỳ/);
});

const plannedSubject = { startDate:'2026-11-01T17:00:00Z', startTime:'2026-11-02T00:00:00Z', endTime:'2026-11-02T02:00:00Z' };
const plannedSemester = { semesterStartDate:'2026-10-31T17:00:00Z', semesterEndDate:'2026-12-15T16:59:00Z', totalWeeks:6, weekRanges:[{startWeek:1,endWeek:2},{startWeek:4,endWeek:6}] };
test('teaching calendar retains real gaps, exact Vietnamese dates and the current break week', () => {
  const lessons = buildLessonPlan(plannedSubject, plannedSemester);
  assert.deepEqual(lessons.map((lesson) => lesson.week), [1,2,4,5,6]);
  assert.deepEqual(lessons.map((lesson) => lesson.date), ['2026-11-02','2026-11-09','2026-11-23','2026-11-30','2026-12-07']);
  assert.equal(lessons[0].startsAt, '2026-11-02T00:00:00.000Z');
  assert.equal(currentTeachingWeek(plannedSemester, new Date('2026-11-15T10:00:00Z')), 3);
  assert.deepEqual(teachingWeeks(plannedSemester), [1,2,3,4,5,6]);
  assert.equal(formatWeekList(lessons.map((lesson) => lesson.week)), '1–2, 4–6');
  assert.equal(currentTeachingWeek(plannedSemester, new Date('2027-01-01')), 6);
  assert.equal(buildLessonPlan(plannedSubject, {...plannedSemester, weekRanges:undefined}).length, 0);
});

test('a subject can replace semester weeks without extending beyond its last week', () => {
  const semester = { id: 1, semesterName: '2026.1', startDate: '2026-10-31T17:00:00Z', endDate: '2026-12-15T16:59:00Z', totalWeeks: 6, weekRanges: [{ startWeek: 1, endWeek: 2 }, { startWeek: 4, endWeek: 6 }] };
  const custom = subjectWeekRangesPayload('3, 5-6', semester, '2026-11-16');
  assert.deepEqual(custom, [{ startWeek: 3, endWeek: 3 }, { startWeek: 5, endWeek: 6 }]);
  assert.deepEqual(buildLessonPlan({ ...plannedSubject, startDate: '2026-11-15T17:00:00Z', weekRanges: custom }, plannedSemester).map((lesson) => [lesson.week, lesson.date]), [[3, '2026-11-16'], [5, '2026-11-30'], [6, '2026-12-07']]);
  assert.equal(subjectWeekRangesPayload('', semester, '2026-11-02'), null);
  assert.throws(() => subjectWeekRangesPayload('', semester, '2026-10-31'), /học kỳ/);
  assert.throws(() => subjectWeekRangesPayload('', semester, '2026-12-16'), /học kỳ/);
  assert.throws(() => subjectWeekRangesPayload('3-7', semester, '2026-11-16'), /tổng số tuần/);
  assert.throws(() => subjectWeekRangesPayload('3-4, 4-5', semester, '2026-11-16'), /không trùng/);
  assert.throws(() => subjectWeekRangesPayload('3-5', semester, '2026-11-23'), /tuần 3/);
});

test('month calendar starts on Monday and month changes stay inside semester dates', () => {
  const november = calendarMonthDays('2026-11');
  assert.equal(november.length, 42);
  assert.equal(november[0], '2026-10-26');
  assert.equal(november[6], '2026-11-01');
  assert.equal(november[36], '2026-12-01');
  assert.equal(shiftCalendarDate('2026-11-29', 1, '2026-11-01', '2027-02-08'), '2026-12-29');
  assert.equal(shiftCalendarDate('2027-01-31', 1, '2026-11-01', '2027-02-08'), '2027-02-08');
  assert.equal(shiftCalendarDate('2026-11-02', -1, '2026-11-01', '2027-02-08'), '2026-11-01');
});

test('lesson calculation respects semester limits, non-one first week and overnight boundaries', () => {
  const ranges = { ...plannedSemester, weekRanges:[{startWeek:5,endWeek:5},{startWeek:7,endWeek:7}] };
  assert.deepEqual(buildLessonPlan(plannedSubject,ranges).map((lesson) => [lesson.week,lesson.date]), [[5,'2026-11-02'],[7,'2026-11-16']]);
  const bounded = {...plannedSemester, semesterEndDate:'2026-11-15T16:59:00Z'};
  assert.deepEqual(buildLessonPlan(plannedSubject,bounded).map((lesson) => lesson.week), [1,2]);
  const overnight = { ...plannedSubject, startTime:'2026-11-02T16:00:00Z', endTime:'2026-11-02T18:00:00Z' };
  assert.equal(buildLessonPlan(overnight,plannedSemester)[0].endsAt, '2026-11-02T18:00:00.000Z');
  assert.equal(buildLessonPlan(overnight,{...plannedSemester,semesterEndDate:'2026-11-02T16:59:00Z'}).length,0);
});

test('status update sends a reason and concurrency snapshot without changing verification evidence', () => {
  const record = {recordId:7,status:'ABSENT',verificationStatus:'FAILED',updatedAt:'2026-11-28T01:00:00Z'};
  assert.deepEqual(statusUpdatePayload(record,'LATE',' Confirmed in class '), {
    status:'LATE',note:'Confirmed in class',expectedStatus:'ABSENT',expectedUpdatedAt:record.updatedAt,
  });
  assert.throws(() => statusUpdatePayload(record,'ABSENT','same'), /khác/);
  assert.throws(() => statusUpdatePayload(record,'PRESENT','  '), /lý do/);
  assert.throws(() => statusUpdatePayload({...record,updatedAt:undefined},'PRESENT','Confirmed'), /tải lại/);
});

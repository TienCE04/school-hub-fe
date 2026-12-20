import test from 'node:test';
import assert from 'node:assert/strict';
import { dateInput, formatTime, timeInput, vietnamDateTime } from '../src/shared/utils/vietnamDate.ts';
import { calculateSemesterEndDate, semesterPayload } from '../src/features/semesters/utils.ts';
import { parseCsv, resolveSubjectPeriod, subjectWeekRangesPayload, to24HourParts } from '../src/features/admin-schedule/utils.ts';
import { buildScheduleImportTemplate, validateScheduleImport } from '../src/features/admin-schedule/importSchedule.ts';
import { scheduledClassPayload } from '../src/features/schedule/utils.ts';
import { buildLessonPlan, calendarMonthDays, currentTeachingWeek, formatWeekList, shiftCalendarDate, teachingWeeks } from '../src/features/schedule/lessonPlan.ts';
import { statusUpdatePayload } from '../src/features/class-details/utils/attendanceUtils.ts';
import { attendanceExportFilename, buildAttendanceExportSheets } from '../src/features/class-details/utils/attendanceExport.ts';
import { buildXlsxWorkbook } from '../src/shared/utils/xlsxExport.ts';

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

const importSemester = {
  id: 1, semesterName: '2026.1', startDate: '2026-10-30T17:00:00Z',
  endDate: '2027-02-08T16:59:59Z', totalWeeks: 14, weekRanges: [{ startWeek: 1, endWeek: 14 }],
};
const importStudent = { id: 11, name: 'Sinh viên A', email: 'student@example.test', role: 'STUDENT', studentCode: '00123456' };
const importTeacher = { id: 7, name: 'Giảng viên A', email: 'teacher@example.test', role: 'TEACHER' };
const importRow = {
  studentCode: '00123456', subjectCode: 'IT101', title: 'Lập trình, "cơ bản"\nNhóm A', classCode: '123456',
  location: 'A;101', session: 'MORNING', startDate: '2026-11-02', startTime: '07:00', endTime: '09:00', teacherEmail: 'teacher@example.test',
};
const importSubject = {
  id: 2, title: importRow.title, subjectCode: 'IT101', classCode: '123456', location: 'A;101', session: 'MORNING',
  startDate: '2026-11-01T17:00:00Z', startTime: '2026-11-02T00:00:00Z', endTime: '2026-11-02T02:00:00Z',
  teacher: importTeacher, students: [importStudent, { ...importStudent, id: 12, studentCode: '00987654' }],
};

test('CSV accepts Excel semicolons, TSV and case variations without changing student codes', () => {
  for (const delimiter of [';', '\t', ',']) {
    const header = ['StudentCode', 'subjectCode', 'title', 'classCode', 'startDate', 'startTime', 'endTime'].join(delimiter);
    const line = ['00123456', 'IT101', '"Môn; học, phần"', '123456', '2026-11-02', '07:00', '09:00'].join(delimiter);
    const rows = parseCsv(`\uFEFF${header}\r\n${line}\r\n`);
    assert.equal(rows[0].studentCode, '00123456');
    assert.equal(rows[0].title, 'Môn; học, phần');
  }
});

test('CSV rejects duplicate or unsupported columns and malformed rows instead of silently dropping data', () => {
  const header = 'studentCode,subjectCode,title,classCode,startDate,startTime,endTime';
  const row = '00123456,IT101,Môn học,123456,2026-11-02,07:00,09:00';
  assert.throws(() => parseCsv(`${header},StudentCode\n${row},00987654`), /trùng/);
  assert.throws(() => parseCsv(`${header},weekRanges\n${row},1-14`), /chưa được hỗ trợ/);
  assert.throws(() => parseCsv(`${header}\n${row},extra`), /Dòng 2.*8 ô/);
  assert.throws(() => parseCsv(`${header}\n00123456,IT101,"Môn"extra,123456,2026-11-02,07:00,09:00`), /ký tự thừa/);
});

test('downloaded template uses actual semester schedules and students and round-trips quoted Vietnamese fields', () => {
  const wrongSemester = { ...importSubject, startDate: '2026-09-06T17:00:00Z' };
  const template = buildScheduleImportTemplate(importSemester, [wrongSemester, importSubject]);
  assert.equal(template.exampleRows.length, 2);
  assert.ok(template.content.startsWith('\uFEFFstudentCode,'));
  const parsed = parseCsv(template.content);
  assert.equal(parsed[0].studentCode, '00123456');
  assert.equal(parsed[0].teacherEmail, importTeacher.email);
  assert.equal(parsed[0].title, importRow.title);
  assert.equal(parsed[0].location, 'A;101');
  assert.equal(parsed[0].startDate, '2026-11-02');
  const checked = validateScheduleImport(parsed, importSemester, { subjects: [importSubject], teachers: [importTeacher] });
  assert.deepEqual(checked.errors, []);
  assert.equal(checked.scheduleCount, 1);
});

test('empty semester produces headers only instead of fake student codes and emails', () => {
  for (const subjects of [[], [{ ...importSubject, students: [] }]]) {
    const template = buildScheduleImportTemplate(importSemester, subjects);
    assert.deepEqual(template.exampleRows, []);
    assert.deepEqual(parseCsv(template.content), []);
    assert.ok(!template.content.includes('SV001'));
    assert.ok(!template.content.includes('teacher@example.edu.vn'));
  }
});

test('legacy schedules export and reimport the same Vietnamese date and clock times without timestamp-anchor conflicts', () => {
  const legacy = { ...importSubject, startDate: '2026-11-02T10:00:00Z', startTime: '1970-01-01T00:00:00Z', endTime: '1970-01-01T02:00:00Z' };
  const rows = parseCsv(buildScheduleImportTemplate(importSemester, [legacy]).content);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].startDate, '2026-11-02');
  assert.equal(rows[0].startTime, '07:00');
  assert.equal(rows[0].endTime, '09:00');
  assert.deepEqual(validateScheduleImport(rows, importSemester, { subjects: [legacy] }).errors, []);
});

test('import validation catches impossible dates, semester boundaries, bad clocks and unknown teachers by row', () => {
  const examples = [
    [{ startDate: '2026-11-31' }, /ngày có thật/],
    [{ startDate: '2026-09-07' }, /nằm trong học kỳ/],
    [{ startDate: '2027-02-09' }, /nằm trong học kỳ/],
    [{ startDate: '02/11/2026' }, /YYYY-MM-DD/],
    [{ startTime: '24:00' }, /HH:mm/],
    [{ endTime: '07:00' }, /phải sau/],
    [{ session: 'invalid' }, /session/],
    [{ teacherEmail: 'unknown@example.test' }, /Không tìm thấy giảng viên/],
    [{ teacherEmail: 'not an email' }, /định dạng email/],
  ];
  for (const [changes, message] of examples) {
    const result = validateScheduleImport([{ ...importRow, ...changes }], importSemester, { teachers: [importTeacher] });
    assert.ok(result.errors.some((issue) => issue.row === 2 && message.test(issue.message)), JSON.stringify(changes));
  }
  for (const startDate of ['2026-10-31', '2027-02-08']) {
    assert.deepEqual(validateScheduleImport([{ ...importRow, startDate }], importSemester).errors, []);
  }
});

test('import normalization matches backend defaults and preserves both students in one schedule', () => {
  const result = validateScheduleImport([
    { ...importRow, session: '', location: '', teacherEmail: 'TEACHER@EXAMPLE.TEST' },
    { ...importRow, studentCode: '00987654', session: 'sáng', location: '', startTime: '07:00:00', endTime: '09:00:00' },
  ], importSemester, { teachers: [importTeacher] });
  assert.deepEqual(result.errors, []);
  assert.equal(result.scheduleCount, 1);
  assert.equal(result.rows[0].session, 'MORNING');
  assert.equal(result.rows[0].location, 'Chưa có phòng');
  assert.equal(result.rows[0].teacherEmail, 'teacher@example.test');
  assert.deepEqual(result.rows.map((row) => row.studentCode), ['00123456', '00987654']);
});

test('import explains conflicting class slots and metadata while accepting exact reimports with additive rosters', () => {
  const context = { subjects: [importSubject] };
  const reimport = validateScheduleImport([importRow, importRow], importSemester, context);
  assert.deepEqual(reimport.errors, []);
  assert.ok(reimport.warnings.some((warning) => /vẫn được giữ lại/.test(warning)));
  assert.ok(reimport.warnings.some((warning) => /dòng lặp/.test(warning)));
  const changedSlot = validateScheduleImport([{ ...importRow, startTime: '08:00' }], importSemester, context);
  assert.ok(changedSlot.errors.some((issue) => /đã có lịch khác/.test(issue.message)));
  const twoSlots = validateScheduleImport([importRow, { ...importRow, startDate: '2026-11-03' }], importSemester);
  assert.ok(twoSlots.errors.some((issue) => issue.row === 3 && /nhiều môn\/ngày\/khung giờ/.test(issue.message)));
  const differentTeacher = validateScheduleImport([importRow, { ...importRow, teacherEmail: '' }], importSemester);
  assert.ok(differentTeacher.errors.some((issue) => issue.row === 3 && /khác dòng 2/.test(issue.message)));
});

test('import validation blocks empty files and oversized batches, and reports unassigned teachers', () => {
  assert.ok(validateScheduleImport([], importSemester).errors.some((issue) => issue.row === 0));
  assert.match(validateScheduleImport(Array.from({ length: 2001 }, () => importRow), importSemester).errors[0].message, /2.000/);
  const optional = validateScheduleImport([{ ...importRow, teacherEmail: '', session: '', startTime: '18:00', endTime: '20:00' }], importSemester);
  assert.deepEqual(optional.errors, []);
  assert.equal(optional.rows[0].session, 'EVENING');
  assert.ok(optional.warnings.some((warning) => /chưa gán giảng viên/.test(warning)));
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

test('attendance Excel export builds valid multi-sheet xlsx workbook preserving student codes', () => {
  const session = {
    sessionId: 10,
    id: 10,
    attendanceDate: '2026-11-02T00:00:00Z',
    startsAt: '2026-11-02T00:00:00Z',
    endedAt: null,
    subjectName: 'Lập trình Web',
    status: 'ENDED',
    participantCount: 2,
    countCheckIn: 1,
    canManage: true,
  };
  const sheets = buildAttendanceExportSheets({
    classCode: 'IT4409',
    className: 'Công nghệ Web',
    sessions: [session],
    students: [
      {
        studentId: 1,
        studentName: 'Nguyễn Văn A',
        studentCode: '00123456',
        countCheckIn: 1,
        totalSessions: 2,
        statusCounts: {
          PRESENT: 1, LATE: 0, ABSENT: 1, EXCUSED: 0, PENDING: 0, REVIEW: 0, REJECTED: 0,
        },
        attendanceRate: 50,
      },
    ],
    selectedSession: session,
    selectedSessionRecords: [
      {
        recordId: 100,
        studentId: 1,
        studentName: 'Nguyễn Văn A',
        studentCode: '00123456',
        status: 'PRESENT',
        verificationStatus: 'VERIFIED',
        source: 'APP',
        checkedInAt: '2026-11-02T00:05:00Z',
        reviewedAt: null,
        reviewedBy: null,
        reviewNote: null,
      },
    ],
  });

  assert.equal(sheets.length, 3);
  assert.equal(sheets[0].rows[1][3], '00123456');
  assert.equal(sheets[0].rows[1][13], 50);
  assert.equal(sheets[2].rows[1][5], 'Có mặt');
  assert.equal(attendanceExportFilename('IT4409', new Date('2026-11-02T00:00:00Z')), 'diem-danh-IT4409-2026-11-02.xlsx');

  const bytes = buildXlsxWorkbook(sheets);
  assert.equal(bytes[0], 0x50); // P
  assert.equal(bytes[1], 0x4b); // K
  assert.equal(bytes[2], 0x03);
  assert.equal(bytes[3], 0x04);
  const content = new TextDecoder().decode(bytes);
  assert.ok(content.includes('xl/workbook.xml'));
  assert.ok(content.includes('xl/worksheets/sheet3.xml'));
  assert.ok(content.includes('00123456'));
  assert.ok(content.includes('Nguyễn Văn A'));
});

test('attendance Excel uses API percentages and matches backend rules for missing rates', () => {
  const statusCounts = {
    PRESENT: 6, LATE: 1, ABSENT: 1, REJECTED: 1,
    EXCUSED: 1, PENDING: 1, REVIEW: 1,
  };
  const student = {
    studentId: 1, studentName: 'Sinh viên', studentCode: 'SV001',
    countCheckIn: 7, totalSessions: 12, statusCounts,
  };
  const rates = [0, 50, 80, 100, 77.8];
  const sheets = buildAttendanceExportSheets({
    classCode: 'IT4409', className: 'Công nghệ Web', sessions: [],
    students: [
      ...rates.map((attendanceRate) => ({ ...student, attendanceRate })),
      { ...student, attendanceRate: null },
      { ...student, attendanceRate: undefined },
      {
        ...student, attendanceRate: null, countCheckIn: 0, totalSessions: 3,
        statusCounts: { ...statusCounts, PRESENT: 0, LATE: 0, ABSENT: 0, REJECTED: 0 },
      },
      { ...student, attendanceRate: null, statusCounts: undefined },
    ],
  });

  assert.deepEqual(sheets[0].rows.slice(1).map((row) => row[13]), [
    ...rates, 77.8, 77.8, null, null,
  ]);
});

test('24-hour time formatting and auto-detected subject session periods', () => {
  assert.equal(formatTime('2026-11-02T00:00:00Z'), '07:00');
  assert.equal(formatTime('2026-11-02T06:30:00Z'), '13:30');

  assert.deepEqual(to24HourParts('00:15'), { hour: '00', minute: '15' });
  assert.deepEqual(to24HourParts('14:45'), { hour: '14', minute: '45' });

  assert.deepEqual(resolveSubjectPeriod('07:00', '09:00'), { session: 'MORNING', label: 'Sáng' });
  assert.deepEqual(resolveSubjectPeriod('07:00', '12:00'), { session: 'MORNING', label: 'Sáng' });
  assert.deepEqual(resolveSubjectPeriod('07:00', '12:30'), { session: 'MORNING', label: 'Cả ngày' });
  assert.deepEqual(resolveSubjectPeriod('08:00', '17:00'), { session: 'MORNING', label: 'Cả ngày' });
  assert.deepEqual(resolveSubjectPeriod('13:00', '16:30'), { session: 'AFTERNOON', label: 'Chiều' });
  assert.deepEqual(resolveSubjectPeriod('17:30', '20:30'), { session: 'EVENING', label: 'Tối' });
});

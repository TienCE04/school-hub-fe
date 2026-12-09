import { dateInput, vietnamDateTime } from '../../shared/utils/vietnamDate.ts';
import type { ImportRow, Semester, Subject, User } from './types';

export const SCHEDULE_IMPORT_COLUMNS = [
  'studentCode',
  'subjectCode',
  'title',
  'classCode',
  'location',
  'session',
  'startDate',
  'startTime',
  'endTime',
  'teacherEmail',
];

const REQUIRED_COLUMNS = [
  'studentCode',
  'subjectCode',
  'title',
  'classCode',
  'startDate',
  'startTime',
  'endTime',
];

const SESSION_NAMES: Record<string, string> = {
  morning: 'MORNING',
  sang: 'MORNING',
  sáng: 'MORNING',
  am: 'MORNING',
  afternoon: 'AFTERNOON',
  chieu: 'AFTERNOON',
  chiều: 'AFTERNOON',
  pm: 'AFTERNOON',
  evening: 'EVENING',
  toi: 'EVENING',
  tối: 'EVENING',
};

export interface ImportIssue {
  row: number;
  message: string;
}

export interface ScheduleImportValidation {
  rows: ImportRow[];
  errors: ImportIssue[];
  warnings: string[];
  scheduleCount: number;
}

export function parseCsv(source: string): ImportRow[] {
  const text = source.replace(/^\uFEFF/, '').trimStart();
  const firstLine = text.split(/\r?\n/, 1)[0];
  const delimiter = [',', '\t', ';'].sort(
    (a, b) => firstLine.split(b).length - firstLine.split(a).length,
  )[0];

  const matrix: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  let quoteClosed = false;

  const endCell = () => {
    row.push(cell.trim());
    cell = '';
    quoteClosed = false;
  };

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === '"') {
      if (quoted && text[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (quoted) {
        quoted = false;
        quoteClosed = true;
      } else if (!cell.trim() && !quoteClosed) {
        cell = '';
        quoted = true;
      } else {
        throw new Error(`Dòng ${matrix.length + 1}: dấu ngoặc kép không hợp lệ.`);
      }
    } else if (char === delimiter && !quoted) {
      endCell();
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && text[index + 1] === '\n') index += 1;
      endCell();
      matrix.push(row);
      row = [];
    } else if (quoteClosed && char.trim()) {
      throw new Error(
        `Dòng ${matrix.length + 1}: có ký tự thừa sau dấu ngoặc kép.`,
      );
    } else {
      cell += char;
    }
  }

  if (quoted) throw new Error('File CSV có dấu ngoặc kép chưa đóng.');
  if (cell || row.length || quoteClosed) {
    endCell();
    matrix.push(row);
  }

  const headers = (matrix.shift() || []).map(
    (header) =>
      SCHEDULE_IMPORT_COLUMNS.find(
        (column) => column.toLowerCase() === header.toLowerCase(),
      ) || header,
  );

  const missing = REQUIRED_COLUMNS.filter((header) => !headers.includes(header));
  if (missing.length) {
    throw new Error(`Thiếu cột bắt buộc: ${missing.join(', ')}`);
  }
  if (new Set(headers).size !== headers.length) {
    throw new Error(
      'File có tên cột bị trùng. Mỗi cột chỉ được xuất hiện một lần.',
    );
  }

  const unknown = headers.filter(
    (header) => !SCHEDULE_IMPORT_COLUMNS.includes(header),
  );
  if (unknown.length) {
    throw new Error(
      `Cột chưa được hỗ trợ: ${unknown.map((header) => header || '(trống)').join(', ')}. Hãy dùng đúng các cột trong file mẫu; tuần học riêng được chỉnh sau khi nhập.`,
    );
  }

  return matrix.flatMap((values, index) => {
    if (values.every((value) => !value)) return [];
    if (values.length !== headers.length) {
      throw new Error(
        `Dòng ${index + 2}: có ${values.length} ô, cần ${headers.length} ô theo tiêu đề cột.`,
      );
    }
    return [
      Object.fromEntries(
        headers.map((header, cellIndex) => [header, values[cellIndex]]),
      ),
    ];
  });
}

const localClock = (value: string) =>
  new Date(new Date(value).getTime() + 7 * 60 * 60 * 1000)
    .toISOString()
    .slice(11, 19);

const existingScheduleKey = (
  subject: Pick<
    Subject,
    'subjectCode' | 'classCode' | 'startDate' | 'startTime' | 'endTime'
  >,
) =>
  JSON.stringify([
    subject.subjectCode,
    subject.classCode,
    dateInput(subject.startDate),
    localClock(subject.startTime),
    localClock(subject.endTime),
  ]);

const scheduleKey = (row: ImportRow) =>
  existingScheduleKey({
    subjectCode: row.subjectCode,
    classCode: row.classCode,
    startDate: vietnamDateTime(row.startDate),
    startTime: vietnamDateTime(row.startDate, row.startTime),
    endTime: vietnamDateTime(row.startDate, row.endTime),
  });

export function validateScheduleImport(
  input: ImportRow[],
  semester: Semester,
  context: { subjects?: Subject[]; teachers?: User[] } = {},
): ScheduleImportValidation {
  const errors: ImportIssue[] = [];
  const warnings: string[] = [];

  if (!input.length) {
    errors.push({
      row: 0,
      message:
        'File chưa có dòng dữ liệu. Điền dữ liệu bên dưới tiêu đề cột rồi chọn lại file.',
    });
  }
  if (input.length > 2000) {
    return {
      rows: input,
      errors: [{ row: 0, message: 'Mỗi lần chỉ nhập tối đa 2.000 dòng.' }],
      warnings,
      scheduleCount: 0,
    };
  }

  const startDay = dateInput(semester.startDate);
  const endDay = dateInput(semester.endDate);
  const groups = new Map<
    string,
    { key: string; details: string; row: number }
  >();
  const memberships = new Set<string>();
  const existingClasses = new Map(
    (context.subjects || []).map((subject) => [subject.classCode, subject]),
  );
  const teacherEmails =
    context.teachers &&
    new Set(context.teachers.map((teacher) => teacher.email.toLowerCase()));
  const updatedClasses = new Set<string>();
  let duplicates = 0;
  let unassignedTeacher = false;

  const rows = input.map((source, index) => {
    const row = Object.fromEntries(
      SCHEDULE_IMPORT_COLUMNS.map((key) => [key, (source[key] || '').trim()]),
    );
    const rowNumber = index + 2;
    const error = (message: string) => errors.push({ row: rowNumber, message });

    const missing = REQUIRED_COLUMNS.filter((key) => !row[key]);
    if (missing.length) {
      error(`Thiếu giá trị: ${missing.join(', ')}.`);
      return row;
    }

    try {
      vietnamDateTime(row.startDate);
    } catch {
      error('startDate phải là ngày có thật theo dạng YYYY-MM-DD.');
      return row;
    }

    if (row.startDate < startDay || row.startDate > endDay) {
      error(
        `Ngày học đầu tiên phải nằm trong học kỳ ${semester.semesterName} (${startDay} đến ${endDay}).`,
      );
    }

    const clock = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
    if (!clock.test(row.startTime) || !clock.test(row.endTime)) {
      error(
        'startTime và endTime phải có dạng HH:mm hoặc HH:mm:ss, từ 00:00 đến 23:59:59.',
      );
      return row;
    }

    if (
      vietnamDateTime(row.startDate, row.endTime) <=
      vietnamDateTime(row.startDate, row.startTime)
    ) {
      error('endTime phải sau startTime trong cùng ngày.');
    }

    const rawSession = row.session.toLowerCase();
    const hour = Number(row.startTime.slice(0, 2));
    row.session =
      SESSION_NAMES[rawSession] ||
      rawSession.toUpperCase() ||
      (hour < 12 ? 'MORNING' : hour < 17 ? 'AFTERNOON' : 'EVENING');

    if (!['MORNING', 'AFTERNOON', 'EVENING'].includes(row.session)) {
      error(
        'session phải là MORNING, AFTERNOON hoặc EVENING (sáng, chiều, tối).',
      );
    }

    row.location ||= 'Chưa có phòng';
    row.teacherEmail = row.teacherEmail.toLowerCase();

    if (
      row.teacherEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.teacherEmail)
    ) {
      error('teacherEmail không đúng định dạng email.');
    } else if (
      row.teacherEmail &&
      teacherEmails &&
      !teacherEmails.has(row.teacherEmail)
    ) {
      error(`Không tìm thấy giảng viên có email ${row.teacherEmail}.`);
    }

    const key = scheduleKey(row);
    const details = JSON.stringify([
      row.title,
      row.location,
      row.session,
      row.teacherEmail,
    ]);
    const previous = groups.get(row.classCode);

    if (previous?.key && previous.key !== key) {
      error(
        `Mã lớp ${row.classCode} có nhiều môn/ngày/khung giờ khác nhau (xem dòng ${previous.row}). Hiện mỗi lớp chỉ có một lịch; hãy dùng mã lớp khác hoặc sửa lịch đang có.`,
      );
    } else if (previous && previous.details !== details) {
      error(
        `Thông tin tên môn, phòng, buổi học hoặc giảng viên của lớp ${row.classCode} khác dòng ${previous.row}.`,
      );
    } else {
      groups.set(row.classCode, {
        key,
        details,
        row: previous?.row || rowNumber,
      });
    }

    const existing = existingClasses.get(row.classCode);
    if (existing && existingScheduleKey(existing) !== key) {
      error(
        `Lớp ${row.classCode} đã có lịch khác trong học kỳ. Dùng nút Sửa ở danh sách lịch hoặc chọn mã lớp mới.`,
      );
    } else if (existing) {
      updatedClasses.add(row.classCode);
    }

    if (!row.teacherEmail && !existing?.teacher) unassignedTeacher = true;

    const membership = `${key}|${row.studentCode}`;
    if (memberships.has(membership)) duplicates += 1;
    memberships.add(membership);
    return row;
  });

  if (updatedClasses.size) {
    warnings.push(
      `${updatedClasses.size} lịch đã tồn tại sẽ được cập nhật thông tin và bổ sung thành viên. Sinh viên không có trong file vẫn được giữ lại.`,
    );
  }
  if (duplicates) {
    warnings.push(
      `${duplicates} dòng lặp sinh viên trong cùng lịch; backend sẽ gộp thành một thành viên.`,
    );
  }
  if (unassignedTeacher) {
    warnings.push(
      'Có lịch chưa gán giảng viên. Điền teacherEmail nếu muốn lịch xuất hiện trong tài khoản giảng viên.',
    );
  }

  return { rows, errors, warnings, scheduleCount: groups.size };
}

const csvCell = (value: string) =>
  /[",\r\n;]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;

const preciseTime = (value: string) => {
  const clock = localClock(value);
  return clock.endsWith(':00') ? clock.slice(0, 5) : clock;
};

export function buildScheduleImportTemplate(
  semester: Semester,
  subjects: Subject[],
) {
  let exampleRows: ImportRow[] = [];

  for (const subject of subjects) {
    const students = subject.students
      .filter((student) => student.studentCode?.trim())
      .slice(0, 2);
    if (!students.length) continue;

    const candidates = students.map((student) => ({
      studentCode: student.studentCode!.trim(),
      subjectCode: subject.subjectCode,
      title: subject.title,
      classCode: subject.classCode,
      location: subject.location,
      session: subject.session,
      startDate: dateInput(subject.startDate),
      startTime: preciseTime(subject.startTime),
      endTime: preciseTime(subject.endTime),
      teacherEmail: subject.teacher?.email || '',
    }));

    // Only use examples that can be reimported into this exact schedule.
    if (
      !validateScheduleImport(candidates, semester, { subjects }).errors.length
    ) {
      exampleRows = candidates;
      break;
    }
  }

  const lines = [
    SCHEDULE_IMPORT_COLUMNS.join(','),
    ...exampleRows.map((row) =>
      SCHEDULE_IMPORT_COLUMNS.map((column) => csvCell(row[column])).join(','),
    ),
  ];

  return { content: `\uFEFF${lines.join('\r\n')}\r\n`, exampleRows };
}

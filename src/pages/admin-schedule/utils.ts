import type { ImportRow, Semester, SubjectForm } from './types';
import { dateInput, timeInput } from '../../utils/vietnamDate.ts';
import { parseWeekRanges } from '../semesters/utils.ts';
export { dateInput, timeInput };

export const formatWeekRanges = (ranges?: { startWeek: number; endWeek: number }[] | null) =>
  (ranges || []).map(({ startWeek, endWeek }) => startWeek === endWeek ? String(startWeek) : `${startWeek}-${endWeek}`).join(', ');

export function subjectWeekRangesPayload(text: string, semester: Semester, firstDate: string) {
  const semesterStart = dateInput(semester.startDate);
  const semesterEnd = dateInput(semester.endDate);
  if (!firstDate || firstDate < semesterStart || firstDate > semesterEnd) {
    throw new Error('Ngày học đầu tiên phải nằm trong khoảng thời gian của học kỳ.');
  }
  if (!text.trim()) return null;
  const ranges = parseWeekRanges(text, semester.totalWeeks);
  const dayOffset = Math.floor((Date.parse(`${firstDate}T00:00:00Z`) - Date.parse(`${semesterStart}T00:00:00Z`)) / 86400000);
  if (Math.floor(dayOffset / 7) + 1 !== ranges[0].startWeek) {
    throw new Error(`Ngày học đầu tiên phải nằm trong tuần ${ranges[0].startWeek} của học kỳ.`);
  }
  return ranges;
}

export const parseCsv = (text: string): ImportRow[] => {
  const firstLine = text.split(/\r?\n/, 1)[0];
  const delimiter = (firstLine.match(/\t/g) || []).length > (firstLine.match(/,/g) || []).length ? '\t' : ',';
  const matrix: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === '"') {
      if (quoted && text[index + 1] === '"') { cell += '"'; index += 1; }
      else quoted = !quoted;
    } else if (char === delimiter && !quoted) {
      row.push(cell); cell = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && text[index + 1] === '\n') index += 1;
      row.push(cell); matrix.push(row); row = []; cell = '';
    } else {
      cell += char;
    }
  }

  if (quoted) throw new Error('File CSV có dấu ngoặc kép chưa đóng.');
  if (cell || row.length) { row.push(cell); matrix.push(row); }
  const headers = (matrix.shift() || []).map((header) => header.replace(/^\uFEFF/, '').trim());
  const required = ['studentCode', 'subjectCode', 'title', 'classCode', 'startDate', 'startTime', 'endTime'];
  const missing = required.filter((header) => !headers.includes(header));
  if (missing.length) throw new Error(`Thiếu cột bắt buộc: ${missing.join(', ')}`);

  return matrix
    .filter((values) => values.some((value) => value.trim()))
    .map((values) => Object.fromEntries(headers.map((header, index) => [header, (values[index] || '').trim()])));
};



export const blankForm = (): SubjectForm => ({
  title: '', subjectCode: '', classCode: '', location: '', session: 'MORNING',
  startTime: '07:00', endTime: '09:00', startDate: dateInput(new Date()), weekRanges: '', teacherId: '',
});

import type { ImportRow, SubjectForm } from './types';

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

  if (cell || row.length) { row.push(cell); matrix.push(row); }
  const headers = (matrix.shift() || []).map((header) => header.replace(/^\uFEFF/, '').trim());
  const required = ['studentCode', 'subjectCode', 'title', 'classCode', 'startDate', 'startTime', 'endTime'];
  const missing = required.filter((header) => !headers.includes(header));
  if (missing.length) throw new Error(`Thiếu cột bắt buộc: ${missing.join(', ')}`);

  return matrix
    .filter((values) => values.some((value) => value.trim()))
    .map((values) => Object.fromEntries(headers.map((header, index) => [header, (values[index] || '').trim()])));
};

export const dateInput = (value: Date) => {
  const pad = (number: number) => String(number).padStart(2, '0');
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
};

export const timeInput = (value: string) => {
  const date = new Date(value);
  const pad = (number: number) => String(number).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export const blankForm = (): SubjectForm => ({
  title: '', subjectCode: '', classCode: '', location: '', session: 'MORNING',
  startTime: '07:00', endTime: '09:00', startDate: dateInput(new Date()), teacherId: '',
});

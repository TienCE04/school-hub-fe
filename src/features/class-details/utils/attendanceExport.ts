import { formatDate, formatTime } from '../../../shared/utils/vietnamDate.ts';
import type { XlsxCellValue, XlsxSheet } from '../../../shared/utils/xlsxExport.ts';
import type {
  AttendanceRecord,
  AttendanceSession,
  StudentStats,
} from '../types/attendance';
import { sessionLabels, statusLabels } from './attendanceUtils.ts';

export interface AttendanceExportInput {
  classCode: string;
  className: string;
  sessions: AttendanceSession[];
  students: StudentStats[];
  selectedSession?: AttendanceSession | null;
  selectedSessionRecords?: AttendanceRecord[];
}

export function attendanceExportFilename(classCode: string, now = new Date()): string {
  const safeCode = classCode.replace(/[^a-zA-Z0-9_-]/g, '_') || 'class';
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `diem-danh-${safeCode}-${yyyy}-${mm}-${dd}.xlsx`;
}

export function buildAttendanceExportSheets({
  classCode,
  className,
  sessions,
  students,
  selectedSession,
  selectedSessionRecords,
}: AttendanceExportInput): XlsxSheet[] {
  const summaryRows: XlsxCellValue[][] = [
    [
      'STT',
      'Mã lớp',
      'Tên lớp',
      'Mã sinh viên',
      'Họ và tên',
      'Tổng số buổi',
      'Có mặt',
      'Đi muộn',
      'Có phép',
      'Vắng',
      'Chờ duyệt',
      'Bị từ chối',
      'Chưa điểm danh',
      'Tỷ lệ chuyên cần (%)',
    ],
    ...students.map((student, index) => {
      const counts = student.statusCounts;
      const present = counts?.PRESENT ?? student.countCheckIn ?? 0;
      const late = counts?.LATE ?? 0;
      const excused = counts?.EXCUSED ?? 0;
      const absent = counts?.ABSENT ?? 0;
      const review = counts?.REVIEW ?? 0;
      const rejected = counts?.REJECTED ?? 0;
      const pending = counts?.PENDING ?? 0;
      // The API returns a percentage on the 0–100 scale.
      const decided = present + late + absent + rejected;
      const computedRate =
        typeof student.attendanceRate === 'number' && Number.isFinite(student.attendanceRate)
          ? Math.round(student.attendanceRate * 10) / 10
          : counts && decided > 0
            ? Math.round(((present + late) * 1000) / decided) / 10
            : null;

      return [
        index + 1,
        classCode,
        className,
        student.studentCode || `#${student.studentId}`,
        student.studentName,
        student.totalSessions,
        present,
        late,
        excused,
        absent,
        review,
        rejected,
        pending,
        computedRate,
      ];
    }),
  ];

  const sessionRows: XlsxCellValue[][] = [
    [
      'STT',
      'Ngày học',
      'Môn học',
      'Giờ bắt đầu',
      'Trạng thái',
      'Đã điểm danh',
      'Sĩ số',
    ],
    ...sessions.map((session, index) => [
      index + 1,
      formatDate(session.attendanceDate),
      session.subjectName,
      session.startsAt ? formatTime(session.startsAt) : 'Mở thủ công',
      sessionLabels[session.status] || session.status,
      session.countCheckIn,
      session.participantCount,
    ]),
  ];

  const sheets: XlsxSheet[] = [
    { name: 'Tong hop chuyen can', rows: summaryRows },
    { name: 'Danh sach phien', rows: sessionRows },
  ];

  if (selectedSession && selectedSessionRecords) {
    const detailRows: XlsxCellValue[][] = [
      [
        'STT',
        'Ngày học',
        'Môn học',
        'Mã sinh viên',
        'Họ và tên',
        'Trạng thái',
        'Thời gian ghi nhận',
        'Nguồn',
        'Ghi chú chỉnh sửa',
        'Người chỉnh sửa',
        'Thời gian chỉnh sửa',
      ],
      ...selectedSessionRecords.map((record, index) => [
        index + 1,
        formatDate(selectedSession.attendanceDate),
        selectedSession.subjectName,
        record.studentCode || `#${record.studentId}`,
        record.studentName,
        statusLabels[record.status] || record.status,
        record.checkedInAt
          ? `${formatDate(record.checkedInAt)} ${formatTime(record.checkedInAt)}`
          : '',
        record.source === 'MANUAL' ? 'Thủ công' : 'Ứng dụng',
        record.reviewNote || '',
        record.reviewedBy || '',
        record.reviewedAt
          ? `${formatDate(record.reviewedAt)} ${formatTime(record.reviewedAt)}`
          : '',
      ]),
    ];

    sheets.push({
      name: `Phien ${formatDate(selectedSession.attendanceDate)}`,
      rows: detailRows,
    });
  }

  return sheets;
}

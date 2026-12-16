export type AttendanceStatus =
  | 'PENDING'
  | 'PRESENT'
  | 'LATE'
  | 'ABSENT'
  | 'EXCUSED'
  | 'REVIEW'
  | 'REJECTED';

export type EditableStatus = 'PRESENT' | 'LATE' | 'ABSENT' | 'EXCUSED';

export type StatusCounts = Record<AttendanceStatus, number>;

export interface AttendanceSession {
  sessionId: number;
  id: number;
  attendanceDate: string;
  startsAt: string | null;
  endedAt: string | null;
  subjectName: string;
  status: 'DRAFT' | 'SCHEDULED' | 'ACTIVE' | 'ENDED' | 'CANCELLED';
  participantCount: number;
  countCheckIn: number;
  canManage?: boolean;
  config?: { allowManualReview: boolean } | null;
}

export interface AttendanceRecord {
  recordId: number;
  studentId: number;
  studentName: string;
  studentCode: string;
  status: AttendanceStatus;
  verificationStatus: string;
  source: string;
  checkedInAt: string | null;
  reviewedAt: string | null;
  reviewedBy: string | null;
  reviewNote: string | null;
  updatedAt?: string;
}

export interface SessionRecords {
  session: {
    id: number;
    status: AttendanceSession['status'];
    canEdit?: boolean;
  };
  records: AttendanceRecord[];
  summary: StatusCounts;
  total: number;
  totalPages: number;
  page: number;
}

export interface StudentStats {
  studentId: number;
  studentName: string;
  studentCode: string;
  countCheckIn: number;
  totalSessions: number;
  statusCounts?: StatusCounts;
  /** Percentage on the 0–100 scale, or null when no records are decided. */
  attendanceRate?: number | null;
}

export interface ClassStats {
  students: StudentStats[];
  summary?: { totalStudents: number; statusCounts: StatusCounts };
}

export interface StudentHistoryRecord {
  recordId: number;
  sessionId: number;
  attendanceDate: string;
  startsAt: string | null;
  status: AttendanceStatus;
  checkedInAt: string | null;
}

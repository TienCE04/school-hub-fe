export interface Attachment {
  id?: number;
  name: string;
  url: string;
  mimeType: string;
  size?: number;
}

export interface Author {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  role: string;
}

export interface Comment {
  id: number;
  content: string;
  createdAt: string;
  author: Author;
}

export interface Post {
  id: number;
  title: string;
  content: string;
  type: 'ANNOUNCEMENT' | 'ASSIGNMENT';
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  author: Author;
  attachments?: Attachment[];
  comments?: Comment[];
}

export interface ClassDetailsData {
  id: string;
  name: string;
  posts: Post[];
}

export interface JoinRequest {
  id: number;
  userId: number;
  classId: number;
  status: string;
  user: {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    role: string;
  }
}

export interface Member {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  role: string;
  joinedAt: string;
}

export interface AssignmentStats {
  totalStudents: number;
  submittedCount: number;
  lateCount: number;
  notSubmittedCount: number;
}

export interface Submission {
  id: number;
  student: {
    id: number;
    name: string;
    avatar?: string;
    email: string;
    role: string;
  };
  status: 'PENDING' | 'SUBMITTED' | 'LATE' | 'GRADED';
  grade: number | null;
  feedback: string | null;
  submittedAt?: string;
  attachments?: Attachment[];
}

export interface AssignmentStudentDetail {
  student: {
    id: number;
    name: string;
    email: string;
  };
  assignment: {
    id: number;
    title: string;
    dueDate: string;
  };
  submission: Submission | null;
}

export interface LeaveRequestStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

export interface LeaveRequest {
  id: number;
  studentId: number;
  classId: number;
  date: string;
  reason: string;
  evidence: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  updatedAt: string;
  student: {
    id: number;
    name: string;
    studentCode: string | null;
    avatar: string | null;
  };
}

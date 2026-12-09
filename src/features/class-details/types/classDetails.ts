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
  };
}

export interface Member {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  role: string;
  joinedAt: string;
}

export interface RosterResponse {
  teachers: Member[];
  students: Member[];
  total: number;
  page: number;
  totalPages: number;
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

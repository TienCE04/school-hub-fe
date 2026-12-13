import httpClient from '../../../shared/api/httpClient';
import type {
  Attachment,
  ClassDetailsData,
  JoinRequest,
  RosterResponse,
} from '../types/classDetails';

export interface CreatePostPayload {
  title: string;
  content: string;
  type: 'ANNOUNCEMENT' | 'ASSIGNMENT';
  classCode: string;
  attachments: Attachment[];
  dueDate?: string;
}

export interface UpdatePostPayload {
  title: string;
  content: string;
  dueDate?: string;
  attachments?: Attachment[];
}

export const classDetailsApi = {
  getDetails: async (classCode: string) => {
    const { data } = await httpClient.get<ClassDetailsData>(`/classes/${classCode}`);
    return data;
  },

  getJoinRequests: async (classCode: string) => {
    const { data } = await httpClient.get<JoinRequest[]>(
      `/classes/${classCode}/join-requests`,
    );
    return data || [];
  },

  handleJoinRequest: async (
    classCode: string,
    requestId: number,
    status: 'APPROVED' | 'REJECTED',
  ) => {
    await httpClient.post(`/classes/${classCode}/join-requests/${requestId}/handle`, {
      status,
    });
  },

  getRosterPage: async (classCode: string, page: number, limit: number, search?: string) => {
    const { data } = await httpClient.get<RosterResponse>(
      `/classes/${classCode}/members/page`,
      {
        params: { page, limit, search: search || undefined },
      },
    );
    return data;
  },

  createPost: async (payload: CreatePostPayload) => {
    await httpClient.post('/classes/posts', payload);
  },

  updatePost: async (postId: number, payload: UpdatePostPayload) => {
    await httpClient.put(`/classes/posts/${postId}`, payload);
  },

  deletePost: async (postId: number) => {
    await httpClient.delete(`/classes/posts/${postId}`);
  },

  deleteComment: async (postId: number, commentId: number) => {
    await httpClient.delete(`/classes/posts/${postId}/comments/${commentId}`);
  },

  uploadMedia: async (files: File[]) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    const { data } = await httpClient.post<Attachment[]>('/media/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
};

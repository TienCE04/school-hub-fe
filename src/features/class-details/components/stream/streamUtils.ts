import type { Attachment } from '../../types/classDetails';

export const formatFileSize = (bytes?: number) => {
  if (!bytes) return '0 Bytes';
  const units = ['Bytes', 'KB', 'MB', 'GB'];
  const unitIndex = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${parseFloat((bytes / Math.pow(1024, unitIndex)).toFixed(2))} ${units[unitIndex]}`;
};

export const appendAttachments = (current: Attachment[], next: Attachment[]) => [
  ...current,
  ...next,
];

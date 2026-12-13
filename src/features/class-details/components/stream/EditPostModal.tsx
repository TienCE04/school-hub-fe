import { useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Edit, FileText, Upload, X } from 'lucide-react';
import { getApiErrorMessage } from '../../../../shared/api/apiError';
import { classDetailsApi } from '../../api/classDetailsApi';
import type { Attachment, Post } from '../../types/classDetails';
import { appendAttachments, formatFileSize } from './streamUtils';

interface EditPostModalProps {
  post: Post;
  onClose: () => void;
  onSaved: () => void;
}

const toLocalDateTime = (value?: string) => {
  if (!value) return '';
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
};

const EditPostModal = ({ post, onClose, onSaved }: EditPostModalProps) => {
  const [title, setTitle] = useState(post.title);
  const [content, setContent] = useState(post.content);
  const [dueDate, setDueDate] = useState(toLocalDateTime(post.dueDate));
  const [attachments, setAttachments] = useState<Attachment[]>(post.attachments || []);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.length) return;
    setUploading(true);
    try {
      const uploaded = await classDetailsApi.uploadMedia(
        Array.from(event.target.files),
      );
      setAttachments((current) => appendAttachments(current, uploaded));
    } catch (requestError) {
      window.alert(
        getApiErrorMessage(requestError, 'Failed to upload files. Please try again.'),
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (uploading || saving) return;
    if (post.type === 'ASSIGNMENT' && !dueDate) {
      window.alert('Due date is required for assignments.');
      return;
    }

    setSaving(true);
    try {
      await classDetailsApi.updatePost(post.id, {
        title,
        content,
        attachments,
        ...(post.type === 'ASSIGNMENT'
          ? { dueDate: new Date(dueDate).toISOString() }
          : {}),
      });
      onSaved();
    } catch (requestError) {
      window.alert(getApiErrorMessage(requestError, 'Failed to update post.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div
        className="modal-content glass"
        style={{ maxWidth: '600px', borderRadius: '16px' }}
      >
        <button
          className="modal-close"
          aria-label="Close"
          onClick={onClose}
          disabled={uploading || saving}
        >
          <X size={20} />
        </button>
        <h3
          style={{
            fontSize: '1.4rem',
            fontWeight: 600,
            marginBottom: '1.5rem',
            borderBottom: '1px solid var(--border-color)',
            paddingBottom: '0.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <Edit color="var(--primary-color)" /> Edit{' '}
          {post.type === 'ASSIGNMENT' ? 'Assignment' : 'Announcement'}
        </h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title</label>
            <input
              className="form-control"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Content</label>
            <textarea
              className="form-control"
              rows={5}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              required
            />
          </div>
          {post.type === 'ASSIGNMENT' && (
            <div className="form-group" style={{ maxWidth: '300px' }}>
              <label>Due Date &amp; Time</label>
              <input
                type="datetime-local"
                className="form-control"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                required
              />
            </div>
          )}
          <div style={{ marginBottom: '1.5rem' }}>
            <label
              style={{
                display: 'block',
                marginBottom: '0.5rem',
                color: 'var(--text-muted)',
                fontSize: '0.9rem',
              }}
            >
              Attachments
            </label>
            {attachments.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                  marginBottom: '1rem',
                }}
              >
                {attachments.map((file, index) => (
                  <div
                    key={`${file.url}-${index}`}
                    className="glass"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.6rem 1rem',
                      borderRadius: '8px',
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                      }}
                    >
                      <FileText size={18} color="var(--primary-color)" />
                      <div>
                        <span
                          style={{
                            display: 'block',
                            fontSize: '0.9rem',
                            fontWeight: 500,
                          }}
                        >
                          {file.name}
                        </span>
                        <span
                          style={{
                            display: 'block',
                            fontSize: '0.75rem',
                            color: 'var(--text-muted)',
                          }}
                        >
                          {formatFileSize(file.size)}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${file.name}`}
                      disabled={uploading || saving}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#ef4444',
                        cursor: 'pointer',
                      }}
                      onClick={() =>
                        setAttachments((current) =>
                          current.filter((_, fileIndex) => fileIndex !== index),
                        )
                      }
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading || saving}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  width: 'fit-content',
                }}
              >
                <Upload size={16} />{' '}
                {uploading ? 'Uploading...' : 'Attach Files'}
              </button>
              <input
                type="file"
                ref={fileInputRef}
                multiple
                hidden
                onChange={handleFileUpload}
              />
              {uploading && (
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Uploading attachments to cloud...
                </span>
              )}
            </div>
          </div>
          <div
            className="button-row"
            style={{
              justifyContent: 'flex-end',
              borderTop: '1px solid var(--border-color)',
              paddingTop: '1.25rem',
              marginTop: '1.5rem',
            }}
          >
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={uploading || saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={uploading || saving}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditPostModal;

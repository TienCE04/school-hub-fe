import { useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { FileText, Upload, X } from 'lucide-react';
import { getApiErrorMessage } from '../../../../shared/api/apiError';
import type { AuthUser } from '../../../../shared/types/auth';
import { classDetailsApi } from '../../api/classDetailsApi';
import type { Attachment } from '../../types/classDetails';
import { appendAttachments, formatFileSize } from './streamUtils';

interface StreamPostComposerProps {
  classCode: string;
  user: AuthUser | null;
  onCreated: () => void;
}

const StreamPostComposer = ({
  classCode,
  user,
  onCreated,
}: StreamPostComposerProps) => {
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState<'ANNOUNCEMENT' | 'ASSIGNMENT'>('ANNOUNCEMENT');
  const [dueDate, setDueDate] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setTitle('');
    setContent('');
    setType('ANNOUNCEMENT');
    setDueDate('');
    setAttachments([]);
  };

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
    if (!title.trim() || !content.trim()) return;
    if (type === 'ASSIGNMENT' && !dueDate) {
      window.alert('Due date is required for assignments.');
      return;
    }

    try {
      await classDetailsApi.createPost({
        title,
        content,
        type,
        classCode,
        attachments,
        ...(type === 'ASSIGNMENT'
          ? { dueDate: new Date(dueDate).toISOString() }
          : {}),
      });
      reset();
      setIsCreating(false);
      onCreated();
    } catch (requestError) {
      window.alert(getApiErrorMessage(requestError, 'Failed to create post.'));
    }
  };

  return (
    <div
      className="card glass post-creator"
      style={{ padding: '1.5rem', marginBottom: '2rem' }}
    >
      {!isCreating ? (
        <button
          type="button"
          onClick={() => setIsCreating(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            cursor: 'pointer',
            color: 'var(--text-muted)',
            width: '100%',
            border: 0,
            background: 'none',
            textAlign: 'left',
          }}
        >
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background:
                'linear-gradient(135deg, var(--primary-color), var(--secondary-color))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontWeight: 'bold',
            }}
          >
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <span
            style={{
              flex: 1,
              padding: '0.75rem 1rem',
              border: '1px solid var(--border-color)',
              borderRadius: '24px',
              background: 'rgba(255, 255, 255, 0.8)',
            }}
          >
            Announce something to your class or create an assignment...
          </span>
        </button>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>
              Create Announcement / Assignment
            </h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {(['ANNOUNCEMENT', 'ASSIGNMENT'] as const).map((postType) => (
                <button
                  key={postType}
                  type="button"
                  className={`btn-secondary ${type === postType ? 'active' : ''}`}
                  onClick={() => setType(postType)}
                  style={{ padding: '0.3rem 0.8rem', fontSize: '0.85rem' }}
                >
                  {postType === 'ANNOUNCEMENT' ? 'Announcement' : 'Assignment'}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Title</label>
            <input
              className="form-control"
              placeholder="e.g. Midterm project instruction"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Content</label>
            <textarea
              className="form-control"
              rows={4}
              placeholder="Write description, instructions, or body text..."
              value={content}
              onChange={(event) => setContent(event.target.value)}
              required
            />
          </div>

          {type === 'ASSIGNMENT' && (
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
                    key={`${file.name}-${index}`}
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
                disabled={uploading}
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
              paddingTop: '1rem',
            }}
          >
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                reset();
                setIsCreating(false);
              }}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Post
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default StreamPostComposer;

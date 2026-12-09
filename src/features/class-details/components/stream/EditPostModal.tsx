import { useState } from 'react';
import type { FormEvent } from 'react';
import { Edit, X } from 'lucide-react';
import { getApiErrorMessage } from '../../../../shared/api/apiError';
import { classDetailsApi } from '../../api/classDetailsApi';
import type { Post } from '../../types/classDetails';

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

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (post.type === 'ASSIGNMENT' && !dueDate) {
      window.alert('Due date is required for assignments.');
      return;
    }

    try {
      await classDetailsApi.updatePost(post.id, {
        title,
        content,
        ...(post.type === 'ASSIGNMENT'
          ? { dueDate: new Date(dueDate).toISOString() }
          : {}),
      });
      onSaved();
    } catch (requestError) {
      window.alert(getApiErrorMessage(requestError, 'Failed to update post.'));
    }
  };

  return (
    <div className="modal-overlay">
      <div
        className="modal-content glass"
        style={{ maxWidth: '600px', borderRadius: '16px' }}
      >
        <button className="modal-close" aria-label="Close" onClick={onClose}>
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
          <div
            className="button-row"
            style={{
              justifyContent: 'flex-end',
              borderTop: '1px solid var(--border-color)',
              paddingTop: '1.25rem',
              marginTop: '1.5rem',
            }}
          >
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditPostModal;

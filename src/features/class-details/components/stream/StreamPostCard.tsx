import {
  Calendar,
  Clock,
  Edit,
  File,
  MoreVertical,
  Trash2,
} from 'lucide-react';
import type { AuthUser } from '../../../../shared/types/auth';
import type { Post } from '../../types/classDetails';
import { formatFileSize } from './streamUtils';

interface StreamPostCardProps {
  post: Post;
  user: AuthUser | null;
  isTeacher: boolean;
  activeDropdownId: number | null;
  onToggleDropdown: (id: number) => void;
  onEdit: (post: Post) => void;
  onDelete: (id: number) => void;
  onDeleteComment: (postId: number, commentId: number) => void;
}

const StreamPostCard = ({
  post,
  user,
  isTeacher,
  activeDropdownId,
  onToggleDropdown,
  onEdit,
  onDelete,
  onDeleteComment,
}: StreamPostCardProps) => (
  <article
    className="card glass post-card"
    style={{ padding: '1.5rem', borderRadius: '16px' }}
  >
    <div className="flex-between" style={{ marginBottom: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background:
              post.type === 'ASSIGNMENT'
                ? 'rgba(236, 72, 153, 0.1)'
                : 'rgba(99, 102, 241, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color:
              post.type === 'ASSIGNMENT'
                ? 'var(--secondary-color)'
                : 'var(--primary-color)',
            fontWeight: 'bold',
          }}
        >
          {post.author.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>
            {post.author.name}
          </h4>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {new Date(post.createdAt).toLocaleDateString(undefined, {
              dateStyle: 'long',
            })}
          </span>
        </div>
      </div>

      <span
        className="badge"
        style={{
          background:
            post.type === 'ASSIGNMENT'
              ? 'rgba(236, 72, 153, 0.15)'
              : 'rgba(99, 102, 241, 0.15)',
          color:
            post.type === 'ASSIGNMENT'
              ? 'var(--secondary-color)'
              : 'var(--primary-color)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.25rem',
        }}
      >
        {post.type === 'ASSIGNMENT' && <Calendar size={12} />}
        {post.type === 'ASSIGNMENT' ? 'Assignment' : 'Announcement'}
      </span>

      {(isTeacher || post.author.id === user?.id) && (
        <div style={{ position: 'relative', marginLeft: 'auto' }}>
          <button
            className="btn-icon"
            aria-label="Post actions"
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '0.25rem',
            }}
            onClick={() => onToggleDropdown(post.id)}
          >
            <MoreVertical size={20} />
          </button>
          {activeDropdownId === post.id && (
            <div
              className="glass dropdown-menu"
              style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                marginTop: '0.5rem',
                borderRadius: '8px',
                border: '1px solid var(--border-color)',
                minWidth: '150px',
                zIndex: 10,
                padding: '0.5rem 0',
              }}
            >
              <button
                onClick={() => onEdit(post)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  width: '100%',
                  padding: '0.5rem 1rem',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-main)',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <Edit size={16} /> Edit
              </button>
              <button
                onClick={() => onDelete(post.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  width: '100%',
                  padding: '0.5rem 1rem',
                  background: 'none',
                  border: 'none',
                  color: '#ef4444',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <Trash2 size={16} /> Delete
              </button>
            </div>
          )}
        </div>
      )}
    </div>

    <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.75rem' }}>
      {post.title}
    </h3>
    <p
      style={{
        whiteSpace: 'pre-wrap',
        marginBottom: '1.25rem',
        fontSize: '0.95rem',
        lineHeight: '1.6',
      }}
    >
      {post.content}
    </p>

    {post.type === 'ASSIGNMENT' && post.dueDate && (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          color: '#f43f5e',
          fontSize: '0.9rem',
          fontWeight: 500,
          marginBottom: '1.25rem',
          padding: '0.5rem 0.75rem',
          background: 'rgba(244, 63, 94, 0.1)',
          borderRadius: '8px',
          width: 'fit-content',
        }}
      >
        <Clock size={16} /> Due Date:{' '}
        {new Date(post.dueDate).toLocaleString(undefined, {
          dateStyle: 'medium',
          timeStyle: 'short',
        })}
      </div>
    )}

    {!!post.attachments?.length && (
      <div style={{ marginBottom: '1.5rem' }}>
        <p
          style={{
            fontSize: '0.85rem',
            color: 'var(--text-muted)',
            marginBottom: '0.5rem',
            fontWeight: 500,
          }}
        >
          Attachments ({post.attachments.length})
        </p>
        <div
          className="grid"
          style={{
            gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
            gap: '0.75rem',
          }}
        >
          {post.attachments.map((file, index) => (
            <a
              key={`${file.name}-${index}`}
              href={file.url}
              target="_blank"
              rel="noopener noreferrer"
              className="glass"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem',
                borderRadius: '10px',
                border: '1px solid var(--border-color)',
              }}
            >
              <File size={20} color="var(--primary-color)" />
              <div style={{ minWidth: 0, flex: 1 }}>
                <span
                  style={{
                    display: 'block',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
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
            </a>
          ))}
        </div>
      </div>
    )}

    {!!post.comments?.length && (
      <div
        style={{
          borderTop: '1px solid var(--border-color)',
          paddingTop: '1rem',
          marginTop: '1rem',
        }}
      >
        <p
          style={{
            fontSize: '0.85rem',
            color: 'var(--text-muted)',
            marginBottom: '0.75rem',
            fontWeight: 500,
          }}
        >
          Comments ({post.comments.length})
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {post.comments.map((comment) => (
            <div
              key={comment.id}
              style={{ display: 'flex', gap: '0.75rem', padding: '0.5rem' }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'var(--border-color)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.8rem',
                  fontWeight: 'bold',
                }}
              >
                {comment.author.name.charAt(0).toUpperCase()}
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: '0.5rem',
                  }}
                >
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                    {comment.author.name}
                  </span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    {new Date(comment.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p
                  style={{
                    fontSize: '0.85rem',
                    color: 'var(--text-muted)',
                    marginTop: '0.1rem',
                  }}
                >
                  {comment.content}
                </p>
              </div>
              {(isTeacher || comment.author.id === user?.id) && (
                <button
                  aria-label="Delete comment"
                  onClick={() => onDeleteComment(post.id, comment.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                  }}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    )}
  </article>
);

export default StreamPostCard;

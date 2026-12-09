import { useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { getApiErrorMessage } from '../../../../shared/api/apiError';
import type { AuthUser } from '../../../../shared/types/auth';
import { classDetailsApi } from '../../api/classDetailsApi';
import type { Post } from '../../types/classDetails';
import EditPostModal from './EditPostModal';
import StreamPostCard from './StreamPostCard';
import StreamPostComposer from './StreamPostComposer';

interface StreamTabProps {
  posts: Post[];
  classCode: string;
  isTeacher: boolean;
  user: AuthUser | null;
  fetchClassData: () => void;
}

const StreamTab = ({
  posts,
  classCode,
  isTeacher,
  user,
  fetchClassData,
}: StreamTabProps) => {
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [activeDropdownId, setActiveDropdownId] = useState<number | null>(null);

  const handleDeletePost = async (postId: number) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    try {
      await classDetailsApi.deletePost(postId);
      setActiveDropdownId(null);
      fetchClassData();
    } catch (requestError) {
      window.alert(getApiErrorMessage(requestError, 'Failed to delete post.'));
    }
  };

  const handleDeleteComment = async (postId: number, commentId: number) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await classDetailsApi.deleteComment(postId, commentId);
      fetchClassData();
    } catch (requestError) {
      window.alert(getApiErrorMessage(requestError, 'Failed to delete comment.'));
    }
  };

  return (
    <div className="tab-content">
      {isTeacher && (
        <StreamPostComposer
          classCode={classCode}
          user={user}
          onCreated={fetchClassData}
        />
      )}
      <div
        className="posts-container"
        style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}
      >
        {posts.length === 0 ? (
          <div
            className="card glass"
            style={{
              padding: '3rem',
              textAlign: 'center',
              color: 'var(--text-muted)',
            }}
          >
            <MessageSquare
              size={48}
              style={{ marginBottom: '1rem', opacity: 0.5 }}
            />
            <h3>No posts yet</h3>
            <p>
              Welcome to the class! Announcements and assignments will appear here.
            </p>
          </div>
        ) : (
          posts.map((post) => (
            <StreamPostCard
              key={post.id}
              post={post}
              user={user}
              isTeacher={isTeacher}
              activeDropdownId={activeDropdownId}
              onToggleDropdown={(id) =>
                setActiveDropdownId((current) => (current === id ? null : id))
              }
              onEdit={(selectedPost) => {
                setEditingPost(selectedPost);
                setActiveDropdownId(null);
              }}
              onDelete={(id) => void handleDeletePost(id)}
              onDeleteComment={(postId, commentId) =>
                void handleDeleteComment(postId, commentId)
              }
            />
          ))
        )}
      </div>
      {editingPost && (
        <EditPostModal
          post={editingPost}
          onClose={() => setEditingPost(null)}
          onSaved={() => {
            setEditingPost(null);
            fetchClassData();
          }}
        />
      )}
    </div>
  );
};

export default StreamTab;

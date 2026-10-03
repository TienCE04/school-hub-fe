/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useRef } from 'react';
import { MessageSquare, Calendar, MoreVertical, Edit, Trash2, Clock, File, FileText, Upload, X } from 'lucide-react';
import type { Post, Attachment } from '../types';
import api from '../../../services/api';

interface StreamTabProps {
  posts: Post[];
  classCode: string;
  isTeacher: boolean;
  user: any;
  fetchClassData: () => void;
}

const StreamTab: React.FC<StreamTabProps> = ({ posts, classCode, isTeacher, user, fetchClassData }) => {
  // Post Creator State
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postType, setPostType] = useState<'ANNOUNCEMENT' | 'ASSIGNMENT'>('ANNOUNCEMENT');
  const [dueDate, setDueDate] = useState('');
  const [uploadedAttachments, setUploadedAttachments] = useState<Attachment[]>([]);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Edit Post State
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [editPostTitle, setEditPostTitle] = useState('');
  const [editPostContent, setEditPostContent] = useState('');
  const [editPostDueDate, setEditPostDueDate] = useState('');
  const [activeDropdownId, setActiveDropdownId] = useState<number | null>(null);

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const removeAttachment = (index: number) => {
    setUploadedAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setUploadingFiles(true);
    const formData = new FormData();
    for (let i = 0; i < e.target.files.length; i++) {
      formData.append('file', e.target.files[i]);
    }

    try {
      const res = await api.post('/media/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setUploadedAttachments((prev) => [...prev, ...res.data]);
    } catch (err) {
      console.error('Error uploading files:', err);
      alert('Failed to upload files. Please try again.');
    } finally {
      setUploadingFiles(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle.trim() || !postContent.trim()) return;

    try {
      const payload: any = {
        title: postTitle,
        content: postContent,
        type: postType,
        classCode: classCode,
        attachments: uploadedAttachments,
      };

      if (postType === 'ASSIGNMENT') {
        if (!dueDate) {
          alert('Due date is required for assignments.');
          return;
        }
        payload.dueDate = new Date(dueDate).toISOString();
      }

      await api.post('/classes/posts', payload);

      setPostTitle('');
      setPostContent('');
      setPostType('ANNOUNCEMENT');
      setDueDate('');
      setUploadedAttachments([]);
      setIsCreatingPost(false);

      fetchClassData();
    } catch (err: any) {
      console.error('Error creating post:', err);
      alert(err.response?.data?.message || 'Failed to create post.');
    }
  };

  const handleDeletePost = async (postId: number) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      await api.delete(`/classes/posts/${postId}`);
      setActiveDropdownId(null);
      fetchClassData();
    } catch (err: any) {
      console.error('Error deleting post:', err);
      alert(err.response?.data?.message || 'Failed to delete post.');
    }
  };

  const handleEditPostClick = (post: Post) => {
    setActiveDropdownId(null);
    setEditingPost(post);
    setEditPostTitle(post.title);
    setEditPostContent(post.content);
    if (post.dueDate) {
      const date = new Date(post.dueDate);
      const tzOffset = date.getTimezoneOffset() * 60000;
      const localISOTime = new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
      setEditPostDueDate(localISOTime);
    } else {
      setEditPostDueDate('');
    }
  };

  const handleSaveEditPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;
    try {
      const payload: any = {
        title: editPostTitle,
        content: editPostContent,
      };
      if (editingPost.type === 'ASSIGNMENT') {
        if (!editPostDueDate) {
          alert('Due date is required for assignments.');
          return;
        }
        payload.dueDate = new Date(editPostDueDate).toISOString();
      }
      await api.put(`/classes/posts/${editingPost.id}`, payload);
      setEditingPost(null);
      fetchClassData();
    } catch (err: any) {
      console.error('Error updating post:', err);
      alert(err.response?.data?.message || 'Failed to update post.');
    }
  };

  const handleDeleteComment = async (postId: number, commentId: number) => {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await api.delete(`/classes/posts/${postId}/comments/${commentId}`);
      fetchClassData();
    } catch (err: any) {
      console.error('Error deleting comment:', err);
      alert(err.response?.data?.message || 'Failed to delete comment.');
    }
  };

  return (
    <div className="tab-content">
      {/* Post Creator for Teachers */}
      {isTeacher && (
        <div className="card glass post-creator" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
          {!isCreatingPost ? (
            <div
              onClick={() => setIsCreatingPost(true)}
              style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', color: 'var(--text-muted)' }}
            >
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 'bold' }}>
                {user?.name.charAt(0).toUpperCase()}
              </div>
              <span style={{ flex: 1, padding: '0.75rem 1rem', border: '1px solid var(--border-color)', borderRadius: '24px', background: 'rgba(255, 255, 255, 0.8)' }}>
                Announce something to your class or create an assignment...
              </span>
            </div>
          ) : (
            <form onSubmit={handleCreatePost}>
              <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Create Announcement / Assignment</h3>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className={`btn-secondary ${postType === 'ANNOUNCEMENT' ? 'active' : ''}`}
                    onClick={() => setPostType('ANNOUNCEMENT')}
                    style={{ padding: '0.3rem 0.8rem', fontSize: '0.85rem', borderColor: postType === 'ANNOUNCEMENT' ? 'var(--primary-color)' : 'var(--border-color)', color: postType === 'ANNOUNCEMENT' ? 'var(--primary-color)' : 'var(--text-main)' }}
                  >
                    Announcement
                  </button>
                  <button
                    type="button"
                    className={`btn-secondary ${postType === 'ASSIGNMENT' ? 'active' : ''}`}
                    onClick={() => setPostType('ASSIGNMENT')}
                    style={{ padding: '0.3rem 0.8rem', fontSize: '0.85rem', borderColor: postType === 'ASSIGNMENT' ? 'var(--secondary-color)' : 'var(--border-color)', color: postType === 'ASSIGNMENT' ? 'var(--secondary-color)' : 'var(--text-main)' }}
                  >
                    Assignment
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Midterm project instruction"
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Content</label>
                <textarea
                  className="form-control"
                  rows={4}
                  placeholder="Write description, instructions, or body text..."
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  required
                ></textarea>
              </div>

              {postType === 'ASSIGNMENT' && (
                <div className="form-group" style={{ maxWidth: '300px' }}>
                  <label>Due Date & Time</label>
                  <input
                    type="datetime-local"
                    className="form-control"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    required
                  />
                </div>
              )}

              {/* Attachment files */}
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Attachments</label>

                {uploadedAttachments.length > 0 && (
                  <div className="attachment-list" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                    {uploadedAttachments.map((file, idx) => (
                      <div key={idx} className="attachment-item glass" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <FileText size={18} color="var(--primary-color)" />
                          <div>
                            <span style={{ display: 'block', fontSize: '0.9rem', fontWeight: 500 }}>{file.name}</span>
                            <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{formatFileSize(file.size)}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}
                          onClick={() => removeAttachment(idx)}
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
                    disabled={uploadingFiles}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: 'fit-content' }}
                  >
                    <Upload size={16} /> {uploadingFiles ? 'Uploading...' : 'Attach Files'}
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    multiple
                    style={{ display: 'none' }}
                    onChange={handleFileUpload}
                  />
                  {uploadingFiles && <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Uploading attachments to cloud...</span>}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setIsCreatingPost(false);
                    setUploadedAttachments([]);
                  }}
                  style={{ width: 'auto' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ width: 'auto', padding: '0.5rem 1.5rem' }}
                >
                  Post
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Posts Stream */}
      <div className="posts-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {posts.length === 0 ? (
          <div className="card glass" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <MessageSquare size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
            <h3>No posts yet</h3>
            <p>Welcome to the class! Announcements and assignments will appear here.</p>
          </div>
        ) : (
          posts.map((post) => (
            <div key={post.id} className="card glass post-card" style={{ padding: '1.5rem', borderRadius: '16px' }}>
              <div className="flex-between" style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: post.type === 'ASSIGNMENT' ? 'rgba(236, 72, 153, 0.1)' : 'rgba(99, 102, 241, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: post.type === 'ASSIGNMENT' ? 'var(--secondary-color)' : 'var(--primary-color)', fontWeight: 'bold' }}>
                    {post.author.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>{post.author.name}</h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {new Date(post.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })}
                    </span>
                  </div>
                </div>
                {post.type === 'ASSIGNMENT' ? (
                  <span className="badge" style={{ background: 'rgba(236, 72, 153, 0.15)', color: 'var(--secondary-color)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Calendar size={12} /> Assignment
                  </span>
                ) : (
                  <span className="badge" style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary-color)' }}>
                    Announcement
                  </span>
                )}

                {(isTeacher || post.author.id === user?.id) && (
                  <div style={{ position: 'relative', marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
                    <button
                      className="btn-icon"
                      style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.25rem' }}
                      onClick={() => setActiveDropdownId(activeDropdownId === post.id ? null : post.id)}
                    >
                      <MoreVertical size={20} />
                    </button>
                    {activeDropdownId === post.id && (
                      <div className="glass dropdown-menu" style={{ position: 'absolute', top: '100%', right: 0, marginTop: '0.5rem', borderRadius: '8px', border: '1px solid var(--border-color)', minWidth: '150px', zIndex: 10, padding: '0.5rem 0' }}>
                        <button
                          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%', padding: '0.5rem 1rem', background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer', textAlign: 'left', fontSize: '0.9rem' }}
                          onClick={() => handleEditPostClick(post)}
                        >
                          <Edit size={16} /> Edit
                        </button>
                        <button
                          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%', padding: '0.5rem 1rem', background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', textAlign: 'left', fontSize: '0.9rem' }}
                          onClick={() => handleDeletePost(post.id)}
                        >
                          <Trash2 size={16} /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.75rem' }}>{post.title}</h3>
              <p style={{ whiteSpace: 'pre-wrap', color: 'var(--text-main)', marginBottom: '1.25rem', fontSize: '0.95rem', lineHeight: '1.6' }}>
                {post.content}
              </p>

              {/* Due Date for Assignments */}
              {post.type === 'ASSIGNMENT' && post.dueDate && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#f43f5e', fontSize: '0.9rem', fontWeight: 500, marginBottom: '1.25rem', padding: '0.5rem 0.75rem', background: 'rgba(244, 63, 94, 0.1)', borderRadius: '8px', width: 'fit-content' }}>
                  <Clock size={16} /> Due Date: {new Date(post.dueDate).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                </div>
              )}

              {/* Attachments */}
              {post.attachments && post.attachments.length > 0 && (
                <div style={{ marginBottom: '1.5rem' }}>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: 500 }}>Attachments ({post.attachments.length})</p>
                  <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.75rem' }}>
                    {post.attachments.map((file, fileIdx) => (
                      <a
                        key={fileIdx}
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="glass"
                        style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', borderRadius: '10px', border: '1px solid var(--border-color)', transition: 'all 0.2s' }}
                        onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                        onMouseLeave={(e) => e.currentTarget.style.transform = 'none'}
                      >
                        <File size={20} color="var(--primary-color)" />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <span style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</span>
                          <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{formatFileSize(file.size)}</span>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Comments Display */}
              {post.comments && post.comments.length > 0 && (
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '1rem' }}>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem', fontWeight: 500 }}>Comments ({post.comments.length})</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {post.comments.map((comment) => (
                      <div key={comment.id} style={{ display: 'flex', gap: '0.75rem', padding: '0.5rem', borderRadius: '8px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 'bold' }}>
                          {comment.author.name.charAt(0).toUpperCase()}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{comment.author.name}</span>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                              {new Date(comment.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>{comment.content}</p>
                        </div>
                        {(isTeacher || comment.author.id === user?.id) && (
                          <button
                            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', opacity: 0.7 }}
                            onClick={() => handleDeleteComment(post.id, comment.id)}
                            title="Delete comment"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Edit Post Modal */}
      {editingPost && (
        <div className="modal-overlay">
          <div className="modal-content glass" style={{ maxWidth: '600px', borderRadius: '16px' }}>
            <button className="modal-close" onClick={() => setEditingPost(null)}>
              <X size={20} />
            </button>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 600, marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Edit color="var(--primary-color)" /> Edit {editingPost.type === 'ASSIGNMENT' ? 'Assignment' : 'Announcement'}
            </h3>

            <form onSubmit={handleSaveEditPost}>
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  className="form-control"
                  value={editPostTitle}
                  onChange={(e) => setEditPostTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Content</label>
                <textarea
                  className="form-control"
                  rows={5}
                  value={editPostContent}
                  onChange={(e) => setEditPostContent(e.target.value)}
                  required
                ></textarea>
              </div>

              {editingPost.type === 'ASSIGNMENT' && (
                <div className="form-group" style={{ maxWidth: '300px' }}>
                  <label>Due Date & Time</label>
                  <input
                    type="datetime-local"
                    className="form-control"
                    value={editPostDueDate}
                    onChange={(e) => setEditPostDueDate(e.target.value)}
                    required
                  />
                </div>
              )}

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem', marginTop: '1.5rem' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setEditingPost(null)}
                  style={{ width: 'auto' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ width: 'auto', padding: '0.5rem 1.5rem' }}
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StreamTab;

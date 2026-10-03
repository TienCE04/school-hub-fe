/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';
import { BookOpen, FileCheck, ChevronUp, ChevronDown, Award, FileText, X, Plus, MoreVertical, Edit, Trash2 } from 'lucide-react';
import type { Post, AssignmentStats, AssignmentStudentDetail, Submission } from '../types';
import api from '../../../services/api';

interface ClassworkTabProps {
  assignments: Post[];
  isTeacher?: boolean;
  classCode?: string;
  fetchClassData?: () => void;
}

const ClassworkTab: React.FC<ClassworkTabProps> = ({ assignments, isTeacher, classCode, fetchClassData }) => {
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<number | null>(null);
  const [selectedAssignmentDetails, setSelectedAssignmentDetails] = useState<{
    stats: AssignmentStats;
    students: AssignmentStudentDetail[];
  } | null>(null);
  const [loadingAssignmentDetails, setLoadingAssignmentDetails] = useState<number | null>(null);
  const [activeDropdownId, setActiveDropdownId] = useState<number | null>(null);

  // Grading modal states
  const [gradingSubmission, setGradingSubmission] = useState<Submission | null>(null);
  const [gradeValue, setGradeValue] = useState<string>('');
  const [feedbackValue, setFeedbackValue] = useState<string>('');
  const [savingGrade, setSavingGrade] = useState(false);

  // Create / Edit Assignment states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Post | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formDueDate, setFormDueDate] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSelectAssignment = async (postId: number) => {
    if (loadingAssignmentDetails === postId) return;

    if (selectedAssignmentId === postId) {
      setSelectedAssignmentId(null);
      setSelectedAssignmentDetails(null);
      return;
    }

    setSelectedAssignmentId(postId);
    setLoadingAssignmentDetails(postId);
    try {
      const res = await api.get(`/assignments/${postId}`);
      setSelectedAssignmentDetails(res.data);
    } catch (err: any) {
      console.error('Error fetching assignment details:', err);
      alert(err.response?.data?.error || 'Failed to load assignment details.');
    } finally {
      setLoadingAssignmentDetails(null);
    }
  };

  const handleOpenGradeModal = (submission: Submission) => {
    setGradingSubmission(submission);
    setGradeValue(submission.grade !== null ? submission.grade.toString() : '');
    setFeedbackValue(submission.feedback || '');
  };

  const handleSaveGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingSubmission || !selectedAssignmentId) return;

    const gradeNum = parseFloat(gradeValue);
    if (isNaN(gradeNum) || gradeNum < 0 || gradeNum > 10) {
      alert('Điểm phải là số từ 0 đến 10.');
      return;
    }

    setSavingGrade(true);
    try {
      await api.post(`/assignments/submissions/${gradingSubmission.id}/grade`, {
        grade: gradeNum,
        feedback: feedbackValue
      });

      // Refresh assignment detail
      const res = await api.get(`/assignments/${selectedAssignmentId}`);
      setSelectedAssignmentDetails(res.data);

      setGradingSubmission(null);
      alert('Đã lưu điểm thành công!');
    } catch (err: any) {
      console.error('Error grading submission:', err);
      alert(err.response?.data?.error || 'Lưu điểm thất bại.');
    } finally {
      setSavingGrade(false);
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // --- Assignment Management ---
  const handleOpenCreateModal = () => {
    setFormTitle('');
    setFormContent('');
    setFormDueDate('');
    setShowCreateModal(true);
  };

  const handleOpenEditModal = (assignment: Post) => {
    setActiveDropdownId(null);
    setEditingAssignment(assignment);
    setFormTitle(assignment.title);
    setFormContent(assignment.content);
    if (assignment.dueDate) {
      const date = new Date(assignment.dueDate);
      const tzOffset = date.getTimezoneOffset() * 60000;
      const localISOTime = new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
      setFormDueDate(localISOTime);
    } else {
      setFormDueDate('');
    }
  };

  const handleDeleteAssignment = async (postId: number) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa bài tập này?")) return;
    try {
      await api.delete(`/classes/posts/${postId}`);
      setActiveDropdownId(null);
      if (selectedAssignmentId === postId) {
        setSelectedAssignmentId(null);
        setSelectedAssignmentDetails(null);
      }
      if (fetchClassData) fetchClassData();
    } catch (err: any) {
      console.error('Error deleting assignment:', err);
      alert(err.response?.data?.message || 'Xóa bài tập thất bại.');
    }
  };

  const handleSaveAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formContent.trim() || !formDueDate) {
      alert("Vui lòng điền đầy đủ các trường yêu cầu, bao gồm cả Hạn nộp.");
      return;
    }

    setIsSaving(true);
    try {
      const payload: any = {
        title: formTitle,
        content: formContent,
        dueDate: new Date(formDueDate).toISOString(),
      };

      if (editingAssignment) {
        // Edit existing assignment
        await api.put(`/classes/posts/${editingAssignment.id}`, payload);
      } else {
        // Create new assignment
        payload.type = 'ASSIGNMENT';
        payload.classCode = classCode;
        await api.post('/classes/posts', payload);
      }

      setShowCreateModal(false);
      setEditingAssignment(null);
      if (fetchClassData) fetchClassData();
    } catch (err: any) {
      console.error('Error saving assignment:', err);
      alert(err.response?.data?.message || 'Lưu bài tập thất bại.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="tab-content">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Bài tập</h3>
          <span className="badge" style={{ background: 'rgba(236, 72, 153, 0.1)', color: 'var(--secondary-color)' }}>
            {assignments.length} Tổng
          </span>
        </div>
        {isTeacher && (
          <button className="btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.4rem', width: 'auto' }} onClick={handleOpenCreateModal}>
            <Plus size={16} /> Tạo Bài Tập
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {assignments.length === 0 ? (
          <div className="card glass" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <BookOpen size={48} style={{ marginBottom: '1rem', opacity: 0.5, margin: '0 auto' }} />
            <h3>Chưa có bài tập nào</h3>
            <p>Bạn chưa tạo bài tập nào.</p>
            {isTeacher && (
              <button className="btn-primary" style={{ marginTop: '1.5rem', width: 'auto' }} onClick={handleOpenCreateModal}>
                Tạo Bài Tập Đầu Tiên
              </button>
            )}
          </div>
        ) : (
          assignments.map((assignment) => {
            const isExpanded = selectedAssignmentId === assignment.id;

            return (
              <div key={assignment.id} className="assignment-item-collapsible glass" style={{ borderRadius: '12px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
                {/* Collapsible Header */}
                <div
                  style={{ display: 'flex', justifyItems: 'center', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 1.5rem', background: isExpanded ? 'rgba(255, 255, 255, 0.02)' : 'transparent', transition: 'background 0.2s' }}
                >
                  <div 
                    onClick={() => handleSelectAssignment(assignment.id)}
                    style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, cursor: 'pointer' }}
                  >
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(236, 72, 153, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--secondary-color)' }}>
                      <FileCheck size={20} />
                    </div>
                    <div>
                      <h4 style={{ fontWeight: 600, fontSize: '1.05rem', margin: 0 }}>{assignment.title}</h4>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.15rem' }}>
                        Đã đăng: {new Date(assignment.createdAt).toLocaleDateString()} &bull;
                        {assignment.dueDate ? ` Hạn nộp: ${new Date(assignment.dueDate).toLocaleString()}` : ' Không có hạn nộp'}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {isTeacher && (
                      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                        <button
                          className="btn-icon"
                          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.25rem' }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveDropdownId(activeDropdownId === assignment.id ? null : assignment.id);
                          }}
                        >
                          <MoreVertical size={20} />
                        </button>
                        {activeDropdownId === assignment.id && (
                          <div className="glass dropdown-menu" style={{ position: 'absolute', top: '100%', right: 0, marginTop: '0.5rem', borderRadius: '8px', border: '1px solid var(--border-color)', minWidth: '150px', zIndex: 10, padding: '0.5rem 0' }}>
                            <button
                              style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%', padding: '0.5rem 1rem', background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer', textAlign: 'left', fontSize: '0.9rem' }}
                              onClick={() => handleOpenEditModal(assignment)}
                            >
                              <Edit size={16} /> Chỉnh sửa
                            </button>
                            <button
                              style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%', padding: '0.5rem 1rem', background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', textAlign: 'left', fontSize: '0.9rem' }}
                              onClick={() => handleDeleteAssignment(assignment.id)}
                            >
                              <Trash2 size={16} /> Xóa
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                    
                    <div onClick={() => handleSelectAssignment(assignment.id)} style={{ cursor: 'pointer', padding: '0.25rem' }}>
                      {loadingAssignmentDetails === assignment.id ? (
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Đang tải...</span>
                      ) : isExpanded ? (
                        <ChevronUp size={20} color="var(--text-muted)" />
                      ) : (
                        <ChevronDown size={20} color="var(--text-muted)" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Collapsible Body */}
                {isExpanded && (
                  <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-color)', background: 'rgba(15, 23, 42, 0.2)' }}>
                    <div style={{ marginBottom: '1.5rem', color: 'var(--text-muted)', fontSize: '0.95rem', whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
                      <h5 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Mô tả:</h5>
                      {assignment.content}
                    </div>

                    {/* Stats Section */}
                    {selectedAssignmentDetails && (
                      <div style={{ marginTop: '1.5rem' }}>
                        <h5 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                          Thống Kê & Trạng Thái Bài Nộp
                        </h5>

                        {/* Summary cards */}
                        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                          <div className="card glass" style={{ padding: '1rem', textAlign: 'center', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                            <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Sĩ số</span>
                            <span style={{ display: 'block', fontSize: '1.75rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
                              {selectedAssignmentDetails.stats.totalStudents}
                            </span>
                          </div>
                          <div className="card glass" style={{ padding: '1rem', textAlign: 'center', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                            <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Đã nộp</span>
                            <span style={{ display: 'block', fontSize: '1.75rem', fontWeight: 'bold', color: '#10b981' }}>
                              {selectedAssignmentDetails.stats.submittedCount}
                            </span>
                          </div>
                          <div className="card glass" style={{ padding: '1rem', textAlign: 'center', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                            <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Nộp muộn</span>
                            <span style={{ display: 'block', fontSize: '1.75rem', fontWeight: 'bold', color: '#f59e0b' }}>
                              {selectedAssignmentDetails.stats.lateCount}
                            </span>
                          </div>
                          <div className="card glass" style={{ padding: '1rem', textAlign: 'center', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                            <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Chưa nộp</span>
                            <span style={{ display: 'block', fontSize: '1.75rem', fontWeight: 'bold', color: '#ef4444' }}>
                              {selectedAssignmentDetails.stats.notSubmittedCount}
                            </span>
                          </div>
                        </div>

                        {/* Submissions list */}
                        <div className="table-container glass" style={{ borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                          <table style={{ width: '100%' }}>
                            <thead>
                              <tr>
                                <th>Sinh viên</th>
                                <th>Trạng thái</th>
                                <th>Điểm</th>
                                <th>Ngày nộp</th>
                                <th style={{ textAlign: 'right' }}>Thao tác</th>
                              </tr>
                            </thead>
                            <tbody>
                              {selectedAssignmentDetails.students.length === 0 ? (
                                <tr>
                                  <td colSpan={5} style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-muted)' }}>Chưa có sinh viên nào trong lớp.</td>
                                </tr>
                              ) : selectedAssignmentDetails.students.map((studentDetail, sIdx) => {
                                const sub = studentDetail.submission;

                                return (
                                  <tr key={sIdx}>
                                    <td style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem' }}>
                                        {studentDetail.student.name.charAt(0).toUpperCase()}
                                      </div>
                                      <div>
                                        <span style={{ display: 'block', fontWeight: 500 }}>{studentDetail.student.name}</span>
                                        <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{studentDetail.student.email}</span>
                                      </div>
                                    </td>
                                    <td>
                                      {!sub ? (
                                        <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>Thiếu</span>
                                      ) : sub.grade !== null ? (
                                        <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>Đã chấm điểm</span>
                                      ) : sub.status === 'LATE' ? (
                                        <span className="badge" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>Nộp muộn</span>
                                      ) : (
                                        <span className="badge" style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary-color)' }}>Đã nộp</span>
                                      )}
                                    </td>
                                    <td>
                                      {sub && sub.grade !== null ? (
                                        <strong style={{ color: 'var(--primary-color)', fontSize: '1rem' }}>{sub.grade} / 10</strong>
                                      ) : (
                                        <span style={{ color: 'var(--text-muted)' }}>--</span>
                                      )}
                                    </td>
                                    <td>
                                      {sub && sub.submittedAt ? (
                                        new Date(sub.submittedAt).toLocaleString()
                                      ) : (
                                        <span style={{ color: 'var(--text-muted)' }}>--</span>
                                      )}
                                    </td>
                                    <td style={{ textAlign: 'right' }}>
                                      {sub && isTeacher ? (
                                        <button
                                          className="btn-secondary"
                                          style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                                          onClick={() => handleOpenGradeModal(sub)}
                                        >
                                          <Award size={14} /> {sub.grade !== null ? 'Chấm lại' : 'Chấm điểm'}
                                        </button>
                                      ) : (
                                        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{sub ? 'Xem xét' : 'Chưa có bài nộp'}</span>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Grading Modal */}
      {gradingSubmission && (
        <div className="modal-overlay">
          <div className="modal-content glass" style={{ maxWidth: '600px', borderRadius: '16px' }}>
            <button className="modal-close" onClick={() => setGradingSubmission(null)}>
              <X size={20} />
            </button>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 600, marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Award color="var(--primary-color)" /> Chấm điểm bài nộp
            </h3>

            {/* Student info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', padding: '0.75rem', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '8px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                {gradingSubmission.student.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <span style={{ display: 'block', fontWeight: 600 }}>{gradingSubmission.student.name}</span>
                <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{gradingSubmission.student.email}</span>
              </div>
            </div>

            {/* Submitted attachments */}
            <div style={{ marginBottom: '1.5rem' }}>
              <h5 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: 500 }}>Tệp đính kèm</h5>
              {gradingSubmission.attachments && gradingSubmission.attachments.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {gradingSubmission.attachments.map((file, fIdx) => (
                    <a
                      key={fIdx}
                      href={file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass"
                      style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)', transition: 'background 0.2s' }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                    >
                      <FileText size={18} color="var(--primary-color)" />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <span style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</span>
                        <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{formatFileSize(file.size)}</span>
                      </div>
                    </a>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>Không có tệp đính kèm nào với bài nộp này.</p>
              )}
            </div>

            {/* Submission Time & Status */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', fontSize: '0.85rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Trạng thái:</span>{' '}
                {gradingSubmission.status === 'LATE' ? (
                  <span style={{ color: '#f59e0b', fontWeight: 600 }}>Nộp muộn</span>
                ) : (
                  <span style={{ color: '#10b981', fontWeight: 600 }}>Đúng hạn</span>
                )}
              </div>
              {gradingSubmission.submittedAt && (
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Ngày nộp:</span>{' '}
                  <span style={{ color: 'var(--text-main)' }}>{new Date(gradingSubmission.submittedAt).toLocaleString()}</span>
                </div>
              )}
            </div>

            <form onSubmit={handleSaveGrade}>
              <div className="form-group">
                <label>Điểm (0.0 đến 10.0)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  className="form-control"
                  placeholder="VD: 8.5"
                  value={gradeValue}
                  onChange={(e) => setGradeValue(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Nhận xét</label>
                <textarea
                  className="form-control"
                  rows={4}
                  placeholder="Viết nhận xét cho sinh viên..."
                  value={feedbackValue}
                  onChange={(e) => setFeedbackValue(e.target.value)}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem', marginTop: '1.5rem' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setGradingSubmission(null)}
                  style={{ width: 'auto' }}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={savingGrade}
                  style={{ width: 'auto', padding: '0.5rem 1.5rem' }}
                >
                  {savingGrade ? 'Đang lưu...' : 'Lưu Điểm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create / Edit Assignment Modal */}
      {(showCreateModal || editingAssignment) && (
        <div className="modal-overlay">
          <div className="modal-content glass" style={{ maxWidth: '600px', borderRadius: '16px' }}>
            <button className="modal-close" onClick={() => { setShowCreateModal(false); setEditingAssignment(null); }}>
              <X size={20} />
            </button>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 600, marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <BookOpen color="var(--primary-color)" /> {editingAssignment ? 'Chỉnh sửa bài tập' : 'Tạo Bài Tập'}
            </h3>

            <form onSubmit={handleSaveAssignment}>
              <div className="form-group">
                <label>Tiêu đề bài tập</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="VD: Bài tập tuần 1"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Mô tả & Hướng dẫn</label>
                <textarea
                  className="form-control"
                  rows={5}
                  placeholder="Viết hướng dẫn chi tiết cho bài tập này..."
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  required
                ></textarea>
              </div>

              <div className="form-group" style={{ maxWidth: '300px' }}>
                <label>Hạn nộp & Thời gian</label>
                <input
                  type="datetime-local"
                  className="form-control"
                  value={formDueDate}
                  onChange={(e) => setFormDueDate(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem', marginTop: '1.5rem' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => { setShowCreateModal(false); setEditingAssignment(null); }}
                  style={{ width: 'auto' }}
                  disabled={isSaving}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={isSaving}
                  style={{ width: 'auto', padding: '0.5rem 1.5rem' }}
                >
                  {isSaving ? 'Đang lưu...' : (editingAssignment ? 'Lưu Thay Đổi' : 'Tạo Bài Tập')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClassworkTab;

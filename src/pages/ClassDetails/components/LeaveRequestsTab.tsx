/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, Image as ImageIcon } from 'lucide-react';
import api from '../../../services/api';
import type { LeaveRequest, LeaveRequestStats } from '../types';

interface LeaveRequestsTabProps {
  classId: string;
}

const LeaveRequestsTab = ({ classId }: LeaveRequestsTabProps) => {
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [stats, setStats] = useState<LeaveRequestStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [reqRes, statsRes] = await Promise.all([
        api.get(`/leave-requests/class/${classId}`),
        api.get(`/leave-requests/statistics/class/${classId}`)
      ]);
      setRequests(reqRes.data || []);
      setStats(statsRes.data || null);
    } catch (error) {
      console.error('Error fetching leave requests:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (classId) fetchData();
  }, [classId]);

  const handleStatusChange = async (id: number, newStatus: 'APPROVED' | 'REJECTED') => {
    try {
      await api.patch(`/leave-requests/${id}/status`, { status: newStatus });
      fetchData(); // Refresh data and stats
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Cập nhật trạng thái thất bại');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
        <p style={{ color: 'var(--text-muted)' }}>Đang tải danh sách xin nghỉ...</p>
      </div>
    );
  }

  return (
    <div className="leave-requests-tab">
      {/* Statistics Cards */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
          <div className="card glass" style={{ padding: '1.5rem', textAlign: 'center', borderRadius: '12px' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Tổng số</p>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.total}</h3>
          </div>
          <div className="card glass" style={{ padding: '1.5rem', textAlign: 'center', borderRadius: '12px' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Chờ duyệt</p>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#eab308' }}>{stats.pending}</h3>
          </div>
          <div className="card glass" style={{ padding: '1.5rem', textAlign: 'center', borderRadius: '12px' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Đã duyệt</p>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#22c55e' }}>{stats.approved}</h3>
          </div>
          <div className="card glass" style={{ padding: '1.5rem', textAlign: 'center', borderRadius: '12px' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Từ chối</p>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#ef4444' }}>{stats.rejected}</h3>
          </div>
        </div>
      )}

      {/* Requests List */}
      <div className="card glass" style={{ borderRadius: '16px', overflow: 'hidden' }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Danh sách xin nghỉ học</h3>
        </div>
        
        {requests.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            Không có đơn xin nghỉ nào.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.02)' }}>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--text-muted)' }}>Học sinh</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--text-muted)' }}>Ngày xin nghỉ</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--text-muted)' }}>Lý do</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--text-muted)' }}>Minh chứng</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--text-muted)' }}>Trạng thái</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--text-muted)', textAlign: 'right' }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {requests.map(req => (
                  <tr key={req.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        {req.student.avatar ? (
                          <img src={req.student.avatar} alt={req.student.name} style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--primary-color)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                            {req.student.name.charAt(0)}
                          </div>
                        )}
                        <div>
                          <p style={{ fontWeight: 500 }}>{req.student.name}</p>
                          {req.student.studentCode && <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{req.student.studentCode}</p>}
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      {new Date(req.date).toLocaleDateString('vi-VN')}
                    </td>
                    <td style={{ padding: '1rem 1.5rem', maxWidth: '200px' }}>
                      <p style={{ overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                        {req.reason}
                      </p>
                    </td>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      {req.evidence ? (
                        <a href={req.evidence} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-color)' }}>
                          <ImageIcon size={16} /> Xem
                        </a>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Không có</span>
                      )}
                    </td>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      {req.status === 'PENDING' && (
                        <span className="badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', background: '#fef08a', color: '#a16207' }}>
                          <Clock size={14} /> Chờ duyệt
                        </span>
                      )}
                      {req.status === 'APPROVED' && (
                        <span className="badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', background: '#bbf7d0', color: '#15803d' }}>
                          <CheckCircle size={14} /> Đã duyệt
                        </span>
                      )}
                      {req.status === 'REJECTED' && (
                        <span className="badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', background: '#fecaca', color: '#b91c1c' }}>
                          <XCircle size={14} /> Từ chối
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                      {req.status === 'PENDING' && (
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                          <button
                            onClick={() => handleStatusChange(req.id, 'APPROVED')}
                            style={{ padding: '0.4rem 0.75rem', borderRadius: '6px', background: '#22c55e', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 500, fontSize: '0.875rem' }}
                          >
                            Duyệt
                          </button>
                          <button
                            onClick={() => handleStatusChange(req.id, 'REJECTED')}
                            style={{ padding: '0.4rem 0.75rem', borderRadius: '6px', background: '#ef4444', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 500, fontSize: '0.875rem' }}
                          >
                            Từ chối
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeaveRequestsTab;

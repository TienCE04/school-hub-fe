import { CheckCircle, Clock, Image as ImageIcon, XCircle } from 'lucide-react';
import type { LeaveRequest } from '../../types/classDetails';

interface LeaveRequestsTableProps {
  requests: LeaveRequest[];
  onStatusChange: (id: number, status: 'APPROVED' | 'REJECTED') => void;
}

const LeaveStatus = ({ status }: { status: LeaveRequest['status'] }) => {
  const config = {
    PENDING: {
      label: 'Chờ duyệt',
      color: '#a16207',
      background: '#fef08a',
      icon: <Clock size={14} />,
    },
    APPROVED: {
      label: 'Đã duyệt',
      color: '#15803d',
      background: '#bbf7d0',
      icon: <CheckCircle size={14} />,
    },
    REJECTED: {
      label: 'Từ chối',
      color: '#b91c1c',
      background: '#fecaca',
      icon: <XCircle size={14} />,
    },
  }[status];

  return (
    <span
      className="badge"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.25rem',
        background: config.background,
        color: config.color,
      }}
    >
      {config.icon} {config.label}
    </span>
  );
};

const HEADINGS = [
  'Học sinh',
  'Ngày xin nghỉ',
  'Lý do',
  'Minh chứng',
  'Trạng thái',
  'Thao tác',
];

const LeaveRequestsTable = ({
  requests,
  onStatusChange,
}: LeaveRequestsTableProps) => (
  <div className="card glass" style={{ borderRadius: '16px', overflow: 'hidden' }}>
    <div
      style={{
        padding: '1.5rem',
        borderBottom: '1px solid var(--border-color)',
      }}
    >
      <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>
        Danh sách xin nghỉ học
      </h3>
    </div>
    {requests.length === 0 ? (
      <div
        style={{
          padding: '2rem',
          textAlign: 'center',
          color: 'var(--text-muted)',
        }}
      >
        Không có đơn xin nghỉ nào.
      </div>
    ) : (
      <div style={{ overflowX: 'auto' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            textAlign: 'left',
          }}
        >
          <thead>
            <tr
              style={{
                borderBottom: '1px solid var(--border-color)',
                background: 'rgba(0,0,0,0.02)',
              }}
            >
              {HEADINGS.map((heading) => (
                <th
                  key={heading}
                  style={{
                    padding: '1rem 1.5rem',
                    fontWeight: 600,
                    color: 'var(--text-muted)',
                  }}
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <tr
                key={request.id}
                style={{ borderBottom: '1px solid var(--border-color)' }}
              >
                <td style={{ padding: '1rem 1.5rem' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                    }}
                  >
                    {request.student.avatar ? (
                      <img
                        src={request.student.avatar}
                        alt={request.student.name}
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          objectFit: 'cover',
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          background: 'var(--primary-color)',
                          color: 'white',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 'bold',
                        }}
                      >
                        {request.student.name.charAt(0)}
                      </div>
                    )}
                    <div>
                      <p style={{ fontWeight: 500 }}>{request.student.name}</p>
                      {request.student.studentCode && (
                        <p
                          style={{
                            fontSize: '0.8rem',
                            color: 'var(--text-muted)',
                          }}
                        >
                          {request.student.studentCode}
                        </p>
                      )}
                    </div>
                  </div>
                </td>
                <td style={{ padding: '1rem 1.5rem' }}>
                  {new Date(request.date).toLocaleDateString('vi-VN')}
                </td>
                <td style={{ padding: '1rem 1.5rem', maxWidth: '200px' }}>
                  <p
                    style={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                    }}
                  >
                    {request.reason}
                  </p>
                </td>
                <td style={{ padding: '1rem 1.5rem' }}>
                  {request.evidence ? (
                    <a
                      href={request.evidence}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        color: 'var(--primary-color)',
                      }}
                    >
                      <ImageIcon size={16} /> Xem
                    </a>
                  ) : (
                    <span
                      style={{
                        color: 'var(--text-muted)',
                        fontSize: '0.875rem',
                      }}
                    >
                      Không có
                    </span>
                  )}
                </td>
                <td style={{ padding: '1rem 1.5rem' }}>
                  <LeaveStatus status={request.status} />
                </td>
                <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                  {request.status === 'PENDING' && (
                    <div
                      style={{
                        display: 'flex',
                        gap: '0.5rem',
                        justifyContent: 'flex-end',
                      }}
                    >
                      <button
                        onClick={() => onStatusChange(request.id, 'APPROVED')}
                        style={{
                          padding: '0.4rem 0.75rem',
                          borderRadius: '6px',
                          background: '#22c55e',
                          color: 'white',
                          border: 'none',
                          cursor: 'pointer',
                        }}
                      >
                        Duyệt
                      </button>
                      <button
                        onClick={() => onStatusChange(request.id, 'REJECTED')}
                        style={{
                          padding: '0.4rem 0.75rem',
                          borderRadius: '6px',
                          background: '#ef4444',
                          color: 'white',
                          border: 'none',
                          cursor: 'pointer',
                        }}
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
);

export default LeaveRequestsTable;

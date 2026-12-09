import type { LeaveRequestStats as LeaveStats } from '../../types/classDetails';

const LeaveRequestStats = ({ stats }: { stats: LeaveStats }) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: '1rem',
      marginBottom: '2rem',
    }}
  >
    {(
      [
        ['Tổng số', stats.total, 'var(--text-main)'],
        ['Chờ duyệt', stats.pending, '#eab308'],
        ['Đã duyệt', stats.approved, '#22c55e'],
        ['Từ chối', stats.rejected, '#ef4444'],
      ] as const
    ).map(([label, value, color]) => (
      <div
        key={label}
        className="card glass"
        style={{ padding: '1.5rem', textAlign: 'center', borderRadius: '12px' }}
      >
        <p
          style={{
            color: 'var(--text-muted)',
            fontSize: '0.875rem',
            marginBottom: '0.5rem',
          }}
        >
          {label}
        </p>
        <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', color }}>
          {value}
        </h3>
      </div>
    ))}
  </div>
);

export default LeaveRequestStats;

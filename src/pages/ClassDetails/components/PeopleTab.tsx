import React from 'react';
import { Users, Check, X } from 'lucide-react';
import type { Member, JoinRequest } from '../types';

interface PeopleTabProps {
  members: Member[];
  joinRequests: JoinRequest[];
  isTeacher: boolean;
  handleJoinRequestAction: (requestId: number, status: 'APPROVED' | 'REJECTED') => void;
}

const PeopleTab: React.FC<PeopleTabProps> = ({ members, joinRequests, isTeacher, handleJoinRequestAction }) => {
  return (
    <div className="tab-content" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Teachers Section */}
      <div className="card glass" style={{ padding: '1.5rem' }}>
        <h4 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--primary-color)', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
          Teachers
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {members.filter(m => m.role === 'TEACHER' || m.role === 'ADMIN').length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No teachers associated with this class yet.</p>
          ) : (
            members.filter(m => m.role === 'TEACHER' || m.role === 'ADMIN').map((teacher) => (
              <div key={teacher.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                  {teacher.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <span style={{ display: 'block', fontWeight: 600 }}>{teacher.name}</span>
                  <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{teacher.email}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Students Section */}
      <div className="card glass" style={{ padding: '1.5rem' }}>
        <div className="flex-between" style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
          <h4 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--primary-color)' }}>
            Classmates
          </h4>
          <span className="badge">
            {members.filter(m => m.role === 'STUDENT').length} Students
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {members.filter(m => m.role === 'STUDENT').length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              <Users size={32} style={{ marginBottom: '0.5rem', opacity: 0.5 }} />
              <p>No students enrolled in this class yet.</p>
            </div>
          ) : (
            members.filter(m => m.role === 'STUDENT').map((student) => (
              <div key={student.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem' }}>
                  {student.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <span style={{ display: 'block', fontWeight: 500 }}>{student.name}</span>
                  <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{student.email}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Join Requests Section (Teachers Only) */}
      {isTeacher && (
        <div className="card glass" style={{ padding: '1.5rem' }}>
          <div className="flex-between" style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
            <h4 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#f59e0b' }}>
              Pending Join Requests
            </h4>
            <span className="badge" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
              {joinRequests.length} Requests
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {joinRequests.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>No pending join requests.</p>
            ) : (
              joinRequests.map((req) => (
                <div key={req.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                      {req.user.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <span style={{ display: 'block', fontWeight: 500 }}>{req.user.name}</span>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{req.user.email}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      className="btn-secondary"
                      onClick={() => handleJoinRequestAction(req.id, 'APPROVED')}
                      style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem', borderColor: '#10b981', color: '#10b981' }}
                    >
                      <Check size={14} /> Approve
                    </button>
                    <button
                      className="btn-secondary"
                      onClick={() => handleJoinRequestAction(req.id, 'REJECTED')}
                      style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem', borderColor: '#ef4444', color: '#ef4444' }}
                    >
                      <X size={14} /> Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PeopleTab;

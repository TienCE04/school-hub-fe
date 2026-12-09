import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Check, X } from 'lucide-react';
import { getApiErrorMessage } from '../../../shared/api/apiError';
import { classDetailsApi } from '../api/classDetailsApi';
import type { JoinRequest, RosterResponse } from '../types/classDetails';

interface PeopleTabProps {
  classCode: string;
  refreshKey: number;
  joinRequests: JoinRequest[];
  isTeacher: boolean;
  handleJoinRequestAction: (
    requestId: number,
    status: 'APPROVED' | 'REJECTED',
  ) => void;
}

const emptyRoster: RosterResponse = {
  teachers: [],
  students: [],
  total: 0,
  page: 1,
  totalPages: 0,
};

const PeopleTab = ({
  classCode,
  refreshKey,
  joinRequests,
  isTeacher,
  handleJoinRequestAction,
}: PeopleTabProps) => {
  const [roster, setRoster] = useState<RosterResponse>(emptyRoster);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [searchVersion, setSearchVersion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchRoster() {
      setLoading(true);
      setError('');
      try {
        const data = await classDetailsApi.getRosterPage(
          classCode,
          page,
          20,
          appliedQuery,
        );
        if (active) setRoster(data);
      } catch (requestError: unknown) {
        if (active) {
          setError(
            getApiErrorMessage(requestError, 'Không thể tải thành viên lớp.'),
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchRoster();
    return () => {
      active = false;
    };
  }, [classCode, page, appliedQuery, refreshKey, searchVersion]);

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    setAppliedQuery(query.trim());
    setPage(1);
    setSearchVersion((current) => current + 1);
  };

  return (
    <div className="tab-content" style={{ display: 'grid', gap: '1.25rem' }}>
      <section className="card glass">
        <div className="flex-between">
          <h3>Giảng viên</h3>
          <span className="badge">{roster.teachers.length}</span>
        </div>
        {roster.teachers.length === 0 ? (
          <p className="member-hint">Lớp chưa có giảng viên.</p>
        ) : (
          <div className="member-list">
            {roster.teachers.map((teacher) => (
              <div className="member-row" key={teacher.id}>
                <div className="member-avatar">
                  {teacher.name.charAt(0).toUpperCase()}
                </div>
                <div className="member-info">
                  <strong>{teacher.name}</strong>
                  <small>{teacher.email}</small>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card glass">
        <div className="flex-between">
          <div>
            <h3>Sinh viên trong lớp</h3>
            <p className="member-hint">
              Tìm theo tên hoặc email; mỗi trang 20 người.
            </p>
          </div>
          <span className="badge">{roster.total} sinh viên</span>
        </div>
        <form className="compact-search" onSubmit={handleSearch}>
          <input
            className="form-control"
            placeholder="Tìm sinh viên..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button className="btn-secondary" type="submit">
            Tìm
          </button>
        </form>
        {error && <p className="error-text">{error}</p>}
        <div className="member-list">
          {loading ? (
            <p className="member-hint">Đang tải...</p>
          ) : roster.students.length === 0 ? (
            <p className="member-hint">Không có sinh viên phù hợp.</p>
          ) : (
            roster.students.map((student) => (
              <div className="member-row" key={student.id}>
                <div className="member-avatar">
                  {student.name.charAt(0).toUpperCase()}
                </div>
                <div className="member-info">
                  <strong>{student.name}</strong>
                  <small>{student.email}</small>
                </div>
              </div>
            ))
          )}
        </div>
        {roster.totalPages > 1 && (
          <div className="member-pager">
            <button
              className="btn-secondary"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
            >
              Trước
            </button>
            <span>
              Trang {page}/{roster.totalPages}
            </span>
            <button
              className="btn-secondary"
              disabled={page >= roster.totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
            >
              Sau
            </button>
          </div>
        )}
      </section>

      {isTeacher && (
        <section className="card glass">
          <div className="flex-between">
            <h3>Yêu cầu tham gia</h3>
            <span className="badge">{joinRequests.length}</span>
          </div>
          {joinRequests.length === 0 ? (
            <p className="member-hint">Không có yêu cầu đang chờ.</p>
          ) : (
            <div className="member-list">
              {joinRequests.map((request) => (
                <div className="member-row" key={request.id}>
                  <div className="member-avatar">
                    {request.user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="member-info">
                    <strong>{request.user.name}</strong>
                    <small>{request.user.email}</small>
                  </div>
                  <button
                    className="btn-secondary"
                    style={{ color: '#15803d' }}
                    onClick={() => handleJoinRequestAction(request.id, 'APPROVED')}
                    aria-label="Duyệt"
                  >
                    <Check size={16} />
                  </button>
                  <button
                    className="btn-secondary"
                    style={{ color: '#dc2626' }}
                    onClick={() => handleJoinRequestAction(request.id, 'REJECTED')}
                    aria-label="Từ chối"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default PeopleTab;

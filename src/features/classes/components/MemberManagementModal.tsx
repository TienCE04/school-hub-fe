import type { FormEvent } from 'react';
import type { AuthUser } from '../../../shared/types/auth';
import type { ClassItem, ClassMember, MemberPageResponse } from '../types';

interface MemberManagementModalProps {
  classItem: ClassItem;
  currentUser: AuthUser | null;
  memberQuery: string;
  appliedQuery: string;
  memberPage: number;
  memberResult: MemberPageResponse;
  memberLoading: boolean;
  memberError: string;
  memberNotice: string;
  studentQuery: string;
  studentCandidates: ClassMember[];
  candidateLoading: boolean;
  candidateSearched: boolean;
  savingMemberId: number | null;
  onClose: () => void;
  onSelfAdd: () => void;
  onMemberSearchChange: (value: string) => void;
  onMemberSearch: (event: FormEvent) => void;
  onMemberPage: (page: number, query: string) => void;
  onStudentSearchChange: (value: string) => void;
  onStudentSearch: (event: FormEvent) => void;
  onMemberChange: (action: 'add' | 'remove', member: ClassMember) => void;
}

const formatRoleLabel = (role: ClassMember['role']) =>
  role === 'TEACHER' ? 'Giảng viên' : role === 'ADMIN' ? 'Admin' : 'Sinh viên';

const MemberManagementModal = ({
  classItem,
  currentUser,
  memberQuery,
  appliedQuery,
  memberPage,
  memberResult,
  memberLoading,
  memberError,
  memberNotice,
  studentQuery,
  studentCandidates,
  candidateLoading,
  candidateSearched,
  savingMemberId,
  onClose,
  onSelfAdd,
  onMemberSearchChange,
  onMemberSearch,
  onMemberPage,
  onStudentSearchChange,
  onStudentSearch,
  onMemberChange,
}: MemberManagementModalProps) => {
  const isSaving = savingMemberId !== null;

  return (
    <div className="modal-overlay">
      <div className="modal-content glass class-members-modal">
        <button
          className="modal-close"
          type="button"
          onClick={onClose}
          aria-label="Đóng"
        >
          ✕
        </button>
        <div className="modal-heading">
          <h3>Thành viên lớp {classItem.name}</h3>
          <p>Tìm nhanh để thêm hoặc xóa sinh viên, mỗi trang chỉ tải 12 thành viên.</p>
        </div>

        {currentUser && (
          <button
            className="btn-secondary"
            type="button"
            disabled={isSaving}
            onClick={onSelfAdd}
          >
            + Tự thêm mình vào lớp
          </button>
        )}
        {memberError && <p className="error-text">{memberError}</p>}
        {memberNotice && (
          <p className="member-hint" role="status">
            {memberNotice}
          </p>
        )}

        <div className="member-management-grid">
          <section className="member-panel">
            <div className="flex-between">
              <h4>Đang trong lớp</h4>
              <span className="badge">{memberResult.total} kết quả</span>
            </div>
            <form className="compact-search" onSubmit={onMemberSearch}>
              <input
                className="form-control"
                placeholder="Tên, email hoặc mã SV"
                value={memberQuery}
                onChange={(event) => onMemberSearchChange(event.target.value)}
              />
              <button className="btn-secondary" type="submit">
                Tìm
              </button>
            </form>
            <div className="member-list">
              {memberLoading ? (
                <p className="member-hint">Đang tải thành viên...</p>
              ) : memberResult.members.length === 0 ? (
                <p className="member-hint">Không có thành viên phù hợp.</p>
              ) : (
                memberResult.members.map((member) => (
                  <div className="member-row" key={member.id}>
                    <div className="member-avatar">
                      {member.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="member-info">
                      <strong>{member.name}</strong>
                      <small>
                        {member.studentCode || member.email} · {formatRoleLabel(member.role)}
                      </small>
                    </div>
                    <button
                      className="btn-secondary"
                      type="button"
                      disabled={isSaving}
                      onClick={() => onMemberChange('remove', member)}
                    >
                      Xóa
                    </button>
                  </div>
                ))
              )}
            </div>
            {memberResult.totalPages > 1 && (
              <div className="member-pager">
                <button
                  className="btn-secondary"
                  disabled={memberPage <= 1 || memberLoading}
                  onClick={() => onMemberPage(memberPage - 1, appliedQuery)}
                >
                  Trước
                </button>
                <span>
                  {memberPage}/{memberResult.totalPages}
                </span>
                <button
                  className="btn-secondary"
                  disabled={memberPage >= memberResult.totalPages || memberLoading}
                  onClick={() => onMemberPage(memberPage + 1, appliedQuery)}
                >
                  Sau
                </button>
              </div>
            )}
          </section>

          <section className="member-panel">
            <h4>Thêm sinh viên</h4>
            <p className="member-hint">
              Tìm theo tên, email hoặc mã sinh viên. Chỉ hiện người chưa ở trong lớp.
            </p>
            <form className="compact-search" onSubmit={onStudentSearch}>
              <input
                className="form-control"
                placeholder="Nhập ít nhất 2 ký tự"
                value={studentQuery}
                onChange={(event) => onStudentSearchChange(event.target.value)}
              />
              <button className="btn-secondary" type="submit">
                Tìm
              </button>
            </form>
            <div className="member-list">
              {candidateLoading ? (
                <p className="member-hint">Đang tìm...</p>
              ) : studentCandidates.length === 0 ? (
                <p className="member-hint">
                  {candidateSearched
                    ? 'Không tìm thấy sinh viên chưa vào lớp.'
                    : 'Nhập từ khóa để tìm sinh viên.'}
                </p>
              ) : (
                studentCandidates.map((student) => (
                  <div className="member-row" key={student.id}>
                    <div className="member-avatar">
                      {student.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="member-info">
                      <strong>{student.name}</strong>
                      <small>{student.studentCode || student.email}</small>
                    </div>
                    <button
                      className="btn-secondary"
                      type="button"
                      disabled={isSaving}
                      onClick={() => onMemberChange('add', student)}
                    >
                      Thêm
                    </button>
                  </div>
                ))
              )}
            </div>
            {studentCandidates.length === 15 && (
              <p className="member-hint">
                Đang hiện 15 kết quả đầu, hãy nhập mã hoặc tên cụ thể hơn.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default MemberManagementModal;

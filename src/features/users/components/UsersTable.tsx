import Pagination from '../../../shared/components/Pagination';
import type { UserItem, UsersResponse } from '../types';

interface UsersTableProps {
  data: UsersResponse;
  loading: boolean;
  error: string;
  currentUserId?: number;
  page: number;
  onEdit: (user: UserItem) => void;
  onReset: (user: UserItem) => void;
  onDelete: (user: UserItem) => void;
  onPageChange: (page: number) => void;
}

const UsersTable = ({
  data,
  loading,
  error,
  currentUserId,
  page,
  onEdit,
  onReset,
  onDelete,
  onPageChange,
}: UsersTableProps) => (
  <div className="card glass">
    {error && <p className="error-text">{error}</p>}
    {loading ? (
      <p>Đang tải...</p>
    ) : (
      <>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Họ tên</th>
                <th>Email</th>
                <th>Vai trò</th>
                <th>Mã SV</th>
                <th>Thông tin SV</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {data.users.map((user) => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <span className="badge">{user.role}</span>
                  </td>
                  <td>{user.studentCode || '-'}</td>
                  <td>
                    {user.role === 'STUDENT' ? (
                      <span>
                        {user.profile?.major || user.profile?.department || '—'}
                        <br />
                        <small>{user.profile?.phone || user.profile?.nameClass || ''}</small>
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>
                    <div className="button-row button-row-wrap">
                      <button className="btn-secondary" onClick={() => onEdit(user)}>
                        Sửa
                      </button>
                      <button className="btn-secondary" onClick={() => onReset(user)}>
                        Đặt lại MK
                      </button>
                      <button
                        className="btn-secondary btn-danger"
                        disabled={user.id === currentUserId}
                        onClick={() => onDelete(user)}
                      >
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {data.users.length === 0 && (
                <tr>
                  <td colSpan={7} className="empty-cell">
                    Không có tài khoản.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          page={page}
          totalPages={data.totalPages}
          onPageChange={onPageChange}
        />
      </>
    )}
  </div>
);

export default UsersTable;

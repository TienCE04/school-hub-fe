import type { Role, StudentProfile } from '../types';

interface UserRoleFieldsProps {
  role: Role;
  lockRole?: boolean;
  studentCode: string;
  profile: StudentProfile;
  onRoleChange: (role: Role) => void;
  onStudentCodeChange: (value: string) => void;
  onProfileChange: (key: keyof StudentProfile, value: string) => void;
}

const UserRoleFields = ({
  role,
  lockRole,
  studentCode,
  profile,
  onRoleChange,
  onStudentCodeChange,
  onProfileChange,
}: UserRoleFieldsProps) => (
  <>
    <div className="form-group">
      <label htmlFor="user-role">Vai trò</label>
      <select
        id="user-role"
        disabled={lockRole}
        className="form-control"
        value={role}
        onChange={(event) => onRoleChange(event.target.value as Role)}
      >
        <option value="STUDENT">Sinh viên</option>
        <option value="TEACHER">Giảng viên</option>
        <option value="ADMIN">Admin</option>
      </select>
    </div>
    {role === 'STUDENT' && (
      <>
        <div className="form-group">
          <label htmlFor="student-code">Mã sinh viên</label>
          <input
            id="student-code"
            className="form-control"
            value={studentCode}
            onChange={(event) => onStudentCodeChange(event.target.value)}
            required
          />
        </div>
        <div className="student-profile-fields">
          <div className="form-group">
            <label>Số điện thoại</label>
            <input
              className="form-control"
              value={profile.phone}
              onChange={(event) => onProfileChange('phone', event.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Ngày sinh</label>
            <input
              type="date"
              className="form-control"
              value={profile.birthDate}
              onChange={(event) => onProfileChange('birthDate', event.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Email cá nhân</label>
            <input
              type="email"
              className="form-control"
              value={profile.emailPersonal}
              onChange={(event) => onProfileChange('emailPersonal', event.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Trường</label>
            <input
              className="form-control"
              value={profile.nameSchool}
              onChange={(event) => onProfileChange('nameSchool', event.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Lớp</label>
            <input
              className="form-control"
              value={profile.nameClass}
              onChange={(event) => onProfileChange('nameClass', event.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Ngành</label>
            <input
              className="form-control"
              value={profile.major}
              onChange={(event) => onProfileChange('major', event.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Khoa</label>
            <input
              className="form-control"
              value={profile.department}
              onChange={(event) => onProfileChange('department', event.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Chức danh</label>
            <input
              className="form-control"
              value={profile.title}
              onChange={(event) => onProfileChange('title', event.target.value)}
            />
          </div>
          <div className="form-group student-profile-story">
            <label>Giới thiệu</label>
            <textarea
              className="form-control"
              rows={2}
              value={profile.story}
              onChange={(event) => onProfileChange('story', event.target.value)}
            />
          </div>
        </div>
      </>
    )}
  </>
);

export default UserRoleFields;

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../utils/apiError';

/* Data-fetch effects intentionally synchronize local state after an API response. */
/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */

type Role = 'ADMIN' | 'TEACHER' | 'STUDENT';

interface Member { id: number; name: string; email: string; role: Role; studentCode?: string | null; }
interface ClassItem { id: number; name: string; description: string | null; code: string; membersCount?: number; members?: Member[]; subject?: { title: string; subjectCode: string } | null; }
interface ClassesResponse { classes: ClassItem[]; total: number; page: number; totalPages: number; }
interface UserResponse { users: Member[]; }
interface MemberPageResponse { members: Member[]; total: number; page: number; totalPages: number; }

const Classes = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'ADMIN';
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [allUsers, setAllUsers] = useState<Member[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassItem | null>(null);
  const [memberClass, setMemberClass] = useState<ClassItem | null>(null);
  const [className, setClassName] = useState('');
  const [classCode, setClassCode] = useState('');
  const [classDescription, setClassDescription] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [memberQuery, setMemberQuery] = useState('');
  const [appliedMemberQuery, setAppliedMemberQuery] = useState('');
  const [memberPage, setMemberPage] = useState(1);
  const [memberResult, setMemberResult] = useState<MemberPageResponse>({ members: [], total: 0, page: 1, totalPages: 0 });
  const [memberLoading, setMemberLoading] = useState(false);
  const [memberError, setMemberError] = useState('');
  const [memberNotice, setMemberNotice] = useState('');
  const [studentQuery, setStudentQuery] = useState('');
  const [studentCandidates, setStudentCandidates] = useState<Member[]>([]);
  const [candidateLoading, setCandidateLoading] = useState(false);
  const [candidateSearched, setCandidateSearched] = useState(false);
  const [savingMemberId, setSavingMemberId] = useState<number | null>(null);

  const fetchClasses = async () => {
    setLoading(true); setError('');
    try {
      if (isAdmin) {
        const response = await api.get<ClassesResponse>('/classes/admin/all', { params: { page, limit: 12, search: search.trim() || undefined } });
        setClasses(response.data.classes || []); setTotal(response.data.total); setTotalPages(response.data.totalPages);
      } else {
        const response = await api.get<ClassItem[]>('/classes');
        setClasses(response.data || []); setTotal(response.data?.length || 0); setTotalPages(1);
      }
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, 'Không thể tải danh sách lớp.'));
    } finally { setLoading(false); }
  };

  useEffect(() => { void fetchClasses(); }, [isAdmin, page]);

  const loadTeachers = async () => {
    try {
      const response = await api.get<UserResponse>('/users', { params: { role: 'TEACHER', limit: 100 } });
      setAllUsers(response.data.users || []);
    } catch (requestError: unknown) {
      window.alert(getApiErrorMessage(requestError, 'Không thể tải danh sách người dùng.'));
    }
  };

  const submitSearch = (event: FormEvent) => { event.preventDefault(); if (page !== 1) setPage(1); else void fetchClasses(); };

  const openCreate = () => { setClassName(''); setClassCode(''); setClassDescription(''); setShowCreate(true); };
  const openEdit = (classItem: ClassItem) => {
    setEditingClass(classItem); setClassName(classItem.name); setClassCode(classItem.code); setClassDescription(classItem.description || '');
    setTeacherId(String(classItem.members?.find((member) => member.role === 'TEACHER')?.id || ''));
    void loadTeachers();
  };

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await api.post('/classes', { name: className.trim(), description: classDescription.trim(), code: classCode.trim() || undefined });
      setShowCreate(false); await fetchClasses();
    } catch (requestError: unknown) { window.alert(getApiErrorMessage(requestError, 'Không thể tạo lớp.')); }
  };

  const handleEdit = async (event: FormEvent) => {
    event.preventDefault(); if (!editingClass) return;
    try {
      await api.put(`/classes/${editingClass.id}`, { name: className.trim(), description: classDescription.trim(), code: classCode.trim(), teacherId: teacherId ? Number(teacherId) : null });
      setEditingClass(null); await fetchClasses();
    } catch (requestError: unknown) { window.alert(getApiErrorMessage(requestError, 'Không thể cập nhật lớp.')); }
  };

  const handleDelete = async (classItem: ClassItem) => {
    if (!window.confirm(`Xóa lớp ${classItem.name}? Dữ liệu bài đăng của lớp sẽ bị dọn dẹp.`)) return;
    try { await api.delete(`/classes/${classItem.id}`); await fetchClasses(); }
    catch (requestError: unknown) { window.alert(getApiErrorMessage(requestError, 'Không thể xóa lớp.')); }
  };

  const fetchMemberPage = async (classId: number, nextPage: number, query: string) => {
    setMemberLoading(true); setMemberError('');
    try {
      const response = await api.get<MemberPageResponse>(`/classes/${classId}/members/manage`, { params: { page: nextPage, limit: 12, search: query || undefined } });
      if (response.data.total > 0 && nextPage > response.data.totalPages) {
        await fetchMemberPage(classId, response.data.totalPages, query);
        return;
      }
      setMemberResult(response.data);
      setMemberPage(nextPage);
    } catch (requestError: unknown) {
      setMemberError(getApiErrorMessage(requestError, 'Không thể tải thành viên lớp.'));
    } finally { setMemberLoading(false); }
  };

  const openMembers = (classItem: ClassItem) => {
    setMemberClass(classItem); setMemberQuery(''); setAppliedMemberQuery(''); setMemberPage(1);
    setMemberResult({ members: [], total: 0, page: 1, totalPages: 0 });
    setStudentQuery(''); setStudentCandidates([]); setCandidateSearched(false); setMemberError(''); setMemberNotice('');
    void fetchMemberPage(classItem.id, 1, '');
  };

  const submitMemberSearch = (event: FormEvent) => {
    event.preventDefault(); if (!memberClass) return;
    const query = memberQuery.trim();
    setAppliedMemberQuery(query);
    void fetchMemberPage(memberClass.id, 1, query);
  };

  const searchStudents = async (event: FormEvent) => {
    event.preventDefault(); if (!memberClass) return;
    const query = studentQuery.trim();
    if (query.length < 2) { setMemberError('Nhập ít nhất 2 ký tự để tìm sinh viên.'); setStudentCandidates([]); setCandidateSearched(false); return; }
    setCandidateLoading(true); setMemberError('');
    try {
      const response = await api.get<UserResponse>(`/classes/${memberClass.id}/members/candidates`, { params: { search: query } });
      setStudentCandidates(response.data.users || []);
      setCandidateSearched(true);
    } catch (requestError: unknown) {
      setMemberError(getApiErrorMessage(requestError, 'Không thể tìm sinh viên.'));
    } finally { setCandidateLoading(false); }
  };

  const changeMember = async (action: 'add' | 'remove', member: Member) => {
    if (!memberClass) return;
    if (action === 'remove' && !window.confirm(`Xóa ${member.name} khỏi lớp ${memberClass.name}?`)) return;
    setSavingMemberId(member.id); setMemberError(''); setMemberNotice('');
    try {
      const response = await api.post<{ addedCount: number }>(`/classes/${memberClass.id}/members/manage`, { action, userId: member.id });
      if (action === 'add') setStudentCandidates((current) => current.filter((item) => item.id !== member.id));
      await Promise.all([fetchMemberPage(memberClass.id, memberPage, appliedMemberQuery), fetchClasses()]);
      if (action === 'add' && member.id === user?.id) setMemberNotice(response.data.addedCount ? 'Đã thêm bạn vào lớp.' : 'Bạn đã là thành viên của lớp.');
    } catch (requestError: unknown) {
      setMemberError(getApiErrorMessage(requestError, 'Không thể cập nhật thành viên.'));
    } finally { setSavingMemberId(null); }
  };

  const closeModals = () => { setShowCreate(false); setEditingClass(null); setMemberClass(null); };
  const teachers = allUsers;

  return <div>
    <div className="flex-between" style={{ marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
      <div><h2>{isAdmin ? 'Quản lý lớp học' : 'Lớp học của tôi'}</h2><p style={{ color: 'var(--text-muted)' }}>{isAdmin ? `${total} lớp trong hệ thống` : `${total} lớp`}</p></div>
      {isAdmin && <button className="btn-primary" style={{ width: 'auto' }} onClick={openCreate}>+ Tạo lớp</button>}
    </div>

    {isAdmin && <div className="card glass" style={{ marginBottom: '1.5rem' }}><form onSubmit={submitSearch} style={{ display: 'flex', gap: '1rem' }}><input className="form-control" placeholder="Tìm theo tên hoặc mã lớp..." value={search} onChange={(event) => setSearch(event.target.value)} /><button className="btn-secondary" type="submit">Tìm kiếm</button></form></div>}
    <div className="card glass">{error && <p className="error-text">{error}</p>}{loading ? <p>Đang tải...</p> : <div className="grid">
      {classes.map((classItem) => <div key={classItem.id} className="card glass" style={{ padding: '1.25rem' }}><h3>{classItem.name}</h3><p>{classItem.description || 'Chưa có mô tả.'}</p><div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}><span className="badge">Mã: {classItem.code}</span>{isAdmin && <span className="badge">{classItem.membersCount || 0} thành viên</span>}</div>
        {isAdmin ? <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}><button className="btn-secondary" onClick={() => navigate(`/classes/${classItem.code}`)}>Xem</button><button className="btn-secondary" onClick={() => openEdit(classItem)}>Sửa</button><button className="btn-secondary" onClick={() => void openMembers(classItem)}>Thành viên</button><button className="btn-secondary" style={{ borderColor: '#ef4444', color: '#ef4444' }} onClick={() => void handleDelete(classItem)}>Xóa</button></div> : <button className="btn-secondary" onClick={() => navigate(`/classes/${classItem.code}`)}>Xem lớp</button>}
      </div>)}
      {classes.length === 0 && <p>Chưa có lớp học.</p>}
    </div>}{isAdmin && totalPages > 1 && <div className="flex-between" style={{ marginTop: '1rem' }}><span>Trang {page}/{totalPages}</span><div style={{ display: 'flex', gap: '0.5rem' }}><button className="btn-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Trước</button><button className="btn-secondary" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Sau</button></div></div>}</div>

    {showCreate && <div className="modal-overlay"><div className="modal-content glass"><button className="modal-close" onClick={closeModals}>✕</button><h3>Tạo lớp mới</h3><form onSubmit={handleCreate}><div className="form-group"><label>Tên lớp</label><input className="form-control" value={className} onChange={(event) => setClassName(event.target.value)} required /></div><div className="form-group"><label>Mã lớp (để trống để tự sinh)</label><input className="form-control" value={classCode} onChange={(event) => setClassCode(event.target.value)} /></div><div className="form-group"><label>Mô tả</label><textarea className="form-control" value={classDescription} onChange={(event) => setClassDescription(event.target.value)} rows={3} /></div><button className="btn-primary" type="submit">Tạo lớp</button></form></div></div>}

    {editingClass && <div className="modal-overlay"><div className="modal-content glass"><button className="modal-close" onClick={closeModals}>✕</button><h3>Sửa lớp</h3><form onSubmit={handleEdit}><div className="form-group"><label>Tên lớp</label><input className="form-control" value={className} onChange={(event) => setClassName(event.target.value)} required /></div><div className="form-group"><label>Mã lớp</label><input className="form-control" value={classCode} onChange={(event) => setClassCode(event.target.value)} required /></div><div className="form-group"><label>Mô tả</label><textarea className="form-control" value={classDescription} onChange={(event) => setClassDescription(event.target.value)} rows={3} /></div><div className="form-group"><label>Giảng viên phụ trách</label><select className="form-control" value={teacherId} onChange={(event) => setTeacherId(event.target.value)}><option value="">Chưa gán</option>{teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.name} ({teacher.email})</option>)}</select></div><button className="btn-primary" type="submit">Lưu thay đổi</button></form></div></div>}

    {memberClass && <div className="modal-overlay"><div className="modal-content glass class-members-modal">
      <button className="modal-close" onClick={closeModals} aria-label="Đóng">✕</button>
      <div className="modal-heading"><h3>Thành viên lớp {memberClass.name}</h3><p>Tìm nhanh để thêm hoặc xóa sinh viên, mỗi trang chỉ tải 12 thành viên.</p></div>
      {user && <button className="btn-secondary" type="button" disabled={savingMemberId !== null} onClick={() => void changeMember('add', user)}>+ Tự thêm mình vào lớp</button>}
      {memberError && <p className="error-text">{memberError}</p>}
      {memberNotice && <p className="member-hint" role="status">{memberNotice}</p>}
      <div className="member-management-grid">
        <section className="member-panel">
          <div className="flex-between"><h4>Đang trong lớp</h4><span className="badge">{memberResult.total} kết quả</span></div>
          <form className="compact-search" onSubmit={submitMemberSearch}><input className="form-control" placeholder="Tên, email hoặc mã SV" value={memberQuery} onChange={(event) => setMemberQuery(event.target.value)} /><button className="btn-secondary" type="submit">Tìm</button></form>
          <div className="member-list">{memberLoading ? <p className="member-hint">Đang tải thành viên...</p> : memberResult.members.length === 0 ? <p className="member-hint">Không có thành viên phù hợp.</p> : memberResult.members.map((member) => <div className="member-row" key={member.id}><div className="member-avatar">{member.name.charAt(0).toUpperCase()}</div><div className="member-info"><strong>{member.name}</strong><small>{member.studentCode || member.email} · {member.role === 'TEACHER' ? 'Giảng viên' : member.role === 'ADMIN' ? 'Admin' : 'Sinh viên'}</small></div><button className="btn-secondary" type="button" disabled={savingMemberId !== null} onClick={() => void changeMember('remove', member)}>Xóa</button></div>)}</div>
          {memberResult.totalPages > 1 && <div className="member-pager"><button className="btn-secondary" disabled={memberPage <= 1 || memberLoading} onClick={() => void fetchMemberPage(memberClass.id, memberPage - 1, appliedMemberQuery)}>Trước</button><span>{memberPage}/{memberResult.totalPages}</span><button className="btn-secondary" disabled={memberPage >= memberResult.totalPages || memberLoading} onClick={() => void fetchMemberPage(memberClass.id, memberPage + 1, appliedMemberQuery)}>Sau</button></div>}
        </section>
        <section className="member-panel">
          <h4>Thêm sinh viên</h4>
          <p className="member-hint">Tìm theo tên, email hoặc mã sinh viên. Chỉ hiện người chưa ở trong lớp.</p>
          <form className="compact-search" onSubmit={(event) => void searchStudents(event)}><input className="form-control" placeholder="Nhập ít nhất 2 ký tự" value={studentQuery} onChange={(event) => { setStudentQuery(event.target.value); setCandidateSearched(false); setStudentCandidates([]); }} /><button className="btn-secondary" type="submit">Tìm</button></form>
          <div className="member-list">{candidateLoading ? <p className="member-hint">Đang tìm...</p> : studentCandidates.length === 0 ? <p className="member-hint">{candidateSearched ? 'Không tìm thấy sinh viên chưa vào lớp.' : 'Nhập từ khóa để tìm sinh viên.'}</p> : studentCandidates.map((student) => <div className="member-row" key={student.id}><div className="member-avatar">{student.name.charAt(0).toUpperCase()}</div><div className="member-info"><strong>{student.name}</strong><small>{student.studentCode || student.email}</small></div><button className="btn-secondary" type="button" disabled={savingMemberId !== null} onClick={() => void changeMember('add', student)}>Thêm</button></div>)}</div>
          {studentCandidates.length === 15 && <p className="member-hint">Đang hiện 15 kết quả đầu, hãy nhập mã hoặc tên cụ thể hơn.</p>}
        </section>
      </div>
    </div></div>}
  </div>;
};

export default Classes;

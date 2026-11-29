/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { loadTeacherDirectory } from '../../services/userDirectory';
import { useAuth } from '../../context/AuthContext';
import { getApiErrorMessage } from '../../utils/apiError';
import ClassCard from './components/ClassCard';
import ClassFormModal from './components/ClassFormModal';
import MemberManagementModal from './components/MemberManagementModal';
import { emptyMemberPage } from './types';
import type { ClassItem, ClassMember, ClassesResponse, MemberPageResponse, UsersResponse } from './types';

const ClassesPage = () => {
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

  const [teachers, setTeachers] = useState<ClassMember[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassItem | null>(null);
  const [memberClass, setMemberClass] = useState<ClassItem | null>(null);
  const [className, setClassName] = useState('');
  const [classCode, setClassCode] = useState('');
  const [classDescription, setClassDescription] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [semesterId, setSemesterId] = useState('');
  const [semesters, setSemesters] = useState<{ id: number; semesterName: string }[]>([]);

  const [memberQuery, setMemberQuery] = useState('');
  const [appliedMemberQuery, setAppliedMemberQuery] = useState('');
  const [memberPage, setMemberPage] = useState(1);
  const [memberResult, setMemberResult] = useState<MemberPageResponse>(emptyMemberPage);
  const [memberLoading, setMemberLoading] = useState(false);
  const [memberError, setMemberError] = useState('');
  const [memberNotice, setMemberNotice] = useState('');
  const [studentQuery, setStudentQuery] = useState('');
  const [studentCandidates, setStudentCandidates] = useState<ClassMember[]>([]);
  const [candidateLoading, setCandidateLoading] = useState(false);
  const [candidateSearched, setCandidateSearched] = useState(false);
  const [savingMemberId, setSavingMemberId] = useState<number | null>(null);

  const fetchClasses = async () => {
    setLoading(true);
    setError('');
    try {
      if (isAdmin) {
        const response = await api.get<ClassesResponse>('/classes/admin/all', {
          params: { page, limit: 12, search: search.trim() || undefined },
        });
        setClasses(response.data.classes || []);
        setTotal(response.data.total);
        setTotalPages(response.data.totalPages);
      } else {
        const response = await api.get<ClassItem[]>('/classes');
        setClasses(response.data || []);
        setTotal(response.data?.length || 0);
        setTotalPages(1);
      }
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, 'Không thể tải danh sách lớp.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void fetchClasses(); }, [isAdmin, page]);
  useEffect(() => {
    void api.get<{ id: number; semesterName: string; startDate: string }[]>('/schedule')
      .then(({ data }) => setSemesters([...data].sort((a, b) => b.startDate.localeCompare(a.startDate))))
      .catch(() => setSemesters([]));
  }, []);

  const loadTeachers = async () => {
    try {
      setTeachers(await loadTeacherDirectory());
    } catch (requestError: unknown) {
      window.alert(getApiErrorMessage(requestError, 'Không thể tải danh sách người dùng.'));
    }
  };

  const openCreate = () => {
    setFormError('');
    setClassName('');
    setClassCode('');
    setClassDescription('');
    setTeacherId('');
    setSemesterId(String(semesters[0]?.id || ''));
    setShowCreate(true);
  };

  const openEdit = (classItem: ClassItem) => {
    setFormError('');
    setEditingClass(classItem);
    setClassName(classItem.name);
    setClassCode(classItem.code);
    setClassDescription(classItem.description || '');
    setTeacherId(String(classItem.members?.find((member) => member.role === 'TEACHER')?.id || ''));
    setSemesterId(String(classItem.semesterId || ''));
    if (isAdmin) void loadTeachers();
  };

  const updateClassForm = (field: 'name' | 'code' | 'description' | 'teacherId' | 'semesterId', value: string) => {
    if (field === 'name') setClassName(value);
    if (field === 'code') setClassCode(value);
    if (field === 'description') setClassDescription(value);
    if (field === 'teacherId') setTeacherId(value);
    if (field === 'semesterId') setSemesterId(value);
  };

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true); setFormError('');
    try {
      await api.post('/classes', {
        name: className.trim(),
        description: classDescription.trim(),
        code: classCode.trim() || undefined,
        semesterId: Number(semesterId),
      });
      setShowCreate(false);
      await fetchClasses();
    } catch (requestError: unknown) {
      setFormError(getApiErrorMessage(requestError, 'Không thể tạo lớp.'));
    } finally { setSaving(false); }
  };

  const handleEdit = async (event: FormEvent) => {
    event.preventDefault();
    if (!editingClass || saving) return;
    setSaving(true); setFormError('');

    try {
      await api.put(`/classes/${editingClass.id}`, {
        name: className.trim(),
        description: classDescription.trim(),
        code: classCode.trim(),
        ...(isAdmin ? { teacherId: teacherId ? Number(teacherId) : null } : {}),
        semesterId: Number(semesterId),
      });
      setEditingClass(null);
      await fetchClasses();
    } catch (requestError: unknown) {
      setFormError(getApiErrorMessage(requestError, 'Không thể cập nhật lớp.'));
    } finally { setSaving(false); }
  };

  const handleDelete = async (classItem: ClassItem) => {
    if (!window.confirm(`Xóa lớp ${classItem.name}? Dữ liệu bài đăng của lớp sẽ bị dọn dẹp.`)) return;

    try {
      await api.delete(`/classes/${classItem.id}`);
      await fetchClasses();
    } catch (requestError: unknown) {
      window.alert(getApiErrorMessage(requestError, 'Không thể xóa lớp.'));
    }
  };

  const fetchMemberPage = async (classId: number, nextPage: number, query: string) => {
    setMemberLoading(true);
    setMemberError('');
    try {
      const response = await api.get<MemberPageResponse>(`/classes/${classId}/members/manage`, {
        params: { page: nextPage, limit: 12, search: query || undefined },
      });

      if (response.data.total > 0 && nextPage > response.data.totalPages) {
        await fetchMemberPage(classId, response.data.totalPages, query);
        return;
      }

      setMemberResult(response.data);
      setMemberPage(nextPage);
    } catch (requestError: unknown) {
      setMemberError(getApiErrorMessage(requestError, 'Không thể tải thành viên lớp.'));
    } finally {
      setMemberLoading(false);
    }
  };

  const openMembers = (classItem: ClassItem) => {
    setMemberClass(classItem);
    setMemberQuery('');
    setAppliedMemberQuery('');
    setMemberPage(1);
    setMemberResult(emptyMemberPage);
    setStudentQuery('');
    setStudentCandidates([]);
    setCandidateSearched(false);
    setMemberError('');
    setMemberNotice('');
    void fetchMemberPage(classItem.id, 1, '');
  };

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    if (page !== 1) setPage(1);
    else void fetchClasses();
  };

  const submitMemberSearch = (event: FormEvent) => {
    event.preventDefault();
    if (!memberClass) return;
    const query = memberQuery.trim();
    setAppliedMemberQuery(query);
    void fetchMemberPage(memberClass.id, 1, query);
  };

  const searchStudents = async (event: FormEvent) => {
    event.preventDefault();
    if (!memberClass) return;
    const query = studentQuery.trim();

    if (query.length < 2) {
      setMemberError('Nhập ít nhất 2 ký tự để tìm sinh viên.');
      setStudentCandidates([]);
      setCandidateSearched(false);
      return;
    }

    setCandidateLoading(true);
    setMemberError('');
    try {
      const response = await api.get<UsersResponse>(`/classes/${memberClass.id}/members/candidates`, { params: { search: query } });
      setStudentCandidates(response.data.users || []);
      setCandidateSearched(true);
    } catch (requestError: unknown) {
      setMemberError(getApiErrorMessage(requestError, 'Không thể tìm sinh viên.'));
    } finally {
      setCandidateLoading(false);
    }
  };

  const changeMember = async (action: 'add' | 'remove', member: ClassMember) => {
    if (!memberClass) return;
    if (action === 'remove' && !window.confirm(`Xóa ${member.name} khỏi lớp ${memberClass.name}?`)) return;

    setSavingMemberId(member.id);
    setMemberError('');
    setMemberNotice('');
    try {
      const response = await api.post<{ addedCount: number }>(`/classes/${memberClass.id}/members/manage`, { action, userId: member.id });
      if (action === 'add') setStudentCandidates((current) => current.filter((item) => item.id !== member.id));
      await Promise.all([fetchMemberPage(memberClass.id, memberPage, appliedMemberQuery), fetchClasses()]);
      if (action === 'add' && member.id === user?.id) {
        setMemberNotice(response.data.addedCount ? 'Đã thêm bạn vào lớp.' : 'Bạn đã là thành viên của lớp.');
      }
    } catch (requestError: unknown) {
      setMemberError(getApiErrorMessage(requestError, 'Không thể cập nhật thành viên.'));
    } finally {
      setSavingMemberId(null);
    }
  };

  const closeModals = () => {
    if (saving || savingMemberId !== null) return;
    setShowCreate(false);
    setEditingClass(null);
    setMemberClass(null);
  };

  return (
    <div>
      <div className="flex-between page-heading">
        <div>
          <h2>{isAdmin ? 'Quản lý lớp học' : 'Lớp học của tôi'}</h2>
          <p>{isAdmin ? `${total} lớp trong hệ thống` : `${total} lớp`}</p>
        </div>
        {isAdmin && <button className="btn-primary btn-fit" onClick={openCreate}>+ Tạo lớp</button>}
      </div>

      {isAdmin && (
        <div className="card glass search-card">
          <form className="toolbar-form" onSubmit={submitSearch}>
            <input className="form-control" placeholder="Tìm theo tên hoặc mã lớp..." value={search} onChange={(event) => setSearch(event.target.value)} />
            <button className="btn-secondary" type="submit">Tìm kiếm</button>
          </form>
        </div>
      )}

      <div className="card glass">
        {error && <p className="error-text">{error}</p>}
        {loading ? <p>Đang tải...</p> : (
          <div className="grid">
            {classes.map((classItem) => (
              <ClassCard
                key={classItem.id}
                classItem={classItem}
                isAdmin={isAdmin}
                onView={(item) => navigate(`/classes/${item.code}`)}
                onEdit={openEdit}
                onManageMembers={openMembers}
                onDelete={(item) => void handleDelete(item)}
              />
            ))}
            {classes.length === 0 && <p>Chưa có lớp học.</p>}
          </div>
        )}
        {isAdmin && totalPages > 1 && (
          <div className="flex-between pagination-row">
            <span>Trang {page}/{totalPages}</span>
            <div className="button-row">
              <button className="btn-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Trước</button>
              <button className="btn-secondary" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Sau</button>
            </div>
          </div>
        )}
      </div>

      {showCreate && (
        <ClassFormModal isAdmin={isAdmin} saving={saving} error={formError} mode="create" className={className} classCode={classCode} description={classDescription} teacherId={teacherId} semesterId={semesterId} semesters={semesters} teachers={teachers} onChange={updateClassForm} onSubmit={handleCreate} onClose={closeModals} />
      )}
      {editingClass && (
        <ClassFormModal isAdmin={isAdmin} saving={saving} error={formError} mode="edit" className={className} classCode={classCode} description={classDescription} teacherId={teacherId} semesterId={semesterId} semesters={semesters} teachers={teachers} onChange={updateClassForm} onSubmit={handleEdit} onClose={closeModals} />
      )}
      {memberClass && (
        <MemberManagementModal
          classItem={memberClass}
          currentUser={user}
          memberQuery={memberQuery}
          appliedQuery={appliedMemberQuery}
          memberPage={memberPage}
          memberResult={memberResult}
          memberLoading={memberLoading}
          memberError={memberError}
          memberNotice={memberNotice}
          studentQuery={studentQuery}
          studentCandidates={studentCandidates}
          candidateLoading={candidateLoading}
          candidateSearched={candidateSearched}
          savingMemberId={savingMemberId}
          onClose={closeModals}
          onSelfAdd={() => user && void changeMember('add', user)}
          onMemberSearchChange={setMemberQuery}
          onMemberSearch={submitMemberSearch}
          onMemberPage={(nextPage, query) => void fetchMemberPage(memberClass.id, nextPage, query)}
          onStudentSearchChange={(value) => { setStudentQuery(value); setCandidateSearched(false); setStudentCandidates([]); }}
          onStudentSearch={(event) => void searchStudents(event)}
          onMemberChange={(action, member) => void changeMember(action, member)}
        />
      )}
    </div>
  );
};

export default ClassesPage;

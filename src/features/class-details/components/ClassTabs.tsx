import type { ClassDetailsTab } from '../hooks/useClassDetails';

interface ClassTabsProps {
  activeTab: ClassDetailsTab;
  isTeacher: boolean;
  onChange: (tab: ClassDetailsTab) => void;
}

const TABS: Array<{
  id: ClassDetailsTab;
  label: string;
  teacherOnly?: boolean;
}> = [
  { id: 'attendance', label: 'Điểm danh', teacherOnly: true },
  { id: 'people', label: 'Thành viên' },
  { id: 'leaveRequests', label: 'Xin nghỉ học', teacherOnly: true },
  { id: 'stream', label: 'Bảng tin' },
];

const ClassTabs = ({ activeTab, isTeacher, onChange }: ClassTabsProps) => (
  <nav className="tabs-container" role="tablist" aria-label="Các mục quản lý lớp">
    {TABS.filter((tab) => !tab.teacherOnly || isTeacher).map((tab) => (
      <button
        key={tab.id}
        className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
        onClick={() => onChange(tab.id)}
        aria-selected={activeTab === tab.id}
        role="tab"
      >
        {tab.label}
      </button>
    ))}
  </nav>
);

export default ClassTabs;

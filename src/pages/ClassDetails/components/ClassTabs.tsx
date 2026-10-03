import type { ClassDetailsTab } from '../hooks/useClassDetails';

interface ClassTabsProps {
  activeTab: ClassDetailsTab;
  isTeacher: boolean;
  onChange: (tab: ClassDetailsTab) => void;
}

const tabs: Array<{ id: ClassDetailsTab; label: string; teacherOnly?: boolean }> = [
  { id: 'stream', label: 'Stream' },
  { id: 'classwork', label: 'Classwork' },
  { id: 'people', label: 'People' },
  { id: 'leaveRequests', label: 'Xin nghỉ học', teacherOnly: true },
];

const ClassTabs = ({ activeTab, isTeacher, onChange }: ClassTabsProps) => (
  <nav className="tabs-container" aria-label="Class sections">
    {tabs.filter((tab) => !tab.teacherOnly || isTeacher).map((tab) => (
      <button key={tab.id} className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`} onClick={() => onChange(tab.id)} aria-selected={activeTab === tab.id} role="tab">
        {tab.label}
      </button>
    ))}
  </nav>
);

export default ClassTabs;

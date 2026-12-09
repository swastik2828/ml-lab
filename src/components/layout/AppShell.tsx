import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Brain,
  CheckCircle2,
  Compass,
  Cpu,
  FlaskConical,
  GitCompare,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Menu,
  PlayCircle,
  TrendingUp,
  X,
} from 'lucide-react';
import { NavSection } from '../../types/syllabus';
import { useProgress } from '../../store/progressStore';
import { SYLLABUS_TOPICS } from '../../data/syllabus';

interface AppShellProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection, topicId?: string) => void;
  children: React.ReactNode;
}

interface NavItem {
  id: NavSection;
  label: string;
  subtitle?: string;
  icon: React.FC<{ className?: string }>;
  badge?: string;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeSection,
  onNavigate,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { state } = useProgress();

  const masteredCount = Object.values(state.topics).filter(
    (t) => t.mastery === 'mastered'
  ).length;
  const totalCount = SYLLABUS_TOPICS.length;
  const pct = Math.round((masteredCount / totalCount) * 100);

  const navItems: { group: string; items: NavItem[] }[] = [
    {
      group: 'Home',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      ],
    },
    {
      group: 'DSE 303 PE-V Syllabus',
      items: [
        { id: 'unit1', label: 'Unit I – ML Fundamentals', subtitle: '9 topics', icon: Compass },
        { id: 'unit2', label: 'Unit II – Regression & LDA', subtitle: '7 topics', icon: TrendingUp },
        { id: 'unit3', label: 'Unit III – Classification', subtitle: '7 topics', icon: Layers },
        { id: 'unit4', label: 'Unit IV – Unsupervised', subtitle: '6 topics', icon: Cpu },
      ],
    },
    {
      group: 'Interactive Labs',
      items: [
        { id: 'playground', label: 'Algorithm Playground', icon: PlayCircle },
        { id: 'comparisons', label: 'Comparison Lab', subtitle: '15 pairs', icon: GitCompare },
      ],
    },
    {
      group: 'Mastery & Active Recall',
      items: [
        { id: 'quizzes', label: 'Practice & Quizzes', icon: FlaskConical },
        { id: 'revision', label: 'Revision Center', icon: Brain },
        { id: 'progress', label: 'My Learning Progress', icon: Award },
      ],
    },
  ];

  const handleClick = (id: NavSection) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-600 via-violet-600 to-cyan-500 flex items-center justify-center text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-slate-900 leading-tight">
                ML Learning Lab
              </h1>
              <p className="text-[11px] font-medium text-slate-500">
                DSE 303 PE-V Simulator
              </p>
            </div>
          </div>
          <button
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mini mastery meter */}
        <div className="mx-4 mt-4 p-3 rounded-xl bg-gradient-to-r from-blue-50 via-violet-50 to-cyan-50 border border-blue-100">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-blue-600" />
              Syllabus Mastery
            </span>
            <span className="text-blue-700">
              {masteredCount}/{totalCount} ({pct}%)
            </span>
          </div>
          <div className="h-2 rounded-full bg-white/90 overflow-hidden border border-blue-100">
            <div
              className="h-full bg-gradient-to-r from-blue-600 via-violet-600 to-cyan-500 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {navItems.map((grp) => (
            <div key={grp.group}>
              <p className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {grp.group}
              </p>
              <div className="space-y-1">
                {grp.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleClick(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-sm font-medium transition-colors ${
                        active
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-white' : 'text-slate-500'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.subtitle && (
                        <span
                          className={`text-[11px] px-1.5 py-0.5 rounded-md shrink-0 ${
                            active
                              ? 'bg-blue-500 text-white'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {item.subtitle}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-violet-500" />
            Based on ML.pdf (18 pp.)
          </span>
          <span className="font-semibold text-amber-600">
            {state.streakDays}d streak
          </span>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-slate-200 px-4 py-3 flex items-center justify-between lg:hidden">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-sm font-bold text-slate-900">ML Learning Lab</span>
          <span className="text-xs font-semibold text-blue-600">{pct}%</span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

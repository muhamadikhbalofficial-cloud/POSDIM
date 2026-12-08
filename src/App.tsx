import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CommandPalette } from './components/CommandPalette';
import { FaqView } from './components/FaqView';
import { GuideView } from './components/GuideView';
import { Header, ViewId } from './components/Header';
import { HomeView } from './components/HomeView';
import { InsightsView, InsightTab } from './components/InsightsView';
import { LandingView } from './components/LandingView';
import { NotesView } from './components/NotesView';
import { StudentView } from './components/StudentView';
import { TeacherDetailView } from './components/TeacherDetailView';
import { ComputedSystemState } from './core/types';

interface BackupItem {
  id: string;
  createdAt: string;
  sizeBytes: number;
}

interface ApiPayload extends ComputedSystemState {
  backups?: BackupItem[];
}

export default function App() {
  const [entered, setEntered] = useState<boolean>(() => {
    try {
      return new URLSearchParams(window.location.search).get('autostart') === '1';
    } catch {
      return false;
    }
  });
  const [activeView, setActiveView] = useState<ViewId>('home');
  const [insightTab, setInsightTab] = useState<InsightTab>('visual');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem('posdim_theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore
    }
    return 'dark';
  });

  const [data, setData] = useState<ApiPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Student view filters
  const [studentSearch, setStudentSearch] = useState('');
  const [studentStatusFilter, setStudentStatusFilter] = useState<'all' | 'RELOKASI' | 'TETAP'>('all');
  const [studentClassFilter, setStudentClassFilter] = useState('');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('posdim_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const fetchState = useCallback(async () => {
    try {
      setErrorMsg(null);
      const res = await fetch('/api/posdim');
      if (!res.ok) throw new Error(`Gagal memuat data (HTTP ${res.status})`);
      const json = (await res.json()) as ApiPayload;
      setData(json);
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal memuat data POSDIM.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchState();
  }, [fetchState]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!entered && e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') {
        e.preventDefault();
        setEntered(true);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        if (!entered) return;
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [entered]);

  const selectedWorkload = useMemo(() => {
    if (!data || !selectedTeacherId) return null;
    return data.workloads.find((w) => w.teacher.id === selectedTeacherId) ?? null;
  }, [data, selectedTeacherId]);

  const openTeacher = (teacherId: string) => {
    setSelectedTeacherId(teacherId);
    setActiveView('detail');
    window.scrollTo({ top: 0 });
  };

  const openStudent = (studentName: string) => {
    setStudentSearch(studentName);
    setStudentStatusFilter('all');
    setStudentClassFilter('');
    setActiveView('students');
    window.scrollTo({ top: 0 });
  };

  const openClass = (classCode: string) => {
    setStudentSearch('');
    setStudentStatusFilter('all');
    setStudentClassFilter(classCode);
    setActiveView('students');
    window.scrollTo({ top: 0 });
  };

  const handleSyncSheets = async () => {
    const res = await fetch('/api/sync-sheets', { method: 'POST' });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Sinkronisasi spreadsheet gagal.');
    setData(json);
  };

  const handleSyncTeacher = async (payload: {
    teacherQuery: string;
    jamDapodik: number | null;
    jamRealAwal: number | null;
    reason: string;
  }) => {
    const res = await fetch('/api/sync-teacher', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Sinkronisasi guru gagal.');
    setData(json);
  };

  const handleCreateBackup = async () => {
    const res = await fetch('/api/backup', { method: 'POST' });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Gagal membuat backup.');
    setData((prev) => (prev ? { ...prev, backups: json.backups } : prev));
  };

  const handleRollback = async (backupId: string) => {
    const res = await fetch('/api/rollback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ backupId }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Rollback gagal.');
    setData(json);
  };

  if (loading && !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--posdim-bg)] text-sm font-semibold text-[var(--posdim-muted)]">
        Memuat sistem POSDIM...
      </div>
    );
  }

  if (errorMsg && !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--posdim-bg)] px-4 text-center">
        <div className="text-sm font-semibold text-[var(--posdim-red)]">{errorMsg}</div>
        <button
          type="button"
          onClick={fetchState}
          className="rounded-lg bg-[var(--posdim-accent)] px-4 py-2 text-xs font-bold text-slate-950"
        >
          Muat Ulang
        </button>
      </div>
    );
  }

  if (!data) return null;

  if (!entered) {
    return (
      <LandingView
        onEnter={() => setEntered(true)}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        summary={data.summary}
      />
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[var(--posdim-bg)] text-[var(--posdim-text)]">
      <Header
        activeView={activeView}
        onNavigate={(v) => {
          setActiveView(v);
          window.scrollTo({ top: 0 });
        }}
        onOpenPalette={() => setPaletteOpen(true)}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onExit={() => setEntered(false)}
      />

      <main className="mx-auto w-full max-w-[1200px] min-w-0 px-4 py-6 sm:px-6 sm:py-8">
        {activeView === 'home' && (
          <HomeView
            state={data}
            onSelectTeacher={openTeacher}
            onOpenFindings={() => {
              setInsightTab('findings');
              setActiveView('insights');
              window.scrollTo({ top: 0 });
            }}
          />
        )}

        {activeView === 'detail' && selectedWorkload && (
          <TeacherDetailView
            workload={selectedWorkload}
            allTeachers={data.store.teachers}
            students={data.store.students}
            onBack={() => setActiveView('home')}
            onSelectTeacher={openTeacher}
          />
        )}

        {activeView === 'students' && (
          <StudentView
            students={data.store.students}
            search={studentSearch}
            onSearchChange={setStudentSearch}
            statusFilter={studentStatusFilter}
            onStatusFilterChange={setStudentStatusFilter}
            classFilter={studentClassFilter}
            onClassFilterChange={setStudentClassFilter}
          />
        )}

        {activeView === 'insights' && (
          <InsightsView
            key={insightTab}
            state={data}
            backups={data.backups ?? []}
            onSelectTeacher={openTeacher}
            onSelectClass={openClass}
            onSyncSheets={handleSyncSheets}
            onSyncTeacher={handleSyncTeacher}
            onCreateBackup={handleCreateBackup}
            onRollback={handleRollback}
            initialTab={insightTab}
          />
        )}

        {activeView === 'guide' && <GuideView />}

        {activeView === 'notes' && (
          <NotesView
            rombelChanges={data.store.rombelChanges}
            subjectHistory={data.store.subjectHistory}
            relocatedCount={data.summary.relocatedStudents}
          />
        )}

        {activeView === 'faq' && <FaqView />}
      </main>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        workloads={data.workloads}
        students={data.store.students}
        onSelectTeacher={openTeacher}
        onSelectStudent={openStudent}
        onSelectClass={openClass}
      />
    </div>
  );
}

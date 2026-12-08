import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ComputedTeacherWorkload, StudentRecord } from '../core/types';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  workloads: ComputedTeacherWorkload[];
  students: StudentRecord[];
  onSelectTeacher: (teacherId: string) => void;
  onSelectStudent: (studentName: string) => void;
  onSelectClass: (classCode: string) => void;
}

interface PaletteItem {
  group: 'Guru' | 'Siswa' | 'Kelas';
  label: string;
  meta: string;
  action: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  workloads,
  students,
  onSelectTeacher,
  onSelectStudent,
  onSelectClass,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLowerCase();
    const match = (s: string) => !q || s.toLowerCase().includes(q);

    const teacherHits: PaletteItem[] = workloads
      .filter(
        (w) =>
          match(w.teacher.nama) ||
          w.teacher.subjects.some((s) => match(s.mapel)) ||
          w.teacher.aliases.some((a) => match(a)),
      )
      .slice(0, 7)
      .map((w) => ({
        group: 'Guru',
        label: w.teacher.nama,
        meta: w.teacher.isBk
          ? `BK · ${w.bkRombelCountReal} rombel Real / ${w.bkRombelCountDapodik} Dapodik`
          : w.teacher.isNoHourSubject
            ? w.teacher.subjects.map((s) => s.mapel).join(', ')
            : `Real ${w.jamRealAwal ?? '–'} · Dapodik ${w.jamDapodik ?? '–'} jam`,
        action: () => onSelectTeacher(w.teacher.id),
      }));

    const studentHits: PaletteItem[] = q
      ? students
          .filter((s) => match(s.nama))
          .slice(0, 8)
          .map((s) => ({
            group: 'Siswa',
            label: s.nama,
            meta: `${s.kelasReal} → ${s.kelasDapodik} (${s.status})`,
            action: () => onSelectStudent(s.nama),
          }))
      : [];

    const allClasses = [
      ...new Set(students.flatMap((s) => [s.kelasReal, s.kelasDapodik]).filter(Boolean)),
    ].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    const classHits: PaletteItem[] = allClasses
      .filter((c) => match(c))
      .slice(0, 6)
      .map((c) => ({
        group: 'Kelas',
        label: c,
        meta: `${students.filter((s) => s.kelasReal === c || s.kelasDapodik === c).length} siswa`,
        action: () => onSelectClass(c),
      }));

    return [...teacherHits, ...studentHits, ...classHits];
  }, [query, workloads, students, onSelectTeacher, onSelectStudent, onSelectClass]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, Math.max(0, items.length - 1)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && items[activeIndex]) {
      e.preventDefault();
      items[activeIndex].action();
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 px-4 pt-[12vh] backdrop-blur-xs"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pencarian cepat POSDIM"
        className="w-full max-w-xl overflow-hidden rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] shadow-2xl"
      >
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Cari nama guru, siswa, mata pelajaran, atau kelas..."
          className="w-full border-b border-[var(--posdim-line)] bg-transparent px-5 py-4 text-sm text-[var(--posdim-text)] placeholder:text-[var(--posdim-muted)] focus:outline-none"
        />

        <div className="max-h-[52vh] overflow-y-auto p-2">
          {items.length === 0 ? (
            <div className="py-10 text-center text-sm text-[var(--posdim-muted)]">
              Tidak ada hasil yang cocok.
            </div>
          ) : (
            items.map((item, idx) => {
              const showHeader = idx === 0 || items[idx - 1].group !== item.group;
              return (
                <React.Fragment key={`${item.group}-${item.label}-${idx}`}>
                  {showHeader && (
                    <div className="px-3 pt-2.5 pb-1 text-xs font-bold text-[var(--posdim-muted)]">
                      {item.group}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      item.action();
                      onClose();
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                      idx === activeIndex
                        ? 'bg-[var(--posdim-accent-soft)] text-[var(--posdim-text)]'
                        : 'hover:bg-[var(--posdim-surface-alt)]'
                    }`}
                  >
                    <span className="font-semibold truncate">{item.label}</span>
                    <span className="text-xs text-[var(--posdim-muted)] whitespace-nowrap shrink-0 tabular-nums">
                      {item.meta}
                    </span>
                  </button>
                </React.Fragment>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--posdim-line)] px-4 py-2 text-xs text-[var(--posdim-muted)]">
          <span>Gunakan panah atas/bawah untuk memilih, Enter untuk membuka</span>
          <span>Esc untuk tutup</span>
        </div>
      </div>
    </div>
  );
};

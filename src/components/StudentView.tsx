import React, { useMemo } from 'react';
import { Search } from 'lucide-react';
import { StudentRecord } from '../core/types';

interface StudentViewProps {
  students: StudentRecord[];
  search: string;
  onSearchChange: (v: string) => void;
  statusFilter: 'all' | 'RELOKASI' | 'TETAP';
  onStatusFilterChange: (v: 'all' | 'RELOKASI' | 'TETAP') => void;
  classFilter: string;
  onClassFilterChange: (v: string) => void;
}

export const StudentView: React.FC<StudentViewProps> = ({
  students,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  classFilter,
  onClassFilterChange,
}) => {
  const allClasses = useMemo(
    () =>
      [...new Set(students.flatMap((s) => [s.kelasReal, s.kelasDapodik]).filter(Boolean))].sort(
        (a, b) => a.localeCompare(b, undefined, { numeric: true }),
      ),
    [students],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students
      .filter((s) => {
        if (q && !s.nama.toLowerCase().includes(q)) return false;
        if (statusFilter !== 'all' && s.status !== statusFilter) return false;
        if (classFilter && s.kelasReal !== classFilter && s.kelasDapodik !== classFilter) {
          return false;
        }
        return true;
      })
      .sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
  }, [students, search, statusFilter, classFilter]);

  const relocatedTotal = useMemo(
    () => students.filter((s) => s.status === 'RELOKASI').length,
    [students],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Posisi Siswa (Data Real vs Dapodik)</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--posdim-muted)]">
          Pantau pergerakan rombongan belajar siswa hasil restrukturisasi Dapodik. Siswa berstatus{' '}
          <strong>RELOKASI</strong> memiliki kelas absensi nyata (Real) yang berbeda dengan kelas
          tercatat pada Dapodik.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-4">
          <div className="font-mono-num text-2xl font-bold text-[var(--posdim-sky)]">
            {students.length}
          </div>
          <div className="mt-1 text-xs font-medium text-[var(--posdim-muted)]">Total siswa</div>
        </div>
        <div className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-4">
          <div className="font-mono-num text-2xl font-bold text-[var(--posdim-accent)]">
            {relocatedTotal}
          </div>
          <div className="mt-1 text-xs font-medium text-[var(--posdim-muted)]">Siswa relokasi</div>
        </div>
        <div className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-4">
          <div className="font-mono-num text-2xl font-bold text-[var(--posdim-green)]">
            {students.length - relocatedTotal}
          </div>
          <div className="mt-1 text-xs font-medium text-[var(--posdim-muted)]">Siswa tetap</div>
        </div>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--posdim-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Cari nama siswa"
            placeholder="Cari nama siswa..."
            className="w-full rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface)] py-2.5 pl-10 pr-4 text-sm text-[var(--posdim-text)] placeholder:text-[var(--posdim-muted)] focus:border-[var(--posdim-accent)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ['all', 'Semua Siswa'],
              ['RELOKASI', 'Hanya Relokasi'],
              ['TETAP', 'Siswa Tetap'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => onStatusFilterChange(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                statusFilter === key
                  ? 'bg-[var(--posdim-text)] text-[var(--posdim-bg)]'
                  : 'border border-[var(--posdim-line)] bg-[var(--posdim-surface)] text-[var(--posdim-muted)] hover:text-[var(--posdim-text)]'
              }`}
            >
              {label}
            </button>
          ))}

          <select
            value={classFilter}
            onChange={(e) => onClassFilterChange(e.target.value)}
            aria-label="Filter kelas siswa"
            className="rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--posdim-text)] focus:border-[var(--posdim-accent)] focus:outline-none"
          >
            <option value="">Semua Kelas</option>
            {allClasses.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)]">
        <div className="flex items-center justify-between border-b border-[var(--posdim-line)] px-4 py-3 text-xs font-semibold text-[var(--posdim-muted)]">
          <span>Daftar Posisi Siswa</span>
          <span className="font-mono-num">{filtered.length} siswa ditampilkan</span>
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-[var(--posdim-muted)]">
            Tidak ada siswa yang cocok dengan kriteria pencarian.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] text-xs text-[var(--posdim-muted)]">
                  <th className="px-4 py-3 w-14">NO</th>
                  <th className="px-4 py-3">NAMA SISWA</th>
                  <th className="px-4 py-3">KELAS REAL (ABSENSI)</th>
                  <th className="px-4 py-3">KELAS DAPODIK</th>
                  <th className="px-4 py-3">STATUS</th>
                  <th className="px-4 py-3">KETERANGAN</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, idx) => (
                  <tr
                    key={s.id}
                    className={`border-b border-[var(--posdim-line)] last:border-0 hover:bg-[var(--posdim-surface-alt)]/60 ${
                      s.status === 'RELOKASI' ? 'bg-[var(--posdim-accent-soft)]/60' : ''
                    }`}
                  >
                    <td className="px-4 py-2.5 font-mono-num text-xs text-[var(--posdim-muted)]">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-2.5 font-semibold">{s.nama}</td>
                    <td className="px-4 py-2.5 font-mono-num text-xs">{s.kelasReal}</td>
                    <td className="px-4 py-2.5 font-mono-num text-xs font-bold">
                      {s.kelasDapodik}
                    </td>
                    <td
                      className={`px-4 py-2.5 text-xs font-bold ${
                        s.status === 'RELOKASI'
                          ? 'text-[var(--posdim-accent)]'
                          : 'text-[var(--posdim-green)]'
                      }`}
                    >
                      {s.status}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-[var(--posdim-muted)]">
                      {s.keterangan}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

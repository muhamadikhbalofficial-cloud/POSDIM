import React, { useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { ComputedSystemState, ComputedTeacherWorkload } from '../core/types';

interface HomeViewProps {
  state: ComputedSystemState;
  onSelectTeacher: (teacherId: string) => void;
  onOpenFindings: () => void;
}

type TeacherFilter = 'all' | 'selisih' | 'identik' | 'bk' | 'verifikasi';

const KEPMENDIKDASMEN_SLIDES = [
  {
    code: 'Pasal Ekuivalensi',
    title: 'Pemenuhan Beban Kerja 24 Jam Tatap Muka',
    body: 'Guru bersertifikasi wajib memenuhi beban kerja paling sedikit 24 jam tatap muka per minggu atau ekuivalennya agar SKTP / Info GTK berstatus valid.',
  },
  {
    code: 'Layanan BK',
    title: 'Ketentuan Khusus Guru Bimbingan Konseling (BK)',
    body: 'Beban kerja Guru BK dihitung berdasarkan rombongan belajar yang dibimbing dengan ketentuan minimal 5 rombel setara 24 jam ekuivalen (1 rombel = 4,8 jam proporsional).',
  },
  {
    code: 'Tugas Tambahan',
    title: 'Ekuivalensi Tugas Tambahan Manajerial & Pendukung',
    body: 'Wakil Kepala Sekolah, Kepala Perpustakaan, dan Kepala Laboratorium memiliki ekuivalensi 12 jam, sedangkan Wali Kelas dan Pembina Ekstrakurikuler masing-masing 2 jam.',
  },
  {
    code: 'Sinkronisasi POSDIM',
    title: 'Pemisahan Data Real (Absensi) dan Data Dapodik',
    body: 'Penyesuaian rombongan belajar dan peminjaman jam antar guru dilakukan secara terhubung di POSDIM sehingga setiap perbedaan antara jam Real dan Dapodik dapat ditelusuri.',
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  state,
  onSelectTeacher,
  onOpenFindings,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<TeacherFilter>('all');
  const [slideIdx, setSlideIdx] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);

  const hour = new Date().getHours();
  const greeting =
    hour < 11
      ? 'Selamat Pagi'
      : hour < 15
        ? 'Selamat Siang'
        : hour < 18
          ? 'Selamat Sore'
          : 'Selamat Malam';

  const filteredTeachers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.workloads.filter((w) => {
      const matchesQuery =
        !q ||
        w.teacher.nama.toLowerCase().includes(q) ||
        w.teacher.subjects.some((s) => s.mapel.toLowerCase().includes(q)) ||
        w.teacher.aliases.some((a) => a.toLowerCase().includes(q));

      if (!matchesQuery) return false;

      if (filter === 'selisih') {
        return w.selisihDapodikReal !== null && w.selisihDapodikReal !== 0;
      }
      if (filter === 'identik') {
        return w.selisihDapodikReal === 0;
      }
      if (filter === 'bk') {
        return Boolean(w.teacher.isBk);
      }
      if (filter === 'verifikasi') {
        return (
          w.verificationStatus === 'perlu_verifikasi' ||
          w.verificationStatus === 'belum_memenuhi_ekuivalensi' ||
          w.findings.some((f) => f.severity === 'confirmation_needed')
        );
      }
      return true;
    });
  }, [state.workloads, query, filter]);

  const maxHours = useMemo(
    () =>
      Math.max(
        1,
        ...state.workloads.map((w) => Math.max(w.jamRealAwal ?? 0, w.jamDapodik ?? 0)),
      ),
    [state.workloads],
  );

  const slide = KEPMENDIKDASMEN_SLIDES[slideIdx];

  const getPrimaryStatusLabel = (w: ComputedTeacherWorkload) => {
    if (w.teacher.isNoHourSubject) return { text: 'Tanpa keterangan jam', tone: 'text-[var(--posdim-muted)]' };
    if (w.teacher.isBk) {
      return w.bkRombelCountDapodik >= 5
        ? { text: 'Memenuhi ekuivalensi 24 jam', tone: 'text-[var(--posdim-green)]' }
        : { text: 'Belum memenuhi ekuivalensi (Catatan Khusus)', tone: 'text-[var(--posdim-accent)]' };
    }
    if (w.findings.some((f) => f.severity === 'confirmation_needed') || w.jamDapodik === null) {
      return { text: 'Memerlukan verifikasi', tone: 'text-[var(--posdim-accent)]' };
    }
    if (w.selisihDapodikReal === 0) {
      return { text: 'Identik dengan Jam Real', tone: 'text-[var(--posdim-green)]' };
    }
    const diff = w.selisihDapodikReal ?? 0;
    return {
      text: `Terdapat selisih (${diff > 0 ? '+' : ''}${diff} jam)`,
      tone: 'text-[var(--posdim-accent)]',
    };
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <section className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl space-y-2">
            <h1 className="text-xl font-bold sm:text-2xl">
              {greeting}, selamat datang di POSDIM
            </h1>
            <p className="text-sm leading-relaxed text-[var(--posdim-muted)]">
              Sistem informasi terintegrasi SMAS Angkasa 1 Halim Perdanakusuma untuk memeriksa Jam
              Dapodik, Jam Real, transaksi peminjaman dan penerimaan jam, tugas tambahan, serta
              daftar siswa terkini hasil restrukturisasi rombongan belajar.
            </p>
          </div>
          {state.summary.totalFindings > 0 && (
            <button
              type="button"
              onClick={onOpenFindings}
              className="self-start rounded-lg border border-[var(--posdim-accent)]/40 bg-[var(--posdim-accent-soft)] px-4 py-2 text-xs font-bold text-[var(--posdim-text)] hover:border-[var(--posdim-accent)] whitespace-nowrap shrink-0 transition-colors"
            >
              Lihat {state.summary.totalFindings} Temuan Rekonsiliasi
            </button>
          )}
        </div>
      </section>

      {/* KPI Strip */}
      <section aria-label="Ringkasan statistik" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-4">
          <div className="font-mono-num text-2xl font-bold">{state.summary.totalTeachers}</div>
          <div className="mt-1 text-xs font-medium text-[var(--posdim-muted)]">Guru terdata</div>
        </div>
        <div className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-4">
          <div className="font-mono-num text-2xl font-bold text-[var(--posdim-sky)]">
            {state.summary.totalStudents}
          </div>
          <div className="mt-1 text-xs font-medium text-[var(--posdim-muted)]">Siswa terdata</div>
        </div>
        <div className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-4">
          <div className="font-mono-num text-2xl font-bold text-[var(--posdim-accent)]">
            {state.summary.relocatedStudents}
          </div>
          <div className="mt-1 text-xs font-medium text-[var(--posdim-muted)]">Siswa relokasi</div>
        </div>
        <div className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-4">
          <div className="font-mono-num text-2xl font-bold text-[var(--posdim-green)]">
            {state.summary.activeTransactions}
          </div>
          <div className="mt-1 text-xs font-medium text-[var(--posdim-muted)]">Transaksi aktif</div>
        </div>
        <div className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-4">
          <div className="font-mono-num text-2xl font-bold text-[var(--posdim-accent)]">
            {state.summary.teachersWithGap}
          </div>
          <div className="mt-1 text-xs font-medium text-[var(--posdim-muted)]">Guru ada selisih</div>
        </div>
        <div className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-4">
          <div className="font-mono-num text-2xl font-bold text-[var(--posdim-green)]">
            {state.summary.teachersIdentical}
          </div>
          <div className="mt-1 text-xs font-medium text-[var(--posdim-muted)]">Jam Real = Dapodik</div>
        </div>
      </section>

      {/* Info Kepmendikdasmen Summary Panel */}
      <section className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[var(--posdim-accent)]">
              Info Kepmendikdasmen No. 14 Tahun 2026 · {slide.code}
            </div>
            <h2 className="mt-0.5 text-base font-bold">{slide.title}</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setSlideIdx(
                  (i) => (i - 1 + KEPMENDIKDASMEN_SLIDES.length) % KEPMENDIKDASMEN_SLIDES.length,
                )
              }
              aria-label="Info sebelumnya"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] hover:border-[var(--posdim-accent)]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-mono-num text-xs text-[var(--posdim-muted)]">
              {slideIdx + 1} / {KEPMENDIKDASMEN_SLIDES.length}
            </span>
            <button
              type="button"
              onClick={() => setSlideIdx((i) => (i + 1) % KEPMENDIKDASMEN_SLIDES.length)}
              aria-label="Info berikutnya"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] hover:border-[var(--posdim-accent)]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--posdim-muted)]">{slide.body}</p>
      </section>

      {/* Teacher Directory */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">Direktori Guru</h2>
          <span className="font-mono-num text-xs font-semibold text-[var(--posdim-muted)]">
            Menampilkan {filteredTeachers.length} dari {state.workloads.length} guru
          </span>
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--posdim-muted)]" />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Cari nama guru atau mata pelajaran"
              placeholder="Ketik nama guru atau mata pelajaran..."
              className="w-full rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface)] py-2.5 pl-10 pr-4 text-sm text-[var(--posdim-text)] placeholder:text-[var(--posdim-muted)] focus:border-[var(--posdim-accent)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter status guru">
            {(
              [
                ['all', 'Semua Guru'],
                ['selisih', 'Ada Selisih'],
                ['identik', 'Jam Sama'],
                ['bk', 'Guru BK'],
                ['verifikasi', 'Perlu Verifikasi'],
              ] as Array<[TeacherFilter, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  filter === key
                    ? 'bg-[var(--posdim-text)] text-[var(--posdim-bg)]'
                    : 'border border-[var(--posdim-line)] bg-[var(--posdim-surface)] text-[var(--posdim-muted)] hover:text-[var(--posdim-text)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filteredTeachers.length === 0 ? (
          <div className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] py-12 text-center text-sm text-[var(--posdim-muted)]">
            Tidak ada guru yang cocok dengan pencarian atau filter.
          </div>
        ) : (
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTeachers.map((w) => {
              const status = getPrimaryStatusLabel(w);
              const subjectsLine = w.teacher.subjects.map((s) => s.mapel).join(' + ');
              const initials = w.teacher.nama
                .split(',')[0]
                .split(' ')
                .filter(Boolean)
                .slice(0, 2)
                .map((p) => p[0])
                .join('')
                .toUpperCase();

              return (
                <button
                  key={w.teacher.id}
                  type="button"
                  onClick={() => onSelectTeacher(w.teacher.id)}
                  className="group flex flex-col justify-between rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-4 text-left hover:border-[var(--posdim-accent)] transition-colors"
                >
                  <div>
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--posdim-surface-alt)] text-xs font-bold text-[var(--posdim-accent)]">
                        {initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-bold text-[var(--posdim-text)] group-hover:text-[var(--posdim-accent)] transition-colors">
                          {w.teacher.nama}
                        </div>
                        <div className="mt-0.5 text-xs text-[var(--posdim-muted)] truncate">
                          {subjectsLine}
                        </div>
                      </div>
                    </div>

                    {w.teacher.isBk ? (
                      <div className="mt-4 flex items-center justify-between border-t border-[var(--posdim-line)] pt-3 text-xs tabular-nums">
                        <span className="text-[var(--posdim-muted)]">
                          Rombel Real: <strong className="text-[var(--posdim-text)]">{w.bkRombelCountReal}</strong> · Dapodik:{' '}
                          <strong className="text-[var(--posdim-text)]">{w.bkRombelCountDapodik}</strong>
                        </span>
                        <span className="font-mono-num font-bold text-[var(--posdim-sky)]">
                          {w.ekuivalensiBkJam} jam ekv.
                        </span>
                      </div>
                    ) : !w.teacher.isNoHourSubject ? (
                      <div className="mt-4 space-y-1.5 border-t border-[var(--posdim-line)] pt-3">
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--posdim-surface-alt)]">
                          <div
                            className="h-full rounded-full bg-[var(--posdim-accent)]"
                            style={{
                              width: `${Math.min(100, Math.round(((w.jamDapodik ?? w.jamRealAwal ?? 0) / maxHours) * 100))}%`,
                            }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-xs tabular-nums text-[var(--posdim-muted)]">
                          <span>
                            Jam Real: <strong className="text-[var(--posdim-text)]">{w.jamRealAwal ?? '–'}</strong>
                          </span>
                          <span>
                            Jam Dapodik: <strong className="text-[var(--posdim-text)]">{w.jamDapodik ?? '–'}</strong>
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-4 border-t border-[var(--posdim-line)] pt-3 text-xs text-[var(--posdim-muted)]">
                        Guru mata pelajaran khusus tanpa alokasi jam angka
                      </div>
                    )}
                  </div>

                  {/* Clean unboxed metadata separator (no pill sandwiches) */}
                  <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                    <span className={`font-semibold ${status.tone}`}>{status.text}</span>
                    {(() => {
                      const activeDutiesCount =
                        w.dutiesOwned.filter((d) => !d.delegatedToTeacherId).length +
                        w.dutiesReceived.length;
                      const delegatedCount = w.dutiesOwned.filter((d) => Boolean(d.delegatedToTeacherId)).length;
                      const dutyLabel =
                        activeDutiesCount > 0 && delegatedCount > 0
                          ? `${activeDutiesCount} tugas aktif (${delegatedCount} dialihkan)`
                          : activeDutiesCount > 0
                            ? `${activeDutiesCount} tugas tambahan`
                            : delegatedCount > 0
                              ? `${delegatedCount} tugas dialihkan`
                              : null;
                      const parts = [
                        w.jamDipinjamkan > 0 ? `Pinjamkan ${w.jamDipinjamkan} jam` : null,
                        w.jamDiterima > 0 ? `Terima ${w.jamDiterima} jam` : null,
                        dutyLabel,
                      ].filter(Boolean);
                      if (parts.length === 0) return null;
                      return (
                        <>
                          <span aria-hidden="true" className="text-[var(--posdim-muted)]">·</span>
                          <span className="text-[var(--posdim-muted)] tabular-nums">{parts.join(' · ')}</span>
                        </>
                      );
                    })()}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

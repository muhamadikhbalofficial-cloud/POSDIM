import React, { useMemo, useState } from 'react';
import { Download, RefreshCw, RotateCcw, Save } from 'lucide-react';
import { ComputedSystemState } from '../core/types';

interface BackupItem {
  id: string;
  createdAt: string;
  sizeBytes: number;
}

interface InsightsViewProps {
  state: ComputedSystemState;
  backups: BackupItem[];
  onSelectTeacher: (teacherId: string) => void;
  onSelectClass: (classCode: string) => void;
  onSyncSheets: () => Promise<void>;
  onSyncTeacher: (payload: {
    teacherQuery: string;
    jamDapodik: number | null;
    jamRealAwal: number | null;
    reason: string;
  }) => Promise<void>;
  onCreateBackup: () => Promise<void>;
  onRollback: (backupId: string) => Promise<void>;
  initialTab?: InsightTab;
}

export type InsightTab = 'visual' | 'findings' | 'duties' | 'transactions' | 'rombel' | 'sync';

export const InsightsView: React.FC<InsightsViewProps> = ({
  state,
  backups,
  onSelectTeacher,
  onSelectClass,
  onSyncSheets,
  onSyncTeacher,
  onCreateBackup,
  onRollback,
  initialTab = 'visual',
}) => {
  const [tab, setTab] = useState<InsightTab>(initialTab);
  const [syncBusy, setSyncBusy] = useState(false);
  const [syncMsg, setSyncMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Quick operator sync form (Single Source of Truth)
  const [teacherQuery, setTeacherQuery] = useState('Sarah, S.K.K.K.');
  const [jamDapodikInput, setJamDapodikInput] = useState('27');
  const [jamRealInput, setJamRealInput] = useState('27');
  const [syncReason, setSyncReason] = useState('Sinkronisasi Jam Dapodik dan Jam Real');
  const [selectedBackup, setSelectedBackup] = useState(backups[0]?.id ?? '');

  const teacherNameById = useMemo(() => {
    const map = new Map<string, string>();
    state.store.teachers.forEach((t) => map.set(t.id, t.nama));
    return map;
  }, [state.store.teachers]);

  const shortName = (nama: string) => {
    const base = nama.split(',')[0];
    return base.length > 24 ? `${base.slice(0, 23)}…` : base;
  };

  // Sankey data from active transactions
  const sankeyData = useMemo(() => {
    const pairMap = new Map<string, { fromId: string; toId: string; hours: number }>();
    state.store.transactions
      .filter((t) => t.status === 'active' && t.fromTeacherId)
      .forEach((t) => {
        const key = `${t.fromTeacherId}|${t.toTeacherId}`;
        const prev = pairMap.get(key) ?? {
          fromId: t.fromTeacherId!,
          toId: t.toTeacherId,
          hours: 0,
        };
        prev.hours += t.hours;
        pairMap.set(key, prev);
      });

    const links = [...pairMap.values()];
    if (links.length === 0) return null;

    const sumSide = (side: 'fromId' | 'toId') => {
      const m = new Map<string, number>();
      links.forEach((l) => m.set(l[side], (m.get(l[side]) ?? 0) + l.hours));
      return [...m.entries()].sort((a, b) => b[1] - a[1]);
    };

    const leftNodes = sumSide('fromId');
    const rightNodes = sumSide('toId');
    const totalHours = Math.max(
      1,
      leftNodes.reduce((s, [, v]) => s + v, 0),
      rightNodes.reduce((s, [, v]) => s + v, 0),
    );
    const scale = Math.min(14, (Math.max(leftNodes.length, rightNodes.length) * 24) / totalHours * 1.5);
    const gap = 8;

    const layoutNodes = (arr: Array<[string, number]>) => {
      let y = 12;
      const map = new Map<string, { y: number; h: number; offset: number; total: number }>();
      arr.forEach(([id, v]) => {
        const h = Math.max(v * scale, 18);
        map.set(id, { y, h, offset: 0, total: v });
        y += h + gap;
      });
      return { map, height: y };
    };

    const leftLayout = layoutNodes(leftNodes);
    const rightLayout = layoutNodes(rightNodes);
    const height = Math.max(leftLayout.height, rightLayout.height) + 12;

    const computedLinks = links.map((l) => {
      const w = Math.max(2, l.hours * scale);
      const ln = leftLayout.map.get(l.fromId)!;
      const rn = rightLayout.map.get(l.toId)!;
      const y0 = ln.y + ln.offset + w / 2;
      const y1 = rn.y + rn.offset + w / 2;
      ln.offset += w;
      rn.offset += w;
      return { ...l, w, y0, y1 };
    });

    return { leftLayout, rightLayout, computedLinks, height };
  }, [state.store.transactions]);

  // Bar comparison sorted by largest absolute gap
  const barWorkloads = useMemo(() => {
    const list = state.workloads.filter((w) => !w.teacher.isBk && !w.teacher.isNoHourSubject);
    const maxVal = Math.max(
      1,
      ...list.map((w) => Math.max(w.jamRealAwal ?? 0, w.jamDapodik ?? 0)),
    );
    return {
      maxVal,
      items: [...list].sort(
        (a, b) =>
          Math.abs(b.selisihDapodikReal ?? 0) - Math.abs(a.selisihDapodikReal ?? 0) ||
          a.teacher.nama.localeCompare(b.teacher.nama, 'id'),
      ),
    };
  }, [state.workloads]);

  // Relocation breakdown by grade level
  const gradeBreakdown = useMemo(() => {
    return ['X', 'XI', 'XII'].map((lvl) => {
      const group = state.store.students.filter((s) =>
        new RegExp(`^${lvl}-`).test(s.kelasReal),
      );
      const rel = group.filter((s) => s.status === 'RELOKASI').length;
      return { lvl, total: group.length, rel };
    });
  }, [state.store.students]);

  // Class net-change heatmap
  const classHeatmap = useMemo(() => {
    const classes = [
      ...new Set(state.store.students.flatMap((s) => [s.kelasReal, s.kelasDapodik]).filter(Boolean)),
    ].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    const stats = new Map<string, { incoming: number; outgoing: number }>();
    classes.forEach((c) => stats.set(c, { incoming: 0, outgoing: 0 }));

    state.store.students.forEach((s) => {
      if (s.status === 'RELOKASI') {
        const inc = stats.get(s.kelasDapodik);
        const out = stats.get(s.kelasReal);
        if (inc) inc.incoming++;
        if (out) out.outgoing++;
      }
    });

    return ['X', 'XI', 'XII'].map((lvl) => ({
      lvl,
      items: classes
        .filter((c) => c.startsWith(`${lvl}-`))
        .map((c) => {
          const s = stats.get(c)!;
          return { kelas: c, incoming: s.incoming, outgoing: s.outgoing, net: s.incoming - s.outgoing };
        }),
    }));
  }, [state.store.students]);

  const handleSyncSheetsClick = async () => {
    setSyncBusy(true);
    setSyncMsg(null);
    try {
      await onSyncSheets();
      setSyncMsg({ type: 'ok', text: 'Sinkronisasi langsung dari Google Spreadsheet berhasil.' });
    } catch (e) {
      setSyncMsg({ type: 'err', text: (e as Error).message });
    } finally {
      setSyncBusy(false);
    }
  };

  const handleTeacherSyncSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherQuery.trim()) return;
    setSyncBusy(true);
    setSyncMsg(null);
    try {
      await onSyncTeacher({
        teacherQuery: teacherQuery.trim(),
        jamDapodik: jamDapodikInput === '' ? null : Number(jamDapodikInput),
        jamRealAwal: jamRealInput === '' ? null : Number(jamRealInput),
        reason: syncReason.trim() || 'Pembaruan sinkronisasi otomatis',
      });
      setSyncMsg({
        type: 'ok',
        text: `Data ${teacherQuery} berhasil disinkronkan ke seluruh tampilan & tercatat di Audit Log.`,
      });
    } catch (err) {
      setSyncMsg({ type: 'err', text: (err as Error).message });
    } finally {
      setSyncBusy(false);
    }
  };

  const handleRollbackClick = async () => {
    const id = selectedBackup || backups[0]?.id;
    if (!id) return;
    setSyncBusy(true);
    setSyncMsg(null);
    try {
      await onRollback(id);
      setSyncMsg({ type: 'ok', text: `Basis data berhasil dipulihkan dari ${id}.` });
    } catch (err) {
      setSyncMsg({ type: 'err', text: (err as Error).message });
    } finally {
      setSyncBusy(false);
    }
  };

  const relRatio = state.summary.totalStudents
    ? state.summary.relocatedStudents / state.summary.totalStudents
    : 0;
  const circumference = 2 * Math.PI * 68;

  return (
    <div className="min-w-0 space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Analitik, Rekonsiliasi & Sinkronisasi</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--posdim-muted)]">
          Ringkasan visual alur peminjaman jam, perbandingan Jam Real vs Dapodik, temuan validasi
          otomatis, daftar tugas tambahan, riwayat rombel, serta kendali sinkronisasi Single Source
          of Truth.
        </p>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-[var(--posdim-line)] pb-3" role="tablist">
        {(
          [
            ['visual', 'Visualisasi & Alur'],
            ['findings', `Temuan Validasi (${state.summary.totalFindings})`],
            ['duties', `Tugas Tambahan (${state.store.additionalDuties.length})`],
            ['transactions', `Transaksi (${state.store.transactions.length})`],
            ['rombel', 'Perubahan Rombel & Mapel'],
            ['sync', 'Sinkronisasi & Audit Log'],
          ] as Array<[InsightTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              tab === id
                ? 'bg-[var(--posdim-text)] text-[var(--posdim-bg)]'
                : 'border border-[var(--posdim-line)] bg-[var(--posdim-surface)] text-[var(--posdim-muted)] hover:text-[var(--posdim-text)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'visual' && (
        <div className="space-y-6">
          {/* Sankey */}
          <section className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-6">
            <h2 className="text-base font-bold">Alur Peminjaman & Pengalihan Jam</h2>
            <p className="mt-1 mb-4 text-xs text-[var(--posdim-muted)]">
              Garis menghubungkan guru asal (kiri) ke guru penerima (kanan). Klik nama guru untuk
              membuka rincian beban kerjanya.
            </p>
            {!sankeyData ? (
              <div className="py-8 text-center text-sm text-[var(--posdim-muted)]">
                Belum ada transaksi aktif.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <svg
                  viewBox={`0 0 900 ${sankeyData.height}`}
                  className="min-w-[700px] w-full h-auto"
                >
                  <defs>
                    <linearGradient id="posdim-flow-grad" x1="260" x2="640" y1="0" y2="0" gradientUnits="userSpaceOnUse">
                      <stop offset="0" stopColor="var(--posdim-accent)" />
                      <stop offset="1" stopColor="var(--posdim-sky)" />
                    </linearGradient>
                  </defs>
                  {sankeyData.computedLinks.map((l) => (
                    <path
                      key={`${l.fromId}-${l.toId}`}
                      d={`M272,${l.y0} C456,${l.y0} 456,${l.y1} 640,${l.y1}`}
                      fill="none"
                      stroke="url(#posdim-flow-grad)"
                      strokeOpacity="0.45"
                      strokeWidth={l.w}
                    >
                      <title>
                        {shortName(teacherNameById.get(l.fromId) ?? l.fromId)} →{' '}
                        {shortName(teacherNameById.get(l.toId) ?? l.toId)}: {l.hours} jam
                      </title>
                    </path>
                  ))}

                  {[...sankeyData.leftLayout.map.entries()].map(([id, n]) => (
                    <g key={`L-${id}`} className="cursor-pointer" onClick={() => onSelectTeacher(id)}>
                      <rect x={260} y={n.y} width={12} height={n.h} rx={3} fill="var(--posdim-accent)" />
                      <text
                        x={252}
                        y={n.y + n.h / 2 + 4}
                        textAnchor="end"
                        fill="var(--posdim-text)"
                        fontSize={11.5}
                        fontWeight={600}
                      >
                        {shortName(teacherNameById.get(id) ?? id)} ({n.total})
                      </text>
                    </g>
                  ))}

                  {[...sankeyData.rightLayout.map.entries()].map(([id, n]) => (
                    <g key={`R-${id}`} className="cursor-pointer" onClick={() => onSelectTeacher(id)}>
                      <rect x={640} y={n.y} width={12} height={n.h} rx={3} fill="var(--posdim-sky)" />
                      <text
                        x={660}
                        y={n.y + n.h / 2 + 4}
                        textAnchor="start"
                        fill="var(--posdim-text)"
                        fontSize={11.5}
                        fontWeight={600}
                      >
                        {shortName(teacherNameById.get(id) ?? id)} ({n.total})
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            )}
          </section>

          {/* Bar comparison */}
          <section className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold">Perbandingan Jam Real vs Jam Dapodik</h2>
                <p className="text-xs text-[var(--posdim-muted)]">
                  Diurutkan dari selisih terbesar. Klik baris untuk membuka profil guru.
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs text-[var(--posdim-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[var(--posdim-sky)]" /> Jam Real
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[var(--posdim-accent)]" /> Jam Dapodik
                </span>
              </div>
            </div>

            <div className="max-h-[420px] space-y-1 overflow-y-auto pr-1">
              {barWorkloads.items.map((w) => {
                const diff = w.selisihDapodikReal;
                return (
                  <button
                    key={w.teacher.id}
                    type="button"
                    onClick={() => onSelectTeacher(w.teacher.id)}
                    className="grid w-full grid-cols-[minmax(140px,220px)_1fr_68px] items-center gap-3 rounded-lg px-2.5 py-2 text-left text-xs hover:bg-[var(--posdim-surface-alt)] transition-colors"
                  >
                    <span className="truncate font-semibold">{shortName(w.teacher.nama)}</span>
                    <div className="space-y-1">
                      <div
                        className="h-2 rounded-full bg-[var(--posdim-sky)]"
                        style={{ width: `${((w.jamRealAwal ?? 0) / barWorkloads.maxVal) * 100}%` }}
                      />
                      <div
                        className="h-2 rounded-full bg-[var(--posdim-accent)]"
                        style={{ width: `${((w.jamDapodik ?? 0) / barWorkloads.maxVal) * 100}%` }}
                      />
                    </div>
                    <span className="text-right font-mono-num font-bold">
                      {diff === null ? '–' : `${diff > 0 ? '+' : ''}${diff} j`}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Donut + Class Heatmap */}
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-6">
              <h2 className="text-base font-bold">Proporsi Siswa Relokasi vs Tetap</h2>
              <p className="mt-1 mb-5 text-xs text-[var(--posdim-muted)]">
                Rincian per tingkat berdasarkan kelas absensi nyata (Real).
              </p>

              <div className="grid items-center gap-6 sm:grid-cols-[180px_1fr]">
                <svg viewBox="0 0 180 180" className="mx-auto w-44 h-44">
                  <circle
                    cx="90"
                    cy="90"
                    r="68"
                    fill="none"
                    stroke="var(--posdim-green)"
                    strokeWidth="20"
                  />
                  <circle
                    cx="90"
                    cy="90"
                    r="68"
                    fill="none"
                    stroke="var(--posdim-accent)"
                    strokeWidth="20"
                    strokeDasharray={`${circumference * relRatio} ${circumference}`}
                    transform="rotate(-90 90 90)"
                  />
                  <text
                    x="90"
                    y="92"
                    textAnchor="middle"
                    fill="var(--posdim-text)"
                    fontSize="24"
                    fontWeight="800"
                  >
                    {Math.round(relRatio * 100)}%
                  </text>
                  <text
                    x="90"
                    y="112"
                    textAnchor="middle"
                    fill="var(--posdim-muted)"
                    fontSize="10"
                    fontWeight="600"
                  >
                    Relokasi
                  </text>
                </svg>

                <div className="space-y-3">
                  {gradeBreakdown.map((g) => (
                    <div key={g.lvl} className="space-y-1 text-xs">
                      <div className="flex justify-between font-semibold">
                        <span>Tingkat {g.lvl}</span>
                        <span className="font-mono-num">
                          {g.rel} relokasi / {g.total} siswa
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[var(--posdim-green)]/30">
                        <div
                          className="h-full bg-[var(--posdim-accent)]"
                          style={{ width: `${g.total ? (g.rel / g.total) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-6">
              <h2 className="text-base font-bold">Peta Perubahan Rombel Siswa</h2>
              <p className="mt-1 mb-4 text-xs text-[var(--posdim-muted)]">
                Klik kotak kelas untuk melihat daftar siswa pada kelas tersebut (+ masuk / − keluar).
              </p>
              <div className="space-y-4">
                {classHeatmap.map((group) => (
                  <div key={group.lvl}>
                    <div className="mb-1.5 text-xs font-bold text-[var(--posdim-muted)]">
                      Kelas {group.lvl}
                    </div>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {group.items.map((item) => (
                        <button
                          key={item.kelas}
                          type="button"
                          onClick={() => onSelectClass(item.kelas)}
                          className={`rounded-lg border border-[var(--posdim-line)] px-2.5 py-2 text-center text-xs transition-colors hover:border-[var(--posdim-accent)] ${
                            item.net > 0
                              ? 'bg-[var(--posdim-sky)]/15'
                              : item.net < 0
                                ? 'bg-[var(--posdim-accent-soft)]'
                                : 'bg-[var(--posdim-surface-alt)]'
                          }`}
                        >
                          <div className="font-mono-num font-bold">{item.kelas}</div>
                          <div className="font-mono-num text-[11px] text-[var(--posdim-muted)]">
                            +{item.incoming} / −{item.outgoing}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {tab === 'findings' && (
        <section className="space-y-3">
          <div className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-5">
            <h2 className="text-base font-bold">Temuan Rekonsiliasi & Validasi Otomatis</h2>
            <p className="mt-1 text-xs text-[var(--posdim-muted)]">
              Sistem mendeteksi perbedaan sumber data, transaksi yang memerlukan konfirmasi, serta
              catatan khusus yang tidak boleh diubah secara sepihak tanpa konfirmasi operator.
            </p>
          </div>

          {state.findings.map((f) => (
            <div
              key={f.id}
              className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-5 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`text-xs font-bold ${
                    f.severity === 'confirmation_needed'
                      ? 'text-[var(--posdim-accent)]'
                      : f.severity === 'warning'
                        ? 'text-[var(--posdim-red)]'
                        : 'text-[var(--posdim-sky)]'
                  }`}
                >
                  {f.severity === 'confirmation_needed'
                    ? 'MEMERLUKAN KONFIRMASI'
                    : f.severity === 'warning'
                      ? 'TEMUAN SELISIH SUMBER'
                      : 'CATATAN KHUSUS'}
                </span>
                {f.teacherId && (
                  <button
                    type="button"
                    onClick={() => onSelectTeacher(f.teacherId!)}
                    className="text-xs font-semibold text-[var(--posdim-sky)] underline underline-offset-2"
                  >
                    Buka Profil {f.teacherName ?? f.teacherId}
                  </button>
                )}
              </div>
              <h3 className="text-sm font-bold">{f.title}</h3>
              <p className="text-xs leading-relaxed text-[var(--posdim-muted)]">{f.description}</p>
              <div className="rounded-lg bg-[var(--posdim-surface-alt)] px-3 py-2 font-mono-num text-[11px]">
                {f.sourceComparison}
              </div>
            </div>
          ))}
        </section>
      )}

      {tab === 'duties' && (
        <section className="min-w-0 overflow-hidden rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)]">
          <div className="border-b border-[var(--posdim-line)] px-5 py-4">
            <h2 className="text-base font-bold">Daftar Tugas Tambahan & Ekuivalensi Jam</h2>
            <p className="mt-0.5 text-xs text-[var(--posdim-muted)]">
              Disimpan terpisah dari jam mengajar reguler dan bebas dari perhitungan ganda.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] text-xs text-[var(--posdim-muted)]">
                  <th className="px-4 py-3">Guru</th>
                  <th className="px-4 py-3">Tugas Tambahan</th>
                  <th className="px-4 py-3">Ekuivalensi</th>
                  <th className="px-4 py-3">Status / Pengalihan</th>
                  <th className="px-4 py-3">Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {state.store.additionalDuties.map((d) => (
                  <tr key={d.id} className="border-b border-[var(--posdim-line)] last:border-0">
                    <td className="px-4 py-3 font-semibold">
                      <button
                        type="button"
                        onClick={() => onSelectTeacher(d.teacherId)}
                        className="text-left text-[var(--posdim-sky)] hover:underline"
                      >
                        {teacherNameById.get(d.teacherId) ?? d.teacherId}
                      </button>
                    </td>
                    <td className="px-4 py-3 font-medium">{d.title}</td>
                    <td className="px-4 py-3 font-mono-num">{d.equivalenceLabel}</td>
                    <td className="px-4 py-3 text-xs font-semibold">
                      {d.delegatedToTeacherId ? (
                        <span className="text-[var(--posdim-accent)]">
                          Dialihkan ke {teacherNameById.get(d.delegatedToTeacherId)}
                        </span>
                      ) : (
                        <span className="text-[var(--posdim-green)]">Aktif</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--posdim-muted)]">{d.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'transactions' && (
        <section className="min-w-0 overflow-hidden rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)]">
          <div className="border-b border-[var(--posdim-line)] px-5 py-4">
            <h2 className="text-base font-bold">Transaksi Peminjaman & Penerimaan Jam Terhubung</h2>
            <p className="mt-0.5 text-xs text-[var(--posdim-muted)]">
              Satu ID transaksi unik menghubungkan profil guru asal dan guru penerima secara otomatis.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] text-[var(--posdim-muted)]">
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Guru Asal</th>
                  <th className="px-4 py-3">Guru Penerima</th>
                  <th className="px-4 py-3">Kelas / Objek</th>
                  <th className="px-4 py-3">Mapel</th>
                  <th className="px-4 py-3 text-right">Jam</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {state.store.transactions.map((trx) => (
                  <tr
                    key={trx.id}
                    className={`border-b border-[var(--posdim-line)] last:border-0 ${
                      trx.status === 'deleted' ? 'opacity-55' : ''
                    }`}
                  >
                    <td className="px-4 py-2.5 font-mono-num font-bold">{trx.id}</td>
                    <td className="px-4 py-2.5">
                      {trx.fromTeacherId ? (
                        <button
                          type="button"
                          onClick={() => onSelectTeacher(trx.fromTeacherId!)}
                          className="text-left font-semibold text-[var(--posdim-sky)] hover:underline"
                        >
                          {teacherNameById.get(trx.fromTeacherId)}
                        </button>
                      ) : (
                        <span className="text-[var(--posdim-accent)]">{trx.fromLabel}</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() => onSelectTeacher(trx.toTeacherId)}
                        className="text-left font-semibold text-[var(--posdim-sky)] hover:underline"
                      >
                        {teacherNameById.get(trx.toTeacherId)}
                      </button>
                    </td>
                    <td className="px-4 py-2.5 font-mono-num font-semibold">{trx.classCode}</td>
                    <td className="px-4 py-2.5">{trx.subject}</td>
                    <td className="px-4 py-2.5 text-right font-mono-num font-bold">{trx.hours}</td>
                    <td className="px-4 py-2.5 font-semibold">
                      {trx.status === 'active'
                        ? 'Aktif'
                        : trx.status === 'deleted'
                          ? 'Dihapus (Bukan Transaksi)'
                          : 'Perlu Konfirmasi'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'rombel' && (
        <section className="space-y-4">
          {state.store.rombelChanges.map((rc) => (
            <div
              key={rc.id}
              className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-mono-num text-base font-bold">{rc.classCode}</h3>
                <span className="text-xs font-bold text-[var(--posdim-accent)]">
                  {rc.changeType === 'deleted'
                    ? 'Rombel Dihapus'
                    : rc.changeType === 'new_class'
                      ? 'Kelas Baru'
                      : rc.changeType === 'mapel_changed'
                        ? 'Perubahan Mapel Pilihan'
                        : 'Penyesuaian Alokasi'}
                </span>
              </div>
              <div className="mt-1 text-sm font-semibold">{rc.summary}</div>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--posdim-muted)]">
                {rc.impactNotes}
              </p>
            </div>
          ))}
        </section>
      )}

      {tab === 'sync' && (
        <div className="min-w-0 space-y-6">
          {syncMsg && (
            <div
              role="status"
              className={`rounded-xl border p-4 text-sm font-medium ${
                syncMsg.type === 'ok'
                  ? 'border-[var(--posdim-green)]/40 bg-[var(--posdim-green)]/10 text-[var(--posdim-green)]'
                  : 'border-[var(--posdim-red)]/40 bg-[var(--posdim-red)]/10 text-[var(--posdim-red)]'
              }`}
            >
              {syncMsg.text}
            </div>
          )}

          <div className="grid min-w-0 gap-6 lg:grid-cols-2">
            {/* Form Sinkronisasi Guru Single Source of Truth */}
            <form
              onSubmit={handleTeacherSyncSubmit}
              className="min-w-0 rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-4 sm:p-6 space-y-4"
            >
              <div>
                <h2 className="text-base font-bold">Sinkronisasi Data Guru Otomatis</h2>
                <p className="mt-1 text-xs text-[var(--posdim-muted)]">
                  Memperbarui satu guru langsung menyinkronkan profil guru, daftar guru, analitik,
                  rekonsiliasi, dan Audit Log dengan backup otomatis.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label htmlFor="sync-teacher-name" className="mb-1 block text-xs font-semibold">
                    Nama Guru
                  </label>
                  <input
                    id="sync-teacher-name"
                    type="text"
                    value={teacherQuery}
                    onChange={(e) => setTeacherQuery(e.target.value)}
                    className="w-full rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] px-3 py-2 text-sm"
                    placeholder="Contoh: Bu Sarah"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="sync-jam-dapodik" className="mb-1 block text-xs font-semibold">
                      Jam Dapodik
                    </label>
                    <input
                      id="sync-jam-dapodik"
                      type="number"
                      min={0}
                      value={jamDapodikInput}
                      onChange={(e) => setJamDapodikInput(e.target.value)}
                      className="w-full rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] px-3 py-2 font-mono-num text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="sync-jam-real" className="mb-1 block text-xs font-semibold">
                      Jam Real
                    </label>
                    <input
                      id="sync-jam-real"
                      type="number"
                      min={0}
                      value={jamRealInput}
                      onChange={(e) => setJamRealInput(e.target.value)}
                      className="w-full rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] px-3 py-2 font-mono-num text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="sync-reason" className="mb-1 block text-xs font-semibold">
                    Alasan Perubahan (Audit Log)
                  </label>
                  <input
                    id="sync-reason"
                    type="text"
                    value={syncReason}
                    onChange={(e) => setSyncReason(e.target.value)}
                    className="w-full rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={syncBusy}
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--posdim-accent)] px-4 py-2.5 text-xs font-bold text-slate-950 hover:opacity-95 disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Simpan & Sinkronkan</span>
              </button>
            </form>

            {/* Google Sheets Live Sync + Backup & Rollback + Code.gs Export */}
            <div className="min-w-0 rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-4 sm:p-6 space-y-5">
              <div>
                <h2 className="text-base font-bold">Spreadsheet, Backup & Ekspor Google Apps Script</h2>
                <p className="mt-1 text-xs text-[var(--posdim-muted)]">
                  ID Spreadsheet: <span className="font-mono-num">{state.store.spreadsheetId}</span>
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={syncBusy}
                  onClick={handleSyncSheetsClick}
                  className="inline-flex items-center gap-2 rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] px-3.5 py-2 text-xs font-bold hover:border-[var(--posdim-accent)] disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${syncBusy ? 'animate-spin' : ''}`} />
                  <span>Sinkronkan Spreadsheet Langsung</span>
                </button>

                <button
                  type="button"
                  disabled={syncBusy}
                  onClick={onCreateBackup}
                  className="inline-flex items-center gap-2 rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] px-3.5 py-2 text-xs font-bold hover:border-[var(--posdim-accent)]"
                >
                  <span>Buat Backup Manual</span>
                </button>

                <a
                  href="/api/export-gas"
                  download="Code.gs"
                  className="inline-flex items-center gap-2 rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] px-3.5 py-2 text-xs font-bold hover:border-[var(--posdim-accent)]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Unduh Code.gs Terbaru</span>
                </a>
              </div>

              <div className="border-t border-[var(--posdim-line)] pt-4 space-y-2">
                <label htmlFor="rollback-select" className="block text-xs font-semibold">
                  Pemulihan Backup (Rollback)
                </label>
                <div className="flex gap-2">
                  <select
                    id="rollback-select"
                    value={selectedBackup || backups[0]?.id || ''}
                    onChange={(e) => setSelectedBackup(e.target.value)}
                    className="min-w-0 flex-1 rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] px-3 py-2 font-mono-num text-xs"
                  >
                    {backups.length === 0 ? (
                      <option value="">Belum ada snapshot backup</option>
                    ) : (
                      backups.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.id}
                        </option>
                      ))
                    )}
                  </select>
                  <button
                    type="button"
                    disabled={syncBusy || backups.length === 0}
                    onClick={handleRollbackClick}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] px-3.5 py-2 text-xs font-bold hover:border-[var(--posdim-accent)] disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Rollback</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Audit Log */}
          <section className="min-w-0 overflow-hidden rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)]">
            <div className="border-b border-[var(--posdim-line)] px-5 py-4">
              <h2 className="text-base font-bold">Audit Log Perubahan Data</h2>
            </div>
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] text-[var(--posdim-muted)]">
                    <th className="px-4 py-2.5">Waktu</th>
                    <th className="px-4 py-2.5">Objek</th>
                    <th className="px-4 py-2.5">Sebelum</th>
                    <th className="px-4 py-2.5">Sesudah</th>
                    <th className="px-4 py-2.5">Alasan</th>
                  </tr>
                </thead>
                <tbody>
                  {state.store.auditLog.slice(0, 15).map((log) => (
                    <tr key={log.id} className="border-b border-[var(--posdim-line)] last:border-0">
                      <td className="px-4 py-2.5 font-mono-num whitespace-nowrap">
                        {log.timestamp.slice(0, 19).replace('T', ' ')}
                      </td>
                      <td className="px-4 py-2.5 font-semibold">{log.objectLabel}</td>
                      <td className="px-4 py-2.5 font-mono-num text-[var(--posdim-muted)]">
                        {JSON.stringify(log.beforeData)}
                      </td>
                      <td className="px-4 py-2.5 font-mono-num">{JSON.stringify(log.afterData)}</td>
                      <td className="px-4 py-2.5 text-[var(--posdim-muted)]">{log.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

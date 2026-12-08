import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Printer } from 'lucide-react';
import { ComputedTeacherWorkload, StudentRecord, TeacherEntity } from '../core/types';

interface TeacherDetailViewProps {
  workload: ComputedTeacherWorkload;
  allTeachers: TeacherEntity[];
  students: StudentRecord[];
  onBack: () => void;
  onSelectTeacher: (teacherId: string) => void;
}

export const TeacherDetailView: React.FC<TeacherDetailViewProps> = ({
  workload,
  allTeachers,
  students,
  onBack,
  onSelectTeacher,
}) => {
  const [activeClass, setActiveClass] = useState<string>(workload.classes[0] ?? '');

  useEffect(() => {
    setActiveClass(workload.classes[0] ?? '');
  }, [workload.teacher.id, workload.classes]);

  const teacherNameById = useMemo(() => {
    const map = new Map<string, string>();
    allTeachers.forEach((t) => map.set(t.id, t.nama));
    return map;
  }, [allTeachers]);

  const getStudentsOfClass = (classCode: string) =>
    students
      .filter((s) => s.kelasReal === classCode || s.kelasDapodik === classCode)
      .sort(
        (a, b) =>
          (a.kelasReal === classCode ? 0 : 1) - (b.kelasReal === classCode ? 0 : 1) ||
          a.nama.localeCompare(b.nama, 'id'),
      );

  const activeStudents = useMemo(
    () => (activeClass ? getStudentsOfClass(activeClass) : []),
    [activeClass, students],
  );

  const uniqueStudentCount = useMemo(() => {
    const set = new Set<string>();
    workload.classes.forEach((c) => getStudentsOfClass(c).forEach((s) => set.add(s.id)));
    return set.size;
  }, [workload.classes, students]);

  const { teacher } = workload;

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface)] px-4 py-2 text-xs font-bold text-[var(--posdim-text)] hover:border-[var(--posdim-accent)] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali ke Direktori</span>
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--posdim-accent)] px-4 py-2 text-xs font-bold text-slate-950 hover:opacity-95 transition-opacity"
        >
          <Printer className="h-3.5 w-3.5" />
          <span>Cetak / Simpan PDF</span>
        </button>
      </div>

      {/* Print Header */}
      <div className="hidden print-only border-b-2 border-slate-900 pb-2 text-xs">
        <strong>POSDIM</strong> · SMAS Angkasa 1 Halim Perdanakusuma · Dicetak pada{' '}
        {new Date().toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })}
      </div>

      {/* 1. Identitas Guru & Status */}
      <section className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="text-xs font-semibold text-[var(--posdim-accent)]">
              Profil Beban Kerja & Sinkronisasi Guru
            </div>
            <h1 className="mt-1 text-2xl font-bold">{teacher.nama}</h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[var(--posdim-muted)]">
              <span>{teacher.subjects.map((s) => s.mapel).join(' · ')}</span>
              {workload.classes.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{workload.classes.length} rombel terkait</span>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {workload.statusFlags.map((flag) => (
              <span
                key={flag}
                className="rounded-md border border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] px-2.5 py-1 text-xs font-semibold text-[var(--posdim-text)]"
              >
                {flag}
              </span>
            ))}
          </div>
        </div>

        {teacher.identitySyncedNote && (
          <p className="mt-4 border-t border-[var(--posdim-line)] pt-3 text-xs font-medium text-[var(--posdim-green)]">
            {teacher.identitySyncedNote}
          </p>
        )}
      </section>

      {/* 2. Separated Hour Breakdown (No mixing Dapodik, Real, Received, Lent, Lost, Duties, Final) */}
      {!teacher.isNoHourSubject && !teacher.isBk && (
        <section aria-label="Rincian komponen jam mengajar" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-4">
            <div className="text-xs font-semibold text-[var(--posdim-muted)]">Jam Dapodik</div>
            <div className="mt-1 font-mono-num text-2xl font-bold text-[var(--posdim-sky)]">
              {workload.jamDapodik !== null ? `${workload.jamDapodik} jam` : 'Belum terisi'}
            </div>
            <div className="mt-1 text-[11px] text-[var(--posdim-muted)]">
              Tercatat di Dapodik
            </div>
          </div>

          <div className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-4">
            <div className="text-xs font-semibold text-[var(--posdim-muted)]">Jam Real Awal</div>
            <div className="mt-1 font-mono-num text-2xl font-bold">
              {workload.jamRealAwal !== null ? `${workload.jamRealAwal} jam` : '–'}
            </div>
            <div className="mt-1 text-[11px] text-[var(--posdim-muted)]">
              Bersih: {workload.jamRealBersih !== null ? `${workload.jamRealBersih} jam` : '–'}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-4">
            <div className="text-xs font-semibold text-[var(--posdim-muted)]">Jam Diterima</div>
            <div className="mt-1 font-mono-num text-2xl font-bold text-[var(--posdim-green)]">
              +{workload.jamDiterima} jam
            </div>
            <div className="mt-1 text-[11px] text-[var(--posdim-muted)]">
              Dari guru lain (aktif)
            </div>
          </div>

          <div className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-4">
            <div className="text-xs font-semibold text-[var(--posdim-muted)]">Jam Dipinjamkan</div>
            <div className="mt-1 font-mono-num text-2xl font-bold text-[var(--posdim-accent)]">
              {workload.jamDipinjamkan} jam
            </div>
            <div className="mt-1 text-[11px] text-[var(--posdim-muted)]">
              Dialihkan, bukan hilang permanen
            </div>
          </div>

          <div className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-4">
            <div className="text-xs font-semibold text-[var(--posdim-muted)]">Jam Hilang</div>
            <div className="mt-1 font-mono-num text-2xl font-bold text-[var(--posdim-red)]">
              {workload.jamHilang} jam
            </div>
            <div className="mt-1 text-[11px] text-[var(--posdim-muted)]">
              Rombel dihapus / mapel berubah
            </div>
          </div>

          <div className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-4">
            <div className="text-xs font-semibold text-[var(--posdim-muted)]">Tugas Tambahan</div>
            <div className="mt-1 font-mono-num text-2xl font-bold">
              {workload.tugasTambahanAktifJam +
                workload.dutiesReceived.reduce((s, d) => s + (d.equivalenceHours ?? 0), 0)}{' '}
              jam
            </div>
            <div className="mt-1 text-[11px] text-[var(--posdim-muted)]">
              {workload.tugasTambahanDialihkanJam > 0
                ? `${workload.tugasTambahanDialihkanJam} jam dialihkan (tidak dihitung ganda)`
                : 'Ekuivalensi aktif'}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-4">
            <div className="text-xs font-semibold text-[var(--posdim-muted)]">Selisih Dapodik vs Real</div>
            <div className="mt-1 font-mono-num text-2xl font-bold">
              {workload.selisihDapodikReal === null
                ? '–'
                : `${workload.selisihDapodikReal > 0 ? '+' : ''}${workload.selisihDapodikReal} jam`}
            </div>
            <div className="mt-1 text-[11px] text-[var(--posdim-muted)]">
              {workload.selisihDapodikReal === 0
                ? 'Identik dengan Jam Real'
                : 'Lihat penjelasan penyebab'}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--posdim-accent)]/40 bg-[var(--posdim-accent-soft)] p-4">
            <div className="text-xs font-bold text-[var(--posdim-text)]">Total Jam Akhir</div>
            <div className="mt-1 font-mono-num text-2xl font-extrabold text-[var(--posdim-accent)]">
              {workload.totalJamAkhir !== null ? `${workload.totalJamAkhir} jam` : '–'}
            </div>
            <div className="mt-1 text-[11px] text-[var(--posdim-muted)]">
              Akumulasi terverifikasi
            </div>
          </div>
        </section>
      )}

      {/* 3. BK Rombel Section (5 rombel = 24 jam ekuivalen) */}
      {teacher.isBk && (
        <section className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold">Perhitungan Ekuivalensi Guru Bimbingan Konseling (BK)</h2>
            <span className="font-mono-num text-xs font-bold text-[var(--posdim-sky)]">
              Ketentuan: 5 rombel = 24 jam ekuivalen (1 rombel = 4,8 jam)
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] p-4">
              <div className="text-xs text-[var(--posdim-muted)]">Jumlah Rombel Real</div>
              <div className="mt-1 font-mono-num text-2xl font-bold">{workload.bkRombelCountReal} rombel</div>
            </div>
            <div className="rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] p-4">
              <div className="text-xs text-[var(--posdim-muted)]">Jumlah Rombel Dapodik</div>
              <div className="mt-1 font-mono-num text-2xl font-bold text-[var(--posdim-sky)]">
                {workload.bkRombelCountDapodik} rombel
              </div>
            </div>
            <div className="rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] p-4">
              <div className="text-xs text-[var(--posdim-muted)]">Ekuivalensi Proporsional</div>
              <div className="mt-1 font-mono-num text-2xl font-bold">
                {workload.ekuivalensiBkProporsional} jam
              </div>
            </div>
            <div className="rounded-lg border border-[var(--posdim-accent)]/40 bg-[var(--posdim-accent-soft)] p-4">
              <div className="text-xs font-semibold">Ekuivalensi Diakui (Total Akhir)</div>
              <div className="mt-1 font-mono-num text-2xl font-bold text-[var(--posdim-accent)]">
                {workload.ekuivalensiBkJam} jam
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <div className="mb-1.5 text-xs font-bold text-[var(--posdim-muted)]">
                Daftar Rombel Real ({workload.bkRombelCountReal} rombel)
              </div>
              <div className="text-sm font-mono-num">
                {(teacher.bkRombelsReal ?? []).join(', ') || 'Tidak ada'}
              </div>
            </div>
            <div>
              <div className="mb-1.5 text-xs font-bold text-[var(--posdim-muted)]">
                Daftar Rombel Dapodik ({workload.bkRombelCountDapodik} rombel)
              </div>
              <div className="text-sm font-mono-num">
                {(teacher.bkRombelsDapodik ?? []).join(', ') || '0 rombel pada Dapodik'}
              </div>
            </div>
          </div>

          {teacher.bkRombelDetails && teacher.bkRombelDetails.length > 0 && (
            <div className="overflow-x-auto border-t border-[var(--posdim-line)] pt-4">
              <div className="mb-2 text-xs font-bold text-[var(--posdim-text)]">
                Rincian Pemetaan Rombel Real vs Dapodik (Catatan Khusus Bu Hanna)
              </div>
              <table className="w-full min-w-[560px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--posdim-line)] text-[var(--posdim-muted)]">
                    <th className="py-2 pr-4">Rombel</th>
                    <th className="py-2 pr-4">Guru Real</th>
                    <th className="py-2 pr-4">Tercatat di Dapodik</th>
                    <th className="py-2">Keterangan</th>
                  </tr>
                </thead>
                <tbody>
                  {teacher.bkRombelDetails.map((d) => (
                    <tr key={d.kelas} className="border-b border-[var(--posdim-line)] last:border-0">
                      <td className="py-2 pr-4 font-mono-num font-bold">{d.kelas}</td>
                      <td className="py-2 pr-4">{d.realGuru}</td>
                      <td className="py-2 pr-4 font-semibold text-[var(--posdim-sky)]">{d.dapodikGuru}</td>
                      <td className="py-2 text-[var(--posdim-muted)]">{d.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* 4. Explanations & Special Notes + Findings */}
      <section className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-6 space-y-3">
        <h2 className="text-base font-bold">Penjelasan Komponen & Catatan Khusus</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[var(--posdim-muted)]">
          {workload.explanations.map((exp, idx) => (
            <li key={idx}>{exp}</li>
          ))}
        </ul>

        {workload.findings.length > 0 && (
          <div className="mt-4 space-y-2 border-t border-[var(--posdim-line)] pt-4">
            <div className="text-xs font-bold text-[var(--posdim-accent)]">
              Temuan Rekonsiliasi untuk Guru Ini
            </div>
            {workload.findings.map((f) => (
              <div
                key={f.id}
                className="rounded-lg border border-[var(--posdim-accent)]/40 bg-[var(--posdim-accent-soft)] p-3 text-xs space-y-1"
              >
                <div className="font-bold text-[var(--posdim-text)]">{f.title}</div>
                <p className="text-[var(--posdim-muted)]">{f.description}</p>
                <div className="font-mono-num text-[11px] text-[var(--posdim-text)]">
                  {f.sourceComparison}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. Mata Pelajaran & Riwayat Perubahan Mapel */}
      {(teacher.subjects.length > 0 || workload.subjectChanges.length > 0) && (
        <section className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-6 space-y-4">
          <h2 className="text-base font-bold">Mata Pelajaran yang Diampu</h2>
          <div className="divide-y divide-[var(--posdim-line)]">
            {teacher.subjects.map((s) => (
              <div key={s.mapel} className="flex items-center justify-between py-2.5 text-sm">
                <span className="font-medium">{s.mapel}</span>
                <span className="font-mono-num font-bold text-[var(--posdim-accent)]">
                  {s.jam !== null && !teacher.isBk && !teacher.isNoHourSubject ? `${s.jam} jam (Real)` : '–'}
                </span>
              </div>
            ))}
          </div>

          {workload.subjectChanges.length > 0 && (
            <div className="border-t border-[var(--posdim-line)] pt-4">
              <div className="mb-2 text-xs font-bold text-[var(--posdim-accent)]">
                Riwayat Perubahan Mata Pelajaran
              </div>
              <div className="space-y-2">
                {workload.subjectChanges.map((sc) => (
                  <div
                    key={sc.id}
                    className="rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] p-3 text-xs"
                  >
                    <div className="font-bold">
                      {sc.classCode}: {sc.previousSubject} → {sc.newSubject} ({sc.hours} jam)
                    </div>
                    <p className="mt-1 text-[var(--posdim-muted)]">{sc.note}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 6. Tugas Tambahan (Separated from Regular Teaching Hours) */}
      {(workload.dutiesOwned.length > 0 || workload.dutiesReceived.length > 0) && (
        <section className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-6 space-y-3">
          <h2 className="text-base font-bold">Tugas Tambahan & Ekuivalensi</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--posdim-line)] text-xs text-[var(--posdim-muted)]">
                  <th className="py-2 pr-4">Tugas Tambahan</th>
                  <th className="py-2 pr-4">Ekuivalensi</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {workload.dutiesOwned.map((d) => (
                  <tr key={d.id} className="border-b border-[var(--posdim-line)] last:border-0">
                    <td className="py-2.5 pr-4 font-semibold">{d.title}</td>
                    <td className="py-2.5 pr-4 font-mono-num">{d.equivalenceLabel}</td>
                    <td className="py-2.5 pr-4 text-xs font-semibold text-[var(--posdim-accent)]">
                      {d.delegatedToTeacherId
                        ? `Dialihkan ke ${teacherNameById.get(d.delegatedToTeacherId) ?? d.delegatedToTeacherId}`
                        : 'Aktif'}
                    </td>
                    <td className="py-2.5 text-xs text-[var(--posdim-muted)]">{d.note}</td>
                  </tr>
                ))}
                {workload.dutiesReceived.map((d) => (
                  <tr key={d.id} className="border-b border-[var(--posdim-line)] last:border-0">
                    <td className="py-2.5 pr-4 font-semibold">{d.title} (Pengalihan)</td>
                    <td className="py-2.5 pr-4 font-mono-num">{d.equivalenceLabel}</td>
                    <td className="py-2.5 pr-4 text-xs font-semibold text-[var(--posdim-green)]">
                      Diterima dari {teacherNameById.get(d.teacherId) ?? d.teacherId}
                    </td>
                    <td className="py-2.5 text-xs text-[var(--posdim-muted)]">{d.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 7. Linked Transactions (Meminjamkan & Menerima with Shared Transaction ID) */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Jam Dipinjamkan / Dialihkan</h2>
            <span className="font-mono-num text-xs font-bold text-[var(--posdim-accent)]">
              Total {workload.jamDipinjamkan} jam
            </span>
          </div>

          {workload.transactionsOut.length === 0 ? (
            <p className="text-sm text-[var(--posdim-muted)]">
              Tidak ada jam yang dipinjamkan kepada guru lain.
            </p>
          ) : (
            <div className="space-y-2.5">
              {workload.transactionsOut.map((trx) => {
                const targetName = teacherNameById.get(trx.toTeacherId) ?? trx.toTeacherId;
                return (
                  <div
                    key={trx.id}
                    className="rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] p-3.5 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-num font-bold text-[var(--posdim-muted)]">
                        {trx.id} · {trx.classCode}
                      </span>
                      <span className="font-mono-num font-bold text-[var(--posdim-accent)]">
                        {trx.hours} jam {trx.category === 'additional_duty_transfer' ? '(ekuivalensi)' : ''}
                      </span>
                    </div>
                    <div>
                      Kepada:{' '}
                      <button
                        type="button"
                        onClick={() => onSelectTeacher(trx.toTeacherId)}
                        className="font-bold text-[var(--posdim-sky)] underline underline-offset-2 hover:opacity-80"
                      >
                        {targetName}
                      </button>
                    </div>
                    <div className="text-[var(--posdim-muted)]">
                      {trx.subject} · {trx.note}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Jam Diterima</h2>
            <span className="font-mono-num text-xs font-bold text-[var(--posdim-green)]">
              Total +{workload.jamDiterima} jam
            </span>
          </div>

          {workload.transactionsIn.length === 0 ? (
            <p className="text-sm text-[var(--posdim-muted)]">
              Tidak ada jam yang diterima dari guru lain.
            </p>
          ) : (
            <div className="space-y-2.5">
              {workload.transactionsIn.map((trx) => {
                const sourceName = trx.fromTeacherId
                  ? (teacherNameById.get(trx.fromTeacherId) ?? trx.fromTeacherId)
                  : (trx.fromLabel ?? 'Perlu konfirmasi');
                return (
                  <div
                    key={trx.id}
                    className="rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] p-3.5 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-num font-bold text-[var(--posdim-muted)]">
                        {trx.id} · {trx.classCode}
                      </span>
                      <span className="font-mono-num font-bold text-[var(--posdim-green)]">
                        {trx.hours} jam {trx.status === 'needs_confirmation' ? '(Perlu Konfirmasi)' : ''}
                      </span>
                    </div>
                    <div>
                      Dari:{' '}
                      {trx.fromTeacherId ? (
                        <button
                          type="button"
                          onClick={() => onSelectTeacher(trx.fromTeacherId!)}
                          className="font-bold text-[var(--posdim-sky)] underline underline-offset-2 hover:opacity-80"
                        >
                          {sourceName}
                        </button>
                      ) : (
                        <span className="font-bold text-[var(--posdim-accent)]">{sourceName}</span>
                      )}
                    </div>
                    <div className="text-[var(--posdim-muted)]">
                      {trx.subject} · {trx.note}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 8. Daftar Siswa per Kelas */}
      <section className="no-print rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold">Daftar Siswa per Kelas</h2>
          <span className="font-mono-num text-xs font-semibold text-[var(--posdim-muted)]">
            {uniqueStudentCount} siswa pada {workload.classes.length} kelas
          </span>
        </div>

        <p className="text-xs text-[var(--posdim-muted)]">
          Baris bertanda <strong>RELOKASI</strong> menunjukkan siswa yang kelas Real (Absensi)-nya
          berbeda dengan kelas Dapodik.
        </p>

        {workload.classes.length === 0 ? (
          <div className="py-8 text-center text-sm text-[var(--posdim-muted)]">
            Belum ada kelas terhubung untuk guru ini pada sheet MATRIX / transaksi.
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Pilih kelas">
              {workload.classes.map((c) => {
                const count = getStudentsOfClass(c).length;
                return (
                  <button
                    key={c}
                    type="button"
                    role="tab"
                    aria-selected={activeClass === c}
                    onClick={() => setActiveClass(c)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 transition-colors ${
                      activeClass === c
                        ? 'bg-[var(--posdim-text)] text-[var(--posdim-bg)]'
                        : 'border border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] text-[var(--posdim-muted)] hover:text-[var(--posdim-text)]'
                    }`}
                  >
                    {c} ({count})
                  </button>
                );
              })}
            </div>

            {activeStudents.length === 0 ? (
              <div className="py-8 text-center text-sm text-[var(--posdim-muted)]">
                Tidak ada siswa terdata pada kelas {activeClass}.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--posdim-line)] text-xs text-[var(--posdim-muted)]">
                      <th className="py-2.5 pr-3 w-12">NO</th>
                      <th className="py-2.5 pr-4">NAMA SISWA</th>
                      <th className="py-2.5 pr-4">KELAS REAL</th>
                      <th className="py-2.5 pr-4">KELAS DAPODIK</th>
                      <th className="py-2.5 pr-4">STATUS</th>
                      <th className="py-2.5">KETERANGAN</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeStudents.map((s, idx) => (
                      <tr
                        key={s.id}
                        className={`border-b border-[var(--posdim-line)] last:border-0 ${
                          s.status === 'RELOKASI' ? 'bg-[var(--posdim-accent-soft)]' : ''
                        }`}
                      >
                        <td className="py-2.5 pr-3 font-mono-num text-xs text-[var(--posdim-muted)]">
                          {idx + 1}
                        </td>
                        <td className="py-2.5 pr-4 font-semibold">{s.nama}</td>
                        <td className="py-2.5 pr-4 font-mono-num text-xs">{s.kelasReal}</td>
                        <td className="py-2.5 pr-4 font-mono-num text-xs font-bold">
                          {s.kelasDapodik}
                        </td>
                        <td
                          className={`py-2.5 pr-4 text-xs font-bold ${
                            s.status === 'RELOKASI'
                              ? 'text-[var(--posdim-accent)]'
                              : 'text-[var(--posdim-green)]'
                          }`}
                        >
                          {s.status}
                        </td>
                        <td className="py-2.5 text-xs text-[var(--posdim-muted)]">{s.keterangan}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </section>

      {/* Print-only full student breakdown */}
      <div className="hidden print-only space-y-6">
        {workload.classes.map((c) => {
          const list = getStudentsOfClass(c);
          if (list.length === 0) return null;
          return (
            <div key={c} className="break-inside-avoid">
              <h3 className="mb-2 text-sm font-bold">
                Kelas {c} ({list.length} siswa)
              </h3>
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-400">
                    <th className="py-1 pr-2">NO</th>
                    <th className="py-1 pr-2">NAMA SISWA</th>
                    <th className="py-1 pr-2">REAL</th>
                    <th className="py-1 pr-2">DAPODIK</th>
                    <th className="py-1">STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((s, idx) => (
                    <tr key={s.id} className="border-b border-slate-200">
                      <td className="py-1 pr-2">{idx + 1}</td>
                      <td className="py-1 pr-2">{s.nama}</td>
                      <td className="py-1 pr-2">{s.kelasReal}</td>
                      <td className="py-1 pr-2">{s.kelasDapodik}</td>
                      <td className="py-1">{s.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>
    </div>
  );
};

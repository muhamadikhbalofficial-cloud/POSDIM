import React from 'react';
import { RombelChangeRecord, SubjectChangeHistory } from '../core/types';

interface NotesViewProps {
  rombelChanges: RombelChangeRecord[];
  subjectHistory: SubjectChangeHistory[];
  relocatedCount: number;
}

export const NotesView: React.FC<NotesViewProps> = ({
  rombelChanges,
  subjectHistory,
  relocatedCount,
}) => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Catatan Penting Kondisi Rombel & Rapor</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--posdim-muted)]">
          Informasi resmi mengenai dampak restrukturisasi rombongan belajar (rombel) terhadap
          pengelolaan nilai rapor serta penyesuaian mata pelajaran pilihan.
        </p>
      </div>

      {/* 10.1 Siswa yang Mengalami Relokasi */}
      <section className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">1. Siswa yang Mengalami Relokasi</h2>
          <span className="font-mono-num text-xs font-semibold text-[var(--posdim-accent)]">
            {relocatedCount} siswa terdata relokasi
          </span>
        </div>
        <p className="text-sm leading-relaxed text-[var(--posdim-text)]">
          Siswa yang telah mengalami relokasi kelas memiliki keterbatasan dalam pengelolaan dan
          pemrosesan nilai rapor.
        </p>
        <p className="text-sm leading-relaxed text-[var(--posdim-muted)]">
          Nilai rapor siswa tersebut tidak dapat dikelola atau diproses sebagaimana mestinya,
          termasuk dalam proses penerbitan dokumen rapor melalui aplikasi e-Rapor, karena data
          rombongan belajar pada Dapodik berbeda dengan kelas absensi pembelajaran nyata (Real).
          Daftar lengkap siswa berstatus <strong>RELOKASI</strong> dapat dipantau pada menu{' '}
          <strong>Posisi Siswa</strong>.
        </p>
      </section>

      {/* 10.2 Kelas yang Mengalami Perubahan atau Penghapusan */}
      <section className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-6 space-y-4">
        <h2 className="text-lg font-bold">2. Kelas yang Mengalami Perubahan atau Penghapusan</h2>
        <p className="text-sm leading-relaxed text-[var(--posdim-muted)]">
          Beberapa kelas mengalami perubahan struktur mata pelajaran maupun penghapusan rombongan
          belajar (rombel), yaitu:
        </p>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {['XI-4.1', 'XI-4.2', 'XI-1.1', 'XI-1.2'].map((code) => {
            const detail = rombelChanges.find((r) => r.classCode === code);
            return (
              <div
                key={code}
                className="rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] p-4"
              >
                <div className="font-mono-num text-base font-bold text-[var(--posdim-text)]">
                  {code}
                </div>
                <div className="mt-1 text-xs font-semibold text-[var(--posdim-accent)]">
                  {detail?.changeType === 'deleted'
                    ? 'Rombel Dihapus'
                    : detail?.changeType === 'mapel_changed'
                      ? 'Perubahan Mapel Pilihan'
                      : 'Penyesuaian Alokasi'}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--posdim-muted)]">
                  {detail?.impactNotes}
                </p>
              </div>
            );
          })}
        </div>

        <div className="space-y-2 text-sm leading-relaxed text-[var(--posdim-muted)]">
          <p>
            Perubahan tersebut berkaitan dengan penyesuaian mata pelajaran pilihan yang dialihkan
            menjadi <strong>Bahasa Perancis</strong>.
          </p>
          <p>
            Sebelumnya, beberapa kelas menggunakan mata pelajaran pilihan <strong>Kimia</strong>.
            Selanjutnya, mata pelajaran tersebut disesuaikan menjadi mata pelajaran pilihan{' '}
            <strong>Bahasa Perancis</strong>.
          </p>
          <p>
            Kondisi tersebut menyebabkan perubahan alokasi jam mengajar guru dan berdampak pada
            data rombel serta perhitungan beban mengajar.
          </p>
        </div>

        <div className="rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface-alt)] p-4 text-sm font-semibold text-[var(--posdim-text)]">
          &ldquo;Perubahan tersebut merupakan bagian dari penyesuaian data pembelajaran dan
          struktur rombongan belajar, bukan semata-mata akibat kesalahan penginputan data.&rdquo;
        </div>
      </section>

      {/* Riwayat Perubahan Mata Pelajaran */}
      <section className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-6">
        <h2 className="mb-4 text-base font-bold">Riwayat Perubahan Mata Pelajaran Pilihan</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--posdim-line)] text-xs text-[var(--posdim-muted)]">
                <th className="py-2.5 pr-4">Rombel</th>
                <th className="py-2.5 pr-4">Mapel Sebelumnya</th>
                <th className="py-2.5 pr-4">Mapel Baru</th>
                <th className="py-2.5 pr-4 text-right">Jam</th>
                <th className="py-2.5">Keterangan</th>
              </tr>
            </thead>
            <tbody>
              {subjectHistory.map((item) => (
                <tr key={item.id} className="border-b border-[var(--posdim-line)] last:border-0">
                  <td className="py-3 pr-4 font-mono-num font-bold">{item.classCode}</td>
                  <td className="py-3 pr-4 text-[var(--posdim-muted)]">{item.previousSubject}</td>
                  <td className="py-3 pr-4 font-semibold text-[var(--posdim-accent)]">
                    {item.newSubject}
                  </td>
                  <td className="py-3 pr-4 text-right font-mono-num">{item.hours} jam</td>
                  <td className="py-3 text-xs text-[var(--posdim-muted)]">{item.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

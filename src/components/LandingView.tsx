import React, { useEffect, useState } from 'react';
import { ArrowRight, Moon, Sun } from 'lucide-react';

interface LandingViewProps {
  onEnter: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  summary: {
    totalTeachers: number;
    totalStudents: number;
    relocatedStudents: number;
    activeTransactions: number;
  };
}

export const LandingView: React.FC<LandingViewProps> = ({
  onEnter,
  theme,
  onToggleTheme,
  summary,
}) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const hour = now.getHours();
  const greeting =
    hour < 11
      ? 'Selamat Pagi'
      : hour < 15
        ? 'Selamat Siang'
        : hour < 18
          ? 'Selamat Sore'
          : 'Selamat Malam';

  const timeStr = now
    .toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    .replace('.', ':');
  const dateStr = now.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen bg-[var(--posdim-bg)] text-[var(--posdim-text)]">
      <div className="mx-auto max-w-[1160px] px-5 py-8 sm:px-8 sm:py-10">
        {/* Top bar */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] font-bold text-sm text-[var(--posdim-accent)]">
              A1
            </div>
            <div>
              <div className="text-sm font-bold text-[var(--posdim-text)]">
                SMAS Angkasa 1 Halim Perdanakusuma
              </div>
              <div className="text-xs text-[var(--posdim-muted)]">
                Tahun Pelajaran 2026/2027 · Pengelolaan & Sinkronisasi Jam Mengajar
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface)] text-[var(--posdim-text)] hover:border-[var(--posdim-accent)] transition-colors"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <div className="text-right">
              <div className="font-mono-num text-lg font-bold leading-tight">{timeStr}</div>
              <div className="text-xs text-[var(--posdim-muted)]">{dateStr}</div>
            </div>
          </div>
        </div>

        {/* Hero Split */}
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="mb-3 text-sm font-semibold text-[var(--posdim-accent)]">
              {greeting}, Bapak/Ibu Guru
            </p>
            <h1 className="mb-3 text-5xl font-extrabold tracking-tight sm:text-7xl">
              POSDIM
            </h1>
            <p className="mb-4 text-lg font-semibold text-[var(--posdim-text)]">
              Pengelolaan Optimalisasi dan Sinkronisasi Data Jam Mengajar
            </p>
            <p className="mb-6 max-w-2xl text-[15px] leading-relaxed text-[var(--posdim-muted)]">
              Sistem informasi terintegrasi untuk memantau Jam Dapodik, Jam Real, rincian jam
              diterima dan dipinjamkan, ekuivalensi tugas tambahan, perhitungan rombel BK, serta
              daftar siswa hasil restrukturisasi rombongan belajar agar validasi guru sertifikasi
              pada Info GTK terpenuhi.
            </p>

            <div className="mb-7 rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-4 text-sm leading-relaxed text-[var(--posdim-text)]">
              Pilih mana: Info GTK valid tetapi e-Rapor memerlukan penyesuaian, atau e-Rapor rapi
              tetapi Info GTK sebagian guru tidak kunjung valid? POSDIM menjaga transparansi antara
              data Real dan Dapodik.
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onEnter}
                className="inline-flex items-center gap-2.5 rounded-xl bg-[var(--posdim-accent)] px-7 py-3.5 text-sm font-bold text-slate-950 hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--posdim-accent)] transition-opacity"
              >
                <span>Masuk Sistem</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <span className="text-xs text-[var(--posdim-muted)]">
                Akses terbuka langsung ke direktori tanpa login tambahan · Tekan Enter untuk masuk
              </span>
            </div>
          </div>

          {/* Radar & Mapping Visual */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-6">
              <svg viewBox="0 0 360 280" className="w-full h-auto" aria-hidden="true">
                <circle cx="180" cy="140" r="115" fill="none" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="4 6" />
                <circle cx="180" cy="140" r="78" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeDasharray="4 6" />
                <circle cx="180" cy="140" r="40" fill="none" stroke="currentColor" strokeOpacity="0.14" />
                <path
                  d="M70 205 C 125 90, 230 190, 290 75"
                  fill="none"
                  stroke="var(--posdim-sky)"
                  strokeWidth="2.5"
                  strokeDasharray="6 6"
                />
                <circle cx="70" cy="205" r="8" fill="var(--posdim-accent)" />
                <circle cx="290" cy="75" r="8" fill="var(--posdim-sky)" />
                <text x="48" y="232" fill="currentColor" fontSize="11" fontWeight="700">
                  Kelas Real (Absensi)
                </text>
                <text x="205" y="56" fill="currentColor" fontSize="11" fontWeight="700">
                  Kelas Dapodik
                </text>
              </svg>

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--posdim-line)] pt-4 text-sm">
                <div>
                  <div className="font-mono-num text-xl font-bold text-[var(--posdim-text)]">
                    {summary.totalTeachers}
                  </div>
                  <div className="text-xs text-[var(--posdim-muted)]">Guru terdata</div>
                </div>
                <div>
                  <div className="font-mono-num text-xl font-bold text-[var(--posdim-sky)]">
                    {summary.totalStudents}
                  </div>
                  <div className="text-xs text-[var(--posdim-muted)]">Siswa terdata</div>
                </div>
                <div>
                  <div className="font-mono-num text-xl font-bold text-[var(--posdim-accent)]">
                    {summary.relocatedStudents}
                  </div>
                  <div className="text-xs text-[var(--posdim-muted)]">Siswa relokasi</div>
                </div>
                <div>
                  <div className="font-mono-num text-xl font-bold text-[var(--posdim-green)]">
                    {summary.activeTransactions}
                  </div>
                  <div className="text-xs text-[var(--posdim-muted)]">Transaksi terhubung</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Steps */}
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-5">
            <div className="mb-2 text-xs font-bold text-[var(--posdim-accent)]">01. Direktori Guru</div>
            <h2 className="mb-1.5 text-base font-bold">Cari Nama Guru</h2>
            <p className="text-sm leading-relaxed text-[var(--posdim-muted)]">
              Ketik nama Bapak/Ibu di Direktori Guru atau tekan Ctrl+K untuk membuka rincian beban
              kerja dan kelas.
            </p>
          </div>
          <div className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-5">
            <div className="mb-2 text-xs font-bold text-[var(--posdim-accent)]">02. Komponen Jam</div>
            <h2 className="mb-1.5 text-base font-bold">Periksa Alokasi Jam</h2>
            <p className="text-sm leading-relaxed text-[var(--posdim-muted)]">
              Lihat pemisahan Jam Dapodik, Jam Real, jam diterima, jam dipinjamkan, jam hilang,
              serta tugas tambahan tanpa perhitungan ganda.
            </p>
          </div>
          <div className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-5">
            <div className="mb-2 text-xs font-bold text-[var(--posdim-accent)]">03. Rombel & Siswa</div>
            <h2 className="mb-1.5 text-base font-bold">Pantau Posisi Siswa</h2>
            <p className="text-sm leading-relaxed text-[var(--posdim-muted)]">
              Periksa daftar siswa per rombongan belajar dan status Relokasi atau Tetap di seluruh
              tingkat kelas.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

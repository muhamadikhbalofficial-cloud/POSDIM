import React from 'react';

export const GuideView: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Panduan Penggunaan Sistem POSDIM</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--posdim-muted)]">
          Petunjuk resmi penggunaan sistem Pengelolaan Optimalisasi dan Sinkronisasi Data Jam
          Mengajar (POSDIM) bagi Bapak/Ibu Guru dan Operator Sekolah.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-6">
          <h2 className="mb-2 text-base font-bold">1. Pengenalan POSDIM</h2>
          <p className="text-sm leading-relaxed text-[var(--posdim-muted)]">
            POSDIM merupakan sistem informasi sekolah untuk membantu pemantauan, pengelolaan, dan
            sinkronisasi informasi jam mengajar guru, beban tugas tambahan, transaksi peminjaman
            jam, serta posisi rombongan belajar (rombel) siswa antara kondisi pembelajaran nyata
            (Real) dan data Dapodik.
          </p>
        </section>

        <section className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-6">
          <h2 className="mb-2 text-base font-bold">2. Akses Sistem</h2>
          <p className="text-sm leading-relaxed text-[var(--posdim-muted)]">
            POSDIM menggunakan mekanisme akses terbuka melalui tombol <strong>Masuk Sistem</strong>{' '}
            pada halaman awal tanpa memerlukan akun atau login khusus masing-masing guru. Setelah
            masuk ke sistem, seluruh guru dan operator dapat langsung memilih profil guru pada menu{' '}
            <strong>Beranda</strong> atau menggunakan pencarian cepat (<strong>Ctrl+K</strong>).
          </p>
        </section>

        <section className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-6">
          <h2 className="mb-2 text-base font-bold">3. Melihat Data Jam Mengajar</h2>
          <p className="text-sm leading-relaxed text-[var(--posdim-muted)]">
            Buka kartu nama guru pada <strong>Beranda</strong> untuk melihat rincian{' '}
            <strong>Jam Dapodik</strong>, <strong>Jam Real</strong>, rincian alokasi mata
            pelajaran, kelas yang diampu, serta daftar siswa per rombongan belajar. Untuk guru
            Bimbingan Konseling (BK), sistem menghitung ekuivalensi berdasarkan jumlah rombel
            dengan ketentuan <strong>5 rombel = 24 jam ekuivalen</strong>.
          </p>
        </section>

        <section className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-6">
          <h2 className="mb-2 text-base font-bold">4. Melihat Transaksi Peminjaman</h2>
          <p className="text-sm leading-relaxed text-[var(--posdim-muted)]">
            Pada halaman detail guru, bagian <strong>Jam Dipinjamkan</strong> dan{' '}
            <strong>Jam Diterima</strong> menampilkan transaksi yang saling terhubung melalui ID
            transaksi yang sama. Setiap kartu transaksi mencantumkan guru asal, guru penerima,
            mata pelajaran, kelas atau rombel, jumlah jam, serta keterangan penyebab peminjaman.
          </p>
        </section>

        <section className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-6">
          <h2 className="mb-2 text-base font-bold">5. Memahami Perbedaan Jam Dapodik dan Jam Real</h2>
          <p className="text-sm leading-relaxed text-[var(--posdim-muted)]">
            Perbedaan antara Jam Dapodik dan Jam Real dapat terjadi karena restrukturisasi rombel
            (seperti penghapusan kelas XI-4.2 dan pembentukan kelas baru X-11), perubahan mata
            pelajaran pilihan (Kimia menjadi Bahasa Perancis pada XI-1.1 dan XI-1.2), maupun
            transaksi peminjaman jam untuk memenuhi linearitas validasi Info GTK.
          </p>
        </section>

        <section className="rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)] p-6">
          <h2 className="mb-2 text-base font-bold">6. Melihat Tugas Tambahan</h2>
          <p className="text-sm leading-relaxed text-[var(--posdim-muted)]">
            Tugas Tambahan (seperti Kepala Sekolah, Wakil Kepala Sekolah, Kepala Perpustakaan,
            Kepala Laboratorium, Wali Kelas, dan Pembina Pramuka) dicatat terpisah dari jam
            mengajar reguler beserta nilai ekuivalensinya. Apabila suatu tugas tambahan dialihkan
            untuk membantu beban kerja guru lain, status pengalihan tercatat jelas tanpa dihitung
            ganda.
          </p>
        </section>
      </div>

      {/* Section 9.7 Required Verbatim Callout */}
      <section className="rounded-xl border border-[var(--posdim-accent)]/40 bg-[var(--posdim-accent-soft)] p-6 space-y-3">
        <h2 className="text-base font-bold text-[var(--posdim-text)]">
          7. Memeriksa Kelas yang Tidak Muncul
        </h2>
        <p className="text-sm leading-relaxed text-[var(--posdim-text)]">
          Apabila terdapat kelas yang seharusnya diampu oleh seorang guru tetapi tidak muncul pada
          akun guru tersebut, silakan periksa informasi peminjaman jam pada sistem untuk mengetahui
          kepada siapa kelas tersebut dialihkan. Selanjutnya, login menggunakan akun guru penerima
          jam untuk melihat kelas yang dimaksud.
        </p>
        <p className="text-sm leading-relaxed text-[var(--posdim-muted)]">
          Pada sistem POSDIM saat ini yang tidak menggunakan login per guru, Bapak/Ibu cukup
          mengklik nama guru penerima jam pada kartu transaksi atau memilih profil guru penerima
          tersebut di direktori <strong>Beranda</strong> untuk memeriksa kelas yang dimaksud (termasuk
          saat mengakses aplikasi terkait seperti e-Rapor atau Info GTK dengan akun guru penerima).
        </p>
        <p className="text-sm leading-relaxed text-[var(--posdim-text)] font-medium">
          Data POSDIM digunakan sebagai sarana pemantauan dan sinkronisasi informasi jam mengajar.
          Oleh karena itu, pengguna perlu memperhatikan seluruh keterangan yang tersedia pada setiap
          kelas, termasuk informasi perubahan alokasi dan peminjaman jam.
        </p>
      </section>
    </div>
  );
};

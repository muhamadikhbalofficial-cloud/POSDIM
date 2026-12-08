import React from 'react';

const FAQ_ITEMS = [
  {
    q: 'Mengapa Jam Dapodik dan Jam Real saya berbeda?',
    a: 'Jam Real merupakan jumlah jam mengajar yang benar-benar diampu di kelas sesuai jadwal pembelajaran. Jam Dapodik adalah jumlah jam yang tercatat pada Dapodik setelah restrukturisasi rombongan belajar (penghapusan rombel XI-4.2, penambahan kelas baru X-11, perubahan mapel pilihan Kimia menjadi Bahasa Perancis) atau transaksi peminjaman jam agar validasi sertifikasi di Info GTK terpenuhi.',
  },
  {
    q: 'Bagaimana perhitungan ekuivalensi untuk Guru Bimbingan Konseling (BK)?',
    a: 'Guru BK tidak dihitung menggunakan jam mata pelajaran reguler, melainkan berdasarkan jumlah rombongan belajar yang diampu dengan ketentuan 5 rombel = 24 jam ekuivalen (konversi proporsional 1 rombel = 4,8 jam). Guru BK yang mengampu minimal 5 rombel pada Dapodik berstatus "Memenuhi ekuivalensi 24 jam".',
  },
  {
    q: 'Apa perbedaan antara Jam Dipinjamkan dan Jam Hilang?',
    a: 'Jam Dipinjamkan adalah jam mengajar pada kelas tertentu yang pencatatannya dialihkan kepada guru lain melalui transaksi aktif yang saling terhubung (bukan hilang permanen). Jam Hilang adalah pengurangan alokasi akibat penghapusan rombel (seperti XI-4.2) atau perubahan mata pelajaran pilihan (seperti Kimia menjadi Bahasa Perancis pada XI-1.1 dan XI-1.2).',
  },
  {
    q: 'Bagaimana sistem mencegah perhitungan ganda pada Tugas Tambahan dan kelas X-11?',
    a: 'Setiap tugas tambahan dicatat terpisah dari jam reguler. Jika suatu tugas tambahan dialihkan kepada guru lain—seperti Wakil Kepala Sekolah Bidang Akademik (12 jam) milik Achmad Sofiyan yang dialihkan untuk membantu beban kerja Pak Febry—ekuivalensi tersebut hanya dihitung pada penerima pengalihan dan tidak dihitung ulang pada guru asal. Tambahan kelas X-11 yang sudah tercakup pada nilai dasar Dapodik juga ditandai agar tidak ditambahkan dua kali.',
  },
  {
    q: 'Mengapa data Bu Hanna (BK) menampilkan 0 rombel Dapodik dan 7 rombel Real?',
    a: 'Ketika Bu Hanna ditarik ke Dapodik, rombel yang sebelumnya diampu sudah terlanjur ditetapkan di Dapodik (X-3, X-5, dan X-7 tercatat pada Bu Sulis; X-1, X-2, X-4, dan X-6 pada Pak Yuda). Penempatan Dapodik tidak diubah otomatis agar tidak mengganggu validasi TPG pada Info GTK.',
  },
  {
    q: 'Bagaimana mencetak ringkasan beban mengajar untuk keperluan verifikasi?',
    a: 'Buka profil guru pada direktori Beranda lalu klik tombol "Cetak / Simpan PDF". Halaman cetak otomatis menyertakan identitas guru, rincian komponen jam, transaksi terhubung, tugas tambahan, dan daftar siswa pada seluruh kelas terkait.',
  },
];

export const FaqView: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Pertanyaan yang Sering Diajukan</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--posdim-muted)]">
          Penjelasan ringkas mengenai aturan perhitungan jam mengajar, guru BK, transaksi
          peminjaman jam, serta sinkronisasi data POSDIM.
        </p>
      </div>

      <div className="space-y-3">
        {FAQ_ITEMS.map((item, idx) => (
          <details
            key={idx}
            className="group rounded-xl border border-[var(--posdim-line)] bg-[var(--posdim-surface)]"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-sm font-bold text-[var(--posdim-text)]">
              <span>{item.q}</span>
              <span className="text-lg font-normal text-[var(--posdim-accent)] transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <div className="border-t border-[var(--posdim-line)] px-5 py-4 text-sm leading-relaxed text-[var(--posdim-muted)]">
              {item.a}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
};

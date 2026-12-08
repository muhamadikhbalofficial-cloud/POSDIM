import snapshot from '../data/spreadsheetSnapshot.json' with { type: 'json' };
import {
  AdditionalDuty,
  ClassAllocationAddition,
  HourLossRecord,
  HourTransaction,
  MatrixEntry,
  PosdimStore,
  RombelChangeRecord,
  StudentRecord,
  SubjectChangeHistory,
  TeacherEntity,
} from './types';

export const CURRENT_STORE_VERSION = '2026.12.09-v8';

function normalizeKey(s: string): string {
  return String(s || '')
    .split(',')[0]
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const INITIAL_TEACHERS: TeacherEntity[] = [
  {
    id: 'deni-awan',
    nama: 'Deni Awan, S.H., M.M., M.Kn.',
    aliases: ['deni awan'],
    subjects: [{ mapel: 'Kepala Sekolah (Tugas Manajerial)', jam: 24 }],
    jamRealAwal: 24,
    jamDapodik: 24,
    isHeadmaster: true,
    catatanKhusus: 'Kepala Sekolah: ekuivalensi beban kerja sesuai ketentuan yang berlaku (24 jam).',
  },
  {
    id: 'achmad-sofiyan',
    nama: 'Achmad Sofiyan, M.Pd.',
    aliases: ['achmad sofiyan', 'pak sofyan', 'sofyan'],
    subjects: [{ mapel: 'Sejarah Tingkat Lanjut', jam: 25 }],
    jamRealAwal: 25,
    jamDapodik: 23,
    catatanKhusus:
      'Kehilangan jam mengajar di kelas XI-4.2 (5 jam) akibat penghapusan rombel dan menerima X-11 (3 jam) dari Khoirunnisa. Ditambahkan tugas tambahan Wali Kelas XI-1.3 (2 jam) dan Pembina Pramuka Putra (2 jam) untuk memenuhi kebutuhan 24 jam. Tugas tambahan Wakil Kepala Sekolah Bidang Akademik (12 jam) milik Achmad Sofiyan digunakan untuk membantu pemenuhan beban kerja Pak Febry.',
  },
  {
    id: 'prayuda-utama',
    nama: 'Prayuda Utama, M.Pd.',
    aliases: ['prayuda utama', 'pak yuda', 'yuda'],
    subjects: [{ mapel: 'Bimbingan Konseling (BK)', jam: null }],
    jamRealAwal: null,
    jamDapodik: null,
    isBk: true,
    bkRombelsReal: ['X-1', 'X-2', 'X-3', 'X-4', 'X-6', 'X-8', 'X-9', 'XII-4.3'],
    bkRombelsDapodik: ['X-1', 'X-2', 'X-3', 'X-4', 'X-6', 'X-8', 'X-9', 'XII-4.3'],
    catatanKhusus:
      'Guru BK dihitung berdasarkan jumlah rombel (5 rombel = 24 jam ekuivalen). Pada Dapodik, X-1, X-2, X-4, dan X-6 dipertahankan pada Pak Yuda; X-5 bukan diampu Pak Yuda pada Dapodik (tercatat sebagai Bu Sulis).',
  },
  {
    id: 'siti-khaerunnisa',
    nama: 'Siti Khaerunnisa, S.Pd.',
    aliases: ['siti khaerunnisa', 'bu siti'],
    subjects: [{ mapel: 'Bahasa Inggris (Cambridge)', jam: 27 }],
    jamRealAwal: 27,
    jamDapodik: 33,
    catatanKhusus:
      'Jam Dapodik Bu Siti Khaerunnisa sudah tercatat 33 jam pada sistem. Meminjamkan 9 jam Cambridge (XII-2.2, XII-2.3, XII-3.2) ke Evi Ayu Pandari, menerima 5 jam (XI-4.1) dari Pak Kevin dan 15 jam (XII-3.3, XII-4.1, XII-4.2) dari Bu Dara, serta mengampu tugas tambahan Wakil Kepala Sekolah Bidang Humas (12 jam).',
  },
  {
    id: 'irda-andayani',
    nama: 'Irda Andayani, S.Pd.',
    aliases: ['irda andayani', 'ibu irda', 'irda'],
    subjects: [{ mapel: 'Bahasa Indonesia', jam: 28 }],
    jamRealAwal: 28,
    jamDapodik: 28,
    catatanKhusus: 'Jam Dapodik 28 jam, identik dengan Jam Real (28 jam).',
  },
  {
    id: 'triman',
    nama: 'Triman, S.Pd.',
    aliases: ['triman', 'pak triman'],
    subjects: [{ mapel: 'Fisika', jam: 30 }],
    jamRealAwal: 30,
    jamDapodik: 33,
    catatanKhusus: 'Jam Dapodik lebih besar 3 jam (33 jam vs 30 jam Real) karena tambahan alokasi kelas baru X-11.',
  },
  {
    id: 'suryaneti',
    nama: 'Suryaneti, S.Pd.',
    aliases: ['suryaneti'],
    subjects: [{ mapel: 'Sejarah', jam: 24 }],
    jamRealAwal: 24,
    jamDapodik: 22,
    catatanKhusus:
      'Kehilangan 2 jam akibat penghapusan kelas XI-4.2 (Jam Dapodik 22 jam), ditambah tugas tambahan Wali Kelas XI-2.1 (2 jam) sehingga total setelah tugas tambahan menjadi 24 jam.',
  },
  {
    id: 'sri-wahyuni',
    nama: 'Sri Wahyuni, S.Pd.',
    aliases: ['sri wahyuni'],
    subjects: [{ mapel: 'Bahasa Indonesia', jam: 36 }],
    jamRealAwal: 36,
    jamDapodik: 32,
    catatanKhusus:
      'Jam Dapodik 32 jam dan Jam Real 36 jam (selisih 4 jam). Terdapat pengurangan alokasi 4 jam akibat penghapusan kelas XI-4.2 (bukan 2 jam). Tugas tambahan Wali Kelas XII-2.2 sebesar 2 jam.',
  },
  {
    id: 'sulistyowati',
    nama: 'Sulistyowati, S.Pd.',
    aliases: ['sulistyowati', 'bu sulis', 'sulis'],
    subjects: [{ mapel: 'Bimbingan Konseling (BK)', jam: null }],
    jamRealAwal: null,
    jamDapodik: null,
    isBk: true,
    bkRombelsReal: ['X-3', 'X-5', 'X-7', 'XI-1.3', 'XII-3.1', 'XII-3.2', 'XII-3.3', 'XII-4.1', 'XII-4.2'],
    bkRombelsDapodik: ['X-3', 'X-5', 'X-7', 'XI-1.3', 'XII-3.1', 'XII-3.2', 'XII-3.3', 'XII-4.1', 'XII-4.2'],
    catatanKhusus:
      'Guru BK dengan 9 rombel (memenuhi ekuivalensi 24 jam). Khusus kelas X-5, secara real diampu oleh Bu Hanna namun pada Dapodik tercatat atas nama Bu Sulis.',
  },
  {
    id: 'ika-marsetyassari',
    nama: 'Ika Marsetyassari, S.Pd.',
    aliases: ['ika marsetyassari', 'ibu ika', 'ika'],
    subjects: [{ mapel: 'Ekonomi', jam: 26 }],
    jamRealAwal: 26,
    jamDapodik: 24,
    catatanKhusus:
      'Jam Dapodik 24 jam. Kehilangan 2 jam akibat penghapusan kelas XI-4.2 dan mengampu tugas tambahan Wali Kelas XI-4.1 sebesar 2 jam.',
  },
  {
    id: 'wahzun-agus-susilowati',
    nama: 'Wahzun Agus Susilowati, S.Pd.',
    aliases: ['wahzun agus susilowati', 'ibu wahzun', 'wahzun'],
    subjects: [{ mapel: 'Bahasa Inggris Tingkat Lanjut', jam: 25 }],
    jamRealAwal: 25,
    jamDapodik: 25,
    catatanKhusus: 'Jam Dapodik 25 jam, identik dengan Jam Real (25 jam).',
  },
  {
    id: 'taruna',
    nama: 'Taruna, S.Si., Gr.',
    aliases: ['taruna'],
    subjects: [{ mapel: 'Matematika Wajib', jam: 24 }],
    jamRealAwal: 24,
    jamDapodik: 36,
    catatanKhusus:
      'Menerima jam mengajar Matematika Wajib dari Ismiatin Nisa (XII-1.2, XII-1.3) dan Racheliana Gani (XII-2.2, XII-4.3) karena jam di kelas XI terbaca tidak linier oleh Info GTK.',
  },
  {
    id: 'misi-rayuni-anda',
    nama: 'Misi Rayuni Anda, S.Pd.',
    aliases: ['misi rayuni anda', 'ibu misi', 'misi'],
    subjects: [{ mapel: 'Sejarah', jam: 24 }],
    jamRealAwal: 24,
    jamDapodik: 24,
    catatanKhusus: 'Jam Dapodik 24 jam, identik dengan Jam Real (24 jam).',
  },
  {
    id: 'deby-kusuma-wardani',
    nama: 'Deby Kusuma Wardani, S.Pd.',
    aliases: ['deby kusuma wardani', 'deby kusuma', 'deby'],
    subjects: [{ mapel: 'Matematika Wajib', jam: 28 }],
    jamRealAwal: 28,
    jamDapodik: 36,
    catatanKhusus:
      'Menerima 4 jam (XII-1.1) dari Ismiatin Nisa dan 4 jam (XII-2.1) dari Racheliana Gani karena jam mengajar di kelas XI terbaca tidak linier oleh Info GTK.',
  },
  {
    id: 'ade-renny',
    nama: 'Ade Renny Sri Fathatun Nida, S.Pd.',
    aliases: ['ade renny sri fathatun nida', 'ade renny', 'ibu ade renny'],
    subjects: [{ mapel: 'Ekonomi', jam: 25 }],
    jamRealAwal: 25,
    jamDapodik: 30,
    catatanKhusus: 'Menerima 5 jam pada kelas XII-3.1 dari Ibu Desita Hayatunnazah.',
  },
  {
    id: 'marissa-hermawati',
    nama: 'Marissa Hermawati, S.Pd.',
    aliases: ['marissa hermawati', 'ibu marissa', 'bu marissa', 'marissa'],
    subjects: [{ mapel: 'Sosiologi', jam: 28 }],
    jamRealAwal: 28,
    jamDapodik: 36,
    catatanKhusus:
      'Jam Dapodik 36 jam sudah mencakup tambahan 5 jam pengalihan kelas XI-4.1 dari Bu Fasya serta tambahan 3 jam dari kelas baru X-11 (tidak dihitung dua kali).',
  },
  {
    id: 'ajeng-budi-anggreiny',
    nama: 'Ajeng Budi Anggreiny, S.Pd.',
    aliases: ['ajeng budi anggreiny', 'ibu ajeng', 'ajeng'],
    subjects: [{ mapel: 'Biologi', jam: 30 }],
    jamRealAwal: 30,
    jamDapodik: 33,
    catatanKhusus: 'Jam Dapodik 33 jam (terdapat tambahan 3 jam dari kelas baru X-11).',
  },
  {
    id: 'noor-wijayanti',
    nama: 'Noor Wijayanti, S.Pd.',
    aliases: ['noor wijayanti', 'noor'],
    subjects: [{ mapel: 'Bahasa Inggris Tingkat Lanjut', jam: 25 }],
    jamRealAwal: 25,
    jamDapodik: 30,
    catatanKhusus: 'Menerima 5 jam (XI-4.1) dari M. Ramdani sebagai antisipasi agar total jam mengajar tidak tepat 25 jam.',
  },
  {
    id: 'maya-novita-sari',
    nama: 'Maya Novita Sari, S.Pd.',
    aliases: ['maya novita sari', 'maya novita', 'maya'],
    subjects: [{ mapel: 'Pendidikan Pancasila', jam: 30 }],
    jamRealAwal: 30,
    jamDapodik: 34,
    catatanKhusus: 'Menerima 2 jam (XII-1.1) dari Rachmawati dan 2 jam kelas baru X-11 sebagai langkah antisipasi linearitas Info GTK.',
  },
  {
    id: 'riska-purnamasari',
    nama: 'Riska Purnamasari, S.Pd.',
    aliases: ['riska purnamasari', 'riska'],
    subjects: [{ mapel: 'Biologi', jam: 25 }],
    jamRealAwal: 25,
    jamDapodik: 30,
    catatanKhusus:
      'Menerima 5 jam (XII-2.3) dari Diar Kusumawati. Peminjaman tetap dipertahankan untuk menjaga stabilitas perhitungan Info GTK.',
  },
  {
    id: 'dara-aulia-ruhiyat',
    nama: 'Dara Aulia Ruhiyat, S.Pd.',
    aliases: ['dara aulia ruhiyat', 'bu dara', 'ibu dara', 'dara'],
    subjects: [{ mapel: 'Bahasa Perancis', jam: 30 }],
    jamRealAwal: 30,
    jamDapodik: 17,
    catatanKhusus:
      'Menerima 2 jam (X-10) dari Pak Kevin dan meminjamkan 15 jam (XII-3.3, XII-4.1, XII-4.2 masing-masing 5 jam) kepada Siti Khaerunnisa. Jam yang dipinjamkan bukan jam hilang permanen. Juga mengampu tugas tambahan Kepala Laboratorium (12 jam).',
  },
  {
    id: 'nurmala-sari',
    nama: 'Nurmala Sari, S.Pd.',
    aliases: ['nurmala sari', 'nurmala'],
    subjects: [{ mapel: 'Kimia', jam: 30 }],
    jamRealAwal: 30,
    jamDapodik: 33,
    catatanKhusus: 'Jam Dapodik 33 jam dengan tambahan 3 jam berasal dari kelas baru X-11.',
  },
  {
    id: 'nur-syamsi',
    nama: 'Nur Syamsi, S.Pd.',
    aliases: ['nur syamsi'],
    subjects: [{ mapel: 'Geografi', jam: 28 }],
    jamRealAwal: 28,
    jamDapodik: 31,
    catatanKhusus: 'Jam Dapodik 31 jam dengan tambahan 3 jam berasal dari kelas baru X-11.',
  },
  {
    id: 'i-made-jaya',
    nama: 'I Made Jaya NSP., S.Sn., M.Fil.H',
    aliases: ['i made jaya negara', 'i made jaya nsp'],
    subjects: [{ mapel: 'Pendidikan Agama Hindu', jam: null }],
    jamRealAwal: null,
    jamDapodik: null,
    isNoHourSubject: true,
    catatanKhusus: 'Guru mata pelajaran Pendidikan Agama Hindu (tanpa keterangan alokasi jam).',
  },
  {
    id: 'siti-maria-ulfa',
    nama: 'Siti Maria Ulfa, S.Hum.',
    aliases: ['siti maria ulfa'],
    subjects: [{ mapel: 'Pendidikan Agama Islam', jam: 33 }],
    jamRealAwal: 33,
    jamDapodik: 30,
    catatanKhusus: 'Jam Dapodik 30 jam. Kehilangan 3 jam akibat penghapusan kelas XI-4.2.',
  },
  {
    id: 'mariyah-qibthiyah',
    nama: 'Mariyah Qibthiyah, S.Pd.',
    aliases: ['mariyah qibthiyah'],
    subjects: [{ mapel: 'Pendidikan Agama Islam', jam: 30 }],
    jamRealAwal: 30,
    jamDapodik: 30,
    catatanKhusus: 'Jam Dapodik 30 jam, identik dengan Jam Real (30 jam).',
  },
  {
    id: 'rizki-firmansyah',
    nama: 'Rizki Firmansyah, S.Pd',
    aliases: ['rizki firmansyah'],
    subjects: [{ mapel: 'Bahasa Indonesia', jam: 28 }],
    jamRealAwal: 28,
    jamDapodik: 32,
    catatanKhusus: 'Jam Dapodik 32 jam dengan tambahan 4 jam berasal dari kelas baru X-11.',
  },
  {
    id: 'diar-kusumawati',
    nama: 'Diar Kusumawati, S.Pd.',
    aliases: ['diar kusumawati', 'diar'],
    subjects: [{ mapel: 'Biologi', jam: 30 }],
    jamRealAwal: 30,
    jamDapodik: 25,
    catatanKhusus:
      'Meminjamkan 5 jam (XII-2.3) kepada Riska Purnamasari. Tetap dipertahankan untuk menghindari perhitungan ulang di Info GTK.',
  },
  {
    id: 'ismiatin-nisa',
    nama: 'Ismiatin Nisa, S.Pd.',
    aliases: ['ismiatin nisa', 'ismiatin'],
    subjects: [
      { mapel: 'Matematika Wajib', jam: 12 },
      { mapel: 'Matematika Tingkat Lanjut', jam: 25 },
    ],
    jamRealAwal: 37,
    jamDapodik: 30,
    catatanKhusus:
      'Meminjamkan 12 jam MTK Wajib (XII-1.1, XII-1.2, XII-1.3) kepada Deby & Taruna, dan menerima 5 jam MTK TL (XII-2.3) dari Siti Hilallia agar tetap memenuhi >= 24 jam.',
  },
  {
    id: 'putri-zahrina',
    nama: 'Putri Zahrina, S.Pd.',
    aliases: ['putri zahrina'],
    subjects: [{ mapel: 'PJOK', jam: 30 }],
    jamRealAwal: 30,
    jamDapodik: 27,
    catatanKhusus: 'Meminjamkan 3 jam PJOK (X-9) kepada Suryo Agung Widjaksono.',
  },
  {
    id: 'nurul-luthfa',
    nama: 'Nurul Luthfa, S.Pd.',
    aliases: ['nurul luthfa'],
    subjects: [{ mapel: 'Bahasa Indonesia', jam: 32 }],
    jamRealAwal: 32,
    jamDapodik: 32,
    catatanKhusus: 'Jam Dapodik 32 jam, identik dengan Jam Real (32 jam).',
  },
  {
    id: 'syafiq-fuadi',
    nama: 'Syafiq Fuadi Mayesha, S.Ds.',
    aliases: ['syafiq fuadi mayesha', 'syafiq fuadi', 'pak syafiq', 'syafiq'],
    subjects: [{ mapel: 'Informatika', jam: 29 }],
    jamRealAwal: 29,
    jamDapodik: 26,
    catatanKhusus:
      'Jam Dapodik 26 jam vs Jam Real 29 jam (selisih 3 jam; tambahan 3 jam dari kelas baru X-11 dicatat terpisah dari transaksi peminjaman). Meminjamkan hanya 2 jam Informatika kepada Pak Febry (bukan 5 jam).',
  },
  {
    id: 'mohammad-ramdani',
    nama: 'Mohammad Ramdani Anggi Saputra, S.Pd.',
    aliases: ['mohammad ramdani anggi saputra', 'm ramdani', 'anggi'],
    subjects: [
      { mapel: 'Bahasa Inggris (Cambridge)', jam: 9 },
      { mapel: 'Bahasa Inggris Tingkat Lanjut', jam: 25 },
    ],
    jamRealAwal: 34,
    jamDapodik: 24,
    catatanKhusus: 'Meminjamkan 5 jam B. Inggris Tingkat Lanjut (XI-4.1) kepada Noor Wijayanti.',
  },
  {
    id: 'khoirunnisa-zakiyah',
    nama: 'Khoirunnisa Zakiyah, S.Pd.',
    aliases: ['khoirunnisa zakiyah', 'khoirunnisa'],
    subjects: [{ mapel: 'Sejarah', jam: 24 }],
    jamRealAwal: 24,
    jamDapodik: 24,
    catatanKhusus: 'Jam Dapodik 24 jam, identik dengan Jam Real (24 jam). Meminjamkan alokasi X-11 (3 jam) kepada Achmad Sofiyan.',
  },
  {
    id: 'suryo-agung',
    nama: 'Suryo Agung Widjaksono, S.Or.',
    aliases: ['suryo agung widjaksono', 'suryo agung', 'pak suryo', 'suryo'],
    subjects: [{ mapel: 'PJOK', jam: 33 }],
    jamRealAwal: 33,
    jamDapodik: 36,
    catatanKhusus:
      'Menerima 3 jam (X-9) dari Putri Zahrina dan 3 jam (XII-2.1) dari Nugroho Hadi Saputro. Tidak ada transaksi pemberian jam dari Pak Suryo ke Pak Nugroho pada XII-1.3.',
  },
  {
    id: 'febry-aryanto',
    nama: 'Febry Aryanto, M.Pd.',
    aliases: ['febry aryanto', 'pak febry', 'febry'],
    subjects: [
      { mapel: 'Koding dan Kecerdasan Artifisial', jam: 6 },
      { mapel: 'Fisika', jam: 25 },
    ],
    jamRealAwal: 31,
    jamDapodik: 42,
    catatanKhusus:
      'Hanya mata pelajaran Koding yang linier dengan gelar dan sertifikat PPG Pak Febry. Menerima 13 jam dari Abul Kchair (Koding X-1, X-5, X-6, X-7 & Informatika XI-1.3), 2 jam Informatika dari Pak Syafiq, serta pengalihan tugas tambahan Wakil Kepala Sekolah Bidang Akademik (12 jam ekuivalensi) dari Achmad Sofiyan.',
  },
  {
    id: 'wisnu-wibowo',
    nama: 'Wisnu Wibowo, S.Psi.',
    aliases: ['wisnu wibowo'],
    subjects: [{ mapel: 'Bimbingan Konseling (BK)', jam: null }],
    jamRealAwal: null,
    jamDapodik: null,
    isBk: true,
    bkRombelsReal: ['X-11', 'XI-1.1', 'XI-1.2', 'XI-2.1', 'XI-2.2', 'XI-3.1', 'XI-3.2', 'XI-4.1'],
    bkRombelsDapodik: ['X-11', 'XI-1.1', 'XI-1.2', 'XI-2.1', 'XI-2.2', 'XI-3.1', 'XI-3.2', 'XI-4.1'],
    catatanKhusus: 'Guru BK dengan 8 rombel aktif (memenuhi ambang minimal 5 rombel = 24 jam ekuivalen).',
  },
  {
    id: 'irsal',
    nama: 'Irsal, S.Ag.',
    aliases: ['irsal'],
    subjects: [{ mapel: 'Pendidikan Agama Islam', jam: 33 }],
    jamRealAwal: 33,
    jamDapodik: 33,
    catatanKhusus:
      'Jam Dapodik 33 jam, identik dengan Jam Real (33 jam). Tambahan 3 jam dari kelas baru X-11 sudah tercakup dalam nilai dasar 33 jam (bukan penambahan baru di luar nilai dasar).',
  },
  {
    id: 'nugroho-hadi-saputro',
    nama: 'Nugroho Hadi Saputro, S.Pd.',
    aliases: ['nugroho hadi saputro', 'pak nugroho', 'nugroho'],
    subjects: [{ mapel: 'PJOK', jam: 30 }],
    jamRealAwal: 30,
    jamDapodik: 27,
    catatanKhusus:
      'Kelas XII-1.3 (3 jam) merupakan jam asli milik Pak Nugroho (bukan pemberian dari Pak Suryo). Meminjamkan 3 jam pada kelas XII-2.1 kepada Pak Suryo.',
  },
  {
    id: 'desita-hayatunnazah',
    nama: 'Desita Hayatunnazah, S.Pd.',
    aliases: ['desita hayatunnazah', 'desita'],
    subjects: [{ mapel: 'Ekonomi', jam: 29 }],
    jamRealAwal: 29,
    jamDapodik: 24,
    catatanKhusus: 'Jam Dapodik 24 jam. Meminjamkan 5 jam (XII-3.1) kepada Ibu Ade Renny.',
  },
  {
    id: 'panji-ramadhan',
    nama: 'Muhammad Panji Ramadhan Narang, S.Pd.',
    aliases: ['muhammad panji ramadhan narang', 'pak panji', 'panji'],
    subjects: [{ mapel: 'Fisika', jam: 30 }],
    jamRealAwal: 30,
    jamDapodik: 30,
    catatanKhusus: 'Jam Dapodik 30 jam, identik dengan Jam Real (30 jam).',
  },
  {
    id: 'siti-hilallia-nisa',
    nama: 'Siti Hilallia Nisa, S.Pd.',
    aliases: ['siti hilallia nisa', 'siti hilallia'],
    subjects: [{ mapel: 'Matematika Tingkat Lanjut', jam: 30 }],
    jamRealAwal: 30,
    jamDapodik: 25,
    catatanKhusus: 'Meminjamkan 5 jam MTK TL (XII-2.3) kepada Ismiatin Nisa.',
  },
  {
    id: 'kevin-al-khairi',
    nama: 'Kevin Al Khairi Setiawan, S.Pd.',
    aliases: ['kevin al khairi setiawan', 'kevin al khairi', 'pak kevin', 'kevin'],
    subjects: [{ mapel: 'Bahasa Perancis', jam: 40 }],
    jamRealAwal: 40,
    jamDapodik: 38,
    catatanKhusus:
      'Jam Dapodik 38 jam. Meminjamkan XI-4.1 (5 jam) ke Siti Khaerunnisa dan X-10 (2 jam) ke Bu Dara. Menerima 5 jam pada kelas XI-1.2 (perubahan mapel Kimia ke Bahasa Perancis; sumber asal ditandai untuk konfirmasi). Mengampu tugas tambahan Kepala Perpustakaan (12 jam).',
  },
  {
    id: 'kharina-dian-pratiwi',
    nama: 'Kharina Dian Pratiwi, S.Pd.',
    aliases: ['kharina dian pratiwi', 'bu kharina', 'kharina'],
    subjects: [{ mapel: 'Sosiologi', jam: 27 }],
    jamRealAwal: 27,
    jamDapodik: 27,
    catatanKhusus: 'Jam Dapodik 27 jam, identik dengan Jam Real (27 jam).',
  },
  {
    id: 'suci-sukmawati',
    nama: 'Suci Sukmawati, S.Pd',
    aliases: ['suci sukmawati', 'bu suci', 'suci'],
    subjects: [{ mapel: 'Matematika Wajib', jam: 24 }],
    jamRealAwal: 24,
    jamDapodik: 28,
    catatanKhusus: 'Jam Dapodik 28 jam dengan tambahan 4 jam berasal dari kelas baru X-11.',
  },
  {
    id: 'silvi-hildayara',
    nama: 'Silvi Hildayara Mei Liyanti, S.Pd.',
    aliases: ['silvi hildayara mei liyanti', 'silvi hildayara', 'bu silvi', 'silvi'],
    subjects: [{ mapel: 'Seni Budaya', jam: 32 }],
    jamRealAwal: 32,
    jamDapodik: 34,
    catatanKhusus: 'Jam Dapodik 34 jam dengan tambahan 2 jam berasal dari kelas baru X-11.',
  },
  {
    id: 'racheliana-gani',
    nama: 'Racheliana Gani, S.Pd',
    aliases: ['racheliana gani', 'racheliana'],
    subjects: [{ mapel: 'Matematika Wajib', jam: 36 }],
    jamRealAwal: 36,
    jamDapodik: 24,
    catatanKhusus: 'Meminjamkan 12 jam (XII-2.1 ke Deby; XII-2.2 & XII-4.3 ke Taruna) untuk kebutuhan linearitas Info GTK.',
  },
  {
    id: 'rachmawati',
    nama: 'Rachmawati, S.Pd',
    aliases: ['rachmawati', 'rachma'],
    subjects: [{ mapel: 'Pendidikan Pancasila', jam: 32 }],
    jamRealAwal: 32,
    jamDapodik: 28,
    catatanKhusus: 'Meminjamkan 2 jam (XII-1.1) kepada Maya Novita Sari dan mengalami pengurangan 2 jam akibat penghapusan kelas XI-4.2.',
  },
  {
    id: 'abul-kchair',
    nama: 'Abul Kchair, S.Pd.',
    aliases: ['abul kchair'],
    subjects: [
      { mapel: 'Informatika', jam: 21 },
      { mapel: 'Koding dan Kecerdasan Artifisial', jam: 14 },
    ],
    jamRealAwal: 35,
    jamDapodik: 24,
    catatanKhusus: 'Meminjamkan 13 jam (Koding X-1, X-5, X-6, X-7 @2 jam & Informatika XI-1.3 5 jam) kepada Febry Aryanto.',
  },
  {
    id: 'windi-tri-novita',
    nama: 'Windi Tri Novita, S.Psi.',
    aliases: ['windi tri novita', 'windi trinovita'],
    subjects: [{ mapel: 'Bimbingan Konseling (BK)', jam: null }],
    jamRealAwal: null,
    jamDapodik: null,
    isBk: true,
    bkRombelsReal: ['XII-1.1', 'XII-1.2', 'XII-1.3', 'XII-2.1', 'XII-2.2', 'XII-2.3'],
    bkRombelsDapodik: ['XII-1.1', 'XII-1.2', 'XII-1.3', 'XII-2.1', 'XII-2.2', 'XII-2.3'],
    catatanKhusus: 'Guru BK dengan 6 rombel aktif (memenuhi ambang minimal 5 rombel = 24 jam ekuivalen).',
  },
  {
    id: 'annastasyah-christine',
    nama: 'Annastasyah Christine, S.Sn.',
    aliases: ['annastasyah christine', 'bu anna', 'anna'],
    subjects: [{ mapel: 'Seni Budaya', jam: 30 }],
    jamRealAwal: 30,
    jamDapodik: 28,
    catatanKhusus: 'Jam Dapodik 28 jam. Kehilangan 2 jam akibat penghapusan kelas XI-4.2.',
  },
  {
    id: 'apriliany-kartika-jani',
    nama: 'Apriliany Kartika Jani, S.Pd.',
    aliases: ['apriliany kartika jani', 'apriliana kartika jani', 'bu april', 'april'],
    subjects: [{ mapel: 'Kimia', jam: 30 }],
    jamRealAwal: 30,
    jamDapodik: 30,
    catatanKhusus: 'Jam Dapodik 30 jam, identik dengan Jam Real (30 jam).',
  },
  {
    id: 'mazidah-naim',
    nama: 'Mazidah Naim, S.Pd',
    aliases: ['mazidah naim', 'bu mazidah', 'mazidah'],
    subjects: [{ mapel: 'Kimia', jam: 25 }],
    jamRealAwal: 25,
    jamDapodik: 15,
    catatanKhusus:
      'Jam Dapodik 15 jam. Mengalami perubahan alokasi mata pelajaran pada kelas XI-1.1 (5 jam) dan XI-1.2 (5 jam) — total 10 jam — akibat perubahan mata pelajaran pilihan Kimia menjadi Bahasa Perancis.',
  },
  {
    id: 'sarah',
    nama: 'Sarah, S.K.K.K.',
    aliases: ['sarah', 'bu sarah'],
    subjects: [{ mapel: 'Bahasa Inggris (Cambridge)', jam: 27 }],
    jamRealAwal: 27,
    jamDapodik: 27,
    identitySyncedNote: 'Disinkronkan otomatis ke seluruh sheet & tampilan: Jam Dapodik 27 jam = Jam Real 27 jam.',
    catatanKhusus: 'Jam Dapodik 27 jam, identik dengan Jam Real (27 jam). Tersinkronisasi otomatis pada seluruh tampilan.',
  },
  {
    id: 'fasya-prayunindita',
    nama: 'Fasya Prayunindita, S.Pd',
    aliases: ['fasya prayunindita', 'fasya prayunindia', 'bu fasya', 'fasya'],
    subjects: [{ mapel: 'Sosiologi', jam: 25 }],
    jamRealAwal: 25,
    jamDapodik: 15,
    catatanKhusus:
      'Selisih 10 jam antara Jam Real (25 jam) dan Jam Dapodik (15 jam) terbagi atas dua penyebab berbeda (bukan 10 jam hilang seluruhnya): 5 jam pada kelas XI-4.1 dialihkan kepada Bu Marissa, dan 5 jam pada kelas XI-4.2 hilang karena penghapusan rombel.',
  },
  {
    id: 'hanna-amalia-mahmud',
    nama: 'Hanna Amalia Mahmud, S.Pd.',
    aliases: ['hanna amalia mahmud', 'bu hanna', 'hanna'],
    subjects: [{ mapel: 'Bimbingan Konseling (BK)', jam: null }],
    jamRealAwal: null,
    jamDapodik: null,
    isBk: true,
    bkRombelsReal: ['X-1', 'X-2', 'X-3', 'X-4', 'X-5', 'X-6', 'X-7'],
    bkRombelsDapodik: [],
    bkRombelDetails: [
      { kelas: 'X-1', realGuru: 'Hanna Amalia Mahmud', dapodikGuru: 'Prayuda Utama (Pak Yuda)', note: 'Dipertahankan pada data Dapodik.' },
      { kelas: 'X-2', realGuru: 'Hanna Amalia Mahmud', dapodikGuru: 'Prayuda Utama (Pak Yuda)', note: 'Dipertahankan pada data Dapodik.' },
      { kelas: 'X-3', realGuru: 'Hanna Amalia Mahmud', dapodikGuru: 'Sulistyowati (Bu Sulis)', note: 'Koreksi pembagian Dapodik: Bu Sulis.' },
      { kelas: 'X-4', realGuru: 'Hanna Amalia Mahmud', dapodikGuru: 'Prayuda Utama (Pak Yuda)', note: 'Dipertahankan pada data Dapodik.' },
      { kelas: 'X-5', realGuru: 'Hanna Amalia Mahmud', dapodikGuru: 'Sulistyowati (Bu Sulis)', note: 'Realnya Bu Hanna; pada Dapodik tercatat Bu Sulis (bukan Pak Yuda).' },
      { kelas: 'X-6', realGuru: 'Hanna Amalia Mahmud', dapodikGuru: 'Prayuda Utama (Pak Yuda)', note: 'Dipertahankan pada data Dapodik.' },
      { kelas: 'X-7', realGuru: 'Hanna Amalia Mahmud', dapodikGuru: 'Sulistyowati (Bu Sulis)', note: 'Koreksi pembagian Dapodik: Bu Sulis.' },
    ],
    catatanKhusus:
      'CATATAN KHUSUS: Jumlah rombel Dapodik = 0 rombel, sedangkan jumlah rombel Real = 7 rombel (X-1 sampai X-7). Ketika Bu Hanna berhasil ditarik ke Dapodik, rombel yang sebelumnya diampu sudah mengalami penetapan pada data Dapodik. Oleh karena itu, penempatan rombel tidak dikembalikan secara otomatis kepada Bu Hanna karena dikhawatirkan dapat memengaruhi proses validasi TPG pada Info GTK.',
  },
  {
    id: 'evi-ayu-pandari',
    nama: 'Evi Ayu Pandari, S.S',
    aliases: ['evi ayu pandari', 'evi'],
    subjects: [{ mapel: 'Bahasa Inggris (Cambridge)', jam: 30 }],
    jamRealAwal: 30,
    jamDapodik: 39,
    catatanKhusus: 'Menerima 9 jam (XII-2.2, XII-2.3, XII-3.2) dari Siti Khaerunnisa.',
  },
  {
    id: 'putri-simorangkir',
    nama: 'Putri Simorangkir, S.Pd.',
    aliases: ['putri simorangkir'],
    subjects: [{ mapel: 'Pendidikan Agama Kristen', jam: null }],
    jamRealAwal: null,
    jamDapodik: null,
    isNoHourSubject: true,
    catatanKhusus: 'Guru mata pelajaran Pendidikan Agama Kristen (tanpa keterangan alokasi jam).',
  },
  {
    id: 'sarah-ramadhani-putri',
    nama: 'Sarah Ramadhani Putri, S.Pd.',
    aliases: ['sarah ramadhani putri', 'kusriyanti'],
    subjects: [{ mapel: 'Geografi', jam: 27 }],
    jamRealAwal: 27,
    jamDapodik: null,
    catatanKhusus:
      'Jam Real 27 jam (Geografi). Pada sheet MATRIX terdapat nama "Kusriyanti" pada 7 kelas Geografi (27 jam); memerlukan konfirmasi pemetaan nama di Dapodik/GURU.',
  },
  {
    id: 'yoseph-sumarno',
    nama: 'Yoseph Sumarno, S.Ag.',
    aliases: ['yoseph sumarno'],
    subjects: [{ mapel: 'Pendidikan Agama Katolik', jam: null }],
    jamRealAwal: null,
    jamDapodik: null,
    isNoHourSubject: true,
    catatanKhusus: 'Guru mata pelajaran Pendidikan Agama Katolik (tanpa keterangan alokasi jam).',
  },
];

export const INITIAL_ADDITIONAL_DUTIES: AdditionalDuty[] = [
  {
    id: 'DTY-01',
    teacherId: 'deni-awan',
    title: 'Kepala Sekolah',
    equivalenceHours: 24,
    equivalenceLabel: 'Sesuai ketentuan yang berlaku (24 jam)',
    active: true,
    note: 'Tugas manajerial Kepala Sekolah.',
  },
  {
    id: 'DTY-02',
    teacherId: 'achmad-sofiyan',
    title: 'Wakil Kepala Sekolah Bidang Akademik',
    equivalenceHours: 12,
    equivalenceLabel: '12 jam',
    active: true,
    delegatedToTeacherId: 'febry-aryanto',
    note: 'Tugas tambahan Wakil Kepala Sekolah Bidang Akademik milik Achmad Sofiyan digunakan untuk membantu pemenuhan beban kerja Pak Febry (tidak dihitung ganda pada Achmad Sofiyan).',
  },
  {
    id: 'DTY-03',
    teacherId: 'achmad-sofiyan',
    title: 'Wali Kelas XI-1.3',
    equivalenceHours: 2,
    equivalenceLabel: '2 jam',
    active: true,
    note: 'Digunakan untuk mencukupi beban mengajar Achmad Sofiyan menjadi >= 24 jam.',
  },
  {
    id: 'DTY-04',
    teacherId: 'achmad-sofiyan',
    title: 'Pembina Pramuka Putra',
    equivalenceHours: 2,
    equivalenceLabel: '2 jam',
    active: true,
    note: 'Digunakan untuk mencukupi beban mengajar Achmad Sofiyan menjadi >= 24 jam.',
  },
  {
    id: 'DTY-05',
    teacherId: 'siti-khaerunnisa',
    title: 'Wakil Kepala Sekolah Bidang Humas',
    equivalenceHours: 12,
    equivalenceLabel: '12 jam',
    active: true,
    note: 'Tugas tambahan Wakil Kepala Sekolah Bidang Humas.',
  },
  {
    id: 'DTY-06',
    teacherId: 'kevin-al-khairi',
    title: 'Kepala Perpustakaan',
    equivalenceHours: 12,
    equivalenceLabel: '12 jam',
    active: true,
    note: 'Tugas tambahan Kepala Perpustakaan.',
  },
  {
    id: 'DTY-07',
    teacherId: 'dara-aulia-ruhiyat',
    title: 'Kepala Laboratorium',
    equivalenceHours: 12,
    equivalenceLabel: '12 jam',
    active: true,
    note: 'Tugas tambahan Kepala Laboratorium.',
  },
  {
    id: 'DTY-08',
    teacherId: 'suryaneti',
    title: 'Wali Kelas XI-2.1',
    equivalenceHours: 2,
    equivalenceLabel: '2 jam',
    active: true,
    note: 'Menambah ekuivalensi sehingga total setelah tugas tambahan menjadi 24 jam (22 + 2).',
  },
  {
    id: 'DTY-09',
    teacherId: 'sri-wahyuni',
    title: 'Wali Kelas XII-2.2',
    equivalenceHours: 2,
    equivalenceLabel: '2 jam',
    active: true,
    note: 'Tugas tambahan Wali Kelas XII-2.2.',
  },
  {
    id: 'DTY-10',
    teacherId: 'ika-marsetyassari',
    title: 'Wali Kelas XI-4.1',
    equivalenceHours: 2,
    equivalenceLabel: '2 jam',
    active: true,
    note: 'Menambah ekuivalensi Wali Kelas XI-4.1.',
  },
];

export const INITIAL_TRANSACTIONS: HourTransaction[] = [
  // Ismiatin -> Deby & Taruna
  {
    id: 'TRX-001',
    fromTeacherId: 'ismiatin-nisa',
    toTeacherId: 'deby-kusuma-wardani',
    classCode: 'XII-1.1',
    subject: 'Matematika Wajib',
    hours: 4,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-07',
    note: 'Deby memerlukan tambahan jam karena jam mengajar di kelas XI terbaca tidak linier oleh Info GTK.',
  },
  {
    id: 'TRX-002',
    fromTeacherId: 'ismiatin-nisa',
    toTeacherId: 'taruna',
    classCode: 'XII-1.2',
    subject: 'Matematika Wajib',
    hours: 4,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-07',
    note: 'Taruna memerlukan tambahan jam karena jam mengajar di kelas XI terbaca tidak linier oleh Info GTK.',
  },
  {
    id: 'TRX-003',
    fromTeacherId: 'ismiatin-nisa',
    toTeacherId: 'taruna',
    classCode: 'XII-1.3',
    subject: 'Matematika Wajib',
    hours: 4,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-07',
    note: 'Taruna memerlukan tambahan jam karena jam mengajar di kelas XI terbaca tidak linier oleh Info GTK.',
  },
  // Racheliana -> Deby & Taruna
  {
    id: 'TRX-004',
    fromTeacherId: 'racheliana-gani',
    toTeacherId: 'deby-kusuma-wardani',
    classCode: 'XII-2.1',
    subject: 'Matematika Wajib',
    hours: 4,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-07',
    note: 'Deby memerlukan tambahan jam karena jam mengajar di kelas XI terbaca tidak linier oleh Info GTK.',
  },
  {
    id: 'TRX-005',
    fromTeacherId: 'racheliana-gani',
    toTeacherId: 'taruna',
    classCode: 'XII-2.2',
    subject: 'Matematika Wajib',
    hours: 4,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-07',
    note: 'Taruna memerlukan tambahan jam karena jam mengajar di kelas XI terbaca tidak linier oleh Info GTK.',
  },
  {
    id: 'TRX-006',
    fromTeacherId: 'racheliana-gani',
    toTeacherId: 'taruna',
    classCode: 'XII-4.3',
    subject: 'Matematika Wajib',
    hours: 4,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-07',
    note: 'Taruna memerlukan tambahan jam karena jam mengajar di kelas XI terbaca tidak linier oleh Info GTK.',
  },
  // Siti Hilallia -> Ismiatin
  {
    id: 'TRX-007',
    fromTeacherId: 'siti-hilallia-nisa',
    toTeacherId: 'ismiatin-nisa',
    classCode: 'XII-2.3',
    subject: 'Matematika Tingkat Lanjut',
    hours: 5,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-07',
    note: 'Ismiatin Nisa meminjamkan jam ke Deby & Taruna sehingga butuh tambahan agar tetap memenuhi 24 jam.',
  },
  // Rachmawati -> Maya
  {
    id: 'TRX-008',
    fromTeacherId: 'rachmawati',
    toTeacherId: 'maya-novita-sari',
    classCode: 'XII-1.1',
    subject: 'Pendidikan Pancasila',
    hours: 2,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-07',
    note: 'Antisipasi apabila jam mengajar Maya di kelas XI tidak terbaca linier oleh Info GTK.',
  },
  // M. Ramdani -> Noor
  {
    id: 'TRX-009',
    fromTeacherId: 'mohammad-ramdani',
    toTeacherId: 'noor-wijayanti',
    classCode: 'XI-4.1',
    subject: 'Bahasa Inggris Tingkat Lanjut',
    hours: 5,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-07',
    note: 'Antisipasi linearitas Info GTK agar total jam Noor tidak tepat 25 jam.',
  },
  // Khoirunnisa -> Achmad Sofiyan
  {
    id: 'TRX-010',
    fromTeacherId: 'khoirunnisa-zakiyah',
    toTeacherId: 'achmad-sofiyan',
    classCode: 'X-11',
    subject: 'Sejarah',
    hours: 3,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    isNewClassAllocation: true,
    changedAt: '2026-12-07',
    note: 'Alokasi kelas baru X-11 (3 jam di luar 24 jam dasar X-1 s.d. X-8) dialihkan kepada Achmad Sofiyan.',
  },
  // Siti Khaerunnisa -> Evi Ayu Pandari
  {
    id: 'TRX-011',
    fromTeacherId: 'siti-khaerunnisa',
    toTeacherId: 'evi-ayu-pandari',
    classCode: 'XII-2.2',
    subject: 'Bahasa Inggris (Cambridge)',
    hours: 3,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-07',
    note: 'Tambahan jam karena jam mengajar kelas XI terbaca tidak linier di Info GTK.',
  },
  {
    id: 'TRX-012',
    fromTeacherId: 'siti-khaerunnisa',
    toTeacherId: 'evi-ayu-pandari',
    classCode: 'XII-2.3',
    subject: 'Bahasa Inggris (Cambridge)',
    hours: 3,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-07',
    note: 'Tambahan jam karena jam mengajar kelas XI terbaca tidak linier di Info GTK.',
  },
  {
    id: 'TRX-013',
    fromTeacherId: 'siti-khaerunnisa',
    toTeacherId: 'evi-ayu-pandari',
    classCode: 'XII-3.2',
    subject: 'Bahasa Inggris (Cambridge)',
    hours: 3,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-07',
    note: 'Tambahan jam karena jam mengajar kelas XI terbaca tidak linier di Info GTK.',
  },
  // Diar -> Riska
  {
    id: 'TRX-014',
    fromTeacherId: 'diar-kusumawati',
    toTeacherId: 'riska-purnamasari',
    classCode: 'XII-2.3',
    subject: 'Biologi',
    hours: 5,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-07',
    note: 'Dipertahankan agar Info GTK tidak melakukan perhitungan ulang.',
  },
  // Putri Zahrina -> Suryo Agung
  {
    id: 'TRX-015',
    fromTeacherId: 'putri-zahrina',
    toTeacherId: 'suryo-agung',
    classCode: 'X-9',
    subject: 'PJOK',
    hours: 3,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-07',
    note: 'Tambahan jam karena jam kelas XI terbaca tidak linier di Info GTK.',
  },
  // Abul Kchair -> Febry
  {
    id: 'TRX-016',
    fromTeacherId: 'abul-kchair',
    toTeacherId: 'febry-aryanto',
    classCode: 'X-1',
    subject: 'Koding dan Kecerdasan Artifisial',
    hours: 2,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-07',
    note: 'Mata pelajaran Koding linier dengan sertifikat PPG Pak Febry.',
  },
  {
    id: 'TRX-017',
    fromTeacherId: 'abul-kchair',
    toTeacherId: 'febry-aryanto',
    classCode: 'X-5',
    subject: 'Koding dan Kecerdasan Artifisial',
    hours: 2,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-07',
    note: 'Mata pelajaran Koding linier dengan sertifikat PPG Pak Febry.',
  },
  {
    id: 'TRX-018',
    fromTeacherId: 'abul-kchair',
    toTeacherId: 'febry-aryanto',
    classCode: 'X-6',
    subject: 'Koding dan Kecerdasan Artifisial',
    hours: 2,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-07',
    note: 'Mata pelajaran Koding linier dengan sertifikat PPG Pak Febry.',
  },
  {
    id: 'TRX-019',
    fromTeacherId: 'abul-kchair',
    toTeacherId: 'febry-aryanto',
    classCode: 'X-7',
    subject: 'Koding dan Kecerdasan Artifisial',
    hours: 2,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-07',
    note: 'Mata pelajaran Koding linier dengan sertifikat PPG Pak Febry.',
  },
  {
    id: 'TRX-020',
    fromTeacherId: 'abul-kchair',
    toTeacherId: 'febry-aryanto',
    classCode: 'XI-1.3',
    subject: 'Informatika',
    hours: 5,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-07',
    note: 'Peminjaman jam Informatika XI-1.3 ke Pak Febry.',
  },
  // === PEMBARUAN & VERIFIKASI TABEL SECTION 5 ===
  {
    id: 'TRX-021',
    fromTeacherId: 'achmad-sofiyan',
    toTeacherId: 'febry-aryanto',
    classCode: 'Tugas Tambahan',
    subject: 'Wakil Kepala Sekolah Bidang Akademik',
    hours: 12,
    academicYear: '2026/2027',
    status: 'active',
    category: 'additional_duty_transfer',
    changedAt: '2026-12-09',
    note: 'Pengalihan ekuivalensi tugas tambahan Wakasek Akademik (12 jam) milik Achmad Sofiyan untuk membantu pemenuhan beban kerja Pak Febry.',
  },
  {
    id: 'TRX-022',
    fromTeacherId: 'kevin-al-khairi',
    toTeacherId: 'siti-khaerunnisa',
    classCode: 'XI-4.1',
    subject: 'Bahasa Perancis',
    hours: 5,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-09',
    note: 'Peminjaman jam Bahasa Perancis kelas XI-4.1 dari Pak Kevin kepada Siti Khaerunnisa.',
  },
  {
    id: 'TRX-023',
    fromTeacherId: 'dara-aulia-ruhiyat',
    toTeacherId: 'siti-khaerunnisa',
    classCode: 'XII-3.3',
    subject: 'Bahasa Perancis',
    hours: 5,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-09',
    note: 'Peminjaman jam Bahasa Perancis kelas XII-3.3 dari Bu Dara kepada Siti Khaerunnisa.',
  },
  {
    id: 'TRX-024',
    fromTeacherId: 'dara-aulia-ruhiyat',
    toTeacherId: 'siti-khaerunnisa',
    classCode: 'XII-4.1',
    subject: 'Bahasa Perancis',
    hours: 5,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-09',
    note: 'Peminjaman jam Bahasa Perancis kelas XII-4.1 dari Bu Dara kepada Siti Khaerunnisa.',
  },
  {
    id: 'TRX-025',
    fromTeacherId: 'dara-aulia-ruhiyat',
    toTeacherId: 'siti-khaerunnisa',
    classCode: 'XII-4.2',
    subject: 'Bahasa Perancis',
    hours: 5,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-09',
    note: 'Peminjaman jam Bahasa Perancis kelas XII-4.2 dari Bu Dara kepada Siti Khaerunnisa.',
  },
  {
    id: 'TRX-026',
    fromTeacherId: 'kevin-al-khairi',
    toTeacherId: 'dara-aulia-ruhiyat',
    classCode: 'X-10',
    subject: 'Bahasa Perancis',
    hours: 2,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-09',
    note: 'Peminjaman jam Bahasa Perancis kelas X-10 dari Pak Kevin kepada Bu Dara.',
  },
  {
    id: 'TRX-027',
    fromTeacherId: 'fasya-prayunindita',
    toTeacherId: 'marissa-hermawati',
    classCode: 'XI-4.1',
    subject: 'Sosiologi',
    hours: 5,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-09',
    note: 'Jam Sosiologi kelas XI-4.1 milik Bu Fasya dialihkan kepada Bu Marissa (bukan jam hilang).',
  },
  {
    id: 'TRX-028',
    fromTeacherId: 'syafiq-fuadi',
    toTeacherId: 'febry-aryanto',
    classCode: 'Informatika',
    subject: 'Informatika',
    hours: 2,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-09',
    note: 'Koreksi penting: peminjaman Pak Syafiq kepada Pak Febry hanya 2 jam (bukan 5 jam).',
  },
  {
    id: 'TRX-029-DEL',
    fromTeacherId: 'suryo-agung',
    toTeacherId: 'nugroho-hadi-saputro',
    classCode: 'XII-1.3',
    subject: 'PJOK',
    hours: 3,
    academicYear: '2026/2027',
    status: 'deleted',
    category: 'teaching',
    changedAt: '2026-12-09',
    note: 'DIHAPUS (bukan transaksi): Kelas XII-1.3 merupakan jam asli milik Pak Nugroho, bukan pemberian Pak Suryo.',
  },
  {
    id: 'TRX-030',
    fromTeacherId: 'nugroho-hadi-saputro',
    toTeacherId: 'suryo-agung',
    classCode: 'XII-2.1',
    subject: 'PJOK',
    hours: 3,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-09',
    note: 'Peminjaman jam PJOK kelas XII-2.1 dari Nugroho Hadi Saputro kepada Pak Suryo.',
  },
  {
    id: 'TRX-031',
    fromTeacherId: 'desita-hayatunnazah',
    toTeacherId: 'ade-renny',
    classCode: 'XII-3.1',
    subject: 'Ekonomi',
    hours: 5,
    academicYear: '2026/2027',
    status: 'active',
    category: 'teaching',
    changedAt: '2026-12-09',
    note: 'Peminjaman jam Ekonomi kelas XII-3.1 dari Ibu Desita kepada Ibu Ade Renny.',
  },
  {
    id: 'TRX-032-CONF',
    fromTeacherId: null,
    fromLabel: 'Perlu konfirmasi sumber (penyesuaian Kimia XI-1.2 Bu Mazidah -> Bahasa Perancis)',
    toTeacherId: 'kevin-al-khairi',
    classCode: 'XI-1.2',
    subject: 'Bahasa Perancis',
    hours: 5,
    academicYear: '2026/2027',
    status: 'needs_confirmation',
    category: 'teaching',
    changedAt: '2026-12-09',
    note: 'Penelusuran MATRIX menunjukkan kelas XI-1.2 mengalami perubahan mapel pilihan Kimia (sebelumnya Bu Mazidah) menjadi Bahasa Perancis (tercatat atas nama Pak Kevin). Tidak boleh menetapkan Pak Kevin sebagai pemberi kepada dirinya sendiri; ditandai sebagai temuan untuk konfirmasi.',
  },
];

export const INITIAL_HOUR_LOSSES: HourLossRecord[] = [
  {
    id: 'LOSS-01',
    teacherId: 'achmad-sofiyan',
    classCode: 'XI-4.2',
    subject: 'Sejarah Tingkat Lanjut',
    hours: 5,
    category: 'rombel_deleted',
    reason: 'Penghapusan rombel XI-4.2.',
  },
  {
    id: 'LOSS-02',
    teacherId: 'suryaneti',
    classCode: 'XI-4.2',
    subject: 'Sejarah',
    hours: 2,
    category: 'rombel_deleted',
    reason: 'Kehilangan 2 jam akibat penghapusan kelas XI-4.2.',
  },
  {
    id: 'LOSS-03',
    teacherId: 'sri-wahyuni',
    classCode: 'XI-4.2',
    subject: 'Bahasa Indonesia',
    hours: 4,
    category: 'rombel_deleted',
    reason: 'Koreksi penting: kehilangan 4 jam akibat penghapusan kelas XI-4.2 (bukan 2 jam).',
  },
  {
    id: 'LOSS-04',
    teacherId: 'ika-marsetyassari',
    classCode: 'XI-4.2',
    subject: 'Ekonomi',
    hours: 2,
    category: 'rombel_deleted',
    reason: 'Kehilangan 2 jam akibat penghapusan kelas XI-4.2.',
  },
  {
    id: 'LOSS-05',
    teacherId: 'siti-maria-ulfa',
    classCode: 'XI-4.2',
    subject: 'Pendidikan Agama Islam',
    hours: 3,
    category: 'rombel_deleted',
    reason: 'Kehilangan 3 jam akibat penghapusan kelas XI-4.2.',
  },
  {
    id: 'LOSS-06',
    teacherId: 'rachmawati',
    classCode: 'XI-4.2',
    subject: 'Pendidikan Pancasila',
    hours: 2,
    category: 'rombel_deleted',
    reason: 'Kehilangan 2 jam akibat penghapusan kelas XI-4.2.',
  },
  {
    id: 'LOSS-07',
    teacherId: 'annastasyah-christine',
    classCode: 'XI-4.2',
    subject: 'Seni Budaya',
    hours: 2,
    category: 'rombel_deleted',
    reason: 'Kehilangan 2 jam akibat penghapusan kelas XI-4.2.',
  },
  {
    id: 'LOSS-08',
    teacherId: 'fasya-prayunindita',
    classCode: 'XI-4.2',
    subject: 'Sosiologi',
    hours: 5,
    category: 'rombel_deleted',
    reason: 'Kelas XI-4.2 (5 jam) dihapus dari sistem (terpisah dari 5 jam XI-4.1 yang dialihkan ke Bu Marissa).',
  },
  {
    id: 'LOSS-09',
    teacherId: 'mazidah-naim',
    classCode: 'XI-1.1',
    subject: 'Kimia',
    hours: 5,
    category: 'mapel_changed',
    reason: 'Perubahan mata pelajaran pilihan Kimia menjadi Bahasa Perancis pada kelas XI-1.1.',
  },
  {
    id: 'LOSS-10',
    teacherId: 'mazidah-naim',
    classCode: 'XI-1.2',
    subject: 'Kimia',
    hours: 5,
    category: 'mapel_changed',
    reason: 'Perubahan mata pelajaran pilihan Kimia menjadi Bahasa Perancis pada kelas XI-1.2.',
  },
];

export const INITIAL_CLASS_ADDITIONS: ClassAllocationAddition[] = [
  { id: 'ADD-01', teacherId: 'triman', classCode: 'X-11', subject: 'Fisika', hours: 3, includedInDapodikBase: true, note: 'Tambahan alokasi kelas baru X-11 (sudah tercakup dalam Jam Dapodik 33 jam).' },
  { id: 'ADD-02', teacherId: 'marissa-hermawati', classCode: 'X-11', subject: 'Sosiologi', hours: 3, includedInDapodikBase: true, note: 'Tambahan alokasi kelas baru X-11 (sudah tercakup dalam Jam Dapodik 36 jam).' },
  { id: 'ADD-03', teacherId: 'ajeng-budi-anggreiny', classCode: 'X-11', subject: 'Biologi', hours: 3, includedInDapodikBase: true, note: 'Tambahan alokasi kelas baru X-11 (sudah tercakup dalam Jam Dapodik 33 jam).' },
  { id: 'ADD-04', teacherId: 'nurmala-sari', classCode: 'X-11', subject: 'Kimia', hours: 3, includedInDapodikBase: true, note: 'Tambahan alokasi kelas baru X-11 (sudah tercakup dalam Jam Dapodik 33 jam).' },
  { id: 'ADD-05', teacherId: 'nur-syamsi', classCode: 'X-11', subject: 'Geografi', hours: 3, includedInDapodikBase: true, note: 'Tambahan alokasi kelas baru X-11 (sudah tercakup dalam Jam Dapodik 31 jam).' },
  { id: 'ADD-06', teacherId: 'rizki-firmansyah', classCode: 'X-11', subject: 'Bahasa Indonesia', hours: 4, includedInDapodikBase: true, note: 'Tambahan alokasi kelas baru X-11 (sudah tercakup dalam Jam Dapodik 32 jam).' },
  { id: 'ADD-07', teacherId: 'syafiq-fuadi', classCode: 'X-11', subject: 'Informatika', hours: 3, includedInDapodikBase: false, note: 'Tambahan 3 jam kelas baru X-11 (selisih antara Jam Real 29 dan Jam Dapodik 26 dicatat terpisah dari peminjaman 2 jam ke Pak Febry).' },
  { id: 'ADD-08', teacherId: 'irsal', classCode: 'X-11', subject: 'Pendidikan Agama Islam', hours: 3, includedInDapodikBase: true, note: 'Tambahan 3 jam dari kelas baru X-11 sudah termasuk dalam nilai dasar Jam Dapodik & Jam Real 33 jam.' },
  { id: 'ADD-09', teacherId: 'suci-sukmawati', classCode: 'X-11', subject: 'Matematika Wajib', hours: 4, includedInDapodikBase: true, note: 'Tambahan alokasi kelas baru X-11 (sudah tercakup dalam Jam Dapodik 28 jam).' },
  { id: 'ADD-10', teacherId: 'silvi-hildayara', classCode: 'X-11', subject: 'Seni Budaya', hours: 2, includedInDapodikBase: true, note: 'Tambahan alokasi kelas baru X-11 (sudah tercakup dalam Jam Dapodik 34 jam).' },
  { id: 'ADD-11', teacherId: 'maya-novita-sari', classCode: 'X-11', subject: 'Pendidikan Pancasila', hours: 2, includedInDapodikBase: true, note: 'Tambahan alokasi kelas baru X-11 (sudah tercakup dalam Jam Dapodik 34 jam).' },
];

export const INITIAL_SUBJECT_HISTORY: SubjectChangeHistory[] = [
  {
    id: 'SUBJ-01',
    classCode: 'XI-1.1',
    previousSubject: 'Kimia',
    previousTeacherId: 'mazidah-naim',
    newSubject: 'Bahasa Perancis',
    newTeacherId: 'kevin-al-khairi',
    hours: 5,
    changedAt: '2026-12-09',
    note: 'Sebelumnya merupakan mata pelajaran pilihan Kimia yang diampu Bu Mazidah; disesuaikan menjadi mata pelajaran pilihan Bahasa Perancis.',
  },
  {
    id: 'SUBJ-02',
    classCode: 'XI-1.2',
    previousSubject: 'Kimia',
    previousTeacherId: 'mazidah-naim',
    newSubject: 'Bahasa Perancis',
    newTeacherId: 'kevin-al-khairi',
    hours: 5,
    changedAt: '2026-12-09',
    note: 'Sebelumnya merupakan mata pelajaran pilihan Kimia yang diampu Bu Mazidah; disesuaikan menjadi mata pelajaran pilihan Bahasa Perancis.',
  },
];

export const INITIAL_ROMBEL_CHANGES: RombelChangeRecord[] = [
  {
    id: 'RMB-01',
    classCode: 'XI-4.1',
    changeType: 'adjusted',
    summary: 'Penyesuaian alokasi & pengalihan jam Sosiologi/Bahasa Perancis/B. Inggris TL',
    impactNotes: 'Menerima relokasi sebagian siswa XI-4.2; jam Sosiologi Bu Fasya (5 jam) dialihkan ke Bu Marissa; Bahasa Perancis Pak Kevin (5 jam) ke Bu Siti Khaerunnisa; B. Inggris TL M. Ramdani (5 jam) ke Bu Noor.',
  },
  {
    id: 'RMB-02',
    classCode: 'XI-4.2',
    changeType: 'deleted',
    summary: 'Penghapusan Rombongan Belajar XI-4.2 pada Dapodik',
    impactNotes: 'Siswa XI-4.2 direlokasi ke XI-1.1, XI-1.2, XI-1.3, XI-2.1, XI-2.2, dan XI-4.1. Mengakibatkan pengurangan jam bagi Achmad Sofiyan (5), Suryaneti (2), Sri Wahyuni (4), Ika (2), Siti Maria Ulfa (3), Rachmawati (2), Anna (2), dan Fasya (5). Tidak dihitung sebagai alokasi aktif.',
  },
  {
    id: 'RMB-03',
    classCode: 'XI-1.1',
    changeType: 'mapel_changed',
    summary: 'Perubahan Mata Pelajaran Pilihan: Kimia menjadi Bahasa Perancis (5 jam)',
    impactNotes: 'Mengurangi alokasi Kimia Bu Mazidah (-5 jam) dan menambah alokasi Bahasa Perancis pada kelas XI-1.1.',
  },
  {
    id: 'RMB-04',
    classCode: 'XI-1.2',
    changeType: 'mapel_changed',
    summary: 'Perubahan Mata Pelajaran Pilihan: Kimia menjadi Bahasa Perancis (5 jam)',
    impactNotes: 'Mengurangi alokasi Kimia Bu Mazidah (-5 jam); pada MATRIX tercatat Bahasa Perancis atas nama Pak Kevin (ditandai untuk konfirmasi sumber transaksi).',
  },
  {
    id: 'RMB-05',
    classCode: 'X-11',
    changeType: 'new_class',
    summary: 'Pembentukan Rombongan Belajar Baru X-11',
    impactNotes: 'Menambah alokasi jam mengajar bagi Triman (+3), Marissa (+3), Ajeng (+3), Nurmala (+3), Nur Syamsi (+3), Rizki Firmansyah (+4), Suci (+4), Silvi (+2), Maya (+2), Irsal (tercakup 33), Syafiq (+3 selisih), serta Achmad Sofiyan (+3 dari Khoirunnisa).',
  },
];

export function matchTeacherIdByName(rawName: string, teachers: TeacherEntity[]): string | null {
  const key = normalizeKey(rawName);
  if (!key) return null;
  for (const t of teachers) {
    if (normalizeKey(t.nama) === key) return t.id;
    if (t.aliases.some((a) => normalizeKey(a) === key)) return t.id;
  }
  const tokens = key.split(' ').filter(Boolean);
  for (const t of teachers) {
    const targetTokens = normalizeKey(t.nama).split(' ').filter(Boolean);
    if (
      tokens.length <= targetTokens.length &&
      tokens.every((tok, idx) => targetTokens[idx] === tok || (tok.length === 1 && targetTokens[idx]?.startsWith(tok)))
    ) {
      return t.id;
    }
  }
  return null;
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 3) return 99;
  const dp = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = dp[j];
      dp[j] =
        a[i - 1] === b[j - 1]
          ? prev
          : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = tmp;
    }
  }
  return dp[n];
}

function tokensMatchFuzzy(relName: string, realName: string): boolean {
  const rt = relName.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
  const st = realName.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
  if (rt.length < 2 || st.length < 2) return false;
  // Same first token and all trailing tokens either match, expand initials (e.g. E U -> Emas Ujung), or distance <= 2
  if (rt[0] !== st[0] && levenshtein(rt[0], st[0]) > 1) return false;
  if (rt.length <= st.length && rt.every((t, i) => st[i] === t || (t.length === 1 && st[i].startsWith(t)) || levenshtein(t, st[i]) <= 2)) {
    return true;
  }
  // Collapsed initials like "eu" -> "emas" "ujung"
  const commonPrefix = rt.slice(0, Math.min(rt.length - 1, st.length));
  if (
    commonPrefix.length >= 2 &&
    commonPrefix.every((t, i) => t === st[i] || levenshtein(t, st[i]) <= 1) &&
    rt.length < st.length
  ) {
    const lastRel = rt[rt.length - 1];
    const remInitials = st.slice(commonPrefix.length).map((w) => w[0]).join('');
    if (lastRel === remInitials) return true;
  }
  return rt.length === st.length && rt.every((t, i) => t === st[i] || levenshtein(t, st[i]) <= 2);
}

export function mergeStudentsAndRelocations(
  realList: Array<{ nama: string; kelasReal: string }>,
  relocationList: Array<{ nama: string; dariKelas: string; keKelas: string; keterangan: string }>,
): StudentRecord[] {
  const out: StudentRecord[] = [];
  const byName = new Map<string, StudentRecord>();

  realList.forEach((s, idx) => {
    const rec: StudentRecord = {
      id: `STD-${String(idx + 1).padStart(4, '0')}`,
      nama: s.nama,
      kelasReal: s.kelasReal,
      kelasDapodik: s.kelasReal,
      status: 'TETAP',
      keterangan: '-',
    };
    out.push(rec);
    byName.set(s.nama.toLowerCase().replace(/[^a-z0-9]/g, ''), rec);
  });

  relocationList.forEach((m, idx) => {
    const clean = m.nama.toLowerCase().replace(/[^a-z0-9]/g, '');
    let found = byName.get(clean);
    if (!found) {
      found = out.find((x) => {
        const y = x.nama.toLowerCase().replace(/[^a-z0-9]/g, '');
        return y.startsWith(clean) || clean.startsWith(y);
      });
    }
    if (!found && m.dariKelas) {
      found = out.find(
        (x) => x.kelasReal === m.dariKelas && tokensMatchFuzzy(m.nama, x.nama),
      );
    }
    if (found) {
      found.kelasDapodik = m.keKelas;
      found.status = found.kelasReal !== m.keKelas ? 'RELOKASI' : 'TETAP';
      found.keterangan = m.keterangan;
      if (!found.kelasReal && m.dariKelas) found.kelasReal = m.dariKelas;
    } else {
      const rec: StudentRecord = {
        id: `STD-REL-${String(idx + 1).padStart(3, '0')}`,
        nama: m.nama,
        kelasReal: m.dariKelas,
        kelasDapodik: m.keKelas,
        status: m.dariKelas !== m.keKelas ? 'RELOKASI' : 'TETAP',
        keterangan: m.keterangan,
      };
      out.push(rec);
      byName.set(clean, rec);
    }
  });

  return out;
}

export function buildStudentsFromSnapshot(): StudentRecord[] {
  return mergeStudentsAndRelocations(snapshot.studentsReal, snapshot.relocations);
}

export function buildMatrixFromSnapshot(teachers: TeacherEntity[]): MatrixEntry[] {
  return snapshot.matrix.map((m) => ({
    tingkat: m.tingkat,
    kelas: m.kelas,
    mapel: m.mapel,
    guru: m.guru,
    teacherId: matchTeacherIdByName(m.guru, teachers),
    jam: m.jam,
  }));
}

export function createInitialStore(): PosdimStore {
  const teachers = structuredClone(INITIAL_TEACHERS);
  return {
    version: CURRENT_STORE_VERSION,
    academicYear: '2026/2027',
    spreadsheetId: snapshot.spreadsheetId,
    lastSyncedAt: snapshot.fetchedAt,
    teachers,
    transactions: structuredClone(INITIAL_TRANSACTIONS),
    additionalDuties: structuredClone(INITIAL_ADDITIONAL_DUTIES),
    hourLosses: structuredClone(INITIAL_HOUR_LOSSES),
    classAdditions: structuredClone(INITIAL_CLASS_ADDITIONS),
    subjectHistory: structuredClone(INITIAL_SUBJECT_HISTORY),
    rombelChanges: structuredClone(INITIAL_ROMBEL_CHANGES),
    students: buildStudentsFromSnapshot(),
    matrix: buildMatrixFromSnapshot(teachers),
    auditLog: [
      {
        id: 'AUD-INIT-001',
        timestamp: '2026-12-09T01:31:00+07:00',
        objectType: 'sync',
        objectId: 'SYSTEM',
        objectLabel: 'Inisialisasi & Sinkronisasi Master POSDIM',
        beforeData: null,
        afterData: {
          teachers: teachers.length,
          transactions: INITIAL_TRANSACTIONS.length,
          duties: INITIAL_ADDITIONAL_DUTIES.length,
        },
        reason: 'Sinkronisasi menyeluruh data GURU, MATRIX, DAFTAR SISWA REAL, SISWA, tugas tambahan, ekuivalensi BK, dan koreksi transaksi.',
      },
    ],
  };
}

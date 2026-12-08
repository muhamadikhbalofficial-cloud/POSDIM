// ============ POSDIM - Code.gs (v8: Single Source of Truth & Rekonsiliasi) ============
// Pengelolaan Optimalisasi dan Sinkronisasi Data Jam Mengajar - SMAS Angkasa 1 Halim Perdanakusuma (TP 2026/2027)
// Catatan:
// - Bahasa menggunakan ejaan baku "Bahasa Perancis".
// - BK menggunakan ekuivalensi 5 rombel = 24 jam (1 rombel = 4.8 jam).
// - Tugas tambahan Wakil Kepala Sekolah Bidang Akademik milik Achmad Sofiyan (12 jam) didelegasikan ke Febry Aryanto (tidak dihitung ganda).
// - Transaksi XII-1.3 (Suryo -> Nugroho) dihapus; Syafiq -> Febry tercatat 2 jam; Sri Wahyuni kehilangan 4 jam (XI-4.2);
//   Bu Fasya selisih 10 jam dipisah menjadi 5 jam dialihkan ke Bu Marissa (XI-4.1) + 5 jam dihapus (XI-4.2).
// - X-11 Khoirunnisa -> Achmad Sofiyan (3 jam) bertanda kelas baru (tidak memotong basis 24 jam X-1..X-8 Bu Khoirunnisa).
// - Sarah, S.K.K.K. disinkronkan 27 jam Dapodik = 27 jam Real.

const SPREADSHEET_ID = '1Hnc9TZZ3zZp7qzIZxxpPknbtmUqOOYbfymW-No0H8SM';
const SHEET_GURU = 'GURU';
const SHEET_REAL = 'DAFTAR SISWA REAL (ABSENSI)';
const SHEET_SISWA = 'SISWA';
const SHEET_MATRIX = 'MATRIX';
const CACHE_KEY = 'POSDIM_V8';
const CACHE_TTL = 600;
const CHUNK = 30000;

const NAMA_LENGKAP = [
  'Deni Awan, S.H., M.M., M.Kn.', 'Achmad Sofiyan, M.Pd.', 'Prayuda Utama, M.Pd.', 'Siti Khaerunnisa, S.Pd.',
  'Irda Andayani, S.Pd.', 'Triman, S.Pd.', 'Suryaneti, S.Pd.', 'Sri Wahyuni, S.Pd.', 'Sulistyowati, S.Pd.',
  'Ika Marsetyassari, S.Pd.', 'Wahzun Agus Susilowati, S.Pd.', 'Taruna, S.Si., Gr.', 'Misi Rayuni Anda, S.Pd.',
  'Deby Kusuma Wardani, S.Pd.', 'Ade Renny Sri Fathatun Nida, S.Pd.', 'Marissa Hermawati, S.Pd.',
  'Ajeng Budi Anggreiny, S.Pd.', 'Noor Wijayanti, S.Pd.', 'Maya Novita Sari, S.Pd.', 'Riska Purnamasari, S.Pd.',
  'Dara Aulia Ruhiyat, S.Pd.', 'Nurmala Sari, S.Pd.', 'Nur Syamsi, S.Pd.', 'I Made Jaya NSP., S.Sn., M.Fil.H',
  'Siti Maria Ulfa, S.Hum.', 'Mariyah Qibthiyah, S.Pd.', 'Rizki Firmansyah, S.Pd', 'Diar Kusumawati, S.Pd.',
  'Ismiatin Nisa, S.Pd.', 'Putri Zahrina, S.Pd.', 'Nurul Luthfa, S.Pd.', 'Syafiq Fuadi Mayesha, S.Ds.',
  'Mohammad Ramdani Anggi Saputra, S.Pd.', 'Khoirunnisa Zakiyah, S.Pd.', 'Suryo Agung Widjaksono, S.Or.',
  'Febry Aryanto, M.Pd.', 'Wisnu Wibowo, S.Psi.', 'Irsal, S.Ag.', 'Nugroho Hadi Saputro, S.Pd.',
  'Desita Hayatunnazah, S.Pd.', 'Muhammad Panji Ramadhan Narang, S.Pd.', 'Siti Hilallia Nisa, S.Pd.',
  'Kevin Al Khairi Setiawan, S.Pd.', 'Kharina Dian Pratiwi, S.Pd.', 'Suci Sukmawati, S.Pd',
  'Silvi Hildayara Mei Liyanti, S.Pd.', 'Racheliana Gani, S.Pd', 'Rachmawati, S.Pd', 'Abul Kchair, S.Pd.',
  'Windi Tri Novita, S.Psi.', 'Annastasyah Christine, S.Sn.', 'Apriliany Kartika Jani, S.Pd.', 'Mazidah Naim, S.Pd',
  'Sarah, S.K.K.K.', 'Fasya Prayunindita, S.Pd', 'Hanna Amalia Mahmud, S.Pd.', 'Evi Ayu Pandari, S.S',
  'Putri Simorangkir, S.Pd.', 'Sarah Ramadhani Putri, S.Pd.', 'Yoseph Sumarno, S.Ag.'
];

const JAM_REAL_EXCEL = {
  'Achmad Sofiyan, M.Pd.': [25, [['Sejarah Tingkat Lanjut', 25]]],
  'Siti Khaerunnisa, S.Pd.': [27, [['Bahasa Inggris (Cambridge)', 27]]],
  'Irda Andayani, S.Pd.': [28, [['Bahasa Indonesia', 28]]],
  'Triman, S.Pd.': [30, [['Fisika', 30]]],
  'Suryaneti, S.Pd.': [24, [['Sejarah', 24]]],
  'Sri Wahyuni, S.Pd.': [36, [['Bahasa Indonesia', 36]]],
  'Ika Marsetyassari, S.Pd.': [26, [['Ekonomi', 26]]],
  'Wahzun Agus Susilowati, S.Pd.': [25, [['Bahasa Inggris Tingkat Lanjut', 25]]],
  'Taruna, S.Si., Gr.': [24, [['Matematika Wajib', 24]]],
  'Misi Rayuni Anda, S.Pd.': [24, [['Sejarah', 24]]],
  'Deby Kusuma Wardani, S.Pd.': [28, [['Matematika Wajib', 28]]],
  'Ade Renny Sri Fathatun Nida, S.Pd.': [25, [['Ekonomi', 25]]],
  'Marissa Hermawati, S.Pd.': [28, [['Sosiologi', 28]]],
  'Ajeng Budi Anggreiny, S.Pd.': [30, [['Biologi', 30]]],
  'Noor Wijayanti, S.Pd.': [25, [['Bahasa Inggris Tingkat Lanjut', 25]]],
  'Maya Novita Sari, S.Pd.': [30, [['Pendidikan Pancasila', 30]]],
  'Riska Purnamasari, S.Pd.': [25, [['Biologi', 25]]],
  'Dara Aulia Ruhiyat, S.Pd.': [30, [['Bahasa Perancis', 30]]],
  'Nurmala Sari, S.Pd.': [30, [['Kimia', 30]]],
  'Nur Syamsi, S.Pd.': [28, [['Geografi', 28]]],
  'Siti Maria Ulfa, S.Hum.': [33, [['Pendidikan Agama Islam', 33]]],
  'Mariyah Qibthiyah, S.Pd.': [30, [['Pendidikan Agama Islam', 30]]],
  'Rizki Firmansyah, S.Pd': [28, [['Bahasa Indonesia', 28]]],
  'Diar Kusumawati, S.Pd.': [30, [['Biologi', 30]]],
  'Ismiatin Nisa, S.Pd.': [37, [['Matematika Wajib', 12], ['Matematika Tingkat Lanjut', 25]]],
  'Putri Zahrina, S.Pd.': [30, [['PJOK', 30]]],
  'Nurul Luthfa, S.Pd.': [32, [['Bahasa Indonesia', 32]]],
  'Syafiq Fuadi Mayesha, S.Ds.': [29, [['Informatika', 29]]],
  'Mohammad Ramdani Anggi Saputra, S.Pd.': [34, [['Bahasa Inggris (Cambridge)', 9], ['Bahasa Inggris Tingkat Lanjut', 25]]],
  'Khoirunnisa Zakiyah, S.Pd.': [24, [['Sejarah', 24]]],
  'Suryo Agung Widjaksono, S.Or.': [33, [['PJOK', 33]]],
  'Febry Aryanto, M.Pd.': [31, [['Koding dan Kecerdasan Artifisial', 6], ['Fisika', 25]]],
  'Irsal, S.Ag.': [33, [['Pendidikan Agama Islam', 33]]],
  'Nugroho Hadi Saputro, S.Pd.': [30, [['PJOK', 30]]],
  'Desita Hayatunnazah, S.Pd.': [29, [['Ekonomi', 29]]],
  'Muhammad Panji Ramadhan Narang, S.Pd.': [30, [['Fisika', 30]]],
  'Siti Hilallia Nisa, S.Pd.': [30, [['Matematika Tingkat Lanjut', 30]]],
  'Kevin Al Khairi Setiawan, S.Pd.': [40, [['Bahasa Perancis', 40]]],
  'Kharina Dian Pratiwi, S.Pd.': [27, [['Sosiologi', 27]]],
  'Suci Sukmawati, S.Pd': [24, [['Matematika Wajib', 24]]],
  'Silvi Hildayara Mei Liyanti, S.Pd.': [32, [['Seni Budaya', 32]]],
  'Racheliana Gani, S.Pd': [36, [['Matematika Wajib', 36]]],
  'Rachmawati, S.Pd': [32, [['Pendidikan Pancasila', 32]]],
  'Abul Kchair, S.Pd.': [35, [['Informatika', 21], ['Koding dan Kecerdasan Artifisial', 14]]],
  'Annastasyah Christine, S.Sn.': [30, [['Seni Budaya', 30]]],
  'Apriliany Kartika Jani, S.Pd.': [30, [['Kimia', 30]]],
  'Mazidah Naim, S.Pd': [25, [['Kimia', 25]]],
  'Sarah, S.K.K.K.': [27, [['Bahasa Inggris (Cambridge)', 27]]],
  'Fasya Prayunindita, S.Pd': [25, [['Sosiologi', 25]]],
  'Evi Ayu Pandari, S.S': [30, [['Bahasa Inggris (Cambridge)', 30]]],
  'Sarah Ramadhani Putri, S.Pd.': [27, [['Geografi', 27]]]
};

// Guru BK: perhitungan menggunakan ekuivalensi rombel (5 rombel = 24 jam, 1 rombel = 4.8 jam)
const GURU_BK = {
  'Prayuda Utama, M.Pd.': {
    rombelReal: ['X-1', 'X-2', 'X-3', 'X-4', 'X-6', 'X-8', 'X-9', 'XII-4.3'],
    rombelDapodik: ['X-1', 'X-2', 'X-3', 'X-4', 'X-6', 'X-8', 'X-9', 'XII-4.3'],
    catatan: 'Pada Dapodik, X-1, X-2, X-4, X-6 dipertahankan pada Pak Yuda; X-5 pada Dapodik tercatat Bu Sulis (bukan Pak Yuda).'
  },
  'Sulistyowati, S.Pd.': {
    rombelReal: ['X-3', 'X-5', 'X-7', 'XI-1.3', 'XII-3.1', 'XII-3.2', 'XII-3.3', 'XII-4.1', 'XII-4.2'],
    rombelDapodik: ['X-3', 'X-5', 'X-7', 'XI-1.3', 'XII-3.1', 'XII-3.2', 'XII-3.3', 'XII-4.1', 'XII-4.2'],
    catatan: 'Mengampu 9 rombel BK; pada Dapodik kelas X-5 tercatat atas nama Bu Sulis.'
  },
  'Wisnu Wibowo, S.Psi.': {
    rombelReal: ['X-11', 'XI-1.1', 'XI-1.2', 'XI-2.1', 'XI-2.2', 'XI-3.1', 'XI-3.2', 'XI-4.1'],
    rombelDapodik: ['X-11', 'XI-1.1', 'XI-1.2', 'XI-2.1', 'XI-2.2', 'XI-3.1', 'XI-3.2', 'XI-4.1'],
    catatan: 'Mengampu 8 rombel aktif (ekuivalen >= 24 jam).'
  },
  'Windi Tri Novita, S.Psi.': {
    rombelReal: ['XII-1.1', 'XII-1.2', 'XII-1.3', 'XII-2.1', 'XII-2.2', 'XII-2.3'],
    rombelDapodik: ['XII-1.1', 'XII-1.2', 'XII-1.3', 'XII-2.1', 'XII-2.2', 'XII-2.3'],
    catatan: 'Mengampu 6 rombel aktif (ekuivalen >= 24 jam).'
  },
  'Hanna Amalia Mahmud, S.Pd.': {
    rombelReal: ['X-1', 'X-2', 'X-3', 'X-4', 'X-5', 'X-6', 'X-7'],
    rombelDapodik: [],
    catatan: 'Rombel Dapodik = 0, Rombel Real = 7 (X-1 s.d. X-7; X-1, X-2, X-4, X-6 di Pak Yuda dan X-3, X-5, X-7 di Bu Sulis). Tidak dikembalikan otomatis demi validasi TPG Info GTK.'
  }
};

// Override Jam Dapodik terverifikasi dari Master Pembaruan POSDIM (berlaku sebagai fallback bila belum lengkap di sheet GURU)
const JAM_DAPODIK_VERIFIED = {
  'Deni Awan, S.H., M.M., M.Kn.': 24,
  'Achmad Sofiyan, M.Pd.': 23,
  'Siti Khaerunnisa, S.Pd.': 33,
  'Irda Andayani, S.Pd.': 28,
  'Triman, S.Pd.': 33,
  'Suryaneti, S.Pd.': 22,
  'Sri Wahyuni, S.Pd.': 32,
  'Ika Marsetyassari, S.Pd.': 24,
  'Wahzun Agus Susilowati, S.Pd.': 25,
  'Misi Rayuni Anda, S.Pd.': 24,
  'Marissa Hermawati, S.Pd.': 36,
  'Ajeng Budi Anggreiny, S.Pd.': 33,
  'Dara Aulia Ruhiyat, S.Pd.': 17,
  'Nurmala Sari, S.Pd.': 33,
  'Nur Syamsi, S.Pd.': 31,
  'Siti Maria Ulfa, S.Hum.': 30,
  'Mariyah Qibthiyah, S.Pd.': 30,
  'Rizki Firmansyah, S.Pd': 32,
  'Nurul Luthfa, S.Pd.': 32,
  'Syafiq Fuadi Mayesha, S.Ds.': 26,
  'Khoirunnisa Zakiyah, S.Pd.': 24,
  'Febry Aryanto, M.Pd.': 42,
  'Irsal, S.Ag.': 33,
  'Desita Hayatunnazah, S.Pd.': 24,
  'Muhammad Panji Ramadhan Narang, S.Pd.': 30,
  'Kevin Al Khairi Setiawan, S.Pd.': 38,
  'Kharina Dian Pratiwi, S.Pd.': 27,
  'Suci Sukmawati, S.Pd': 28,
  'Silvi Hildayara Mei Liyanti, S.Pd.': 34,
  'Annastasyah Christine, S.Sn.': 28,
  'Apriliany Kartika Jani, S.Pd.': 30,
  'Mazidah Naim, S.Pd': 15,
  'Sarah, S.K.K.K.': 27,
  'Fasya Prayunindita, S.Pd': 15
};

const TUGAS_TAMBAHAN_VERIFIED = [
  { guru: 'Dara Aulia Ruhiyat, S.Pd.', tugas: 'Kepala Laboratorium', jam: 12, catatan: 'Aktif penuh' },
  { guru: 'Kevin Al Khairi Setiawan, S.Pd.', tugas: 'Kepala Perpustakaan', jam: 12, catatan: 'Aktif penuh' },
  { guru: 'Siti Khaerunnisa, S.Pd.', tugas: 'Wakil Kepala Sekolah Bidang Humas', jam: 12, catatan: 'Aktif penuh' },
  { guru: 'Febry Aryanto, M.Pd.', tugas: 'Wakil Kepala Sekolah Bidang Akademik (Alih Tugas)', jam: 12, catatan: 'Pengalihan tugas milik Achmad Sofiyan; tidak dihitung ganda' },
  { guru: 'Achmad Sofiyan, M.Pd.', tugas: 'Wali Kelas XI-1.3 & Pembina Pramuka Putra', jam: 4, catatan: 'Wali Kelas 2 jam + Pramuka Putra 2 jam; Wakasek Akademik dialihkan ke Febry' },
  { guru: 'Suryaneti, S.Pd.', tugas: 'Wali Kelas XI-2.1', jam: 2, catatan: 'Total Dapodik setelah tugas tambahan = 24 jam' },
  { guru: 'Sri Wahyuni, S.Pd.', tugas: 'Wali Kelas XII-2.2', jam: 2, catatan: 'Kehilangan 4 jam pada XI-4.2' },
  'Ika Marsetyassari, S.Pd.': { tugas: 'Wali Kelas XI-4.1', jam: 2 }
];

const MEMINJAMKAN_VERIFIED = {
  'Siti Khaerunnisa, S.Pd.': 'Bahasa Inggris (Cambridge) XII-2.2, XII-2.3, XII-3.2 (9 jam ke Evi Ayu Pandari)',
  'Siti Hilallia Nisa, S.Pd.': 'MTK TL XII-2.3 (5 jam ke Ismiatin Nisa)',
  'Noor Wijayanti, S.Pd.': 'Bahasa Inggris TL XI-4.1 (5 jam ke Mohammad Ramdani)',
  'Mohammad Ramdani Anggi Saputra, S.Pd.': 'Bahasa Inggris TL XI-4.1 (5 jam ke Noor Wijayanti)',
  'Dara Aulia Ruhiyat, S.Pd.': 'Bahasa Perancis XII-3.3, XII-4.1, XII-4.2 (15 jam ke Siti Khaerunnisa)',
  'Ismiatin Nisa, S.Pd.': 'MTK Wajib XII-1.1 (4 jam ke Deby), XII-1.2 & XII-1.3 (8 jam ke Taruna)',
  'Diar Kusumawati, S.Pd.': 'Biologi XI-2.3 (5 jam ke Riska Purnamasari)',
  'Putri Zahrina, S.Pd.': 'PJOK X-11 (3 jam ke Suryo Agung)',
  'Syafiq Fuadi Mayesha, S.Ds.': 'Informatika (2 jam ke Febry Aryanto)',
  'Khoirunnisa Zakiyah, S.Pd.': 'Sejarah X-11 alokasi kelas baru (3 jam ke Achmad Sofiyan)',
  'Nugroho Hadi Saputro, S.Pd.': 'PJOK XII-2.1 (3 jam ke Suryo Agung)',
  'Desita Hayatunnazah, S.Pd.': 'Ekonomi X-11 (3 jam ke Ade Renny)',
  'Kevin Al Khairi Setiawan, S.Pd.': 'Bahasa Perancis XI-4.1 (5 jam ke Siti Khaerunnisa) & X-11 (2 jam ke Desita)',
  'Racheliana Gani, S.Pd': 'MTK Wajib XII-2.1 (4 jam ke Deby), XII-2.2 & XII-4.3 (8 jam ke Taruna)',
  'Rachmawati, S.Pd': 'Pendidikan Pancasila XII-1.1 (2 jam ke Maya Novita Sari)',
  'Abul Kchair, S.Pd.': 'Koding dan Kecerdasan Artifisial (13 jam ke Febry Aryanto)',
  'Fasya Prayunindita, S.Pd': 'Sosiologi XI-4.1 (5 jam ke Marissa Hermawati; catatan XI-4.2 5 jam dihapus)'
};

const MENERIMA_VERIFIED = {
  'Achmad Sofiyan, M.Pd.': 'Sejarah X-11 (3 jam dari Khoirunnisa Zakiyah) + Pengalihan tugas Wakasek Akademik tidak dihitung ganda',
  'Siti Khaerunnisa, S.Pd.': 'Bahasa Perancis XI-4.1 (5 jam dari Kevin) & XII-3.3, XII-4.1, XII-4.2 (15 jam dari Dara)',
  'Ade Renny Sri Fathatun Nida, S.Pd.': 'Ekonomi X-11 (3 jam dari Desita Hayatunnazah)',
  'Marissa Hermawati, S.Pd.': 'Sosiologi XI-4.1 (5 jam dari Fasya) & X-11 (3 jam dari Febry/alokasi kelas baru)',
  'Noor Wijayanti, S.Pd.': 'Bahasa Inggris TL XI-4.1 (5 jam dari Mohammad Ramdani)',
  'Maya Novita Sari, S.Pd.': 'Pendidikan Pancasila XII-1.1 (2 jam dari Rachmawati)',
  'Riska Purnamasari, S.Pd.': 'Biologi XI-2.3 (5 jam dari Diar Kusumawati)',
  'Ismiatin Nisa, S.Pd.': 'MTK TL XII-2.3 (5 jam dari Siti Hilallia Nisa)',
  'Deby Kusuma Wardani, S.Pd.': 'MTK Wajib XII-1.1 (4 jam dari Ismiatin) & XII-2.1 (4 jam dari Racheliana)',
  'Taruna, S.Si., Gr.': 'MTK Wajib XII-1.2, XII-1.3 (8 jam dari Ismiatin) & XII-2.2, XII-4.3 (8 jam dari Racheliana)',
  'Desita Hayatunnazah, S.Pd.': 'Bahasa Perancis X-11 (2 jam dari Kevin Al Khairi)',
  'Suryo Agung Widjaksono, S.Or.': 'PJOK X-11 (3 jam dari Putri Zahrina) & XII-2.1 (3 jam dari Nugroho)',
  'Febry Aryanto, M.Pd.': 'Informatika (2 jam dari Syafiq), Koding (13 jam dari Abul Kchair) & Wakasek Akademik (12 jam dari Achmad Sofiyan)',
  'Kevin Al Khairi Setiawan, S.Pd.': 'Perlu konfirmasi XI-1.2 (5 jam Kimia -> Bahasa Perancis, sumber belum tercatat final)',
  'Evi Ayu Pandari, S.S': 'Bahasa Inggris (Cambridge) XII-2.2, XII-2.3, XII-3.2 (9 jam dari Siti Khaerunnisa)'
};

const TANPA_JAM = {
  'I Made Jaya NSP., S.Sn., M.Fil.H': ['Pendidikan Agama Hindu'],
  'Putri Simorangkir, S.Pd.': ['Pendidikan Agama Kristen'],
  'Yoseph Sumarno, S.Ag.': ['Pendidikan Agama Katolik']
};

const KEPSEK = 'Deni Awan, S.H., M.M., M.Kn.';
const KEPSEK_JAM = 24;

const ALIAS = {
  'i made jaya negara': 'I Made Jaya NSP., S.Sn., M.Fil.H',
  'apriliana kartika jani': 'Apriliany Kartika Jani, S.Pd.',
  'fasya prayunindia': 'Fasya Prayunindita, S.Pd',
  'windi trinovita': 'Windi Tri Novita, S.Psi.'
};

let DUP_ = [];

function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('POSDIM | SMAS Angkasa 1 Halim Perdanakusuma')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

const key_ = s => String(s || '').toLowerCase().replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
const baseName_ = s => key_(String(s || '').split(',')[0]);

function normalizeMapel_(m) {
  return String(m || '').trim().replace(/Bahasa Prancis/gi, 'Bahasa Perancis');
}

function kelasOf_(v) {
  const s = String(v || '').toUpperCase().replace(/\s+/g, '').replace('XI-.13', 'XI-1.3');
  return /^(XII|XI|X)-\d/.test(s) ? s : '';
}

function col_(h, re, fallback) {
  const i = h.findIndex(x => re.test(x));
  return i >= 0 ? i : fallback;
}

function tokMatch_(a, b) {
  return a.length <= b.length && a.every((t, i) => b[i] === t || (t.length === 1 && b[i] && b[i][0] === t));
}

let NL_ = null;
function withGelar_(nama) {
  if (!NL_) NL_ = NAMA_LENGKAP.map(n => { const b = baseName_(n); return { n: n, b: b, t: b.split(' ') }; });
  const t = baseName_(nama).split(' ').filter(Boolean);
  if (!t.length) return String(nama || '').trim();
  const joined = t.join(' ');
  for (const a in ALIAS) if (joined === a || joined.indexOf(a + ' ') === 0) return ALIAS[a];
  const exact = NL_.find(x => x.b === joined);
  if (exact) return exact.n;
  const c = NL_.find(x => tokMatch_(t, x.t));
  return c ? c.n : String(nama || '').trim();
}

let SS_ = null;
function ss_() { return SS_ || (SS_ = SpreadsheetApp.openById(SPREADSHEET_ID)); }

function readTable_(name, optional) {
  const ss = ss_();
  const want = name.toUpperCase();
  const sh = ss.getSheets().find(s => s.getName().trim().toUpperCase() === want);
  if (!sh) {
    if (optional) return null;
    throw new Error('Sheet "' + name + '" tidak ditemukan.');
  }
  const v = sh.getDataRange().getDisplayValues();
  let hi = v.findIndex((r, i) => i < 15 && r.some(c => /^(NAMA|GURU)\b/i.test(String(c).trim())));
  if (hi < 0) hi = 0;
  return { h: v[hi].map(c => String(c).trim().toUpperCase()), rows: v.slice(hi + 1) };
}

function getDataGuru() {
  const t = readTable_(SHEET_GURU);
  const h = t.h;
  const iN = col_(h, /^NAMA/, 1), iR = col_(h, /JAM.*REAL/, 2), iD = col_(h, /JAM.*DAPODIK/, 3),
        iP = col_(h, /MEMINJAM/, 4), iM = col_(h, /MENERIMA/, 5), iK = col_(h, /KETERANGAN/, 6);
  const sheet = {}, order = [];
  DUP_ = [];
  t.rows.forEach(r => {
    const raw = String(r[iN] || '').trim();
    if (!raw || /^nama/i.test(raw)) return;
    const nama = withGelar_(raw);
    if (sheet[nama]) { DUP_.push(nama); return; }
    sheet[nama] = r;
    order.push(nama);
  });

  const names = NAMA_LENGKAP.filter(n => JAM_REAL_EXCEL[n] || GURU_BK[n] || TANPA_JAM[n] || n === KEPSEK || sheet[n])
    .concat(order.filter(n => NAMA_LENGKAP.indexOf(n) < 0));

  return names.map(nama => {
    const r = sheet[nama];
    const x = JAM_REAL_EXCEL[nama];
    const bk = GURU_BK[nama];
    const tj = !!TANPA_JAM[nama];
    const ks = nama === KEPSEK;
    const txt = i => r ? (String(r[i] || '-').trim() || '-') : '-';
    const tugasTambahan = TUGAS_TAMBAHAN_VERIFIED.filter(tt => tt.guru === nama);
    const jamTugasTambahan = tugasTambahan.reduce((a, b) => a + b.jam, 0);

    if (tj) {
      return {
        nama: nama,
        tanpaJam: true,
        isBk: false,
        mapel: TANPA_JAM[nama].map(m => ({ m: normalizeMapel_(m), j: null })),
        jamReal: null,
        jamDapodik: null,
        tugasTambahan: tugasTambahan,
        jamTugasTambahan: jamTugasTambahan,
        meminjamkan: txt(iP),
        menerima: txt(iM),
        keterangan: txt(iK)
      };
    }

    if (bk) {
      const rReal = bk.rombelReal.length;
      const rDap = bk.rombelDapodik.length;
      return {
        nama: nama,
        tanpaJam: false,
        isBk: true,
        mapel: [{ m: 'Bimbingan Konseling (BK)', j: null }],
        rombelReal: rReal,
        rombelDapodik: rDap,
        rombelRealList: bk.rombelReal,
        rombelDapodikList: bk.rombelDapodik,
        ekuivalenJamReal: Math.round(rReal * 4.8 * 10) / 10,
        ekuivalenJamDapodik: Math.round(rDap * 4.8 * 10) / 10,
        jamReal: null,
        jamDapodik: null,
        tugasTambahan: tugasTambahan,
        jamTugasTambahan: jamTugasTambahan,
        meminjamkan: txt(iP),
        menerima: txt(iM),
        keterangan: bk.catatan
      };
    }

    if (ks) {
      const jd = r && Number(r[iD]) ? Number(r[iD]) : KEPSEK_JAM;
      return {
        nama: nama,
        tanpaJam: false,
        isBk: false,
        mapel: [{ m: 'Kepala Sekolah (Tugas Manajerial)', j: KEPSEK_JAM }],
        jamReal: KEPSEK_JAM,
        jamDapodik: jd,
        tugasTambahan: [],
        jamTugasTambahan: 0,
        meminjamkan: '-',
        menerima: '-',
        keterangan: 'Kepala Sekolah: ekuivalensi beban kerja 24 jam.'
      };
    }

    const mapel = x ? x[1].map(m => ({ m: normalizeMapel_(m[0]), j: m[1] })) : [];
    const jamReal = x ? x[0] : (r ? Number(r[iR]) || 0 : 0);
    const jamDapodik = (nama === 'Sarah, S.K.K.K.')
      ? 27
      : (r && String(r[iD]).trim() !== '' && !isNaN(Number(r[iD])))
        ? Number(r[iD])
        : (JAM_DAPODIK_VERIFIED[nama] !== undefined ? JAM_DAPODIK_VERIFIED[nama] : null);

    let meminjamkan = MEMINJAMKAN_VERIFIED[nama] || txt(iP);
    let menerima = MENERIMA_VERIFIED[nama] || txt(iM);
    if (nama === 'Suryo Agung Widjaksono, S.Or.') meminjamkan = '-';
    if (nama === 'Nugroho Hadi Saputro, S.Pd.') menerima = '-';
    if (nama === 'Syafiq Fuadi Mayesha, S.Ds.') meminjamkan = 'Informatika (2 jam ke Febry Aryanto)';

    return {
      nama: nama,
      tanpaJam: false,
      isBk: false,
      mapel: mapel,
      jamReal: jamReal,
      jamRealLama: r ? (Number(r[iR]) || 0) : null,
      jamDapodik: jamDapodik,
      tugasTambahan: tugasTambahan,
      jamTugasTambahan: jamTugasTambahan,
      meminjamkan: meminjamkan,
      menerima: menerima,
      keterangan: txt(iK)
    };
  });
}

function getDataSiswa() {
  const real = readTable_(SHEET_REAL, true);
  const rel = readTable_(SHEET_SISWA, true);
  const moves = [];
  if (rel) {
    const h = rel.h, iN = col_(h, /^NAMA/, 1), iR = col_(h, /REAL|DARI/, 2),
          iD = col_(h, /DAPODIK|^KE |TUJUAN/, 3), iK = col_(h, /KET/, 4);
    rel.rows.forEach(r => {
      const nama = String(r[iN] || '').trim();
      if (!nama || /^nama/i.test(nama)) return;
      let a = kelasOf_(r[iR]), b = kelasOf_(r[iD]);
      if (!b) {
        const c = r.map(kelasOf_).filter(Boolean);
        if (c.length >= 2) { a = c[0]; b = c[1]; }
        else if (c.length === 1) b = c[0];
      }
      if (!b) return;
      moves.push({ nama: nama, real: a, dap: b, ket: String(r[iK] || '-').trim() || '-' });
    });
  }

  const out = [], index = {};
  if (real) {
    const iN = col_(real.h, /^NAMA/, 1), iK = col_(real.h, /KELAS/, 2);
    real.rows.forEach(r => {
      const nama = String(r[iN] || '').trim();
      if (!nama || /^nama/i.test(nama)) return;
      const kr = kelasOf_(r[iK]) || String(r[iK] || '').trim().toUpperCase().replace('XI-.13', 'XI-1.3');
      const o = { nama: nama, kelasReal: kr, kelasDapodik: kr, keterangan: '-' };
      out.push(o);
      index[key_(nama)] = o;
    });
  }

  function normTok(s) {
    return key_(s).split(' ').filter(Boolean);
  }
  function editDist(a, b) {
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const c = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + c);
      }
    }
    return dp[m][n];
  }
  function studentSame(relNama, realNama) {
    const a = normTok(relNama), b = normTok(realNama);
    if (!a.length || !b.length) return false;
    if (a.length === b.length) {
      let ok = true;
      for (let i = 0; i < a.length; i++) {
        if (a[i] === b[i]) continue;
        if ((a[i].length === 1 && b[i][0] === a[i]) || (b[i].length === 1 && a[i][0] === b[i])) continue;
        if (a[i].length >= 4 && b[i].length >= 4 && editDist(a[i], b[i]) <= 2) continue;
        ok = false; break;
      }
      if (ok) return true;
    }
    const minLen = Math.min(a.length, b.length);
    if (minLen >= 3 && a.length !== b.length) {
      const shorter = a.length < b.length ? a : b;
      const longer = a.length < b.length ? b : a;
      let prefixOk = true;
      for (let i = 0; i < minLen - 1; i++) {
        if (shorter[i] !== longer[i] && editDist(shorter[i], longer[i]) > 1) { prefixOk = false; break; }
      }
      if (prefixOk) {
        const tailS = shorter[minLen - 1];
        const tailL = longer.slice(minLen - 1).map(t => t[0]).join('');
        if (tailS.length >= 2 && tailS.length <= 4 && tailS === tailL) return true;
      }
    }
    return false;
  }

  moves.forEach(m => {
    const k = key_(m.nama);
    let o = (m.real ? out.find(x => x.kelasReal === m.real && key_(x.nama) === k) : null) || index[k];
    if (!o) {
      o = out.find(x => { const y = key_(x.nama); return y.indexOf(k) === 0 || k.indexOf(y) === 0; });
    }
    if (!o && m.real) {
      o = out.find(x => x.kelasReal === m.real && studentSame(m.nama, x.nama));
    }
    if (!o) {
      o = { nama: m.nama, kelasReal: m.real, kelasDapodik: m.dap, keterangan: m.ket };
      out.push(o);
      index[k] = o;
      return;
    }
    o.kelasDapodik = m.dap;
    o.keterangan = m.ket;
    if (m.real && !o.kelasReal) o.kelasReal = m.real;
  });
  return out;
}

function getDataMatrix() {
  try {
    const t = readTable_(SHEET_MATRIX, true);
    if (!t) return [];
    const h = t.h, iK = col_(h, /KELAS/, 1), iM = col_(h, /MAPEL/, 2), iG = col_(h, /GURU/, 3), iJ = col_(h, /JAM/, 4);
    return t.rows
      .filter(r => String(r[iG] || '').trim() && !/^guru/i.test(String(r[iG] || '').trim()))
      .map(r => ({
        kelas: kelasOf_(r[iK]),
        mapel: normalizeMapel_(r[iM]),
        guru: String(r[iG] || '').trim(),
        jam: Number(r[iJ]) || 0
      }));
  } catch (e) {
    return [];
  }
}

function cachePut_(str) {
  const c = CacheService.getScriptCache(), parts = {}, n = Math.ceil(str.length / CHUNK);
  for (let i = 0; i < n; i++) parts[CACHE_KEY + '_' + i] = str.substr(i * CHUNK, CHUNK);
  parts[CACHE_KEY + '_n'] = String(n);
  c.putAll(parts, CACHE_TTL);
}

function cacheGet_() {
  const c = CacheService.getScriptCache(), n = Number(c.get(CACHE_KEY + '_n'));
  if (!n) return null;
  const keys = [];
  for (let i = 0; i < n; i++) keys.push(CACHE_KEY + '_' + i);
  const o = c.getAll(keys);
  let s = '';
  for (const k of keys) {
    if (o[k] == null) return null;
    s += o[k];
  }
  return s;
}

function clearCache_() {
  const c = CacheService.getScriptCache(), n = Number(c.get(CACHE_KEY + '_n')) || 0, keys = [CACHE_KEY + '_n'];
  for (let i = 0; i < n; i++) keys.push(CACHE_KEY + '_' + i);
  c.removeAll(keys);
}

function build_() {
  const d = {
    guru: getDataGuru(),
    siswa: getDataSiswa(),
    matrix: getDataMatrix(),
    tugasTambahan: TUGAS_TAMBAHAN_VERIFIED,
    updatedAt: new Date().toISOString()
  };
  d.v = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, JSON.stringify(d))).slice(0, 12);
  try { cachePut_(JSON.stringify(d)); } catch (e) {}
  return d;
}

function getAll() {
  const hit = cacheGet_();
  if (hit) { try { return JSON.parse(hit); } catch (e) {} }
  return build_();
}

function refreshData() {
  clearCache_();
  return build_();
}

function onEdit() {
  try { clearCache_(); } catch (e) {}
}

// ---------- Audit Otomatis (Run > auditGuru). Membuat/memperbarui tab AUDIT_GURU tanpa menimpa sheet GURU ----------
function auditGuru() {
  const g = getDataGuru();
  const rows = [[
    'Nama Guru',
    'Mata Pelajaran',
    'Jam Real / Rombel Real',
    'Jam Dapodik / Rombel Dapodik',
    'Selisih',
    'Tugas Tambahan (Jam)',
    'Total Setelah Tugas Tambahan',
    'Status Validasi',
    'Meminjamkan',
    'Menerima',
    'Keterangan'
  ]];

  g.forEach(x => {
    if (x.tanpaJam) {
      rows.push([
        x.nama,
        x.mapel.map(m => m.m).join(', '),
        'Tanpa Jam',
        'Tanpa Jam',
        '',
        x.jamTugasTambahan || 0,
        '',
        'TANPA KETERANGAN JAM',
        x.meminjamkan,
        x.menerima,
        x.keterangan
      ]);
      return;
    }

    if (x.isBk) {
      const selRombel = x.rombelReal - x.rombelDapodik;
      const stBk = x.rombelDapodik >= 5 ? 'MEMENUHI (>= 5 ROMBEL)' : 'KURANG ROMBEL DAPODIK';
      rows.push([
        x.nama,
        'Bimbingan Konseling (BK)',
        x.rombelReal + ' rombel (' + x.ekuivalenJamReal + ' jam)',
        x.rombelDapodik + ' rombel (' + x.ekuivalenJamDapodik + ' jam)',
        selRombel + ' rombel',
        x.jamTugasTambahan || 0,
        x.ekuivalenJamDapodik + (x.jamTugasTambahan || 0),
        stBk,
        x.meminjamkan,
        x.menerima,
        x.keterangan
      ]);
      return;
    }

    const sel = x.jamDapodik == null ? '' : x.jamReal - x.jamDapodik;
    const totalAkhir = x.jamDapodik == null ? '' : x.jamDapodik + (x.jamTugasTambahan || 0);
    const st = x.jamDapodik == null
      ? 'DAPODIK BELUM TERISI'
      : totalAkhir >= 24
        ? (sel === 0 ? 'SAMA (>= 24 JAM)' : 'TERVALIDASI (' + totalAkhir + ' JAM)')
        : 'KURANG DARI 24 JAM';

    rows.push([
      x.nama,
      x.mapel.map(m => m.m + (m.j != null ? ' (' + m.j + ')' : '')).join(' + '),
      x.jamReal,
      x.jamDapodik == null ? '' : x.jamDapodik,
      sel,
      x.jamTugasTambahan || 0,
      totalAkhir,
      st,
      x.meminjamkan,
      x.menerima,
      x.keterangan
    ]);
  });

  const ss = ss_();
  const sh = ss.getSheetByName('AUDIT_GURU') || ss.insertSheet('AUDIT_GURU');
  sh.clear();
  sh.getRange(1, 1, rows.length, 11).setValues(rows);
  sh.setFrozenRows(1);
  Logger.log('Audit selesai. Total guru: ' + g.length + ' | Duplikat di sheet GURU: ' + (DUP_.length ? DUP_.join('; ') : 'tidak ada'));
  clearCache_();
}

function diagnosa() {
  const t0 = Date.now();
  const d = refreshData();
  Logger.log('Guru: ' + d.guru.length);
  Logger.log('Siswa: ' + d.siswa.length + ' | Relokasi: ' + d.siswa.filter(x => x.kelasReal !== x.kelasDapodik).length);
  Logger.log('Matrix: ' + d.matrix.length);
  Logger.log('Waktu muat tanpa cache: ' + (Date.now() - t0) + ' ms');
}

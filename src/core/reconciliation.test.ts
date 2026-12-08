import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialStore } from './seedData';
import { reconcileSystem } from './reconciliation';
import { applyTeacherSyncInstruction } from './sync';

test('Single Source of Truth: 60 teachers loaded without duplicates', () => {
  const store = createInitialStore();
  const names = new Set(store.teachers.map((t) => t.nama));
  assert.equal(store.teachers.length, 60);
  assert.equal(names.size, 60);
});

test('3.1 & 4: Achmad Sofiyan duties & Wakasek delegation without double counting', () => {
  const state = reconcileSystem(createInitialStore());
  const sofyan = state.workloads.find((w) => w.teacher.id === 'achmad-sofiyan');
  const febry = state.workloads.find((w) => w.teacher.id === 'febry-aryanto');
  assert.ok(sofyan && febry);

  assert.equal(sofyan.jamDapodik, 23);
  assert.equal(sofyan.tugasTambahanAktifJam, 4); // Wali Kelas XI-1.3 (2) + Pramuka Putra (2)
  assert.equal(sofyan.tugasTambahanDialihkanJam, 12); // Wakasek Akademik delegated
  assert.equal(sofyan.totalJamAkhir, 27); // 23 + 4 = 27 (12h Wakasek NOT double-counted)

  assert.equal(febry.dutiesReceived.length, 1);
  assert.equal(febry.dutiesReceived[0].title, 'Wakil Kepala Sekolah Bidang Akademik');
  assert.equal(febry.totalJamAkhir, 54); // 42 + 12
});

test('3.2 & 3.35: BK rombel calculation (5 rombel = 24 jam) and Bu Hanna special rule', () => {
  const state = reconcileSystem(createInitialStore());
  const prayuda = state.workloads.find((w) => w.teacher.id === 'prayuda-utama');
  const sulis = state.workloads.find((w) => w.teacher.id === 'sulistyowati');
  const wisnu = state.workloads.find((w) => w.teacher.id === 'wisnu-wibowo');
  const windi = state.workloads.find((w) => w.teacher.id === 'windi-tri-novita');
  const hanna = state.workloads.find((w) => w.teacher.id === 'hanna-amalia-mahmud');

  assert.equal(prayuda?.bkRombelCountReal, 8);
  assert.equal(prayuda?.ekuivalensiBkJam, 24);
  assert.ok(prayuda?.statusFlags.includes('Memenuhi ekuivalensi 24 jam'));

  assert.equal(sulis?.bkRombelCountReal, 9);
  assert.equal(sulis?.ekuivalensiBkJam, 24);

  assert.equal(wisnu?.bkRombelCountReal, 8);
  assert.equal(wisnu?.ekuivalensiBkJam, 24);

  assert.equal(windi?.bkRombelCountReal, 6);
  assert.equal(windi?.ekuivalensiBkJam, 24);

  assert.equal(hanna?.bkRombelCountReal, 7);
  assert.equal(hanna?.bkRombelCountDapodik, 0);
  assert.equal(hanna?.ekuivalensiBkJam, 0);
  assert.ok(hanna?.statusFlags.includes('Belum memenuhi ekuivalensi'));
  const x5Detail = hanna?.teacher.bkRombelDetails?.find((d) => d.kelas === 'X-5');
  assert.ok(x5Detail?.dapodikGuru.includes('Sulistyowati'));
  assert.ok(!x5Detail?.dapodikGuru.includes('Yuda'));
});

test('3.7, 3.20, 3.23, 3.34: Critical corrections enforced accurately', () => {
  const state = reconcileSystem(createInitialStore());

  // 3.7 Sri Wahyuni: XI-4.2 loss = 4 jam (not 2)
  const sri = state.workloads.find((w) => w.teacher.id === 'sri-wahyuni');
  assert.equal(sri?.jamDapodik, 32);
  assert.equal(sri?.jamRealAwal, 36);
  assert.equal(sri?.jamHilang, 4);

  // 3.20 Pak Syafiq: lends 2 jam to Pak Febry (not 5)
  const syafiq = state.workloads.find((w) => w.teacher.id === 'syafiq-fuadi');
  assert.equal(syafiq?.jamDapodik, 26);
  assert.equal(syafiq?.jamRealAwal, 29);
  assert.equal(syafiq?.jamDipinjamkan, 2);

  // 3.23 Nugroho: no Suryo -> Nugroho XII-1.3 transaction; lends XII-2.1 (3h) to Suryo
  const nugroho = state.workloads.find((w) => w.teacher.id === 'nugroho-hadi-saputro');
  assert.equal(nugroho?.transactionsIn.length, 0);
  assert.equal(nugroho?.jamDipinjamkan, 3);
  assert.equal(nugroho?.transactionsOut[0].classCode, 'XII-2.1');

  // 3.34 Bu Fasya: 5h transferred to Marissa + 5h deleted XI-4.2 (NOT 10h lost)
  const fasya = state.workloads.find((w) => w.teacher.id === 'fasya-prayunindita');
  assert.equal(fasya?.jamDapodik, 15);
  assert.equal(fasya?.jamRealAwal, 25);
  assert.equal(fasya?.jamDipinjamkan, 5);
  assert.equal(fasya?.jamHilang, 5);
  assert.equal(fasya?.jamRealBersih, 15);
});

test('3.32, 3.33, 5: Mazidah Bahasa Perancis history, Sarah auto-sync, Kevin XI-1.2 confirmation finding', () => {
  const store = createInitialStore();
  const state = reconcileSystem(store);

  const mazidah = state.workloads.find((w) => w.teacher.id === 'mazidah-naim');
  assert.equal(mazidah?.jamDapodik, 15);
  assert.equal(mazidah?.subjectChanges.length, 2);
  assert.ok(mazidah?.subjectChanges.every((h) => h.newSubject === 'Bahasa Perancis'));

  const sarah = state.workloads.find((w) => w.teacher.id === 'sarah');
  assert.equal(sarah?.jamDapodik, 27);
  assert.equal(sarah?.jamRealAwal, 27);
  assert.equal(sarah?.selisihDapodikReal, 0);

  const kevin = state.workloads.find((w) => w.teacher.id === 'kevin-al-khairi');
  assert.ok(kevin?.findings.some((f) => f.severity === 'confirmation_needed' && f.title.includes('XI-1.2')));

  // Test automatic sync instruction propagation & audit log
  const { nextStore, auditEntry } = applyTeacherSyncInstruction(store, {
    teacherQuery: 'Bu Sarah',
    jamDapodik: 27,
    jamRealAwal: 27,
    reason: 'Uji sinkronisasi otomatis Bu Sarah',
  });
  assert.equal(auditEntry.objectId, 'sarah');
  assert.equal(nextStore.auditLog[0].id, auditEntry.id);
});

test('Audit fixes: Khoirunnisa X-11 does not reduce baseline 24h & Kevin does not duplicate variance finding', () => {
  const state = reconcileSystem(createInitialStore());

  const khoirunnisa = state.workloads.find((w) => w.teacher.id === 'khoirunnisa-zakiyah');
  assert.ok(khoirunnisa);
  assert.equal(khoirunnisa.jamRealAwal, 24);
  assert.equal(khoirunnisa.jamRealBersih, 24);
  assert.equal(khoirunnisa.jamDapodik, 24);
  assert.equal(khoirunnisa.jamDipinjamkan, 3);
  assert.ok(!khoirunnisa.findings.some((f) => f.id.startsWith('FND-VAR-')));

  const kevin = state.workloads.find((w) => w.teacher.id === 'kevin-al-khairi');
  assert.ok(kevin);
  assert.equal(kevin.jamRealBersih, 33);
  assert.equal(kevin.findings.filter((f) => f.severity === 'confirmation_needed').length, 1);
  assert.ok(!kevin.findings.some((f) => f.id.startsWith('FND-VAR-')));
});

test('Audit fixes: Fuzzy student relocation deduplication eliminates ghost student in XI-4.2 Dapodik', () => {
  const store = createInitialStore();
  const xi42Dapodik = store.students.filter((s) => s.kelasDapodik === 'XI-4.2');
  assert.equal(xi42Dapodik.length, 0);

  const queens = store.students.filter((s) => s.nama.toLowerCase().includes('queens shyakira'));
  assert.equal(queens.length, 1);
  assert.equal(queens[0].kelasReal, 'XI-4.2');
  assert.equal(queens[0].kelasDapodik, 'XI-2.1');
  assert.equal(queens[0].status, 'RELOKASI');

  const binar = store.students.filter((s) => s.nama.toLowerCase().includes('binar jawzaa'));
  assert.equal(binar.length, 1);
  assert.equal(binar[0].kelasReal, 'XI-4.1');
  assert.equal(binar[0].kelasDapodik, 'XI-3.2');
  assert.equal(binar[0].status, 'RELOKASI');
});

test('Audit fixes: Single-subject jamRealAwal update propagates to subjects[0].jam & verification count parity', () => {
  const store = createInitialStore();
  const { nextStore, updatedTeacher } = applyTeacherSyncInstruction(store, {
    teacherQuery: 'Irda Andayani',
    jamRealAwal: 30,
    reason: 'Penambahan jam Bahasa Indonesia',
  });
  assert.equal(updatedTeacher.subjects[0].jam, 30);

  const computed = reconcileSystem(nextStore);
  const needsVerificationCount = computed.workloads.filter(
    (w) =>
      w.verificationStatus === 'perlu_verifikasi' ||
      w.verificationStatus === 'belum_memenuhi_ekuivalensi' ||
      w.findings.some((f) => f.severity === 'confirmation_needed' || f.severity === 'warning'),
  ).length;
  assert.equal(computed.summary.teachersNeedsVerification, needsVerificationCount);
});


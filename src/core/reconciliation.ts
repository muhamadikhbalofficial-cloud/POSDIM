import {
  ComputedSystemState,
  ComputedTeacherWorkload,
  PosdimStore,
  ReconciliationFinding,
  TeacherEntity,
  TeacherVerificationStatus,
} from './types';

function naturalSort(a: string, b: string): number {
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
}

export function roundOneDecimal(n: number): number {
  return Math.round(n * 10) / 10;
}

export function computeTeacherWorkload(
  teacher: TeacherEntity,
  store: PosdimStore,
  allFindings: ReconciliationFinding[],
): ComputedTeacherWorkload {
  const activeTransactions = store.transactions.filter((t) => t.status === 'active');
  const confirmationTransactions = store.transactions.filter((t) => t.status === 'needs_confirmation');

  const transactionsOut = store.transactions.filter(
    (t) => t.fromTeacherId === teacher.id && t.status !== 'deleted',
  );
  const transactionsIn = store.transactions.filter(
    (t) => t.toTeacherId === teacher.id && t.status !== 'deleted',
  );

  const teachingOut = activeTransactions.filter(
    (t) => t.fromTeacherId === teacher.id && t.category === 'teaching',
  );
  const teachingIn = activeTransactions.filter(
    (t) => t.toTeacherId === teacher.id && t.category === 'teaching',
  );

  const jamDipinjamkan = teachingOut.reduce((sum, t) => sum + t.hours, 0);
  const jamDipinjamkanReguler = teachingOut
    .filter((t) => !t.isNewClassAllocation)
    .reduce((sum, t) => sum + t.hours, 0);
  const jamDiterima = teachingIn.reduce((sum, t) => sum + t.hours, 0);

  const losses = store.hourLosses.filter((l) => l.teacherId === teacher.id);
  const jamHilang = losses.reduce((sum, l) => sum + l.hours, 0);

  const additions = store.classAdditions.filter((a) => a.teacherId === teacher.id);
  const jamTambahanX11 = additions.reduce((sum, a) => sum + a.hours, 0);

  const dutiesOwned = store.additionalDuties.filter((d) => d.teacherId === teacher.id && d.active);
  const dutiesReceived = store.additionalDuties.filter(
    (d) => d.delegatedToTeacherId === teacher.id && d.active,
  );

  const tugasTambahanAktifJam = dutiesOwned
    .filter((d) => !d.delegatedToTeacherId)
    .reduce((sum, d) => sum + (d.equivalenceHours ?? 0), 0);
  const tugasTambahanDialihkanJam = dutiesOwned
    .filter((d) => Boolean(d.delegatedToTeacherId))
    .reduce((sum, d) => sum + (d.equivalenceHours ?? 0), 0);
  const tugasTambahanDiterimaJam = dutiesReceived.reduce(
    (sum, d) => sum + (d.equivalenceHours ?? 0),
    0,
  );

  const subjectChanges = store.subjectHistory.filter(
    (h) => h.previousTeacherId === teacher.id || h.newTeacherId === teacher.id,
  );

  const teacherFindings = allFindings.filter((f) => f.teacherId === teacher.id);

  // Collect classes associated with this teacher
  const classSet = new Set<string>();
  store.matrix.forEach((m) => {
    if (m.teacherId === teacher.id && m.kelas) classSet.add(m.kelas);
  });
  transactionsOut.forEach((t) => {
    if (/^(XII|XI|X)-\d/i.test(t.classCode)) classSet.add(t.classCode.toUpperCase());
  });
  transactionsIn.forEach((t) => {
    if (/^(XII|XI|X)-\d/i.test(t.classCode)) classSet.add(t.classCode.toUpperCase());
  });
  (teacher.bkRombelsReal ?? []).forEach((k) => classSet.add(k));
  (teacher.bkRombelsDapodik ?? []).forEach((k) => classSet.add(k));
  const classes = [...classSet].sort(naturalSort);

  // BK Special Logic: 5 rombel = 24 jam ekuivalen (1 rombel = 4.8 jam proporsional)
  const bkRombelCountReal = teacher.bkRombelsReal?.length ?? 0;
  const bkRombelCountDapodik = teacher.bkRombelsDapodik?.length ?? 0;
  let ekuivalensiBkJam: number | null = null;
  let ekuivalensiBkProporsional: number | null = null;

  if (teacher.isBk) {
    ekuivalensiBkProporsional = roundOneDecimal(bkRombelCountDapodik * 4.8);
    ekuivalensiBkJam =
      bkRombelCountDapodik >= 5 ? 24 : roundOneDecimal(bkRombelCountDapodik * 4.8);
  }

  let jamRealBersih: number | null = null;
  if (!teacher.isNoHourSubject && !teacher.isBk && teacher.jamRealAwal !== null) {
    jamRealBersih = Math.max(0, teacher.jamRealAwal - jamDipinjamkanReguler - jamHilang);
  }

  let totalJamAkhir: number | null = null;
  if (teacher.isNoHourSubject) {
    totalJamAkhir = null;
  } else if (teacher.isBk) {
    totalJamAkhir = ekuivalensiBkJam;
  } else if (teacher.isHeadmaster) {
    totalJamAkhir = 24;
  } else if (teacher.jamDapodik !== null) {
    totalJamAkhir = teacher.jamDapodik + tugasTambahanAktifJam + tugasTambahanDiterimaJam;
  } else if (jamRealBersih !== null) {
    totalJamAkhir = jamRealBersih + tugasTambahanAktifJam + tugasTambahanDiterimaJam;
  }

  const selisihDapodikReal =
    !teacher.isNoHourSubject && !teacher.isBk && teacher.jamRealAwal !== null && teacher.jamDapodik !== null
      ? teacher.jamDapodik - teacher.jamRealAwal
      : null;

  // Build explicit status flags
  const statusFlags: string[] = [];
  let verificationStatus: TeacherVerificationStatus = 'identik';

  const hasConfirmationNeed =
    confirmationTransactions.some((t) => t.toTeacherId === teacher.id || t.fromTeacherId === teacher.id) ||
    teacherFindings.some((f) => f.severity === 'confirmation_needed');

  if (teacher.isNoHourSubject) {
    verificationStatus = 'tanpa_jam';
    statusFlags.push('Tanpa keterangan jam');
  } else if (teacher.isBk) {
    if (bkRombelCountDapodik >= 5) {
      verificationStatus = 'memenuhi_ekuivalensi';
      statusFlags.push('Memenuhi ekuivalensi 24 jam');
    } else {
      verificationStatus = 'belum_memenuhi_ekuivalensi';
      statusFlags.push('Belum memenuhi ekuivalensi');
    }
    if (bkRombelCountReal !== bkRombelCountDapodik) {
      statusFlags.push('Memiliki perubahan alokasi');
    }
  } else {
    if (teacher.jamDapodik === null || hasConfirmationNeed) {
      verificationStatus = 'perlu_verifikasi';
      statusFlags.push('Memerlukan verifikasi');
    } else if (selisihDapodikReal === 0) {
      verificationStatus = 'identik';
      statusFlags.push('Identik dengan Jam Real');
    } else {
      verificationStatus = 'selisih_terjelaskan';
      statusFlags.push('Terdapat selisih');
    }

    if (totalJamAkhir !== null && totalJamAkhir >= 24) {
      statusFlags.push('Memenuhi ekuivalensi');
    } else if (totalJamAkhir !== null && totalJamAkhir < 24) {
      statusFlags.push('Belum memenuhi ekuivalensi');
    }
  }

  if (transactionsOut.length > 0 || transactionsIn.length > 0 || dutiesReceived.length > 0) {
    statusFlags.push('Memiliki transaksi peminjaman');
  }
  if (losses.length > 0 || additions.length > 0 || subjectChanges.length > 0) {
    if (!statusFlags.includes('Memiliki perubahan alokasi')) {
      statusFlags.push('Memiliki perubahan alokasi');
    }
  }

  // Causal explanations (never numbers without explanation)
  const explanations: string[] = [];
  if (teacher.isBk) {
    explanations.push(
      `Rombel Real: ${bkRombelCountReal} rombel (${(teacher.bkRombelsReal ?? []).join(', ') || '-'}).`,
    );
    explanations.push(
      `Rombel Dapodik: ${bkRombelCountDapodik} rombel (${(teacher.bkRombelsDapodik ?? []).join(', ') || '0 rombel'}).`,
    );
    explanations.push(
      bkRombelCountDapodik >= 5
        ? `Memenuhi ekuivalensi 24 jam (ambang minimal 5 rombel; konversi proporsional 1 rombel = 4,8 jam setara ${ekuivalensiBkProporsional} jam).`
        : `Belum memenuhi ekuivalensi minimal 5 rombel pada data Dapodik (konversi proporsional: ${ekuivalensiBkProporsional} jam).`,
    );
  } else if (!teacher.isNoHourSubject) {
    explanations.push(
      `Jam Dapodik: ${teacher.jamDapodik !== null ? `${teacher.jamDapodik} jam` : 'Belum terisi'}. Jam Real: ${teacher.jamRealAwal !== null ? `${teacher.jamRealAwal} jam` : '-'}.`,
    );
    if (selisihDapodikReal === 0) {
      explanations.push('Jam Dapodik identik dengan Jam Real.');
    } else if (selisihDapodikReal !== null) {
      const sign = selisihDapodikReal > 0 ? '+' : '';
      explanations.push(`Selisih Dapodik terhadap Jam Real: ${sign}${selisihDapodikReal} jam.`);
    }
  }

  if (jamDiterima > 0) {
    explanations.push(`Menerima ${jamDiterima} jam mengajar dari guru lain melalui transaksi aktif.`);
  }
  if (jamDipinjamkan > 0) {
    explanations.push(`Meminjamkan ${jamDipinjamkan} jam mengajar kepada guru lain (bukan jam hilang permanen).`);
  }
  losses.forEach((l) => explanations.push(`Pengurangan alokasi ${l.hours} jam (${l.classCode}): ${l.reason}`));
  additions.forEach((a) => explanations.push(`Penambahan kelas ${a.classCode} (+${a.hours} jam): ${a.note}`));
  dutiesOwned.forEach((d) => {
    if (d.delegatedToTeacherId) {
      const target = store.teachers.find((t) => t.id === d.delegatedToTeacherId);
      explanations.push(
        `Tugas tambahan ${d.title} (${d.equivalenceLabel}) dialihkan ke ${target?.nama ?? d.delegatedToTeacherId} dan tidak dihitung ganda.`,
      );
    } else {
      explanations.push(`Tugas tambahan aktif: ${d.title} (${d.equivalenceLabel}).`);
    }
  });
  dutiesReceived.forEach((d) => {
    const owner = store.teachers.find((t) => t.id === d.teacherId);
    explanations.push(
      `Menerima pengalihan tugas tambahan ${d.title} (${d.equivalenceLabel}) dari ${owner?.nama ?? d.teacherId}.`,
    );
  });
  if (teacher.catatanKhusus) {
    explanations.push(teacher.catatanKhusus);
  }

  return {
    teacher,
    jamDapodik: teacher.jamDapodik,
    jamRealAwal: teacher.jamRealAwal,
    jamRealBersih,
    jamDiterima,
    jamDipinjamkan,
    jamHilang,
    jamTambahanX11,
    tugasTambahanAktifJam,
    tugasTambahanDialihkanJam: tugasTambahanDialihkanJam,
    ekuivalensiBkJam,
    ekuivalensiBkProporsional,
    bkRombelCountReal,
    bkRombelCountDapodik,
    totalJamAkhir,
    selisihDapodikReal,
    statusFlags,
    verificationStatus,
    explanations,
    transactionsOut,
    transactionsIn,
    dutiesOwned,
    dutiesReceived,
    losses,
    additions,
    subjectChanges,
    classes,
    findings: teacherFindings,
  };
}

export function reconcileSystem(store: PosdimStore): ComputedSystemState {
  const findings: ReconciliationFinding[] = [];
  const teacherIds = new Set(store.teachers.map((t) => t.id));

  // 1. Validate transactions (orphans, self-transfers, confirmation needed)
  store.transactions.forEach((trx) => {
    if (trx.status === 'deleted') return;

    if (trx.status === 'needs_confirmation' || !trx.fromTeacherId) {
      const target = store.teachers.find((t) => t.id === trx.toTeacherId);
      findings.push({
        id: `FND-${trx.id}`,
        severity: 'confirmation_needed',
        teacherId: trx.toTeacherId,
        teacherName: target?.nama,
        title: `Konfirmasi sumber transaksi ${trx.classCode} (${trx.hours} jam) untuk ${target?.nama ?? trx.toTeacherId}`,
        description: trx.note,
        sourceComparison: `Transaksi ${trx.id} tidak boleh menetapkan guru asal dan penerima pada orang yang sama. Pada MATRIX, ${trx.classCode} berubah dari Kimia menjadi Bahasa Perancis.`,
      });
      return;
    }

    if (trx.fromTeacherId === trx.toTeacherId) {
      findings.push({
        id: `FND-SELF-${trx.id}`,
        severity: 'confirmation_needed',
        teacherId: trx.toTeacherId,
        title: `Transaksi merujuk guru yang sama (${trx.id})`,
        description: `Guru asal dan penerima pada ${trx.id} identik. Perlu koreksi.`,
        sourceComparison: `${trx.classCode} (${trx.hours} jam)`,
      });
    }

    if (!teacherIds.has(trx.fromTeacherId) || !teacherIds.has(trx.toTeacherId)) {
      findings.push({
        id: `FND-ORPHAN-${trx.id}`,
        severity: 'warning',
        title: `Relasi guru tidak ditemukan pada transaksi ${trx.id}`,
        description: `Salah satu pihak transaksi (${trx.fromTeacherId} -> ${trx.toTeacherId}) belum terdaftar di master guru.`,
        sourceComparison: `${trx.classCode} (${trx.hours} jam)`,
      });
    }
  });

  // 2. Check Matrix anomalies (Kusriyanti vs Sarah Ramadhani, Mazidah 10 vs 15, deleted XI-4.2)
  const kusriyantiMatrixHours = store.matrix
    .filter((m) => m.guru.toLowerCase().includes('kusriyanti'))
    .reduce((s, m) => s + m.jam, 0);
  if (kusriyantiMatrixHours > 0) {
    findings.push({
      id: 'FND-MATRIX-KUSRIYANTI',
      severity: 'confirmation_needed',
      teacherId: 'sarah-ramadhani-putri',
      teacherName: 'Sarah Ramadhani Putri, S.Pd.',
      title: 'Perbedaan nama Geografi pada sheet MATRIX ("Kusriyanti" vs Sarah Ramadhani Putri)',
      description: `Sheet MATRIX mencatat ${kusriyantiMatrixHours} jam Geografi atas nama "Kusriyanti", sedangkan data Excel jam Real mencatat 27 jam Geografi atas nama Sarah Ramadhani Putri, S.Pd. dan kolom Dapodik sheet GURU belum terisi.`,
      sourceComparison: `MATRIX: ${kusriyantiMatrixHours} jam (Kusriyanti) | Jam Real Excel: 27 jam (Sarah Ramadhani Putri) | Sheet GURU: belum terdata`,
    });
  }

  const mazidahMatrixHours = store.matrix
    .filter((m) => m.teacherId === 'mazidah-naim')
    .reduce((s, m) => s + m.jam, 0);
  if (mazidahMatrixHours > 0 && mazidahMatrixHours !== 15) {
    findings.push({
      id: 'FND-MATRIX-MAZIDAH',
      severity: 'warning',
      teacherId: 'mazidah-naim',
      teacherName: 'Mazidah Naim, S.Pd',
      title: 'Selisih jam MATRIX vs Jam Dapodik Bu Mazidah Naim',
      description: `Jam Dapodik Bu Mazidah tercatat 15 jam (25 jam Real dikurangi 10 jam XI-1.1 & XI-1.2 yang berubah menjadi Bahasa Perancis), namun pada sheet MATRIX saat ini hanya terdata ${mazidahMatrixHours} jam (XI-2.1 dan XI-2.2).`,
      sourceComparison: `Jam Real: 25 jam | Jam Dapodik: 15 jam | MATRIX aktif: ${mazidahMatrixHours} jam`,
    });
  }

  const hanna = store.teachers.find((t) => t.id === 'hanna-amalia-mahmud');
  if (hanna && (hanna.bkRombelsDapodik?.length ?? 0) === 0) {
    findings.push({
      id: 'FND-BK-HANNA',
      severity: 'info',
      teacherId: hanna.id,
      teacherName: hanna.nama,
      title: 'Catatan Khusus BK: Bu Hanna (0 rombel Dapodik vs 7 rombel Real)',
      description:
        'Penempatan rombel Dapodik tidak dikembalikan secara otomatis kepada Bu Hanna agar tidak mengganggu validasi TPG pada Info GTK. Kelas X-5 secara real diampu Bu Hanna namun tercatat atas nama Bu Sulis di Dapodik (bukan Pak Yuda).',
      sourceComparison: 'Rombel Real: 7 rombel (X-1 s.d. X-7) | Rombel Dapodik: 0 rombel',
    });
  }

  // 3. Check teachers with unexplained Dapodik vs (Real + In - Out - Loss + X11) variance
  const workloads = store.teachers.map((t) => computeTeacherWorkload(t, store, findings));

  workloads.forEach((w) => {
    if (w.teacher.isBk || w.teacher.isNoHourSubject || w.teacher.isHeadmaster) return;
    if (w.jamRealAwal === null || w.jamDapodik === null) return;

    const x11Extra = w.additions
      .filter((a) => a.includedInDapodikBase)
      .reduce((s, a) => s + a.hours, 0);
    const outReguler = w.transactionsOut
      .filter((t) => t.status === 'active' && t.category === 'teaching' && !t.isNewClassAllocation)
      .reduce((s, t) => s + t.hours, 0);
    const pendingIn = w.transactionsIn
      .filter((t) => t.status === 'needs_confirmation' && t.category === 'teaching')
      .reduce((s, t) => s + t.hours, 0);
    // Note: Irsal has X-11 already inside jamRealAwal (33 = 33)
    const isAlreadyInReal = w.teacher.id === 'irsal';
    const expectedDapodik =
      w.jamRealAwal + w.jamDiterima + pendingIn - outReguler - w.jamHilang + (isAlreadyInReal ? 0 : x11Extra);

    if (expectedDapodik !== w.jamDapodik) {
      const gap = w.jamDapodik - expectedDapodik;
      const matrixSum = store.matrix
        .filter((m) => m.teacherId === w.teacher.id)
        .reduce((s, m) => s + m.jam, 0);
      findings.push({
        id: `FND-VAR-${w.teacher.id}`,
        severity: 'warning',
        teacherId: w.teacher.id,
        teacherName: w.teacher.nama,
        title: `Selisih rekonsiliasi perhitungan pada ${w.teacher.nama} (${gap > 0 ? '+' : ''}${gap} jam)`,
        description: `Perhitungan komponen dasar menghasilkan ${expectedDapodik} jam, sedangkan Jam Dapodik tercatat ${w.jamDapodik} jam. Nilai Jam Dapodik tetap dipertahankan sesuai sumber dan selisih ditampilkan untuk verifikasi operator.`,
        sourceComparison: `Real Awal: ${w.jamRealAwal} | +Diterima: ${w.jamDiterima}${pendingIn > 0 ? ` (+${pendingIn} konf.)` : ''} | -Dipinjamkan: ${outReguler} | -Hilang: ${w.jamHilang} | +X-11: ${isAlreadyInReal ? 0 : x11Extra} | Hasil: ${expectedDapodik} vs Dapodik: ${w.jamDapodik} | MATRIX: ${matrixSum}`,
      });
    }
  });

  // Attach per-teacher findings back to each workload
  const finalWorkloads = workloads.map((w) => ({
    ...w,
    findings: findings.filter((f) => f.teacherId === w.teacher.id),
  }));

  const relocatedStudents = store.students.filter((s) => s.status === 'RELOKASI').length;
  const activeTransactions = store.transactions.filter((t) => t.status === 'active').length;

  return {
    store,
    workloads: finalWorkloads,
    findings,
    summary: {
      totalTeachers: finalWorkloads.length,
      totalStudents: store.students.length,
      relocatedStudents,
      stayingStudents: store.students.length - relocatedStudents,
      activeTransactions,
      teachersWithGap: finalWorkloads.filter(
        (w) => w.selisihDapodikReal !== null && w.selisihDapodikReal !== 0,
      ).length,
      teachersIdentical: finalWorkloads.filter((w) => w.selisihDapodikReal === 0).length,
      teachersNeedsVerification: finalWorkloads.filter(
        (w) =>
          w.verificationStatus === 'perlu_verifikasi' ||
          w.verificationStatus === 'belum_memenuhi_ekuivalensi' ||
          w.findings.some((f) => f.severity === 'confirmation_needed' || f.severity === 'warning'),
      ).length,
      totalFindings: findings.length,
    },
  };
}

import { matchTeacherIdByName, mergeStudentsAndRelocations } from './seedData';
import { AuditLogEntry, PosdimStore, TeacherEntity } from './types';

export interface TeacherSyncPatch {
  teacherQuery: string;
  jamDapodik?: number | null;
  jamRealAwal?: number | null;
  catatanKhusus?: string;
  reason?: string;
}

export function applyTeacherSyncInstruction(
  store: PosdimStore,
  patch: TeacherSyncPatch,
): { nextStore: PosdimStore; updatedTeacher: TeacherEntity; auditEntry: AuditLogEntry } {
  const teacherId = matchTeacherIdByName(patch.teacherQuery, store.teachers);
  if (!teacherId) {
    throw new Error(`Guru "${patch.teacherQuery}" tidak ditemukan dalam basis data POSDIM.`);
  }

  const nextStore = structuredClone(store);
  const idx = nextStore.teachers.findIndex((t) => t.id === teacherId);
  const target = nextStore.teachers[idx];
  const beforeData = structuredClone(target);

  if (patch.jamDapodik !== undefined) {
    target.jamDapodik = patch.jamDapodik;
  }
  if (patch.jamRealAwal !== undefined) {
    target.jamRealAwal = patch.jamRealAwal;
    if (
      patch.jamRealAwal !== null &&
      target.subjects.length === 1 &&
      !target.isBk &&
      !target.isNoHourSubject
    ) {
      target.subjects[0].jam = patch.jamRealAwal;
    }
  }
  if (patch.catatanKhusus !== undefined && patch.catatanKhusus.trim()) {
    target.catatanKhusus = patch.catatanKhusus.trim();
  }

  if (
    target.jamDapodik !== null &&
    target.jamRealAwal !== null &&
    target.jamDapodik === target.jamRealAwal
  ) {
    target.identitySyncedNote = `Disinkronkan otomatis: Jam Dapodik (${target.jamDapodik} jam) identik dengan Jam Real (${target.jamRealAwal} jam).`;
  } else {
    target.identitySyncedNote = `Disinkronkan otomatis pada ${new Date().toISOString().slice(0, 10)}.`;
  }

  const now = new Date().toISOString();
  nextStore.lastSyncedAt = now;

  const auditEntry: AuditLogEntry = {
    id: `AUD-${Date.now()}`,
    timestamp: now,
    objectType: 'teacher',
    objectId: target.id,
    objectLabel: target.nama,
    beforeData: {
      jamDapodik: beforeData.jamDapodik,
      jamRealAwal: beforeData.jamRealAwal,
      catatanKhusus: beforeData.catatanKhusus,
    },
    afterData: {
      jamDapodik: target.jamDapodik,
      jamRealAwal: target.jamRealAwal,
      catatanKhusus: target.catatanKhusus,
    },
    reason: patch.reason || 'Pembaruan sinkronisasi otomatis Single Source of Truth',
  };

  nextStore.auditLog = [auditEntry, ...nextStore.auditLog].slice(0, 100);
  return { nextStore, updatedTeacher: target, auditEntry };
}

export function parseCsvText(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(cell.trim());
        cell = '';
      } else if (ch === '\r' && next === '\n') {
        row.push(cell.trim());
        rows.push(row);
        row = [];
        cell = '';
        i++;
      } else if (ch === '\n') {
        row.push(cell.trim());
        rows.push(row);
        row = [];
        cell = '';
      } else {
        cell += ch;
      }
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.length > 0));
}

export function normalizeClassCode(raw: string): string {
  const s = String(raw || '')
    .toUpperCase()
    .replace(/\s+/g, '');
  if (s === 'XI-.13') return 'XI-1.3';
  return /^(XII|XI|X)-\d/.test(s) ? s : raw.trim().toUpperCase();
}

export function mergeLiveSpreadsheetData(
  store: PosdimStore,
  sheets: {
    guruRows: string[][];
    realStudentRows: string[][];
    relocationRows: string[][];
    matrixRows: string[][];
  },
): { nextStore: PosdimStore; changesCount: number } {
  const nextStore = structuredClone(store);
  let changesCount = 0;

  // 1. Merge GURU sheet (preserve verified Master Prompt values, only fill missing or log sheet note)
  const guruHeaderIdx = Math.max(
    0,
    sheets.guruRows.findIndex((r) => r.some((c) => /^NAMA$/i.test(c))),
  );
  const gRows = sheets.guruRows.slice(guruHeaderIdx + 1);
  gRows.forEach((r) => {
    const namaRaw = r[1] || '';
    if (!namaRaw || /^nama/i.test(namaRaw)) return;
    const tid = matchTeacherIdByName(namaRaw, nextStore.teachers);
    if (!tid) return;
    const teacher = nextStore.teachers.find((t) => t.id === tid);
    if (!teacher) return;
    const ket = (r[6] || '').trim();
    if (ket && ket !== '-' && !teacher.sheetKeterangan) {
      teacher.sheetKeterangan = ket;
      changesCount++;
    }
    const dapNum = Number(r[3]);
    if (teacher.jamDapodik === null && !teacher.isBk && !teacher.isNoHourSubject && Number.isFinite(dapNum) && dapNum > 0) {
      teacher.jamDapodik = dapNum;
      changesCount++;
    }
  });

  // 2. Rebuild students cleanly from DAFTAR SISWA REAL + SISWA using shared fuzzy matcher
  if (sheets.realStudentRows.length > 1) {
    const realHdr = Math.max(
      0,
      sheets.realStudentRows.findIndex((r) => r.some((c) => /^NAMA$/i.test(c))),
    );
    const realList = sheets.realStudentRows
      .slice(realHdr + 1)
      .map((r) => ({
        nama: (r[1] || '').trim(),
        kelasReal: normalizeClassCode(r[2] || ''),
      }))
      .filter((r) => r.nama && !/^nama/i.test(r.nama));

    const relHdr = Math.max(
      0,
      sheets.relocationRows.findIndex((r) => r.some((c) => /NAMA/i.test(c))),
    );
    const relocationList = sheets.relocationRows
      .slice(relHdr + 1)
      .map((r) => ({
        nama: (r[1] || '').trim(),
        dariKelas: normalizeClassCode(r[2] || ''),
        keKelas: normalizeClassCode(r[3] || ''),
        keterangan: (r[4] || 'Penyesuaian Rombel').trim(),
      }))
      .filter((r) => r.nama && !/^nama/i.test(r.nama) && Boolean(r.keKelas));

    const out = mergeStudentsAndRelocations(realList, relocationList);
    if (out.length > 0) {
      nextStore.students = out;
      changesCount++;
    }
  }

  // 3. Rebuild matrix normalizing Bahasa Prancis -> Bahasa Perancis
  if (sheets.matrixRows.length > 1) {
    const mHdr = Math.max(
      0,
      sheets.matrixRows.findIndex((r) => r.some((c) => /^GURU$/i.test(c))),
    );
    const matrix = sheets.matrixRows
      .slice(mHdr + 1)
      .filter((r) => (r[3] || '').trim() && !/^guru$/i.test((r[3] || '').trim()))
      .map((r) => ({
        tingkat: (r[0] || '').trim(),
        kelas: normalizeClassCode(r[1] || ''),
        mapel: (r[2] || '').replace(/Bahasa Prancis/gi, 'Bahasa Perancis').trim(),
        guru: (r[3] || '').trim(),
        teacherId: matchTeacherIdByName(r[3] || '', nextStore.teachers),
        jam: Number(r[4]) || 0,
      }));
    if (matrix.length > 0) {
      nextStore.matrix = matrix;
      changesCount++;
    }
  }

  const now = new Date().toISOString();
  nextStore.lastSyncedAt = now;
  nextStore.auditLog = [
    {
      id: `AUD-SYNC-${Date.now()}`,
      timestamp: now,
      objectType: 'sync' as const,
      objectId: nextStore.spreadsheetId,
      objectLabel: 'Sinkronisasi Google Spreadsheet',
      beforeData: { lastSyncedAt: store.lastSyncedAt },
      afterData: { lastSyncedAt: now, students: nextStore.students.length, matrix: nextStore.matrix.length },
      reason: 'Sinkronisasi data terbaru dari Google Spreadsheet POSDIM tanpa menimpa aturan validasi.',
    },
    ...nextStore.auditLog,
  ].slice(0, 100);

  return { nextStore, changesCount };
}

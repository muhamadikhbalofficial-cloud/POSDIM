import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { reconcileSystem } from './src/core/reconciliation';
import { CURRENT_STORE_VERSION, createInitialStore } from './src/core/seedData';
import {
  applyTeacherSyncInstruction,
  mergeLiveSpreadsheetData,
  parseCsvText,
} from './src/core/sync';
import { PosdimStore } from './src/core/types';

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const BACKUP_DIR = path.join(DATA_DIR, 'backups');
const DB_PATH = path.join(DATA_DIR, 'posdim-db.json');
const GAS_PATH = path.resolve(process.cwd(), 'gas', 'Code.gs');

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(BACKUP_DIR)) fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

function migrateStoreIfNeeded(parsed: PosdimStore): PosdimStore {
  if (parsed.version === CURRENT_STORE_VERSION) {
    return parsed;
  }
  createBackup(parsed, `pre_migrate_${parsed.version || 'legacy'}`);
  const fresh = createInitialStore();
  const prevLogs = Array.isArray(parsed.auditLog) ? parsed.auditLog : [];
  const nextLogs = [
    {
      id: `AUD-MIGRATE-${Date.now()}`,
      timestamp: new Date().toISOString(),
      objectType: 'system' as const,
      objectId: CURRENT_STORE_VERSION,
      objectLabel: 'Migrasi & Audit Otomatis Basis Data POSDIM',
      beforeData: {
        version: parsed.version,
        studentsCount: parsed.students?.length ?? 0,
      },
      afterData: {
        version: CURRENT_STORE_VERSION,
        studentsCount: fresh.students.length,
      },
      reason: `Sinkronisasi versi ${CURRENT_STORE_VERSION}: perapihan relokasi siswa & logika alokasi kelas baru X-11`,
    },
    ...prevLogs.filter((l) => !l.id.startsWith('AUD-SEED-')),
  ].slice(0, 100);

  const migrated: PosdimStore = {
    ...fresh,
    auditLog: nextLogs,
  };
  writeStoreAtomic(migrated);
  return migrated;
}

function readStore(): PosdimStore {
  ensureDirs();
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialStore();
    writeStoreAtomic(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as PosdimStore;
    if (!parsed.teachers || !Array.isArray(parsed.teachers) || parsed.teachers.length === 0) {
      throw new Error('Corrupt store');
    }
    return migrateStoreIfNeeded(parsed);
  } catch {
    const initial = createInitialStore();
    writeStoreAtomic(initial);
    return initial;
  }
}

function writeStoreAtomic(store: PosdimStore) {
  ensureDirs();
  const tmpPath = `${DB_PATH}.tmp.${Date.now()}`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DB_PATH);
}

function createBackup(store: PosdimStore, label: string): string {
  ensureDirs();
  const safeLabel = label.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 32);
  const id = `backup-${Date.now()}-${safeLabel}.json`;
  const filePath = path.join(BACKUP_DIR, id);
  fs.writeFileSync(filePath, JSON.stringify(store, null, 2), 'utf-8');
  return id;
}

function listBackups(): Array<{ id: string; createdAt: string; sizeBytes: number }> {
  ensureDirs();
  const files = fs
    .readdirSync(BACKUP_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .reverse()
    .slice(0, 20);

  return files.map((f) => {
    const stat = fs.statSync(path.join(BACKUP_DIR, f));
    return {
      id: f,
      createdAt: stat.mtime.toISOString(),
      sizeBytes: stat.size,
    };
  });
}

async function fetchSheetCsv(spreadsheetId: string, sheetName: string): Promise<string[][]> {
  const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(
    spreadsheetId,
  )}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} saat mengambil sheet "${sheetName}"`);
    }
    const text = await res.text();
    return parseCsvText(text);
  } finally {
    clearTimeout(timer);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/posdim', (_req, res) => {
    try {
      const store = readStore();
      const computed = reconcileSystem(store);
      res.json({
        ...computed,
        backups: listBackups(),
      });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message || 'Gagal memuat data POSDIM.' });
    }
  });

  app.post('/api/sync-teacher', (req, res) => {
    const currentStore = readStore();
    const backupId = createBackup(currentStore, 'sync_teacher');
    try {
      const { teacherQuery, jamDapodik, jamRealAwal, catatanKhusus, reason } = req.body ?? {};
      if (!teacherQuery || typeof teacherQuery !== 'string' || !teacherQuery.trim()) {
        res.status(400).json({ error: 'Nama guru wajib diisi.' });
        return;
      }

      const parsedDap =
        jamDapodik === undefined || jamDapodik === '' || jamDapodik === null
          ? undefined
          : Number(jamDapodik);
      const parsedReal =
        jamRealAwal === undefined || jamRealAwal === '' || jamRealAwal === null
          ? undefined
          : Number(jamRealAwal);

      if (parsedDap !== undefined && (!Number.isFinite(parsedDap) || parsedDap < 0)) {
        res.status(400).json({ error: 'Jam Dapodik harus berupa angka 0 atau lebih.' });
        return;
      }
      if (parsedReal !== undefined && (!Number.isFinite(parsedReal) || parsedReal < 0)) {
        res.status(400).json({ error: 'Jam Real harus berupa angka 0 atau lebih.' });
        return;
      }

      const { nextStore, updatedTeacher, auditEntry } = applyTeacherSyncInstruction(currentStore, {
        teacherQuery: teacherQuery.trim(),
        jamDapodik: parsedDap,
        jamRealAwal: parsedReal,
        catatanKhusus: typeof catatanKhusus === 'string' ? catatanKhusus : undefined,
        reason: typeof reason === 'string' && reason.trim() ? reason.trim() : undefined,
      });

      writeStoreAtomic(nextStore);
      const computed = reconcileSystem(nextStore);
      res.json({
        ...computed,
        backups: listBackups(),
        backupId,
        updatedTeacher,
        auditEntry,
      });
    } catch (err) {
      // Transactional rollback on error
      writeStoreAtomic(currentStore);
      res.status(400).json({ error: (err as Error).message || 'Sinkronisasi guru gagal.' });
    }
  });

  app.post('/api/sync-sheets', async (_req, res) => {
    const currentStore = readStore();
    const backupId = createBackup(currentStore, 'sync_sheets');
    try {
      const sid = currentStore.spreadsheetId;
      const [guruRows, realStudentRows, relocationRows, matrixRows] = await Promise.all([
        fetchSheetCsv(sid, 'GURU'),
        fetchSheetCsv(sid, 'DAFTAR SISWA REAL (ABSENSI)'),
        fetchSheetCsv(sid, 'SISWA'),
        fetchSheetCsv(sid, 'MATRIX'),
      ]);

      const { nextStore, changesCount } = mergeLiveSpreadsheetData(currentStore, {
        guruRows,
        realStudentRows,
        relocationRows,
        matrixRows,
      });
      writeStoreAtomic(nextStore);
      const computed = reconcileSystem(nextStore);
      res.json({
        ...computed,
        backups: listBackups(),
        backupId,
        changesCount,
      });
    } catch (err) {
      // Rollback automatically to pre-sync snapshot
      writeStoreAtomic(currentStore);
      res.status(502).json({
        error: `Gagal menyinkronkan Google Spreadsheet (rollback dijalankan): ${(err as Error).message}`,
      });
    }
  });

  app.post('/api/backup', (_req, res) => {
    try {
      const store = readStore();
      const backupId = createBackup(store, 'manual');
      res.json({ backupId, backups: listBackups() });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.post('/api/rollback', (req, res) => {
    const currentStore = readStore();
    try {
      const { backupId } = req.body ?? {};
      if (!backupId || typeof backupId !== 'string') {
        res.status(400).json({ error: 'ID backup wajib dipilih.' });
        return;
      }
      const safeName = path.basename(backupId);
      const targetPath = path.join(BACKUP_DIR, safeName);
      if (!fs.existsSync(targetPath)) {
        res.status(404).json({ error: 'File backup tidak ditemukan.' });
        return;
      }

      const restored = JSON.parse(fs.readFileSync(targetPath, 'utf-8')) as PosdimStore;
      restored.auditLog = [
        {
          id: `AUD-ROLLBACK-${Date.now()}`,
          timestamp: new Date().toISOString(),
          objectType: 'rollback' as const,
          objectId: safeName,
          objectLabel: 'Pemulihan Backup Basis Data',
          beforeData: { lastSyncedAt: currentStore.lastSyncedAt },
          afterData: { restoredFrom: safeName, lastSyncedAt: restored.lastSyncedAt },
          reason: `Rollback basis data ke snapshot ${safeName}`,
        },
        ...(restored.auditLog || []),
      ].slice(0, 100);

      writeStoreAtomic(restored);
      const computed = reconcileSystem(restored);
      res.json({ ...computed, backups: listBackups(), restoredBackupId: safeName });
    } catch (err) {
      writeStoreAtomic(currentStore);
      res.status(500).json({ error: (err as Error).message || 'Gagal melakukan rollback.' });
    }
  });

  app.get('/api/export-gas', (_req, res) => {
    if (!fs.existsSync(GAS_PATH)) {
      res.status(404).json({ error: 'Berkas gas/Code.gs belum tersedia.' });
      return;
    }
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="Code.gs"');
    res.send(fs.readFileSync(GAS_PATH, 'utf-8'));
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`POSDIM server running on http://localhost:${PORT}`);
  });
}

startServer();

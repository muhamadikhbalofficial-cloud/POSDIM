export type TeacherVerificationStatus =
  | 'identik'
  | 'selisih_terjelaskan'
  | 'memenuhi_ekuivalensi'
  | 'belum_memenuhi_ekuivalensi'
  | 'perlu_verifikasi'
  | 'tanpa_jam';

export interface SubjectAllocation {
  mapel: string;
  jam: number | null;
}

export interface BkRombelDetail {
  kelas: string;
  dapodikGuru: string;
  realGuru: string;
  note?: string;
}

export interface TeacherEntity {
  id: string;
  nama: string;
  aliases: string[];
  subjects: SubjectAllocation[];
  jamRealAwal: number | null;
  jamDapodik: number | null;
  isHeadmaster?: boolean;
  isBk?: boolean;
  isNoHourSubject?: boolean;
  bkRombelsReal?: string[];
  bkRombelsDapodik?: string[];
  bkRombelDetails?: BkRombelDetail[];
  sheetKeterangan?: string;
  catatanKhusus?: string;
  identitySyncedNote?: string;
}

export interface HourTransaction {
  id: string;
  fromTeacherId: string | null;
  fromLabel?: string;
  toTeacherId: string;
  classCode: string;
  subject: string;
  hours: number;
  academicYear: string;
  status: 'active' | 'deleted' | 'needs_confirmation';
  category: 'teaching' | 'additional_duty_transfer';
  isNewClassAllocation?: boolean;
  changedAt: string;
  note: string;
}

export interface AdditionalDuty {
  id: string;
  teacherId: string;
  title: string;
  equivalenceHours: number | null;
  equivalenceLabel: string;
  active: boolean;
  delegatedToTeacherId?: string;
  note: string;
}

export interface HourLossRecord {
  id: string;
  teacherId: string;
  classCode: string;
  subject: string;
  hours: number;
  category: 'rombel_deleted' | 'mapel_changed';
  reason: string;
}

export interface ClassAllocationAddition {
  id: string;
  teacherId: string;
  classCode: string;
  subject: string;
  hours: number;
  includedInDapodikBase: boolean;
  note: string;
}

export interface SubjectChangeHistory {
  id: string;
  classCode: string;
  previousSubject: string;
  previousTeacherId: string;
  newSubject: string;
  newTeacherId: string;
  hours: number;
  changedAt: string;
  note: string;
}

export interface RombelChangeRecord {
  id: string;
  classCode: string;
  changeType: 'adjusted' | 'deleted' | 'mapel_changed' | 'new_class';
  summary: string;
  impactNotes: string;
}

export interface StudentRecord {
  id: string;
  nama: string;
  kelasReal: string;
  kelasDapodik: string;
  status: 'RELOKASI' | 'TETAP';
  keterangan: string;
}

export interface MatrixEntry {
  tingkat: string;
  kelas: string;
  mapel: string;
  guru: string;
  teacherId: string | null;
  jam: number;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  objectType: 'teacher' | 'transaction' | 'duty' | 'sync' | 'rollback';
  objectId: string;
  objectLabel: string;
  beforeData: unknown;
  afterData: unknown;
  reason: string;
}

export interface ReconciliationFinding {
  id: string;
  severity: 'confirmation_needed' | 'warning' | 'info';
  teacherId?: string;
  teacherName?: string;
  title: string;
  description: string;
  sourceComparison: string;
}

export interface PosdimStore {
  version: string;
  academicYear: string;
  spreadsheetId: string;
  lastSyncedAt: string;
  teachers: TeacherEntity[];
  transactions: HourTransaction[];
  additionalDuties: AdditionalDuty[];
  hourLosses: HourLossRecord[];
  classAdditions: ClassAllocationAddition[];
  subjectHistory: SubjectChangeHistory[];
  rombelChanges: RombelChangeRecord[];
  students: StudentRecord[];
  matrix: MatrixEntry[];
  auditLog: AuditLogEntry[];
}

export interface ComputedTeacherWorkload {
  teacher: TeacherEntity;
  jamDapodik: number | null;
  jamRealAwal: number | null;
  jamRealBersih: number | null;
  jamDiterima: number;
  jamDipinjamkan: number;
  jamHilang: number;
  jamTambahanX11: number;
  tugasTambahanAktifJam: number;
  tugasTambahanDialihkanJam: number;
  ekuivalensiBkJam: number | null;
  ekuivalensiBkProporsional: number | null;
  bkRombelCountReal: number;
  bkRombelCountDapodik: number;
  totalJamAkhir: number | null;
  selisihDapodikReal: number | null;
  statusFlags: string[];
  verificationStatus: TeacherVerificationStatus;
  explanations: string[];
  transactionsOut: HourTransaction[];
  transactionsIn: HourTransaction[];
  dutiesOwned: AdditionalDuty[];
  dutiesReceived: AdditionalDuty[];
  losses: HourLossRecord[];
  additions: ClassAllocationAddition[];
  subjectChanges: SubjectChangeHistory[];
  classes: string[];
  findings: ReconciliationFinding[];
}

export interface ComputedSystemState {
  store: PosdimStore;
  workloads: ComputedTeacherWorkload[];
  findings: ReconciliationFinding[];
  summary: {
    totalTeachers: number;
    totalStudents: number;
    relocatedStudents: number;
    stayingStudents: number;
    activeTransactions: number;
    teachersWithGap: number;
    teachersIdentical: number;
    teachersNeedsVerification: number;
    totalFindings: number;
  };
}

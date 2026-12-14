import {
  DEFAULT_SIPK_PASSWORD,
  INITIAL_PERSONNEL_SEED,
  type LoginStatus,
  type PersonnelRecord,
} from '../data/personnel';

export type FilterTab = 'all' | 'default' | 'edited' | 'wrong' | 'verified';

export interface StoredOverride {
  password: string;
  status: LoginStatus;
  updatedAt?: string;
}

export type OverrideMap = Record<string, StoredOverride>;

export const STORAGE_KEY = 'sipk_polri_personnel_overrides_v1';

export function buildPersonnelList(overrides: OverrideMap = {}): PersonnelRecord[] {
  return INITIAL_PERSONNEL_SEED.map((seed) => {
    const override = overrides[seed.nrp];
    return {
      no: seed.no,
      nrp: seed.nrp,
      defaultPassword: seed.defaultPassword,
      password: override?.password ?? seed.defaultPassword,
      nama: seed.nama,
      pangkat: seed.pangkat,
      status: override?.status ?? 'pending',
      updatedAt: override?.updatedAt,
    };
  });
}

export function isPasswordEdited(record: PersonnelRecord): boolean {
  return record.password !== record.defaultPassword;
}

export function filterPersonnel(
  records: readonly PersonnelRecord[],
  options: {
    searchQuery: string;
    tab: FilterTab;
    rank: string;
  }
): PersonnelRecord[] {
  const query = options.searchQuery.trim().toLowerCase();

  return records.filter((record) => {
    if (options.rank !== 'ALL' && record.pangkat !== options.rank) {
      return false;
    }

    if (options.tab === 'default' && record.password !== DEFAULT_SIPK_PASSWORD) {
      return false;
    }
    if (options.tab === 'edited' && !isPasswordEdited(record)) {
      return false;
    }
    if (options.tab === 'wrong' && record.status !== 'wrong') {
      return false;
    }
    if (options.tab === 'verified' && record.status !== 'verified') {
      return false;
    }

    if (!query) {
      return true;
    }

    return (
      record.nrp.toLowerCase().includes(query) ||
      record.nama.toLowerCase().includes(query) ||
      record.pangkat.toLowerCase().includes(query) ||
      String(record.no) === query
    );
  });
}

export function computeSummary(records: readonly PersonnelRecord[]) {
  let defaultCount = 0;
  let editedCount = 0;
  let wrongCount = 0;
  let verifiedCount = 0;

  for (const r of records) {
    if (r.password === DEFAULT_SIPK_PASSWORD) defaultCount += 1;
    if (isPasswordEdited(r)) editedCount += 1;
    if (r.status === 'wrong') wrongCount += 1;
    if (r.status === 'verified') verifiedCount += 1;
  }

  return {
    total: records.length,
    defaultCount,
    editedCount,
    wrongCount,
    verifiedCount,
  };
}

export function getUniqueRanks(records: readonly PersonnelRecord[]): string[] {
  const seen = new Set<string>();
  for (const r of records) {
    seen.add(r.pangkat);
  }
  return Array.from(seen);
}

export function validatePasswordInput(rawPassword: string): {
  valid: boolean;
  trimmed: string;
  error?: string;
} {
  const trimmed = rawPassword.trim();
  if (!trimmed) {
    return {
      valid: false,
      trimmed: '',
      error: 'Password tidak boleh kosong.',
    };
  }
  if (trimmed.length < 4) {
    return {
      valid: false,
      trimmed,
      error: 'Password minimal 4 karakter.',
    };
  }
  return { valid: true, trimmed };
}

export function applyPasswordUpdate(
  overrides: OverrideMap,
  record: PersonnelRecord,
  newPassword: string,
  timestampIso: string
): OverrideMap {
  const nextStatus: LoginStatus =
    newPassword === record.defaultPassword ? 'pending' : 'updated';

  if (newPassword === record.defaultPassword && nextStatus === 'pending') {
    const next = { ...overrides };
    delete next[record.nrp];
    return next;
  }

  return {
    ...overrides,
    [record.nrp]: {
      password: newPassword,
      status: nextStatus,
      updatedAt: timestampIso,
    },
  };
}

export function applyStatusUpdate(
  overrides: OverrideMap,
  record: PersonnelRecord,
  status: LoginStatus,
  timestampIso: string
): OverrideMap {
  if (status === 'pending' && record.password === record.defaultPassword) {
    const next = { ...overrides };
    delete next[record.nrp];
    return next;
  }

  return {
    ...overrides,
    [record.nrp]: {
      password: record.password,
      status,
      updatedAt: timestampIso,
    },
  };
}

export function resetSingleOverride(
  overrides: OverrideMap,
  nrp: string,
  toSemarangDefault = false
): OverrideMap {
  const seed = INITIAL_PERSONNEL_SEED.find((item) => item.nrp === nrp);
  if (!seed) return overrides;

  if (!toSemarangDefault || seed.defaultPassword === DEFAULT_SIPK_PASSWORD) {
    const next = { ...overrides };
    delete next[nrp];
    return next;
  }

  return {
    ...overrides,
    [nrp]: {
      password: DEFAULT_SIPK_PASSWORD,
      status: 'updated',
      updatedAt: new Date().toISOString(),
    },
  };
}

export function serializePersonnelToCsv(records: readonly PersonnelRecord[]): string {
  const escape = (val: string | number) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const header = ['NO', 'NRP', 'PASSWORD', 'NAMA', 'PANGKAT', 'STATUS'];
  const rows = records.map((r) => [
    escape(r.no),
    escape(r.nrp),
    escape(r.password),
    escape(r.nama),
    escape(r.pangkat),
    escape(getStatusLabel(r.status)),
  ]);

  return [header.join(','), ...rows.map((row) => row.join(','))].join('\n');
}

export function getStatusLabel(status: LoginStatus): string {
  switch (status) {
    case 'verified':
      return 'Berhasil Login';
    case 'wrong':
      return 'Password Salah';
    case 'updated':
      return 'Password Diperbarui';
    case 'pending':
    default:
      return 'Siap Digunakan';
  }
}

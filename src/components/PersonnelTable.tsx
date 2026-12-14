import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileImage,
  Pencil,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import {
  SIPK_PORTAL_URL,
  type LoginStatus,
  type PersonnelRecord,
} from '../data/personnel';
import {
  getStatusLabel,
  isPasswordEdited,
  validatePasswordInput,
  type FilterTab,
} from '../utils/personnelLogic';

interface PersonnelTableProps {
  records: PersonnelRecord[];
  totalRecordsCount: number;
  summary: {
    total: number;
    defaultCount: number;
    editedCount: number;
    wrongCount: number;
    verifiedCount: number;
  };
  ranks: string[];
  selectedNrp: string;
  searchQuery: string;
  activeTab: FilterTab;
  selectedRank: string;
  hasAnyOverrides: boolean;
  onSearchChange: (value: string) => void;
  onTabChange: (tab: FilterTab) => void;
  onRankChange: (rank: string) => void;
  onSelectRecord: (record: PersonnelRecord) => void;
  onUpdatePassword: (record: PersonnelRecord, newPassword: string) => void;
  onUpdateStatus: (record: PersonnelRecord, status: LoginStatus) => void;
  onResetPassword: (record: PersonnelRecord, toSemarangDefault?: boolean) => void;
  onResetAllOverrides: () => void;
  onExportCsv: () => void;
  onOpenSourceImage: () => void;
}

export function PersonnelTable({
  records,
  totalRecordsCount,
  summary,
  ranks,
  selectedNrp,
  searchQuery,
  activeTab,
  selectedRank,
  hasAnyOverrides,
  onSearchChange,
  onTabChange,
  onRankChange,
  onSelectRecord,
  onUpdatePassword,
  onUpdateStatus,
  onResetPassword,
  onResetAllOverrides,
  onExportCsv,
  onOpenSourceImage,
}: PersonnelTableProps) {
  const [showTablePasswords, setShowTablePasswords] = useState(true);
  const [editingNrp, setEditingNrp] = useState<string | null>(null);
  const [draftPassword, setDraftPassword] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  async function handleCopyCell(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 1500);
  }

  function startRowEdit(record: PersonnelRecord) {
    setEditingNrp(record.nrp);
    setDraftPassword(record.password);
    setEditError(null);
  }

  function handleSaveRowEdit(e: FormEvent, record: PersonnelRecord) {
    e.preventDefault();
    const validation = validatePasswordInput(draftPassword);
    if (!validation.valid) {
      setEditError(validation.error ?? 'Password tidak valid.');
      return;
    }
    onUpdatePassword(record, validation.trimmed);
    setEditingNrp(null);
    setEditError(null);
  }

  const tabs: { id: FilterTab; label: string; count: number }[] = [
    { id: 'all', label: 'Semua', count: summary.total },
    { id: 'default', label: 'Default Semarang01', count: summary.defaultCount },
    { id: 'edited', label: 'Diedit', count: summary.editedCount },
    { id: 'wrong', label: 'Password Salah', count: summary.wrongCount },
    { id: 'verified', label: 'Berhasil Login', count: summary.verifiedCount },
  ];

  function renderStatusIcon(status: LoginStatus) {
    switch (status) {
      case 'verified':
        return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 shrink-0" aria-hidden="true" />;
      case 'wrong':
        return <AlertCircle className="h-3.5 w-3.5 text-red-700 shrink-0" aria-hidden="true" />;
      case 'updated':
        return <Pencil className="h-3.5 w-3.5 text-blue-700 shrink-0" aria-hidden="true" />;
      case 'pending':
      default:
        return <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />;
    }
  }

  return (
    <section
      id="daftar-nrp"
      aria-labelledby="heading-daftar-nrp"
      className="scroll-mt-20 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2
            id="heading-daftar-nrp"
            className="font-display text-xl font-bold tracking-tight text-slate-900"
          >
            Daftar NRP &amp; Password Personel
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Menampilkan <span className="font-semibold tabular-nums">{records.length}</span> dari{' '}
            <span className="font-semibold tabular-nums">{totalRecordsCount}</span> personel. Klik
            edit pada baris jika password tidak sesuai saat login di{' '}
            <a
              href={SIPK_PORTAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-700 hover:underline underline-offset-2"
            >
              sipk.polri.go.id/login
            </a>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:flex-nowrap">
          <button
            type="button"
            onClick={() => setShowTablePasswords((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            {showTablePasswords ? (
              <>
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sembunyikan</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tampilkan</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSourceImage}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <FileImage className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Lampiran Gambar</span>
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ekspor CSV</span>
          </button>

          {hasAnyOverrides && !confirmResetAll && (
            <button
              type="button"
              onClick={() => setConfirmResetAll(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Semua</span>
            </button>
          )}
        </div>
      </div>

      {confirmResetAll && (
        <div
          role="region"
          aria-label="Konfirmasi reset semua perubahan"
          className="mt-4 flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm font-medium text-red-900">
            Kembalikan seluruh password dan status personel ke data awal lampiran?
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onResetAllOverrides();
                setConfirmResetAll(false);
              }}
              className="rounded-md bg-red-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-800 transition-colors whitespace-nowrap"
            >
              Ya, Reset Semua
            </button>
            <button
              type="button"
              onClick={() => setConfirmResetAll(false)}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              Batal
            </button>
          </div>
        </div>
      )}

      {/* Search, Rank Filter, and Segmented Filter Tabs */}
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <label htmlFor="search-personnel" className="sr-only">
              Cari NRP, Nama, atau Pangkat
            </label>
            <input
              id="search-personnel"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari NRP, Nama, atau Pangkat..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="shrink-0">
            <label htmlFor="rank-filter" className="sr-only">
              Filter Pangkat
            </label>
            <select
              id="rank-filter"
              value={selectedRank}
              onChange={(e) => onRankChange(e.target.value)}
              className="w-full sm:w-auto rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            >
              <option value="ALL">Semua Pangkat</option>
              {ranks.map((rank) => (
                <option key={rank} value={rank}>
                  {rank}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Filter status password"
          className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onTabChange(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Data Table */}
      <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
        {records.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="font-display text-base font-semibold text-slate-900">
              Tidak ada personel yang sesuai filter
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Coba ubah kata kunci pencarian, pilihan pangkat, atau tab filter status.
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onRankChange('ALL');
                onTabChange('all');
              }}
              className="mt-4 inline-flex items-center rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors"
            >
              Reset Pencarian &amp; Filter
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-600">
                <tr>
                  <th scope="col" className="w-14 px-4 py-3 text-right tabular-nums">
                    NO
                  </th>
                  <th scope="col" className="px-4 py-3">
                    NRP (User)
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Password
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Nama
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Pangkat
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {records.map((record) => {
                  const isSelected = record.nrp === selectedNrp;
                  const isRowEditing = editingNrp === record.nrp;
                  const edited = isPasswordEdited(record);
                  const nrpCopied = copiedKey === `nrp-${record.nrp}`;
                  const pwdCopied = copiedKey === `pwd-${record.nrp}`;

                  return (
                    <tr
                      key={record.nrp}
                      className={`transition-colors ${
                        isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="px-4 py-2.5 text-right font-mono text-xs text-slate-500 tabular-nums">
                        {record.no}
                      </td>

                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                            {record.nrp}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyCell(`nrp-${record.nrp}`, record.nrp)}
                            aria-label={`Salin NRP ${record.nama}`}
                            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                          >
                            {nrpCopied ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </td>

                      <td className="px-4 py-2.5">
                        {isRowEditing ? (
                          <form
                            onSubmit={(e) => handleSaveRowEdit(e, record)}
                            className="flex flex-col gap-1.5"
                          >
                            <div className="flex items-center gap-1.5">
                              <label htmlFor={`edit-pwd-${record.nrp}`} className="sr-only">
                                Edit password {record.nama}
                              </label>
                              <input
                                id={`edit-pwd-${record.nrp}`}
                                type="text"
                                value={draftPassword}
                                onChange={(e) => {
                                  setDraftPassword(e.target.value);
                                  if (editError) setEditError(null);
                                }}
                                autoFocus
                                className="w-36 rounded border border-blue-600 bg-white px-2 py-1 font-mono text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                              />
                              <button
                                type="submit"
                                className="rounded bg-blue-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap"
                              >
                                Simpan
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingNrp(null);
                                  setEditError(null);
                                }}
                                className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 whitespace-nowrap"
                              >
                                Batal
                              </button>
                            </div>
                            {editError && (
                              <span className="text-xs font-medium text-red-700" role="alert">
                                {editError}
                              </span>
                            )}
                          </form>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-mono text-xs ${
                                edited
                                  ? 'font-semibold text-blue-700'
                                  : 'font-medium text-slate-800'
                              }`}
                            >
                              {showTablePasswords
                                ? record.password
                                : '•'.repeat(Math.max(record.password.length, 8))}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyCell(`pwd-${record.nrp}`, record.password)}
                              aria-label={`Salin password ${record.nama}`}
                              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                            >
                              {pwdCopied ? (
                                <Check
                                  className="h-3.5 w-3.5 text-emerald-600"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => startRowEdit(record)}
                              aria-label={`Edit password ${record.nama}`}
                              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-blue-700 transition-colors"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            {edited && (
                              <button
                                type="button"
                                onClick={() => onResetPassword(record, false)}
                                aria-label={`Reset password ${record.nama}`}
                                title="Reset ke password awal"
                                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                              >
                                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-2.5 font-medium text-slate-900 whitespace-nowrap">
                        {record.nama}
                      </td>

                      <td className="px-4 py-2.5 text-xs font-medium tracking-wide text-slate-600 whitespace-nowrap">
                        {record.pangkat}
                      </td>

                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5 text-xs">
                          {renderStatusIcon(record.status)}
                          <span
                            className={
                              record.status === 'wrong'
                                ? 'font-medium text-red-700'
                                : record.status === 'verified'
                                  ? 'font-medium text-emerald-700'
                                  : record.status === 'updated'
                                    ? 'font-medium text-blue-700'
                                    : 'text-slate-500'
                            }
                          >
                            {getStatusLabel(record.status)}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onSelectRecord(record)}
                            aria-label={`Pilih ${record.nama}`}
                            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                              isSelected
                                ? 'bg-blue-700 text-white'
                                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {isSelected ? 'Aktif' : 'Pilih'}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onUpdateStatus(record, 'wrong');
                              startRowEdit(record);
                            }}
                            aria-label={`Tandai password salah ${record.nama}`}
                            className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700 transition-colors whitespace-nowrap"
                          >
                            Salah
                          </button>

                          <a
                            href={SIPK_PORTAL_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => {
                              onSelectRecord(record);
                              void handleCopyCell(`nrp-${record.nrp}`, record.nrp);
                            }}
                            aria-label={`Buka sipk.polri.go.id untuk ${record.nama}`}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50 transition-colors whitespace-nowrap"
                          >
                            <span>SIPK</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

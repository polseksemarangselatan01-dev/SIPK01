import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Pencil,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import {
  DEFAULT_SIPK_PASSWORD,
  SIPK_PORTAL_URL,
  type LoginStatus,
  type PersonnelRecord,
} from '../data/personnel';
import {
  getStatusLabel,
  isPasswordEdited,
  validatePasswordInput,
} from '../utils/personnelLogic';

interface CommandCenterProps {
  selectedRecord: PersonnelRecord;
  onUpdatePassword: (record: PersonnelRecord, newPassword: string) => void;
  onUpdateStatus: (record: PersonnelRecord, status: LoginStatus) => void;
  onResetPassword: (record: PersonnelRecord, toSemarangDefault?: boolean) => void;
  onOpenPythonBot: () => void;
}

export function CommandCenter({
  selectedRecord,
  onUpdatePassword,
  onUpdateStatus,
  onResetPassword,
  onOpenPythonBot,
}: CommandCenterProps) {
  const [copiedField, setCopiedField] = useState<'nrp' | 'password' | null>(null);
  const [showPassword, setShowPassword] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [draftPassword, setDraftPassword] = useState(selectedRecord.password);
  const [editError, setEditError] = useState<string | null>(null);

  useEffect(() => {
    setDraftPassword(selectedRecord.password);
    setIsEditing(false);
    setEditError(null);
  }, [selectedRecord.nrp, selectedRecord.password]);

  async function handleCopy(field: 'nrp' | 'password', value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((current) => (current === field ? null : current));
      }, 1800);
    } catch {
      // Fallback selection copy when clipboard API is restricted
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((current) => (current === field ? null : current));
      }, 1800);
    }
  }

  function handleSaveEdit(e: FormEvent) {
    e.preventDefault();
    const validation = validatePasswordInput(draftPassword);
    if (!validation.valid) {
      setEditError(validation.error ?? 'Password tidak valid.');
      return;
    }
    setEditError(null);
    onUpdatePassword(selectedRecord, validation.trimmed);
    setIsEditing(false);
  }

  const edited = isPasswordEdited(selectedRecord);

  return (
    <section
      id="perintah"
      className="scroll-mt-20 border-b border-slate-200 bg-white"
      aria-labelledby="heading-perintah"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:items-stretch lg:px-8 lg:py-10">
        {/* Left: Command & Operational Instructions */}
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <p className="text-xs font-medium text-blue-700">
              Instruksi Login Portal · sipk.polri.go.id/login
            </p>
            <h1
              id="heading-perintah"
              className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance"
            >
              Perintah Membuka Tautan SIPK Polri &amp; Kredensial NRP Personel
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
              Gunakan kolom <strong className="font-semibold text-slate-900">NRP</strong> sebagai{' '}
              <strong className="font-semibold text-slate-900">Username</strong> saat masuk ke{' '}
              <span className="font-mono text-xs text-slate-800">sipk.polri.go.id/login</span>.
              Password bawaan seluruh personel adalah{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-900">
                Semarang01
              </code>{' '}
              (kecuali NRP <span className="font-mono tabular-nums">70100153</span> dengan awal{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-900">
                Gin70100153
              </code>
              ) dan dapat langsung diedit apabila password salah.
            </p>

            <ol className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <li className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs font-semibold text-blue-700">01. Pilih Personel</p>
                <p className="mt-1 text-sm text-slate-700">
                  Cari nama, NRP, atau pangkat di daftar tabel, lalu klik{' '}
                  <span className="font-medium text-slate-900">Pilih</span>.
                </p>
              </li>
              <li className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs font-semibold text-blue-700">02. Salin Password Dulu</p>
                <p className="mt-1 text-sm text-slate-700">
                  Ketuk <span className="font-medium text-slate-900">Salin Password</span> agar
                  tersimpan di riwayat papan klip keyboard Anda.
                </p>
              </li>
              <li className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs font-semibold text-blue-700">03. Buka sipk.polri.go.id/login</p>
                <p className="mt-1 text-sm text-slate-700">
                  Klik <span className="font-medium text-slate-900">Salin NRP &amp; Buka</span>{' '}
                  untuk menyalin NRP sekaligus membuka halaman login resmi di tab baru.
                </p>
              </li>
              <li className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs font-semibold text-blue-700">04. Tempel &amp; Edit Bila Salah</p>
                <p className="mt-1 text-sm text-slate-700">
                  Tempel Username &amp; Password lalu klik Login. Jika gagal, klik{' '}
                  <span className="font-medium text-slate-900">Edit Password</span>.
                </p>
              </li>
            </ol>
          </div>
        </div>

        {/* Right: Active Personnel Credential & Launcher */}
        <aside
          id="kredensial"
          aria-labelledby="heading-kredensial"
          className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-6 lg:col-span-5"
        >
          <div>
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono tabular-nums">No. {selectedRecord.no}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-slate-700">{selectedRecord.pangkat}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      selectedRecord.status === 'wrong'
                        ? 'font-medium text-red-700'
                        : selectedRecord.status === 'verified'
                          ? 'font-medium text-emerald-700'
                          : selectedRecord.status === 'updated'
                            ? 'font-medium text-blue-700'
                            : 'text-slate-600'
                    }
                  >
                    {getStatusLabel(selectedRecord.status)}
                  </span>
                </div>
                <h2
                  id="heading-kredensial"
                  className="mt-1 truncate font-display text-lg font-bold text-slate-900"
                  title={selectedRecord.nama}
                >
                  {selectedRecord.nama}
                </h2>
              </div>
            </div>

            {/* User (NRP) */}
            <div className="mt-4">
              <span className="block text-xs font-medium text-slate-500">
                User Login (NRP)
              </span>
              <div className="mt-1.5 flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
                <span className="font-mono text-base font-semibold tracking-wide text-slate-900 tabular-nums select-all">
                  {selectedRecord.nrp}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy('nrp', selectedRecord.nrp)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedField === 'nrp' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Salin NRP</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Password */}
            <div className="mt-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500">
                  Password {edited ? '(Telah Diedit)' : '(Default)'}
                </span>
                {!isEditing && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraftPassword(selectedRecord.password);
                      setEditError(null);
                      setIsEditing(true);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 hover:underline underline-offset-2 whitespace-nowrap"
                  >
                    <Pencil className="h-3 w-3" aria-hidden="true" />
                    <span>Edit Password</span>
                  </button>
                )}
              </div>

              {isEditing ? (
                <form onSubmit={handleSaveEdit} className="mt-1.5 space-y-2.5">
                  <div>
                    <label htmlFor="active-password-input" className="sr-only">
                      Password baru untuk {selectedRecord.nama}
                    </label>
                    <input
                      id="active-password-input"
                      type="text"
                      value={draftPassword}
                      onChange={(e) => {
                        setDraftPassword(e.target.value);
                        if (editError) setEditError(null);
                      }}
                      placeholder="Masukkan password baru"
                      autoFocus
                      className="w-full rounded-lg border border-blue-600 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    />
                    {editError && (
                      <p className="mt-1 text-xs font-medium text-red-700" role="alert">
                        {editError}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="submit"
                      className="rounded-md bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
                    >
                      Simpan Password
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        setDraftPassword(selectedRecord.password);
                        setEditError(null);
                      }}
                      className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap"
                    >
                      Batal
                    </button>
                    {selectedRecord.password !== DEFAULT_SIPK_PASSWORD && (
                      <button
                        type="button"
                        onClick={() => {
                          onResetPassword(selectedRecord, true);
                          setIsEditing(false);
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap"
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        <span>Pakai Semarang01</span>
                      </button>
                    )}
                  </div>
                </form>
              ) : (
                <div className="mt-1.5 flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
                  <span className="font-mono text-base font-semibold text-slate-900 select-all">
                    {showPassword
                      ? selectedRecord.password
                      : '•'.repeat(Math.max(selectedRecord.password.length, 8))}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                      className="rounded-md border border-slate-200 bg-slate-50 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy('password', selectedRecord.password)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap"
                    >
                      {copiedField === 'password' ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                          <span>Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Salin Password</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Status Check Buttons */}
            <div className="mt-4">
              <span className="block text-xs font-medium text-slate-500">
                Tandai Hasil Login SIPK
              </span>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateStatus(selectedRecord, 'verified')}
                  className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    selectedRecord.status === 'verified'
                      ? 'border-emerald-700 bg-emerald-700 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Berhasil Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateStatus(selectedRecord, 'wrong');
                    setDraftPassword(selectedRecord.password);
                    setIsEditing(true);
                  }}
                  className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    selectedRecord.status === 'wrong'
                      ? 'border-red-700 bg-red-700 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Password Salah (Edit)
                </button>
                {edited && (
                  <button
                    type="button"
                    onClick={() => onResetPassword(selectedRecord, false)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors whitespace-nowrap"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>Reset Awal</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Primary External Link CTA & Browser Security Note */}
          <div className="mt-6 space-y-3 border-t border-slate-200 pt-4">
            <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
              Keamanan browser tidak mengizinkan pengisian otomatis lintas domain ke{' '}
              <span className="font-mono text-slate-800">sipk.polri.go.id/login</span>. Ketuk{' '}
              <strong className="font-semibold text-slate-800">1. Salin Password</strong> lalu{' '}
              <strong className="font-semibold text-slate-800">2. Salin NRP &amp; Buka</strong> untuk
              menempel keduanya di halaman login.
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
              <button
                type="button"
                onClick={() => handleCopy('password', selectedRecord.password)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap sm:col-span-2"
              >
                {copiedField === 'password' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span>1. Password Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>1. Salin Password</span>
                  </>
                )}
              </button>

              <a
                href={SIPK_PORTAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  void handleCopy('nrp', selectedRecord.nrp);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap sm:col-span-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <span>2. Salin NRP &amp; Buka Login</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>

            <button
              type="button"
              onClick={onOpenPythonBot}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap"
            >
              <Terminal className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
              <span>Unduh Bot Python (Auto-Login PC)</span>
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}

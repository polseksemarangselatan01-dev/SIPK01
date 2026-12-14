import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Terminal, X } from 'lucide-react';
import type { PersonnelRecord } from '../data/personnel';
import {
  generatePythonBotScript,
  type PythonBotMode,
} from '../utils/pythonBotGenerator';

interface PythonBotDialogProps {
  open: boolean;
  onClose: () => void;
  records: readonly PersonnelRecord[];
  selectedRecord: PersonnelRecord;
}

const INSTALL_CMD = 'pip install playwright && playwright install chromium';

export function PythonBotDialog({
  open,
  onClose,
  records,
  selectedRecord,
}: PythonBotDialogProps) {
  const [mode, setMode] = useState<PythonBotMode>('selected');
  const [copiedTarget, setCopiedTarget] = useState<'cmd' | 'code' | null>(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const scriptText = useMemo(
    () =>
      generatePythonBotScript(records, {
        mode,
        selectedRecord,
      }),
    [records, mode, selectedRecord]
  );

  if (!open) return null;

  async function handleCopy(target: 'cmd' | 'code', value: string) {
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
    setCopiedTarget(target);
    window.setTimeout(() => {
      setCopiedTarget((current) => (current === target ? null : current));
    }, 1800);
  }

  function handleDownloadScript() {
    const blob = new Blob([scriptText], { type: 'text/x-python;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'sipk_bot.py';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="python-bot-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
          <div className="min-w-0">
            <h3
              id="python-bot-dialog-title"
              className="font-display text-base font-bold text-slate-900"
            >
              Bot Python Auto-Login &amp; Unduh Nilai Akhir SIPK
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Dijalankan di komputer (Windows/macOS/Linux) untuk membuka{' '}
              <span className="font-mono text-slate-800">sipk.polri.go.id/login</span>, login
              otomatis, memilih menu <strong>Kinerja Saya</strong>, lalu klik{' '}
              <strong>Download</strong> pada <strong>Nilai Akhir</strong>.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog bot Python"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-5">
          {/* Target mode selector */}
          <div>
            <span className="block text-xs font-medium text-slate-500">Mode Target Bot</span>
            <div
              role="tablist"
              aria-label="Pilih mode target bot Python"
              className="mt-1.5 inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'selected'}
                onClick={() => setMode('selected')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  mode === 'selected'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Langsung: {selectedRecord.nama} ({selectedRecord.nrp})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'interactive'}
                onClick={() => setMode('interactive')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  mode === 'interactive'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Pilih dari 58 Personel di Terminal
              </button>
            </div>
          </div>

          {/* Setup commands */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Terminal className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                <span>Perintah Terminal</span>
              </span>
              <button
                type="button"
                onClick={() => handleCopy('cmd', `${INSTALL_CMD}\npython sipk_bot.py`)}
                className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
              >
                {copiedTarget === 'cmd' ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>Salin Perintah</span>
                  </>
                )}
              </button>
            </div>
            <pre className="mt-2 overflow-x-auto rounded border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-800">
              {`${INSTALL_CMD}\npython sipk_bot.py`}
            </pre>
            <p className="mt-2 text-xs text-slate-500">
              Setelah login, bot otomatis membuka <strong>Kinerja Saya</strong> dan menyimpan PDF{' '}
              <strong>Nilai Akhir</strong> ke folder <code className="font-mono text-slate-700">downloads/</code>.
              Jika password salah, terminal akan meminta password baru dan menyimpannya ke{' '}
              <code className="font-mono text-slate-700">sipk_passwords.json</code>.
            </p>
          </div>

          {/* Script preview */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">
                Pratinjau Kode (<span className="font-mono">sipk_bot.py</span>)
              </span>
              <button
                type="button"
                onClick={() => handleCopy('code', scriptText)}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 hover:underline underline-offset-2"
              >
                {copiedTarget === 'code' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span>Kode Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Salin Kode Python</span>
                  </>
                )}
              </button>
            </div>
            <pre className="mt-1.5 max-h-56 overflow-auto rounded-lg border border-slate-200 bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-slate-100">
              {scriptText}
            </pre>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Butuh Python 3.9+ di komputer Anda. Tidak berjalan langsung di browser HP.
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={handleDownloadScript}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Unduh sipk_bot.py</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

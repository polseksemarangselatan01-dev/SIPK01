import { useEffect, useState } from 'react';
import { FileImage, X } from 'lucide-react';

interface SourceImageDialogProps {
  open: boolean;
  onClose: () => void;
}

const SOURCE_IMAGE_PATH = '/assets/aistudio/Screenshot_20261214_204336_Sheets_4818551f.jpg';

export function SourceImageDialog({ open, onClose }: SourceImageDialogProps) {
  const [imageError, setImageError] = useState(false);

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

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="source-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div>
            <h3
              id="source-dialog-title"
              className="font-display text-base font-bold text-slate-900"
            >
              Lampiran Gambar Sumber Data NRP
            </h3>
            <p className="text-xs text-slate-500">
              58 baris data personel (NO, NRP, password, NAMA, PANGKAT)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup gambar sumber"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto bg-slate-100 p-4">
          {imageError ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white px-6 py-16 text-center">
              <FileImage className="h-8 w-8 text-slate-400" aria-hidden="true" />
              <p className="mt-2 text-sm font-medium text-slate-700">
                Gambar lampiran tidak dapat dimuat
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Seluruh 58 data NRP sudah tersedia langsung di tabel utama.
              </p>
            </div>
          ) : (
            <img
              src={SOURCE_IMAGE_PATH}
              alt="Daftar tabel spreadsheet NRP, password, NAMA, dan PANGKAT personel"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="mx-auto w-full max-w-xl rounded-lg border border-slate-200 bg-white"
            />
          )}
        </div>
      </div>
    </div>
  );
}

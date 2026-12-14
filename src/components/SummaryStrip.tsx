interface SummaryStripProps {
  total: number;
  defaultCount: number;
  editedCount: number;
  verifiedCount: number;
  wrongCount: number;
}

export function SummaryStrip({
  total,
  defaultCount,
  editedCount,
  verifiedCount,
  wrongCount,
}: SummaryStripProps) {
  return (
    <section
      id="status"
      aria-label="Ringkasan data personel"
      className="scroll-mt-20 border-b border-slate-200 bg-slate-50"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-slate-200 sm:grid-cols-4 sm:divide-y-0 px-4 sm:px-6 lg:px-8">
        <div className="py-4 pr-4 sm:pr-6">
          <p className="text-xs font-medium text-slate-500">Total Personel</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {total}
          </p>
        </div>
        <div className="py-4 pl-4 sm:px-6">
          <p className="text-xs font-medium text-slate-500">Password Semarang01</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {defaultCount}
          </p>
        </div>
        <div className="py-4 pr-4 sm:px-6">
          <p className="text-xs font-medium text-slate-500">Password Diedit</p>
          <p className="mt-1 font-display text-2xl font-bold text-blue-700 tabular-nums">
            {editedCount}
          </p>
        </div>
        <div className="py-4 pl-4 sm:pl-6">
          <p className="text-xs font-medium text-slate-500">Berhasil / Salah</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums">
            <span className="text-emerald-700">{verifiedCount}</span>
            <span className="mx-1.5 text-slate-300 font-normal">/</span>
            <span className="text-red-700">{wrongCount}</span>
          </p>
        </div>
      </div>
    </section>
  );
}

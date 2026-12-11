import type { ParcelRecord } from '../types';

interface Props {
  parcels: ParcelRecord[];
}

export function ReportsView({ parcels }: Props) {
  const total = parcels.length || 1;
  const qr = parcels.filter((p) => p.vision_method === 'qr').length;
  const ocr = parcels.filter((p) => p.vision_method === 'ocr').length;
  const none = parcels.filter((p) => !p.vision_method || p.vision_method === 'none').length;

  const crateCounts: Record<string, number> = { A: 0, B: 0, M: 0, X: 0 };
  const reasonCounts: Record<string, number> = {};
  for (const p of parcels) {
    const b = p.decided_bin || 'X';
    if (b in crateCounts) crateCounts[b] += 1;
    const r = p.reason_code || 'OK';
    reasonCounts[r] = (reasonCounts[r] || 0) + 1;
  }

  const topReasons = Object.entries(reasonCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">Graphical Analytics & Reports</h1>
        <p className="text-xs text-slate-500">Vision pipeline breakdown (QR vs. Free Tesseract OCR) and crate throughput</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Vision Method Breakdown */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">Label Vision Breakdown</h3>
          {[
            { label: 'QR / Code128 (zxing-cpp)', val: qr, color: 'bg-emerald-500' },
            { label: 'Free Tesseract OCR Fallback', val: ocr, color: 'bg-sky-500' },
            { label: 'Unreadable / Camera Fail', val: none, color: 'bg-rose-500' },
          ].map((item) => {
            const pct = Math.round((item.val / total) * 100);
            return (
              <div key={item.label} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-slate-700">{item.label}</span>
                  <span className="font-mono-num text-slate-500">
                    {item.val} ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div className={`h-full rounded-full ${item.color}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Crate Distribution */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">Crate Distribution</h3>
          {[
            { label: 'Zone Crate A (South-A)', val: crateCounts.A, color: 'bg-emerald-500' },
            { label: 'Zone Crate B (East-B)', val: crateCounts.B, color: 'bg-blue-500' },
            { label: 'Manual Lane M (Fragile)', val: crateCounts.M, color: 'bg-violet-500' },
            { label: 'Exception Crate X', val: crateCounts.X, color: 'bg-rose-500' },
          ].map((c) => {
            const pct = Math.round((c.val / total) * 100);
            return (
              <div key={c.label} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-slate-700">{c.label}</span>
                  <span className="font-mono-num text-slate-500">
                    {c.val} ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div className={`h-full rounded-full ${c.color}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top Routing Reasons */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5">
        <h3 className="text-sm font-semibold text-slate-900 mb-3">Routing Outcomes Summary</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {topReasons.map(([reason, cnt]) => (
            <div key={reason} className="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <div className="text-[11px] font-medium text-slate-500 truncate">{reason}</div>
              <div className="font-mono-num text-lg font-bold text-slate-900 mt-1">{cnt}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

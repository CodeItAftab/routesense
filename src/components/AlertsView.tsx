import { AlertTriangle, Check, Info, ShieldAlert, XCircle } from 'lucide-react';
import type { AlertRecord } from '../types';

interface Props {
  alerts: AlertRecord[];
  onAck: (alertKey: string, action: 'ack' | 'clear') => Promise<void>;
}

export function AlertsView({ alerts, onAck }: Props) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">System & Machine Alerts</h1>
        <p className="text-xs text-slate-500">Live belt, crate capacity, camera, and anomaly notifications</p>
      </div>

      {alerts.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center text-xs text-slate-400">
          No alerts recorded yet.
        </div>
      ) : (
        <div className="space-y-2.5">
          {alerts.map((a) => {
            const isCrit = a.severity === 'critical';
            const isWarn = a.severity === 'warning';
            const isOpen = a.status === 'open';
            return (
              <div
                key={a.alert_key}
                className={`rounded-2xl bg-white border p-4 flex flex-wrap items-center justify-between gap-4 ${
                  isOpen && isCrit ? 'border-rose-200' : isOpen && isWarn ? 'border-amber-200' : 'border-slate-200 opacity-75'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isCrit ? 'bg-rose-50 text-rose-600' : isWarn ? 'bg-amber-50 text-amber-600' : 'bg-sky-50 text-sky-600'
                    }`}
                  >
                    {isCrit ? <ShieldAlert className="h-4 w-4" /> : isWarn ? <AlertTriangle className="h-4 w-4" /> : <Info className="h-4 w-4" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-900">{a.code}</span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 uppercase">
                        {a.status}
                      </span>
                      {a.count && a.count > 1 && (
                        <span className="font-mono-num text-[11px] text-slate-400">×{a.count}</span>
                      )}
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">{a.message}</div>
                  </div>
                </div>

                {isOpen && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onAck(a.alert_key, 'ack')}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 hover:bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700"
                    >
                      <Check className="h-3.5 w-3.5" /> Acknowledge
                    </button>
                    <button
                      onClick={() => onAck(a.alert_key, 'clear')}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 hover:bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Clear
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

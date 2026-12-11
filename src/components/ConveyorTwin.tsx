import type { CSSProperties } from 'react';
import { Activity, Cpu, Gauge, Wifi } from 'lucide-react';
import type { ParcelRecord, StationState } from '../types';

interface Props {
  station: StationState;
  latestParcel?: ParcelRecord;
  meanDecisionMs: number;
}

export function ConveyorTwin({ station, latestParcel, meanDecisionMs }: Props) {
  const running = Boolean(station.online && station.belt?.running && !station.estop);
  const speedMps = running ? Number(latestParcel?.belt_speed_mps ?? 0.12) : 0;
  const speedPct = running ? Number(station.belt?.speed_pct ?? 60) : 0;
  const beltDuration = running ? `${Math.max(0.35, 0.16 / Math.max(speedMps, 0.04)).toFixed(2)}s` : '0s';

  const distances = station.bin_distances_m || { IR1: 0, CAMERA: 0.3, A: 1.2, B: 2.2, M: 3.2, X: 4.0 };
  const targetBin = latestParcel?.decided_bin || 'A';
  const targetX: Record<string, number> = { A: 300, B: 480, M: 660, X: 820 };
  const parcelX = latestParcel ? targetX[targetBin] ?? 300 : 140;

  return (
    <div className="rounded-2xl bg-slate-950 text-white border border-slate-800 p-5 shadow-sm overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              station.estop ? 'bg-rose-500 animate-ping' : running ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
            }`}
          />
          <div>
            <h2 className="text-sm font-semibold tracking-tight">Live Virtual Conveyor Twin</h2>
            <p className="text-xs text-slate-400">
              {station.estop
                ? 'Emergency Stop Engaged'
                : running
                  ? `Belt Running • ${speedMps.toFixed(2)} m/s (${speedPct}%)`
                  : station.online
                    ? 'Belt Paused (Idle)'
                    : 'Station Offline — Waiting for ESP32 / Simulator'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-800 px-2.5 py-1.5">
            <Gauge className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-slate-400">Speed</span>
            <span className="font-mono-num font-semibold text-white">{speedMps.toFixed(2)} m/s</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-800 px-2.5 py-1.5">
            <Activity className="h-3.5 w-3.5 text-sky-400" />
            <span className="text-slate-400">Latency</span>
            <span className="font-mono-num font-semibold text-white">{meanDecisionMs} ms</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-800 px-2.5 py-1.5">
            <Cpu className="h-3.5 w-3.5 text-emerald-400" />
            <span className="text-slate-400">Supply</span>
            <span className="font-mono-num font-semibold text-white">
              {station.supply_v ? `${Number(station.supply_v).toFixed(1)}V` : '12.0V'}
            </span>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-800 px-2.5 py-1.5">
            <Wifi className="h-3.5 w-3.5 text-violet-400" />
            <span className="font-mono-num font-semibold text-white">{station.wifi_rssi ?? -61} dBm</span>
          </div>
        </div>
      </div>

      {/* Animated SVG Conveyor Diagram */}
      <div className="w-full overflow-x-auto">
        <svg viewBox="0 0 920 165" className="w-full min-w-[640px] h-40">
          {/* Conveyor Bed */}
          <rect x="30" y="54" width="840" height="32" rx="16" fill="#1e293b" stroke="#334155" strokeWidth="2" />
          <line
            x1="48"
            y1="70"
            x2="852"
            y2="70"
            stroke={running ? '#38bdf8' : '#475569'}
            strokeWidth="2.5"
            strokeDasharray="12 8"
            className={running ? 'animate-belt' : ''}
            style={{ '--belt-duration': beltDuration } as CSSProperties}
          />

          {/* IR1 Entry Sensor (0.0m) */}
          <g transform="translate(65, 22)">
            <rect x="-24" y="0" width="48" height="22" rx="6" fill="#0f172a" stroke="#334155" />
            <circle cx="-13" cy="11" r="3.5" fill={running ? '#10b981' : '#64748b'} />
            <text x="6" y="15" fontSize="10" fill="#e2e8f0" textAnchor="middle" fontWeight="600">IR1</text>
            <text x="0" y="78" fontSize="9.5" fill="#94a3b8" textAnchor="middle">{distances.IR1}m</text>
          </g>

          {/* Overhead Camera Vision Rig (0.3m) */}
          <g transform="translate(155, 10)">
            <rect x="-34" y="0" width="68" height="28" rx="7" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.5" />
            <text x="0" y="13" fontSize="9.5" fill="#fbbf24" textAnchor="middle" fontWeight="700">CAMERA</text>
            <text x="0" y="23" fontSize="8.5" fill="#cbd5e1" textAnchor="middle">
              {latestParcel?.vision_method ? latestParcel.vision_method.toUpperCase() : 'QR + OCR'}
            </text>
            <polygon points="-14,30 14,30 22,45 -22,45" fill="rgba(251,191,36,0.14)" />
            <text x="0" y="90" fontSize="9.5" fill="#94a3b8" textAnchor="middle">{distances.CAMERA}m</text>
          </g>

          {/* Active Moving Parcel Box */}
          {latestParcel && (
            <g transform={`translate(${parcelX}, 44)`} style={{ transition: 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)' }}>
              <rect x="-18" y="0" width="36" height="26" rx="5" fill="#d97706" stroke="#fde68a" strokeWidth="1.5" />
              <text x="0" y="16" fontSize="10" fill="#fff" textAnchor="middle" fontWeight="700">
                {latestParcel.pin ? latestParcel.pin.slice(-3) : 'PKG'}
              </text>
            </g>
          )}

          {/* 4 Physical Crates Spaced by Bin Separation Distance */}
          {[
            { id: 'A', label: 'Zone A', x: 300, dist: distances.A, color: '#10b981' },
            { id: 'B', label: 'Zone B', x: 480, dist: distances.B, color: '#3b82f6' },
            { id: 'M', label: 'Manual M', x: 660, dist: distances.M, color: '#a855f7' },
            { id: 'X', label: 'Except X', x: 820, dist: distances.X, color: '#f43f5e' },
          ].map((b) => {
            const active = latestParcel?.decided_bin === b.id;
            return (
              <g key={b.id} transform={`translate(${b.x}, 92)`}>
                <line x1="0" y1="-6" x2="0" y2="10" stroke={active ? b.color : '#334155'} strokeWidth={active ? 3 : 1.5} />
                <rect
                  x="-46"
                  y="10"
                  width="92"
                  height="48"
                  rx="10"
                  fill={active ? 'rgba(255,255,255,0.08)' : '#0f172a'}
                  stroke={active ? b.color : '#334155'}
                  strokeWidth={active ? 2 : 1.2}
                />
                <text x="0" y="30" fontSize="12" fill="#f8fafc" textAnchor="middle" fontWeight="700">
                  {b.label}
                </text>
                <text x="0" y="47" fontSize="10" fill="#94a3b8" textAnchor="middle">
                  {b.dist}m from IR1
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

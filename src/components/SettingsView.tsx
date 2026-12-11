import { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { api } from '../api';
import type { PinZoneEntry, SettingsResponse } from '../types';

interface Props {
  settings: SettingsResponse | null;
  token: string;
  stationId: string;
  onRefresh: () => void;
}

export function SettingsView({ settings, token, stationId, onRefresh }: Props) {
  const [thresholds, setThresholds] = useState<Record<string, number>>({});
  const [newPin, setNewPin] = useState('');
  const [newZone, setNewZone] = useState('South-A');
  const [newBin, setNewBin] = useState('A');
  const [newLoc, setNewLoc] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (settings?.thresholds) setThresholds(settings.thresholds);
  }, [settings]);

  const saveThresholds = async () => {
    setSaving(true);
    setMsg(null);
    try {
      await api.updateSettings(token, stationId, thresholds);
      setMsg('Operational thresholds updated.');
      onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const addPin = async () => {
    if (!newPin.trim()) return;
    setSaving(true);
    setMsg(null);
    try {
      await api.upsertPinZone(token, { pin: newPin.trim(), zone: newZone, bin: newBin, locality: newLoc.trim() });
      setNewPin('');
      setNewLoc('');
      setMsg('PIN mapping saved.');
      onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const deletePin = async (entry: PinZoneEntry) => {
    setSaving(true);
    try {
      await api.upsertPinZone(token, { ...entry, delete: true });
      onRefresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">Settings & Dynamic Zone Map</h1>
        <p className="text-xs text-slate-500">Configure proactive crate alerts, belt thresholds, and PIN-to-Crate routing</p>
      </div>

      {msg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs text-emerald-700 font-medium">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Operational Thresholds */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">Operational Thresholds</h3>
            <button
              disabled={saving}
              onClick={saveThresholds}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-white px-3.5 py-1.5 text-xs font-medium hover:bg-slate-800 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" /> Save
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            {[
              { key: 'bin_capacity', label: 'Crate Capacity (parcels)' },
              { key: 'bin_warn_pct', label: 'Near-Full Alert (0.80 = 80%)' },
              { key: 'ocr_min_conf', label: 'Min OCR Confidence (0-1)' },
              { key: 'min_belt_gap_s', label: 'Min Belt Gap (s)' },
              { key: 'max_belt_gap_s', label: 'Max Belt Gap (s)' },
              { key: 'exception_spike_pct', label: 'Exception Spike Alert (0-1)' },
            ].map((f) => (
              <label key={f.key} className="space-y-1">
                <span className="text-slate-500 block">{f.label}</span>
                <input
                  type="number"
                  step="0.05"
                  value={thresholds[f.key] ?? ''}
                  onChange={(e) => setThresholds({ ...thresholds, [f.key]: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono-num"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Dynamic PIN-to-Crate Map */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">Dynamic PIN-to-Crate Routing</h3>
          <div className="flex flex-wrap gap-2">
            <input
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
              placeholder="PIN (e.g. 560109)"
              maxLength={6}
              className="w-28 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-mono-num"
            />
            <input
              value={newLoc}
              onChange={(e) => setNewLoc(e.target.value)}
              placeholder="Locality"
              className="flex-1 min-w-24 rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
            />
            <select
              value={newBin}
              onChange={(e) => {
                const b = e.target.value;
                setNewBin(b);
                setNewZone(b === 'A' ? 'South-A' : 'East-B');
              }}
              className="rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs"
            >
              <option value="A">Crate A</option>
              <option value="B">Crate B</option>
            </select>
            <button
              disabled={saving}
              onClick={addPin}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-900 text-white px-3 py-1.5 text-xs font-medium hover:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </div>

          <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto text-xs">
            {(settings?.pin_map || []).map((p) => (
              <div key={p.pin} className="py-2 flex items-center justify-between">
                <div>
                  <span className="font-mono-num font-semibold text-slate-900">{p.pin}</span>
                  <span className="text-slate-500 ml-2">{p.locality || p.zone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">Crate {p.bin}</span>
                  <button onClick={() => deletePin(p)} className="p-1 text-slate-400 hover:text-rose-600">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

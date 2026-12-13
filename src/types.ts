export type UserRole = 'operator' | 'manager';

export interface AuthSession {
  username: string;
  role: UserRole;
  idToken: string;
}

export interface BinStatus {
  bin: 'A' | 'B' | 'M' | 'X' | string;
  count: number;
  capacity: number;
  last_emptied?: string;
}

export interface ParcelRecord {
  station_id: string;
  event_id: string;
  seq?: number;
  awb?: string;
  pin?: string;
  locality?: string;
  fragile_flag?: boolean;
  vision_method?: 'qr' | 'ocr' | 'none' | string;
  ocr_confidence?: number;
  vision_lines?: string[];
  vision_steps?: string[];
  image_url?: string | null;
  decided_bin?: string;
  confirmed_bin?: string;
  reason_code?: string;
  matched_rule?: string;
  decision_ms?: number;
  est_travel_s?: number;
  belt_speed_mps?: number;
  belt_gap_s?: number;
  outcome?: string;
  status?: string;
  cloud_rx_ts?: string;
  resolved_by?: string;
  resolved_at?: string;
}

export interface AlertRecord {
  station_id: string;
  alert_key: string;
  code: string;
  part: string;
  severity: 'critical' | 'warning' | 'info' | string;
  status: 'open' | 'acknowledged' | 'cleared' | string;
  message: string;
  first_seen?: string;
  last_seen?: string;
  count?: number;
}

export interface StationState {
  station_id: string;
  online: boolean;
  state: string;
  last_heartbeat?: string;
  belt?: { running?: boolean; speed_pct?: number };
  estop?: boolean;
  wifi_rssi?: number;
  supply_v?: number;
  ir?: Record<string, { level?: number; blocked_s?: number }>;
  bin_distances_m?: Record<string, number>;
}

export interface SummaryResponse {
  station: StationState;
  bins: BinStatus[];
  kpis: {
    parcels_today: number;
    sorted_correctly_pct: number;
    exception_rate_pct: number;
    open_exceptions: number;
    mean_decision_ms: number;
    open_alerts: number;
    qr_count: number;
    ocr_count: number;
  };
  recent_parcels: ParcelRecord[];
  open_exceptions_list?: ParcelRecord[];
  open_alerts: AlertRecord[];
}

export interface PinZoneEntry {
  pin: string;
  zone: string;
  bin: string;
  locality?: string;
  shared?: boolean;
  valid_localities?: string[];
}

export interface SettingsResponse {
  thresholds: Record<string, number>;
  pin_map: PinZoneEntry[];
}

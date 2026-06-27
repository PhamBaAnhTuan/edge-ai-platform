// ============================================================
// Device & Sensor Types
// ============================================================

export type DeviceStatus = 'normal' | 'warning' | 'fault' | 'offline';

export type BatchSyncStatus = 'synced' | 'pending' | 'failed';

export type PredictionLabel = 'Normal' | 'Outer fault' | 'Inner fault' | 'Ball fault';

export interface Device {
  id: string;                    // e.g. "pi_01"
  name: string;                  // display name
  status: DeviceStatus;
  model_version: string;         // e.g. "model_v2"
  latency_ms: number;
  last_seen_seconds: number;     // seconds ago
  batch_sync: BatchSyncStatus;
  ip_address: string;
  location?: string;             // optional physical location
}

export interface SensorFrame {
  frame_id: number;
  device_id: string;
  timestamp: string;             // ISO 8601
  wpt_energy: number[];          // length=16, 16-band WPT energy
  prediction: PredictionLabel;
  confidence: number;            // 0.0 – 1.0
}

export interface DeviceDetailInfo extends Device {
  latest_frame?: SensorFrame;
}

export interface RealtimeFramePayload {
  type: 'frame';
  data: SensorFrame;
}

export interface StatusChangePayload {
  type: 'status_change';
  data: Device;
}

export type WebSocketMessage = RealtimeFramePayload | StatusChangePayload;

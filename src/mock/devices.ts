import type { Device, SensorFrame, PredictionLabel } from '@/types/device';

// ============================================================
// Mock Devices
// ============================================================

export const MOCK_DEVICES: Device[] = [
  {
    id: 'pi_01',
    name: 'Pi Node 01',
    status: 'normal',
    model_version: 'model_v2',
    latency_ms: 38,
    last_seen_seconds: 2,
    batch_sync: 'synced',
    ip_address: '192.168.1.101',
    location: 'Machine Room A',
  },
  {
    id: 'pi_02',
    name: 'Pi Node 02',
    status: 'warning',
    model_version: 'model_v2',
    latency_ms: 72,
    last_seen_seconds: 5,
    batch_sync: 'pending',
    ip_address: '192.168.1.102',
    location: 'Machine Room A',
  },
  {
    id: 'pi_03',
    name: 'Pi Node 03',
    status: 'offline',
    model_version: 'model_v1',
    latency_ms: 0,
    last_seen_seconds: 320,
    batch_sync: 'failed',
    ip_address: '192.168.1.103',
    location: 'Machine Room B',
  },
  {
    id: 'pi_04',
    name: 'Pi Node 04',
    status: 'fault',
    model_version: 'model_v2',
    latency_ms: 145,
    last_seen_seconds: 1,
    batch_sync: 'synced',
    ip_address: '192.168.1.104',
    location: 'Machine Room B',
  },
];

// ============================================================
// Mock WPT Energy frames generator
// ============================================================

const BASE_WPT_NORMAL = [
  0.12, 0.28, 0.45, 0.62, 0.55, 0.38, 0.25, 0.18,
  0.14, 0.20, 0.32, 0.41, 0.36, 0.27, 0.19, 0.11,
];

const BASE_WPT_OUTER_FAULT = [
  0.15, 0.31, 0.58, 0.82, 0.91, 0.74, 0.53, 0.38,
  0.22, 0.29, 0.45, 0.68, 0.59, 0.42, 0.28, 0.17,
];

const BASE_WPT_INNER_FAULT = [
  0.18, 0.35, 0.51, 0.69, 0.62, 0.48, 0.88, 0.95,
  0.78, 0.56, 0.41, 0.33, 0.25, 0.19, 0.14, 0.09,
];

const BASE_WPT_BALL_FAULT = [
  0.10, 0.22, 0.38, 0.52, 0.48, 0.35, 0.26, 0.19,
  0.72, 0.85, 0.68, 0.47, 0.33, 0.24, 0.16, 0.10,
];

function addNoise(base: number[], noiseLevel = 0.05): number[] {
  return base.map(v => Math.max(0, v + (Math.random() - 0.5) * noiseLevel * 2));
}

function getBaseWpt(prediction: PredictionLabel): number[] {
  switch (prediction) {
    case 'Outer fault': return BASE_WPT_OUTER_FAULT;
    case 'Inner fault': return BASE_WPT_INNER_FAULT;
    case 'Ball fault': return BASE_WPT_BALL_FAULT;
    default: return BASE_WPT_NORMAL;
  }
}

export function generateSensorFrame(
  deviceId: string,
  frameId: number,
  prediction: PredictionLabel = 'Normal'
): SensorFrame {
  const base = getBaseWpt(prediction);
  return {
    frame_id: frameId,
    device_id: deviceId,
    timestamp: new Date().toISOString(),
    wpt_energy: addNoise(base, 0.04),
    prediction,
    confidence: prediction === 'Normal'
      ? 0.88 + Math.random() * 0.1
      : 0.72 + Math.random() * 0.15,
  };
}

// ============================================================
// Mock Prediction Timeline (50 frames history)
// ============================================================

const PREDICTION_SEQUENCE: PredictionLabel[] = [
  'Normal', 'Normal', 'Normal', 'Normal', 'Normal',
  'Normal', 'Normal', 'Normal', 'Normal', 'Normal',
  'Normal', 'Normal', 'Warning' as unknown as PredictionLabel, 'Normal', 'Normal',
  'Normal', 'Normal', 'Normal', 'Normal', 'Normal',
  'Outer fault', 'Outer fault', 'Normal', 'Normal', 'Normal',
  'Normal', 'Normal', 'Normal', 'Normal', 'Normal',
  'Normal', 'Normal', 'Normal', 'Normal', 'Normal',
  'Normal', 'Normal', 'Normal', 'Normal', 'Normal',
  'Normal', 'Normal', 'Normal', 'Normal', 'Normal',
  'Normal', 'Normal', 'Normal', 'Normal', 'Normal',
];

export function generateTimelineFrames(deviceId: string, startFrameId = 1200): SensorFrame[] {
  const predictions: PredictionLabel[] = [
    'Normal', 'Normal', 'Normal', 'Normal', 'Normal',
    'Normal', 'Normal', 'Normal', 'Normal', 'Normal',
    'Normal', 'Normal', 'Normal', 'Normal', 'Normal',
    'Normal', 'Normal', 'Normal', 'Normal', 'Normal',
    'Outer fault', 'Outer fault', 'Normal', 'Normal', 'Normal',
    'Normal', 'Normal', 'Normal', 'Normal', 'Normal',
    'Normal', 'Normal', 'Normal', 'Normal', 'Normal',
    'Normal', 'Normal', 'Normal', 'Normal', 'Normal',
    'Normal', 'Normal', 'Normal', 'Normal', 'Normal',
    'Normal', 'Normal', 'Normal', 'Normal', 'Normal',
  ];

  return predictions.map((pred, i) => ({
    frame_id: startFrameId + i,
    device_id: deviceId,
    timestamp: new Date(Date.now() - (49 - i) * 500).toISOString(),
    wpt_energy: addNoise(getBaseWpt(pred), 0.04),
    prediction: pred,
    confidence: pred === 'Normal'
      ? 0.88 + Math.random() * 0.1
      : 0.72 + Math.random() * 0.15,
  }));
}

export { PREDICTION_SEQUENCE };

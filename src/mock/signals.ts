import type { RawRecord, SignalData, FFTData, SignalStats } from '@/types/signal';

// ============================================================
// Mock Raw Records
// ============================================================

export const MOCK_RAW_RECORDS: RawRecord[] = [
  { id: 'RAW_001', device_id: 'pi_01', frame_id: 1200, timestamp: '2026-06-23T10:15:00', label: 'Normal', note: 'Baseline measurement' },
  { id: 'RAW_002', device_id: 'pi_01', frame_id: 1201, timestamp: '2026-06-23T10:15:15', label: null },
  { id: 'RAW_003', device_id: 'pi_01', frame_id: 1202, timestamp: '2026-06-23T10:15:30', label: 'Outer fault', note: 'Confirmed by vibration' },
  { id: 'RAW_004', device_id: 'pi_02', frame_id: 890,  timestamp: '2026-06-23T10:14:45', label: null },
  { id: 'RAW_005', device_id: 'pi_02', frame_id: 891,  timestamp: '2026-06-23T10:15:00', label: 'Normal' },
  { id: 'RAW_006', device_id: 'pi_04', frame_id: 2100, timestamp: '2026-06-23T10:14:00', label: 'Inner fault' },
  { id: 'RAW_007', device_id: 'pi_04', frame_id: 2101, timestamp: '2026-06-23T10:14:15', label: null },
  { id: 'RAW_008', device_id: 'pi_01', frame_id: 1203, timestamp: '2026-06-23T10:15:45', label: 'Ball fault' },
  { id: 'RAW_009', device_id: 'pi_02', frame_id: 892,  timestamp: '2026-06-23T10:15:15', label: null },
  { id: 'RAW_010', device_id: 'pi_01', frame_id: 1204, timestamp: '2026-06-23T10:16:00', label: null },
];

// ============================================================
// Signal generation helpers
// ============================================================

function linspace(start: number, end: number, n: number): number[] {
  return Array.from({ length: n }, (_, i) => start + (i / (n - 1)) * (end - start));
}

function generateRawSignal(label: string | null, n = 512): number[] {
  const t = linspace(0, n / 12000, n);
  return t.map((time) => {
    let base = 0.3 * Math.sin(2 * Math.PI * 50 * time);
    base += 0.15 * Math.sin(2 * Math.PI * 120 * time);
    base += (Math.random() - 0.5) * 0.1;
    if (label === 'Outer fault') {
      base += 0.6 * Math.sin(2 * Math.PI * 180 * time) * Math.exp(-time * 30);
    } else if (label === 'Inner fault') {
      base += 0.5 * Math.sin(2 * Math.PI * 240 * time) * (1 + 0.3 * Math.sin(2 * Math.PI * 30 * time));
    } else if (label === 'Ball fault') {
      base += 0.4 * Math.sin(2 * Math.PI * 140 * time) * Math.abs(Math.sin(2 * Math.PI * 15 * time));
    }
    return base;
  });
}

function generateFFTData(label: string | null, n = 256): { freq: number[]; mag: number[]; env: number[] } {
  const freq = linspace(0, 6000, n);
  const mag = freq.map((f) => {
    let m = -60;
    if (Math.abs(f - 50) < 5) m = -20;
    if (Math.abs(f - 120) < 5) m = -30;
    if (label === 'Outer fault' && Math.abs(f - 180) < 8) m = -15;
    if (label === 'Inner fault' && Math.abs(f - 240) < 8) m = -18;
    if (label === 'Ball fault' && Math.abs(f - 140) < 8) m = -22;
    return m + (Math.random() - 0.5) * 4;
  });
  const env = mag.map((m, i) => {
    const window = 5;
    const slice = mag.slice(Math.max(0, i - window), Math.min(n, i + window));
    return Math.max(...slice) - 3 + (Math.random() - 0.5) * 2;
  });
  return { freq, mag, env };
}

// ============================================================
// Mock Signal Data
// ============================================================

export function getMockSignalData(recordId: string): SignalData {
  const record = MOCK_RAW_RECORDS.find(r => r.id === recordId);
  const n = 512;
  const sr = 12000;
  const time_axis = linspace(0, n / sr, n);
  const amplitude = generateRawSignal(record?.label ?? null, n);
  return { record_id: recordId, time_axis, amplitude, sample_rate_hz: sr };
}

export function getMockFFTData(recordId: string): FFTData {
  const record = MOCK_RAW_RECORDS.find(r => r.id === recordId);
  const { freq, mag, env } = generateFFTData(record?.label ?? null, 256);
  return { record_id: recordId, freq_axis: freq, magnitude: mag, envelope: env };
}

export function getMockSignalStats(recordId: string): SignalStats {
  const record = MOCK_RAW_RECORDS.find(r => r.id === recordId);
  const label = record?.label;
  return {
    record_id: recordId,
    rms: label === 'Normal' ? 0.218 : label === 'Outer fault' ? 0.487 : label === 'Inner fault' ? 0.412 : 0.356,
    peak: label === 'Normal' ? 0.721 : label === 'Outer fault' ? 1.243 : label === 'Inner fault' ? 1.089 : 0.934,
    kurtosis: label === 'Normal' ? 2.98 : label === 'Outer fault' ? 8.12 : label === 'Inner fault' ? 6.74 : 5.43,
    crest_factor: label === 'Normal' ? 3.31 : label === 'Outer fault' ? 5.55 : label === 'Inner fault' ? 4.88 : 4.21,
  };
}

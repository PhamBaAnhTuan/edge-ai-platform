// ============================================================
// Signal, FFT, Stats Types
// ============================================================

import type { PredictionLabel } from './device';

export type LabelValue = PredictionLabel | null;

export interface RawRecord {
  id: string;                    // e.g. "RAW_001"
  device_id: string;             // e.g. "pi_01"
  frame_id: number;
  timestamp: string;             // ISO 8601 e.g. "2026-06-23T10:15:00"
  label: LabelValue;             // null = unlabeled
  note?: string;
}

export interface SignalData {
  record_id: string;
  time_axis: number[];           // seconds, length=512
  amplitude: number[];           // raw ADC values, length=512
  sample_rate_hz: number;        // e.g. 12000
}

export interface FFTData {
  record_id: string;
  freq_axis: number[];           // Hz
  magnitude: number[];           // magnitude spectrum (dB)
  envelope: number[];            // Hilbert envelope spectrum (dB)
}

export interface SignalStats {
  record_id: string;
  rms: number;
  peak: number;
  kurtosis: number;
  crest_factor: number;
}

export interface LabelRequest {
  record_id: string;
  label: PredictionLabel;
  note?: string;
}

export interface LabelResponse {
  success: boolean;
  record: RawRecord;
}

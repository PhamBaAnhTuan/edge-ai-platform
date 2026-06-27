import { apiGet } from './client';
import type { RawRecord, SignalData, FFTData, SignalStats, LabelRequest, LabelResponse } from '@/types/signal';
import type { ApiResponse } from '@/types/api';
import { MOCK_RAW_RECORDS, getMockSignalData, getMockFFTData, getMockSignalStats } from '@/mock/signals';

const USE_MOCK = true;

// ============================================================
// Signal API
// ============================================================

/** GET /api/raw-records — List raw records (with optional device filter) */
export async function getRawRecords(deviceId?: string): Promise<ApiResponse<RawRecord[]>> {
  if (USE_MOCK) {
    const records = deviceId
      ? MOCK_RAW_RECORDS.filter(r => r.device_id === deviceId)
      : MOCK_RAW_RECORDS;
    return { success: true, data: records };
  }
  const path = deviceId ? `/api/raw-records?device_id=${deviceId}` : '/api/raw-records';
  return apiGet<RawRecord[]>(path);
}

/** GET /api/raw-records/:id/signal — Time-domain signal data */
export async function getSignalData(recordId: string): Promise<ApiResponse<SignalData>> {
  if (USE_MOCK) return { success: true, data: getMockSignalData(recordId) };
  return apiGet<SignalData>(`/api/raw-records/${recordId}/signal`);
}

/** GET /api/raw-records/:id/fft — FFT + Envelope spectrum data */
export async function getFFTData(recordId: string): Promise<ApiResponse<FFTData>> {
  if (USE_MOCK) return { success: true, data: getMockFFTData(recordId) };
  return apiGet<FFTData>(`/api/raw-records/${recordId}/fft`);
}

/** GET /api/raw-records/:id/stats — Statistical features */
export async function getSignalStats(recordId: string): Promise<ApiResponse<SignalStats>> {
  if (USE_MOCK) return { success: true, data: getMockSignalStats(recordId) };
  return apiGet<SignalStats>(`/api/raw-records/${recordId}/stats`);
}

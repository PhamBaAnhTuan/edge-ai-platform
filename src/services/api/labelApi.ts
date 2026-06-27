import { apiPost } from './client';
import type { RawRecord, LabelRequest, LabelResponse } from '@/types/signal';
import type { ApiResponse } from '@/types/api';
import { MOCK_RAW_RECORDS } from '@/mock/signals';

const USE_MOCK = true;

// ============================================================
// Label API
// ============================================================

/** POST /api/labels — Apply a label to a raw record */
export async function applyLabel(request: LabelRequest): Promise<ApiResponse<LabelResponse>> {
  if (USE_MOCK) {
    const recordIndex = MOCK_RAW_RECORDS.findIndex(r => r.id === request.record_id);
    if (recordIndex === -1) {
      return { success: false, error: `Record ${request.record_id} not found` };
    }
    // Mutate mock in memory
    MOCK_RAW_RECORDS[recordIndex] = {
      ...MOCK_RAW_RECORDS[recordIndex],
      label: request.label,
      note: request.note,
    };
    return {
      success: true,
      data: {
        success: true,
        record: MOCK_RAW_RECORDS[recordIndex],
      },
    };
  }
  return apiPost<LabelResponse>('/api/labels', request);
}

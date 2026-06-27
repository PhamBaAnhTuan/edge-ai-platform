import type { AIModel, DatasetSummary } from '@/types/model';
import type { PredictionLabel } from '@/types/device';

// ============================================================
// Mock Model Registry
// ============================================================

export const MOCK_MODELS: AIModel[] = [
  {
    id: 'model_v1',
    version: 'v1',
    f1_score: 0.91,
    accuracy: 0.923,
    created_at: '2026-05-10T08:30:00',
    status: 'deployed',
    deployed_to: ['pi_03'],
    description: 'Initial production model. Trained on 4200 samples.',
    size_mb: 12.4,
  },
  {
    id: 'model_v2',
    version: 'v2',
    f1_score: 0.94,
    accuracy: 0.951,
    created_at: '2026-06-01T14:20:00',
    status: 'deployed',
    deployed_to: ['pi_01', 'pi_02', 'pi_04'],
    description: 'Improved with additional outer fault samples and data augmentation.',
    size_mb: 14.1,
  },
  {
    id: 'model_v3',
    version: 'v3',
    f1_score: 0.93,
    accuracy: 0.941,
    created_at: '2026-06-20T11:00:00',
    status: 'archived',
    deployed_to: [],
    description: 'Experimental: LSTM-based model. Archived due to higher latency.',
    size_mb: 28.7,
  },
];

// ============================================================
// Mock Dataset Summary
// ============================================================

export const MOCK_DATASET_SUMMARY: DatasetSummary[] = [
  { label: 'Normal',      count: 1200, last_updated: '2026-06-22T09:00:00' },
  { label: 'Outer fault', count: 1180, last_updated: '2026-06-22T14:30:00' },
  { label: 'Inner fault', count: 1150, last_updated: '2026-06-21T16:00:00' },
  { label: 'Ball fault',  count: 1120, last_updated: '2026-06-20T11:00:00' },
];

export const LABEL_COLORS: Record<PredictionLabel, string> = {
  'Normal':      '#67c23a',
  'Outer fault': '#f56c6c',
  'Inner fault': '#e6a23c',
  'Ball fault':  '#909399',
};

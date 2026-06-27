// ============================================================
// AI Model & Training Types
// ============================================================

import type { PredictionLabel } from './device';

export type ModelStatus = 'deployed' | 'ready' | 'archived' | 'training';

export interface AIModel {
  id: string;                        // e.g. "model_v1"
  version: string;                   // e.g. "v1"
  f1_score: number;                  // 0.0 – 1.0
  accuracy: number;                  // 0.0 – 1.0
  created_at: string;                // ISO 8601
  status: ModelStatus;
  deployed_to?: string[];            // device IDs currently running this model
  description?: string;
  size_mb?: number;
}

export type TrainingJobStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface TrainingJob {
  id: string;
  model_id?: string;                 // assigned after completion
  started_at: string;                // ISO 8601
  completed_at?: string;
  status: TrainingJobStatus;
  progress: number;                  // 0–100
  current_epoch?: number;
  total_epochs?: number;
  dataset_counts: Record<PredictionLabel, number>;
  metrics?: {
    f1_score: number;
    accuracy: number;
    loss: number;
  };
}

export interface DatasetSummary {
  label: PredictionLabel;
  count: number;
  last_updated: string;
}

export interface DeployRequest {
  model_id: string;
  device_ids: string[];
}

export interface DeployResponse {
  success: boolean;
  deployed_to: string[];
  message: string;
}

export interface TrainRequest {
  label_filter?: PredictionLabel[];
  epochs?: number;
  description?: string;
}

import { apiGet, apiPost } from './client';
import type { AIModel, TrainingJob, DatasetSummary, DeployRequest, DeployResponse, TrainRequest } from '@/types/model';
import type { ApiResponse } from '@/types/api';
import { MOCK_MODELS, MOCK_DATASET_SUMMARY } from '@/mock/models';

const USE_MOCK = true;

// ============================================================
// Model API
// ============================================================

/** GET /api/models — List all models in registry */
export async function getModels(): Promise<ApiResponse<AIModel[]>> {
  if (USE_MOCK) return { success: true, data: MOCK_MODELS };
  return apiGet<AIModel[]>('/api/models');
}

/** GET /api/models/:id — Get a specific model */
export async function getModel(id: string): Promise<ApiResponse<AIModel>> {
  if (USE_MOCK) {
    const model = MOCK_MODELS.find(m => m.id === id);
    if (!model) return { success: false, error: `Model ${id} not found` };
    return { success: true, data: model };
  }
  return apiGet<AIModel>(`/api/models/${id}`);
}

/** GET /api/dataset/summary — Get labeled dataset stats */
export async function getDatasetSummary(): Promise<ApiResponse<DatasetSummary[]>> {
  if (USE_MOCK) return { success: true, data: MOCK_DATASET_SUMMARY };
  return apiGet<DatasetSummary[]>('/api/dataset/summary');
}

/** POST /api/models/train — Start a training job */
export async function trainNewModel(req: TrainRequest): Promise<ApiResponse<TrainingJob>> {
  if (USE_MOCK) {
    const job: TrainingJob = {
      id: `job_${Date.now()}`,
      started_at: new Date().toISOString(),
      status: 'running',
      progress: 0,
      current_epoch: 0,
      total_epochs: req.epochs ?? 50,
      dataset_counts: {
        Normal: 1200,
        'Outer fault': 1180,
        'Inner fault': 1150,
        'Ball fault': 1120,
      },
    };
    return { success: true, data: job };
  }
  return apiPost<TrainingJob>('/api/models/train', req);
}

/** POST /api/models/:id/deploy — Deploy model to devices */
export async function deployModel(modelId: string, req: DeployRequest): Promise<ApiResponse<DeployResponse>> {
  if (USE_MOCK) {
    return {
      success: true,
      data: {
        success: true,
        deployed_to: req.device_ids,
        message: `Model ${modelId} successfully deployed to ${req.device_ids.join(', ')}`,
      },
    };
  }
  return apiPost<DeployResponse>(`/api/models/${modelId}/deploy`, req);
}

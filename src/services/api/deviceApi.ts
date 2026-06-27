import { apiGet } from './client';
import type { Device, SensorFrame } from '@/types/device';
import type { ApiResponse } from '@/types/api';
import { MOCK_DEVICES, generateSensorFrame } from '@/mock/devices';

const USE_MOCK = true; // Set to false to use real API

// ============================================================
// Device API
// ============================================================

/** GET /api/devices — List all registered Pi devices */
export async function getDevices(): Promise<ApiResponse<Device[]>> {
  if (USE_MOCK) return { success: true, data: MOCK_DEVICES };
  return apiGet<Device[]>('/api/devices');
}

/** GET /api/devices/:id — Get a single device */
export async function getDevice(id: string): Promise<ApiResponse<Device>> {
  if (USE_MOCK) {
    const device = MOCK_DEVICES.find(d => d.id === id);
    if (!device) return { success: false, error: `Device ${id} not found` };
    return { success: true, data: device };
  }
  return apiGet<Device>(`/api/devices/${id}`);
}

/** GET /api/devices/:id/frames/latest — Get latest sensor frame */
export async function getLatestFrame(deviceId: string): Promise<ApiResponse<SensorFrame>> {
  if (USE_MOCK) {
    const device = MOCK_DEVICES.find(d => d.id === deviceId);
    const prediction = device?.status === 'fault' ? 'Outer fault'
      : device?.status === 'warning' ? 'Inner fault'
      : 'Normal';
    return { success: true, data: generateSensorFrame(deviceId, 1250, prediction) };
  }
  return apiGet<SensorFrame>(`/api/devices/${deviceId}/frames/latest`);
}

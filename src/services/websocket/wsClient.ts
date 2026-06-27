import type { WebSocketMessage, SensorFrame, Device } from '@/types/device';
import type { TrainingJob } from '@/types/model';

// ============================================================
// WebSocket Message Handlers
// ============================================================

export interface WsHandlers {
  onFrame?: (frame: SensorFrame) => void;
  onStatusChange?: (device: Device) => void;
  onTrainingProgress?: (job: TrainingJob) => void;
  onError?: (error: Event) => void;
  onClose?: (event: CloseEvent) => void;
  onOpen?: () => void;
}

// ============================================================
// WebSocket Client Manager
// ============================================================

export class WsClient {
  private ws: WebSocket | null = null;
  private deviceId: string;
  private handlers: WsHandlers;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 2000;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private isMock: boolean;
  private mockInterval: ReturnType<typeof setInterval> | null = null;

  constructor(deviceId: string, handlers: WsHandlers, useMock = true) {
    this.deviceId = deviceId;
    this.handlers = handlers;
    this.isMock = useMock;
  }

  connect(): void {
    if (this.isMock) {
      this.startMockStream();
      return;
    }

    const WS_BASE = process.env.NEXT_PUBLIC_WS_BASE_URL ?? 'ws://localhost:8000';
    const url = `${WS_BASE}/ws/devices/${this.deviceId}/realtime`;

    try {
      this.ws = new WebSocket(url);

      this.ws.onopen = () => {
        this.reconnectAttempts = 0;
        this.handlers.onOpen?.();
      };

      this.ws.onmessage = (event: MessageEvent) => {
        try {
          const msg = JSON.parse(event.data as string) as WebSocketMessage;
          this.dispatch(msg);
        } catch {
          console.error('[WsClient] Failed to parse message:', event.data);
        }
      };

      this.ws.onerror = (event) => {
        this.handlers.onError?.(event);
      };

      this.ws.onclose = (event) => {
        this.handlers.onClose?.(event);
        this.scheduleReconnect();
      };
    } catch (err) {
      console.error('[WsClient] Connection failed:', err);
      this.scheduleReconnect();
    }
  }

  private dispatch(msg: WebSocketMessage): void {
    switch (msg.type) {
      case 'frame':
        this.handlers.onFrame?.(msg.data);
        break;
      case 'status_change':
        this.handlers.onStatusChange?.(msg.data);
        break;
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) return;
    this.reconnectAttempts++;
    this.reconnectTimer = setTimeout(() => {
      this.connect();
    }, this.reconnectDelay * this.reconnectAttempts);
  }

  // ============================================================
  // Mock Stream: simulate realtime frames via setInterval
  // ============================================================
  private startMockStream(): void {
    const { generateSensorFrame } = require('@/mock/devices');
    let frameId = 1250;

    this.handlers.onOpen?.();

    this.mockInterval = setInterval(() => {
      const predictions = ['Normal', 'Normal', 'Normal', 'Normal', 'Normal', 'Outer fault'] as const;
      const pred = predictions[Math.floor(Math.random() * predictions.length)];
      const frame: SensorFrame = generateSensorFrame(this.deviceId, frameId++, pred);
      this.handlers.onFrame?.(frame);
    }, 500);
  }

  disconnect(): void {
    if (this.mockInterval) {
      clearInterval(this.mockInterval);
      this.mockInterval = null;
    }
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  isConnected(): boolean {
    if (this.isMock) return this.mockInterval !== null;
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

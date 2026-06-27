'use client';

import { useEffect, useState, useCallback } from 'react';
import type { Device, SensorFrame } from '@/types/device';
import TopBar from '@/components/layout/TopBar';
import DeviceList from '@/components/dashboard/DeviceList';
import EnergyBarChart from '@/components/dashboard/EnergyBarChart';
import PredictionTimeline from '@/components/dashboard/PredictionTimeline';
import { MOCK_DEVICES, generateSensorFrame, generateTimelineFrames } from '@/mock/devices';
import { Cpu, Zap, Clock, RefreshCw, Wifi, WifiOff } from 'lucide-react';

const STATUS_COLOR: Record<string, string> = {
  normal:  'var(--color-normal)',
  warning: 'var(--color-warning)',
  fault:   'var(--color-fault)',
  offline: 'var(--color-offline)',
};

const STATUS_BG: Record<string, string> = {
  normal:  'var(--color-normal-light)',
  warning: 'var(--color-warning-light)',
  fault:   'var(--color-fault-light)',
  offline: 'var(--color-offline-light)',
};

export default function DashboardPage() {
  const [devices] = useState<Device[]>(MOCK_DEVICES);
  const [selectedId, setSelectedId] = useState<string>('pi_01');
  const [currentFrame, setCurrentFrame] = useState<SensorFrame | null>(null);
  const [timeline, setTimeline] = useState<SensorFrame[]>([]);
  const [frameCounter, setFrameCounter] = useState(1250);

  const selectedDevice = devices.find(d => d.id === selectedId) ?? null;

  // Initialize timeline when selecting device
  useEffect(() => {
    const frames = generateTimelineFrames(selectedId, 1200);
    setTimeline(frames);
    const latest = frames[frames.length - 1];
    setCurrentFrame(latest);
    setFrameCounter(latest.frame_id + 1);
  }, [selectedId]);

  // Simulate realtime stream
  useEffect(() => {
    if (!selectedDevice || selectedDevice.status === 'offline') return;

    const interval = setInterval(() => {
      const predictions = ['Normal', 'Normal', 'Normal', 'Normal', 'Outer fault'] as const;
      const pred = predictions[Math.floor(Math.random() * predictions.length)];
      const frame = generateSensorFrame(selectedId, frameCounter, pred);

      setCurrentFrame(frame);
      setFrameCounter(c => c + 1);
      setTimeline(prev => [...prev.slice(-49), frame]);
    }, 800);

    return () => clearInterval(interval);
  }, [selectedId, selectedDevice, frameCounter]);

  const formatLastSeen = (seconds: number) => {
    if (seconds < 60) return `${seconds}s ago`;
    return `${Math.floor(seconds / 60)}m ago`;
  };

  return (
    <>
      <TopBar
        title="Dashboard"
        subtitle="Tổng quan trạng thái thiết bị Edge AI"
      />
      <div className="app-content">
        <div style={{ display: 'flex', gap: 16, height: 'calc(100vh - 56px - 40px)' }}>

          {/* ── Left Panel: Device List ── */}
          <div className="card" style={{ width: 220, flexShrink: 0, display: 'flex', flexDirection: 'column' }}>
            <div className="card-header">
              <div className="card-title">
                <Cpu size={14} />
                Device List
              </div>
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                {devices.filter(d => d.status !== 'offline').length}/{devices.length}
              </div>
            </div>

            {/* Device status summary */}
            <div style={{ padding: '10px 12px 8px', borderBottom: '1px solid var(--color-border-light)' }}>
              <div style={{ display: 'flex', gap: 8 }}>
                {[
                  { status: 'normal', count: devices.filter(d => d.status === 'normal').length, label: 'OK' },
                  { status: 'warning', count: devices.filter(d => d.status === 'warning').length, label: 'Warn' },
                  { status: 'fault', count: devices.filter(d => d.status === 'fault').length, label: 'Fault' },
                  { status: 'offline', count: devices.filter(d => d.status === 'offline').length, label: 'Off' },
                ].map(({ status, count, label }) => (
                  <div key={status} style={{ flex: 1, textAlign: 'center' }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: STATUS_COLOR[status] }}>{count}</div>
                    <div style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>{label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-body" style={{ flex: 1, overflowY: 'auto', padding: '8px 8px' }}>
              <DeviceList
                devices={devices}
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
            </div>
          </div>

          {/* ── Right Panel: Device Detail ── */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0, overflowY: 'auto' }}>

            {selectedDevice ? (
              <>
                {/* Device Header */}
                <div className="card">
                  <div className="card-body" style={{ padding: '14px 18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{
                          width: 40, height: 40, borderRadius: 8,
                          background: STATUS_BG[selectedDevice.status],
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          <Cpu size={20} color={STATUS_COLOR[selectedDevice.status]} />
                        </div>
                        <div>
                          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-text-primary)' }}>
                            {selectedDevice.id}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                            {selectedDevice.ip_address} · {selectedDevice.location}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <span className={`badge badge-${selectedDevice.status === 'normal' ? 'normal' : selectedDevice.status === 'warning' ? 'warning' : selectedDevice.status === 'fault' ? 'fault' : 'offline'}`}>
                          <span className={`status-dot status-dot-${selectedDevice.status}`} style={{ width: 6, height: 6 }} />
                          {selectedDevice.status.charAt(0).toUpperCase() + selectedDevice.status.slice(1)}
                        </span>
                        <span className="badge badge-info">
                          Model: {selectedDevice.model_version}
                        </span>
                        {selectedDevice.status !== 'offline' && (
                          <span className="badge badge-info">
                            <Clock size={10} />
                            {selectedDevice.latency_ms}ms
                          </span>
                        )}
                        <span className="badge" style={{
                          background: 'var(--color-surface-2)',
                          border: '1px solid var(--color-border)',
                          color: 'var(--color-text-muted)',
                        }}>
                          {selectedDevice.status !== 'offline' ? <Wifi size={10} /> : <WifiOff size={10} />}
                          {formatLastSeen(selectedDevice.last_seen_seconds)}
                        </span>
                        <span className={`badge ${selectedDevice.batch_sync === 'synced' ? 'badge-normal' : selectedDevice.batch_sync === 'pending' ? 'badge-warning' : 'badge-fault'}`}>
                          Batch: {selectedDevice.batch_sync}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Current Frame Info */}
                {currentFrame && selectedDevice.status !== 'offline' && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                    {[
                      { label: 'Prediction', value: currentFrame.prediction, color: currentFrame.prediction === 'Normal' ? 'var(--color-normal)' : 'var(--color-fault)' },
                      { label: 'Confidence', value: `${(currentFrame.confidence * 100).toFixed(1)}%`, color: 'var(--color-primary)' },
                      { label: 'Frame ID', value: `#${currentFrame.frame_id}`, color: 'var(--color-text-primary)' },
                      { label: 'Latency', value: `${selectedDevice.latency_ms}ms`, color: 'var(--color-text-primary)' },
                    ].map(({ label, value, color }) => (
                      <div key={label} className="card" style={{ padding: '12px 14px' }}>
                        <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 4 }}>{label}</div>
                        <div style={{ fontSize: 17, fontWeight: 700, color, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
                      </div>
                    ))}
                  </div>
                )}

                {/* WPT Energy Chart */}
                {selectedDevice.status !== 'offline' ? (
                  <div className="card" style={{ flex: 1 }}>
                    <div className="card-header">
                      <div className="card-title">
                        <Zap size={14} />
                        Realtime WPT Energy (16 bands)
                      </div>
                      {currentFrame && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--color-text-muted)' }}>
                          <RefreshCw size={10} style={{ animation: 'spin 2s linear infinite' }} />
                          Frame #{currentFrame.frame_id}
                        </div>
                      )}
                    </div>
                    <div className="card-body">
                      <EnergyBarChart
                        data={currentFrame?.wpt_energy ?? Array(16).fill(0)}
                        height={200}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="card">
                    <div className="card-body" style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--color-text-muted)' }}>
                      <WifiOff size={32} style={{ opacity: 0.3, marginBottom: 8 }} />
                      <div>Thiết bị offline — không có dữ liệu</div>
                    </div>
                  </div>
                )}

                {/* Prediction Timeline */}
                <div className="card">
                  <div className="card-header">
                    <div className="card-title">Prediction Timeline (50 frames gần nhất)</div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                      {timeline.filter(f => f.prediction !== 'Normal').length} anomalies
                    </div>
                  </div>
                  <div className="card-body">
                    <PredictionTimeline frames={timeline} />
                  </div>
                </div>
              </>
            ) : (
              <div className="card">
                <div className="card-body" style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>
                  Chọn một thiết bị để xem chi tiết
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
}

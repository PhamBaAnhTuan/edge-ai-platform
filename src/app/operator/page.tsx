'use client';

import { useEffect, useState } from 'react';
import type { Device, SensorFrame } from '@/types/device';
import TopBar from '@/components/layout/TopBar';
import EnergyBarChart from '@/components/dashboard/EnergyBarChart';
import PredictionTimeline from '@/components/dashboard/PredictionTimeline';
import { MOCK_DEVICES, generateSensorFrame, generateTimelineFrames } from '@/mock/devices';
import {
  Activity, Cpu, Zap, Clock, Brain, AlertTriangle, CheckCircle,
} from 'lucide-react';

const PREDICTION_COLORS: Record<string, string> = {
  'Normal':      'var(--color-normal)',
  'Outer fault': 'var(--color-fault)',
  'Inner fault': 'var(--color-warning)',
  'Ball fault':  'var(--color-offline)',
};

const PREDICTION_BG: Record<string, string> = {
  'Normal':      'var(--color-normal-light)',
  'Outer fault': 'var(--color-fault-light)',
  'Inner fault': 'var(--color-warning-light)',
  'Ball fault':  'var(--color-offline-light)',
};

export default function OperatorPage() {
  const [selectedDeviceId, setSelectedDeviceId] = useState('pi_01');
  const [frame, setFrame] = useState<SensorFrame | null>(null);
  const [timeline, setTimeline] = useState<SensorFrame[]>([]);
  const [frameCounter, setFrameCounter] = useState(1250);

  const device = MOCK_DEVICES.find(d => d.id === selectedDeviceId)!;

  useEffect(() => {
    const frames = generateTimelineFrames(selectedDeviceId, 1200);
    setTimeline(frames);
    setFrame(frames[frames.length - 1]);
    setFrameCounter(frames[frames.length - 1].frame_id + 1);
  }, [selectedDeviceId]);

  useEffect(() => {
    if (device.status === 'offline') return;
    const preds = ['Normal', 'Normal', 'Normal', 'Normal', 'Outer fault'] as const;
    const interval = setInterval(() => {
      const pred = preds[Math.floor(Math.random() * preds.length)];
      const newFrame = generateSensorFrame(selectedDeviceId, frameCounter, pred);
      setFrame(newFrame);
      setFrameCounter(c => c + 1);
      setTimeline(prev => [...prev.slice(-49), newFrame]);
    }, 800);
    return () => clearInterval(interval);
  }, [selectedDeviceId, device.status, frameCounter]);

  const isAnomaly = frame && frame.prediction !== 'Normal';

  return (
    <>
      <TopBar title="Operator View" subtitle="Giám sát vận hành chi tiết theo thiết bị" />
      <div className="app-content">

        {/* Device selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <label style={{ fontSize: 13, color: 'var(--color-text-secondary)', fontWeight: 500 }}>
            Thiết bị:
          </label>
          <select
            className="select"
            value={selectedDeviceId}
            onChange={e => setSelectedDeviceId(e.target.value)}
          >
            {MOCK_DEVICES.filter(d => d.status !== 'offline').map(d => (
              <option key={d.id} value={d.id}>{d.id} — {d.status}</option>
            ))}
          </select>
          {isAnomaly && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: 'var(--color-fault-light)',
              border: '1px solid var(--color-fault-border)',
              borderRadius: 20, padding: '4px 12px',
              fontSize: 12, color: 'var(--color-fault)', fontWeight: 500,
              animation: 'fadeIn 0.3s ease',
            }}>
              <AlertTriangle size={12} />
              Anomaly detected!
            </div>
          )}
        </div>

        {/* ── STATUS CARDS ── */}
        <div className="grid-4 mb-4">
          {/* Prediction */}
          <div className="card" style={{ padding: '16px 18px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Prediction
              </div>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: frame ? PREDICTION_BG[frame.prediction] : 'var(--color-surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {isAnomaly
                  ? <AlertTriangle size={16} color="var(--color-fault)" />
                  : <CheckCircle size={16} color="var(--color-normal)" />
                }
              </div>
            </div>
            <div style={{ fontSize: 20, fontWeight: 700, color: frame ? PREDICTION_COLORS[frame.prediction] : 'var(--color-text-muted)' }}>
              {frame?.prediction ?? '—'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 4 }}>
              Device: {selectedDeviceId}
            </div>
          </div>

          {/* Confidence */}
          <div className="card" style={{ padding: '16px 18px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Confidence
              </div>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--color-primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Brain size={16} color="var(--color-primary)" />
              </div>
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--color-primary)', fontVariantNumeric: 'tabular-nums' }}>
              {frame ? `${(frame.confidence * 100).toFixed(1)}%` : '—'}
            </div>
            <div style={{ marginTop: 8 }}>
              <div className="progress-bar">
                <div className="progress-bar-fill" style={{ width: `${(frame?.confidence ?? 0) * 100}%`, background: isAnomaly ? 'var(--color-fault)' : 'var(--color-primary)' }} />
              </div>
            </div>
          </div>

          {/* Latency */}
          <div className="card" style={{ padding: '16px 18px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Latency
              </div>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--color-warning-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Clock size={16} color="var(--color-warning)" />
              </div>
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--color-text-primary)', fontVariantNumeric: 'tabular-nums' }}>
              {device.latency_ms}<span style={{ fontSize: 14, fontWeight: 400, color: 'var(--color-text-muted)' }}> ms</span>
            </div>
            <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 4 }}>
              {device.latency_ms < 50 ? '✓ Within threshold' : '⚠ High latency'}
            </div>
          </div>

          {/* Model + Frame */}
          <div className="card" style={{ padding: '16px 18px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Model Info
              </div>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--color-normal-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Cpu size={16} color="var(--color-normal)" />
              </div>
            </div>
            <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-text-primary)' }}>
              {device.model_version}
            </div>
            <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 4 }}>
              Frame #{frame?.frame_id ?? '—'} · {frame ? new Date(frame.timestamp).toLocaleTimeString() : '—'}
            </div>
          </div>
        </div>

        {/* ── WPT ENERGY CURRENT FRAME ── */}
        <div className="card mb-4">
          <div className="card-header">
            <div className="card-title">
              <Zap size={14} />
              WPT Energy — Current Frame
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              {frame && (
                <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                  {new Date(frame.timestamp).toLocaleTimeString()}
                </span>
              )}
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-normal)', animation: 'pulse 2s infinite' }} />
            </div>
          </div>
          <div className="card-body">
            <EnergyBarChart data={frame?.wpt_energy ?? Array(16).fill(0)} height={220} />
          </div>
        </div>

        {/* ── PREDICTION TIMELINE ── */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Activity size={14} />
              Prediction Timeline — 50 frames gần nhất
            </div>
            <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
              {timeline.filter(f => f.prediction !== 'Normal').length} anomalies / {timeline.length} frames
            </div>
          </div>
          <div className="card-body">
            <PredictionTimeline frames={timeline} />
          </div>
        </div>

      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
      `}</style>
    </>
  );
}

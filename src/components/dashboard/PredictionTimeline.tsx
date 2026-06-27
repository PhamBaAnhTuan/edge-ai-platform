'use client';

import type { SensorFrame, PredictionLabel } from '@/types/device';

interface PredictionTimelineProps {
  frames: SensorFrame[];
  compact?: boolean;
}

function getFrameAbbr(pred: PredictionLabel): string {
  switch (pred) {
    case 'Normal':      return 'N';
    case 'Outer fault': return 'O';
    case 'Inner fault': return 'I';
    case 'Ball fault':  return 'B';
    default:            return '?';
  }
}

function getFrameClass(pred: PredictionLabel): string {
  switch (pred) {
    case 'Normal':      return 'timeline-cell timeline-cell-normal';
    case 'Outer fault': return 'timeline-cell timeline-cell-fault';
    case 'Inner fault': return 'timeline-cell timeline-cell-warning';
    case 'Ball fault':  return 'timeline-cell timeline-cell-warning';
    default:            return 'timeline-cell';
  }
}

export default function PredictionTimeline({ frames, compact = false }: PredictionTimelineProps) {
  if (frames.length === 0) {
    return (
      <div style={{ color: 'var(--color-text-muted)', fontSize: 12, textAlign: 'center', padding: '20px 0' }}>
        Chưa có dữ liệu
      </div>
    );
  }

  return (
    <div>
      <div className="timeline-grid">
        {frames.map((frame, idx) => (
          <div
            key={frame.frame_id}
            className={getFrameClass(frame.prediction)}
            title={`Frame ${frame.frame_id}: ${frame.prediction} (${(frame.confidence * 100).toFixed(0)}%)\n${new Date(frame.timestamp).toLocaleTimeString()}`}
            style={{ width: compact ? 24 : 28, height: compact ? 24 : 28 }}
          >
            {getFrameAbbr(frame.prediction)}
          </div>
        ))}
      </div>
      {!compact && (
        <div style={{ display: 'flex', gap: 12, marginTop: 8, flexWrap: 'wrap' }}>
          {[
            { label: 'Normal', cls: 'timeline-cell-normal', abbr: 'N' },
            { label: 'Outer fault', cls: 'timeline-cell-fault', abbr: 'O' },
            { label: 'Inner fault', cls: 'timeline-cell-warning', abbr: 'I' },
            { label: 'Ball fault', cls: 'timeline-cell-warning', abbr: 'B' },
          ].map(({ label, cls, abbr }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--color-text-muted)' }}>
              <div className={`timeline-cell ${cls}`} style={{ width: 18, height: 18, fontSize: 9, pointerEvents: 'none' }}>{abbr}</div>
              {label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

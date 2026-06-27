'use client';

import { useState } from 'react';
import type { RawRecord } from '@/types/signal';
import type { PredictionLabel } from '@/types/device';

interface LabelPanelProps {
  record: RawRecord;
  onApply: (label: PredictionLabel, note: string) => void;
  isLoading?: boolean;
}

const LABEL_OPTIONS: PredictionLabel[] = ['Normal', 'Outer fault', 'Inner fault', 'Ball fault'];

const LABEL_COLORS: Record<PredictionLabel, string> = {
  'Normal':      'var(--color-normal)',
  'Outer fault': 'var(--color-fault)',
  'Inner fault': 'var(--color-warning)',
  'Ball fault':  'var(--color-offline)',
};

export default function LabelPanel({ record, onApply, isLoading = false }: LabelPanelProps) {
  const [selectedLabel, setSelectedLabel] = useState<PredictionLabel>(
    (record.label as PredictionLabel) ?? 'Normal'
  );
  const [note, setNote] = useState(record.note ?? '');

  const handleApply = () => {
    onApply(selectedLabel, note);
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <label style={{ fontSize: 12, color: 'var(--color-text-secondary)', fontWeight: 500, whiteSpace: 'nowrap' }}>
          Label:
        </label>
        <select
          className="select"
          value={selectedLabel}
          onChange={e => setSelectedLabel(e.target.value as PredictionLabel)}
          style={{ color: LABEL_COLORS[selectedLabel], fontWeight: 500 }}
        >
          {LABEL_OPTIONS.map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
        <label style={{ fontSize: 12, color: 'var(--color-text-secondary)', fontWeight: 500, whiteSpace: 'nowrap' }}>
          Note:
        </label>
        <input
          className="input"
          type="text"
          placeholder="Ghi chú (tùy chọn)..."
          value={note}
          onChange={e => setNote(e.target.value)}
          style={{ maxWidth: 280 }}
        />
      </div>

      <button
        className="btn btn-primary"
        onClick={handleApply}
        disabled={isLoading}
      >
        {isLoading ? 'Đang lưu...' : 'Apply label'}
      </button>
    </div>
  );
}

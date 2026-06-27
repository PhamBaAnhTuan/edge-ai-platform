'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';

interface EnergyBarChartProps {
  data: number[];      // length=16
  title?: string;
  height?: number;
}

const BAND_LABELS = [
  'B1','B2','B3','B4','B5','B6','B7','B8',
  'B9','B10','B11','B12','B13','B14','B15','B16',
];

const BAND_COLORS = [
  '#409eff','#409eff','#409eff','#409eff',
  '#67c23a','#67c23a','#67c23a','#67c23a',
  '#e6a23c','#e6a23c','#e6a23c','#e6a23c',
  '#f56c6c','#f56c6c','#f56c6c','#f56c6c',
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'white',
      border: '1px solid var(--color-border)',
      borderRadius: 4,
      padding: '6px 10px',
      fontSize: 12,
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    }}>
      <div style={{ color: 'var(--color-text-muted)', marginBottom: 2 }}>{label}</div>
      <div style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>
        {payload[0].value.toFixed(4)}
      </div>
    </div>
  );
}

export default function EnergyBarChart({ data, height = 200 }: EnergyBarChartProps) {
  const chartData = BAND_LABELS.map((label, i) => ({
    band: label,
    value: data[i] ?? 0,
  }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-light)" vertical={false} />
        <XAxis
          dataKey="band"
          tick={{ fontSize: 10, fill: 'var(--color-text-muted)' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 10, fill: 'var(--color-text-muted)' }}
          axisLine={false}
          tickLine={false}
          domain={[0, 1]}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(64,158,255,0.06)' }} />
        <Bar dataKey="value" radius={[3, 3, 0, 0]} maxBarSize={20}>
          {chartData.map((_, index) => (
            <Cell key={`cell-${index}`} fill={BAND_COLORS[index]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

'use client';

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import type { SignalData } from '@/types/signal';

interface SignalChartProps {
  data: SignalData;
  height?: number;
}

export default function SignalChart({ data, height = 200 }: SignalChartProps) {
  // Downsample for performance: show every 4th point
  const step = Math.max(1, Math.floor(data.time_axis.length / 128));
  const chartData = data.time_axis
    .filter((_, i) => i % step === 0)
    .map((t, i) => ({
      t: (t * 1000).toFixed(1),   // ms
      v: data.amplitude[i * step] ?? 0,
    }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-light)" />
        <XAxis
          dataKey="t"
          tick={{ fontSize: 9, fill: 'var(--color-text-muted)' }}
          axisLine={false}
          tickLine={false}
          label={{ value: 'ms', position: 'insideRight', offset: -4, fontSize: 9, fill: 'var(--color-text-muted)' }}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fontSize: 9, fill: 'var(--color-text-muted)' }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{ fontSize: 11, border: '1px solid var(--color-border)', borderRadius: 4 }}
          formatter={(v) => [typeof v === 'number' ? v.toFixed(4) : v, 'Amplitude']}
          labelFormatter={(l) => `t = ${l} ms`}
        />
        <Line
          type="linear"
          dataKey="v"
          stroke="#409eff"
          strokeWidth={1}
          dot={false}
          isAnimationActive={false}
          name="Signal"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

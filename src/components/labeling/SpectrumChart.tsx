'use client';

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import type { FFTData } from '@/types/signal';

interface SpectrumChartProps {
  data: FFTData;
  height?: number;
}

export default function SpectrumChart({ data, height = 200 }: SpectrumChartProps) {
  // Downsample for performance
  const step = Math.max(1, Math.floor(data.freq_axis.length / 128));
  const chartData = data.freq_axis
    .filter((_, i) => i % step === 0)
    .map((f, i) => ({
      f: f.toFixed(0),
      mag: data.magnitude[i * step] ?? -80,
      env: data.envelope[i * step] ?? -80,
    }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-light)" />
        <XAxis
          dataKey="f"
          tick={{ fontSize: 9, fill: 'var(--color-text-muted)' }}
          axisLine={false}
          tickLine={false}
          label={{ value: 'Hz', position: 'insideRight', offset: -4, fontSize: 9, fill: 'var(--color-text-muted)' }}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fontSize: 9, fill: 'var(--color-text-muted)' }}
          axisLine={false}
          tickLine={false}
          label={{ value: 'dB', angle: -90, position: 'insideLeft', fontSize: 9, fill: 'var(--color-text-muted)' }}
          domain={[-80, 0]}
        />
        <Tooltip
          contentStyle={{ fontSize: 11, border: '1px solid var(--color-border)', borderRadius: 4 }}
          formatter={(v, name) => [`${typeof v === 'number' ? v.toFixed(2) : v} dB`, name]}
          labelFormatter={(l) => `${l} Hz`}
        />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        <Line
          type="linear"
          dataKey="mag"
          stroke="#409eff"
          strokeWidth={1}
          dot={false}
          isAnimationActive={false}
          name="FFT"
        />
        <Line
          type="linear"
          dataKey="env"
          stroke="#e6a23c"
          strokeWidth={1.5}
          dot={false}
          isAnimationActive={false}
          name="Envelope"
          strokeDasharray="4 2"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

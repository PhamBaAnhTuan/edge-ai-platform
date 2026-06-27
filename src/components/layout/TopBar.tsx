'use client';

import { Clock } from 'lucide-react';
import { useEffect, useState } from 'react';

interface TopBarProps {
  title: string;
  subtitle?: string;
}

export default function TopBar({ title, subtitle }: TopBarProps) {
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const update = () => {
      setTime(new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="topbar">
      <div className="flex-1">
        <div className="topbar-title">{title}</div>
        {subtitle && (
          <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 1 }}>{subtitle}</div>
        )}
      </div>

      <div className="topbar-badge">
        <div className="topbar-badge-dot" />
        <span>Live</span>
      </div>

      <div className="topbar-badge" style={{ gap: 6 }}>
        <Clock size={12} />
        <span style={{ fontVariantNumeric: 'tabular-nums' }}>{time}</span>
      </div>
    </header>
  );
}

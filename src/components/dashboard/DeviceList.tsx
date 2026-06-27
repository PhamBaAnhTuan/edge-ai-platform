'use client';

import type { Device } from '@/types/device';

interface DeviceListProps {
  devices: Device[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const STATUS_ICON: Record<string, string> = {
  normal:  '●',
  warning: '▲',
  fault:   '▲',
  offline: '○',
};

const STATUS_COLOR: Record<string, string> = {
  normal:  'var(--color-normal)',
  warning: 'var(--color-warning)',
  fault:   'var(--color-fault)',
  offline: 'var(--color-offline)',
};

export default function DeviceList({ devices, selectedId, onSelect }: DeviceListProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {devices.map((device) => (
        <div
          key={device.id}
          onClick={() => onSelect(device.id)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '9px 12px',
            borderRadius: 'var(--radius-sm)',
            cursor: 'pointer',
            background: selectedId === device.id ? 'var(--color-primary-light)' : 'transparent',
            border: `1px solid ${selectedId === device.id ? 'var(--color-primary-border)' : 'transparent'}`,
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => {
            if (selectedId !== device.id) {
              e.currentTarget.style.background = 'var(--color-surface-2)';
            }
          }}
          onMouseLeave={(e) => {
            if (selectedId !== device.id) {
              e.currentTarget.style.background = 'transparent';
            }
          }}
        >
          <span style={{
            color: STATUS_COLOR[device.status],
            fontSize: device.status === 'offline' ? 14 : 12,
            lineHeight: 1,
            flexShrink: 0,
          }}>
            {STATUS_ICON[device.status]}
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontSize: 13,
              fontWeight: 500,
              color: selectedId === device.id ? 'var(--color-primary)' : 'var(--color-text-primary)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}>
              {device.id}
            </div>
            <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 1 }}>
              {device.location}
            </div>
          </div>
          <div style={{
            fontSize: 10,
            padding: '2px 6px',
            borderRadius: 10,
            background: device.status === 'normal' ? 'var(--color-normal-light)'
              : device.status === 'warning' ? 'var(--color-warning-light)'
              : device.status === 'fault' ? 'var(--color-fault-light)'
              : 'var(--color-offline-light)',
            color: STATUS_COLOR[device.status],
            fontWeight: 500,
            flexShrink: 0,
          }}>
            {device.status}
          </div>
        </div>
      ))}
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import TopBar from '@/components/layout/TopBar';
import SignalChart from '@/components/labeling/SignalChart';
import SpectrumChart from '@/components/labeling/SpectrumChart';
import LabelPanel from '@/components/labeling/LabelPanel';
import type { RawRecord, SignalData, FFTData, SignalStats } from '@/types/signal';
import type { PredictionLabel } from '@/types/device';
import { MOCK_RAW_RECORDS, getMockSignalData, getMockFFTData, getMockSignalStats } from '@/mock/signals';
import { applyLabel } from '@/services/api/labelApi';
import { Tag, Activity, TrendingUp, CheckCircle, Filter } from 'lucide-react';

const LABEL_COLOR: Record<string, string> = {
  Normal:       'var(--color-normal)',
  'Outer fault': 'var(--color-fault)',
  'Inner fault': 'var(--color-warning)',
  'Ball fault':  'var(--color-offline)',
};

export default function LabelingPage() {
  const [records, setRecords] = useState<RawRecord[]>(MOCK_RAW_RECORDS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [signalData, setSignalData] = useState<SignalData | null>(null);
  const [fftData, setFFTData] = useState<FFTData | null>(null);
  const [stats, setStats] = useState<SignalStats | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [filterDevice, setFilterDevice] = useState('all');
  const [filterLabel, setFilterLabel] = useState('all');

  const selectedRecord = records.find(r => r.id === selectedId) ?? null;

  // Load signal data when record selected
  useEffect(() => {
    if (!selectedId) return;
    setSignalData(getMockSignalData(selectedId));
    setFFTData(getMockFFTData(selectedId));
    setStats(getMockSignalStats(selectedId));
  }, [selectedId]);

  const handleApplyLabel = async (label: PredictionLabel, note: string) => {
    if (!selectedId) return;
    setIsApplying(true);
    const res = await applyLabel({ record_id: selectedId, label, note });
    if (res.success) {
      setRecords(prev => prev.map(r => r.id === selectedId ? { ...r, label, note } : r));
      setSuccessMsg(`Label "${label}" đã được áp dụng cho ${selectedId}`);
      setTimeout(() => setSuccessMsg(''), 3000);
    }
    setIsApplying(false);
  };

  const filteredRecords = records.filter(r => {
    if (filterDevice !== 'all' && r.device_id !== filterDevice) return false;
    if (filterLabel === 'unlabeled' && r.label !== null) return false;
    if (filterLabel !== 'all' && filterLabel !== 'unlabeled' && r.label !== filterLabel) return false;
    return true;
  });

  const unlabeledCount = records.filter(r => r.label === null).length;

  return (
    <>
      <TopBar title="Labeling" subtitle="Gán nhãn chuyên gia cho tín hiệu thô" />
      <div className="app-content">

        {successMsg && (
          <div className="alert alert-success mb-3" style={{ marginBottom: 16 }}>
            <CheckCircle size={14} />
            {successMsg}
          </div>
        )}

        <div style={{ display: 'flex', gap: 16, height: 'calc(100vh - 56px - 40px)' }}>

          {/* ── Left: Record List ── */}
          <div className="card" style={{ width: 280, flexShrink: 0, display: 'flex', flexDirection: 'column' }}>
            <div className="card-header">
              <div className="card-title">
                <Tag size={14} />
                Raw Records
              </div>
              <span className="badge badge-warning">{unlabeledCount} unlabeled</span>
            </div>

            {/* Filters */}
            <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--color-border-light)', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <select className="select" value={filterDevice} onChange={e => setFilterDevice(e.target.value)} style={{ fontSize: 12 }}>
                <option value="all">All devices</option>
                {['pi_01', 'pi_02', 'pi_04'].map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <select className="select" value={filterLabel} onChange={e => setFilterLabel(e.target.value)} style={{ fontSize: 12 }}>
                <option value="all">All labels</option>
                <option value="unlabeled">Unlabeled</option>
                <option value="Normal">Normal</option>
                <option value="Outer fault">Outer fault</option>
                <option value="Inner fault">Inner fault</option>
                <option value="Ball fault">Ball fault</option>
              </select>
            </div>

            <div style={{ flex: 1, overflowY: 'auto' }}>
              <table className="data-table" style={{ fontSize: 12 }}>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Device</th>
                    <th>Label</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.map(record => (
                    <tr
                      key={record.id}
                      onClick={() => setSelectedId(record.id)}
                      className={selectedId === record.id ? 'selected' : ''}
                    >
                      <td style={{ fontWeight: 500, fontFamily: 'monospace' }}>{record.id}</td>
                      <td style={{ color: 'var(--color-text-muted)' }}>{record.device_id}</td>
                      <td>
                        {record.label ? (
                          <span style={{ fontSize: 10, fontWeight: 600, color: LABEL_COLOR[record.label] }}>
                            {record.label === 'Normal' ? 'N' : record.label === 'Outer fault' ? 'OF' : record.label === 'Inner fault' ? 'IF' : 'BF'}
                          </span>
                        ) : (
                          <span style={{ fontSize: 10, color: 'var(--color-text-placeholder)' }}>—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── Right: Analysis Panel ── */}
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12, overflowY: 'auto' }}>

            {selectedRecord ? (
              <>
                {/* Record Header */}
                <div className="card">
                  <div className="card-body" style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 15 }}>{selectedRecord.id}</span>
                          <span style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>|</span>
                          <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>{selectedRecord.device_id}</span>
                          <span style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>|</span>
                          <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>frame {selectedRecord.frame_id}</span>
                          <span style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>|</span>
                          <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{new Date(selectedRecord.timestamp).toLocaleTimeString()}</span>
                        </div>
                      </div>
                      <div>
                        {selectedRecord.label ? (
                          <span className="badge" style={{
                            background: selectedRecord.label === 'Normal' ? 'var(--color-normal-light)' : selectedRecord.label === 'Outer fault' ? 'var(--color-fault-light)' : 'var(--color-warning-light)',
                            color: LABEL_COLOR[selectedRecord.label],
                            border: `1px solid ${selectedRecord.label === 'Normal' ? 'var(--color-normal-border)' : selectedRecord.label === 'Outer fault' ? 'var(--color-fault-border)' : 'var(--color-warning-border)'}`,
                          }}>
                            {selectedRecord.label}
                          </span>
                        ) : (
                          <span className="badge badge-offline">unlabeled</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Signal + FFT Charts side by side */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="card">
                    <div className="card-header">
                      <div className="card-title">
                        <Activity size={13} />
                        Raw Signal (time domain)
                      </div>
                    </div>
                    <div className="card-body" style={{ padding: '8px 12px 12px' }}>
                      {signalData ? (
                        <SignalChart data={signalData} height={180} />
                      ) : (
                        <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: 12 }}>
                          Loading...
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header">
                      <div className="card-title">
                        <TrendingUp size={13} />
                        FFT / Envelope Spectrum
                      </div>
                    </div>
                    <div className="card-body" style={{ padding: '8px 12px 12px' }}>
                      {fftData ? (
                        <SpectrumChart data={fftData} height={180} />
                      ) : (
                        <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: 12 }}>
                          Loading...
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Statistical Features */}
                {stats && (
                  <div className="card">
                    <div className="card-header">
                      <div className="card-title">Statistical Features</div>
                    </div>
                    <div className="card-body" style={{ padding: 0 }}>
                      <div className="stats-row">
                        {[
                          { label: 'RMS', value: stats.rms.toFixed(4) },
                          { label: 'Peak', value: stats.peak.toFixed(4) },
                          { label: 'Kurtosis', value: stats.kurtosis.toFixed(3) },
                          { label: 'Crest Factor', value: stats.crest_factor.toFixed(3) },
                        ].map(({ label, value }) => (
                          <div key={label} className="stats-row-item">
                            <div className="stats-row-label">{label}</div>
                            <div className="stats-row-value">{value}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Label Panel */}
                <div className="card">
                  <div className="card-body" style={{ padding: '12px 16px' }}>
                    <LabelPanel
                      record={selectedRecord}
                      onApply={handleApplyLabel}
                      isLoading={isApplying}
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="card" style={{ flex: 1 }}>
                <div className="card-body" style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  justifyContent: 'center', padding: 60, color: 'var(--color-text-muted)', gap: 12,
                }}>
                  <Tag size={40} style={{ opacity: 0.2 }} />
                  <div style={{ fontSize: 14, fontWeight: 500 }}>Chọn một record để bắt đầu gán nhãn</div>
                  <div style={{ fontSize: 12 }}>Workflow: chọn record → xem tín hiệu → xem phổ → xem thống kê → chọn nhãn → Apply</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

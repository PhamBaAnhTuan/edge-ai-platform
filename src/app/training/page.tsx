'use client';

import { useState } from 'react';
import TopBar from '@/components/layout/TopBar';
import { MOCK_MODELS, MOCK_DATASET_SUMMARY, LABEL_COLORS } from '@/mock/models';
import { MOCK_DEVICES } from '@/mock/devices';
import type { AIModel, TrainingJob } from '@/types/model';
import { deployModel, trainNewModel } from '@/services/api/modelApi';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import {
  BrainCircuit, Database, Package, Play, Upload, X, CheckCircle, Clock, Archive,
} from 'lucide-react';

type TabId = 'dataset' | 'models';

const MODEL_STATUS_BADGE: Record<string, string> = {
  deployed: 'badge-deployed',
  ready: 'badge-ready',
  archived: 'badge-archived',
  training: 'badge-warning',
};

export default function TrainingPage() {
  const [activeTab, setActiveTab] = useState<TabId>('dataset');
  const [models, setModels] = useState<AIModel[]>(MOCK_MODELS);
  const [trainingJob, setTrainingJob] = useState<TrainingJob | null>(null);
  const [deployModal, setDeployModal] = useState<{ model: AIModel } | null>(null);
  const [selectedDevices, setSelectedDevices] = useState<string[]>([]);
  const [deployMsg, setDeployMsg] = useState('');
  const [isTraining, setIsTraining] = useState(false);
  const [trainProgress, setTrainProgress] = useState(0);

  const totalSamples = MOCK_DATASET_SUMMARY.reduce((acc, d) => acc + d.count, 0);

  const handleStartTraining = async () => {
    setIsTraining(true);
    setTrainProgress(0);
    const res = await trainNewModel({ epochs: 50, description: 'New training run' });
    if (res.success) {
      setTrainingJob(res.data);
      // Simulate progress
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 5 + 2;
        setTrainProgress(Math.min(progress, 100));
        if (progress >= 100) {
          clearInterval(interval);
          setIsTraining(false);
          setTrainingJob(prev => prev ? { ...prev, status: 'completed', progress: 100 } : null);
        }
      }, 400);
    }
  };

  const handleDeploy = async () => {
    if (!deployModal || selectedDevices.length === 0) return;
    const res = await deployModel(deployModal.model.id, { model_id: deployModal.model.id, device_ids: selectedDevices });
    if (res.success) {
      setDeployMsg(res.data.message);
      setModels(prev => prev.map(m =>
        m.id === deployModal.model.id
          ? { ...m, deployed_to: [...(m.deployed_to ?? []), ...selectedDevices], status: 'deployed' }
          : m
      ));
      setTimeout(() => {
        setDeployModal(null);
        setDeployMsg('');
        setSelectedDevices([]);
      }, 2000);
    }
  };

  return (
    <>
      <TopBar title="AI Training" subtitle="Quản lý dataset, huấn luyện và triển khai mô hình" />
      <div className="app-content">

        {/* Tabs */}
        <div className="tabs-header">
          <div
            className={`tab-item${activeTab === 'dataset' ? ' active' : ''}`}
            onClick={() => setActiveTab('dataset')}
          >
            <Database size={14} />
            Labeled Dataset
          </div>
          <div
            className={`tab-item${activeTab === 'models' ? ' active' : ''}`}
            onClick={() => setActiveTab('models')}
          >
            <Package size={14} />
            Model Registry
          </div>
        </div>

        {/* ── TAB: Dataset ── */}
        {activeTab === 'dataset' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 16 }}>
            {/* Table */}
            <div className="card">
              <div className="card-header">
                <div className="card-title">
                  <Database size={14} />
                  Label Distribution
                </div>
                <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                  {totalSamples.toLocaleString()} total samples
                </span>
              </div>
              <div style={{ padding: 0 }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Label</th>
                      <th>Samples</th>
                      <th>Share</th>
                      <th>Distribution</th>
                      <th>Last Updated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MOCK_DATASET_SUMMARY.map(({ label, count, last_updated }) => (
                      <tr key={label}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{ width: 10, height: 10, borderRadius: 2, background: LABEL_COLORS[label], flexShrink: 0 }} />
                            <span style={{ fontWeight: 500 }}>{label}</span>
                          </div>
                        </td>
                        <td style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>
                          {count.toLocaleString()}
                        </td>
                        <td style={{ color: 'var(--color-text-muted)', fontVariantNumeric: 'tabular-nums' }}>
                          {((count / totalSamples) * 100).toFixed(1)}%
                        </td>
                        <td style={{ width: 120 }}>
                          <div className="progress-bar">
                            <div
                              className="progress-bar-fill"
                              style={{
                                width: `${(count / Math.max(...MOCK_DATASET_SUMMARY.map(d => d.count))) * 100}%`,
                                background: LABEL_COLORS[label],
                              }}
                            />
                          </div>
                        </td>
                        <td style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>
                          {new Date(last_updated).toLocaleDateString('vi-VN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right: Chart + Train button */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="card">
                <div className="card-header">
                  <div className="card-title">Distribution Chart</div>
                </div>
                <div className="card-body">
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart
                      data={MOCK_DATASET_SUMMARY.map(d => ({ name: d.label.replace(' fault', '\nfault'), value: d.count, label: d.label }))}
                      margin={{ top: 4, right: 4, left: -10, bottom: 4 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-light)" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 10, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ fontSize: 12 }} />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {MOCK_DATASET_SUMMARY.map((entry, index) => (
                          <Cell key={index} fill={LABEL_COLORS[entry.label]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="card">
                <div className="card-body">
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Train New Model</div>
                    <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                      Sử dụng {totalSamples.toLocaleString()} samples đã gán nhãn để huấn luyện model mới.
                    </div>
                  </div>

                  {isTraining && (
                    <div style={{ marginBottom: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                        <span style={{ color: 'var(--color-text-secondary)' }}>Training progress</span>
                        <span style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{trainProgress.toFixed(0)}%</span>
                      </div>
                      <div className="progress-bar" style={{ height: 8 }}>
                        <div className="progress-bar-fill" style={{ width: `${trainProgress}%` }} />
                      </div>
                    </div>
                  )}

                  {trainingJob?.status === 'completed' && (
                    <div className="alert alert-success" style={{ marginBottom: 10, fontSize: 12 }}>
                      <CheckCircle size={13} />
                      Training hoàn tất! Model mới sẵn sàng deploy.
                    </div>
                  )}

                  <button
                    className="btn btn-primary"
                    onClick={handleStartTraining}
                    disabled={isTraining}
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    <Play size={14} />
                    {isTraining ? 'Training...' : 'Train new model'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB: Model Registry ── */}
        {activeTab === 'models' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card">
              <div className="card-header">
                <div className="card-title">
                  <Package size={14} />
                  Model Registry
                </div>
                <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                  {models.length} models
                </span>
              </div>
              <div>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Model ID</th>
                      <th>F1 Score</th>
                      <th>Accuracy</th>
                      <th>Size</th>
                      <th>Created</th>
                      <th>Status</th>
                      <th>Deployed To</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {models.map(model => (
                      <tr key={model.id} style={{ cursor: 'default' }}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <BrainCircuit size={14} color="var(--color-primary)" />
                            <span style={{ fontFamily: 'monospace', fontWeight: 600, fontSize: 13 }}>{model.id}</span>
                          </div>
                          {model.description && (
                            <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 2 }}>
                              {model.description}
                            </div>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ fontWeight: 700, fontSize: 15, color: model.f1_score >= 0.93 ? 'var(--color-normal)' : 'var(--color-warning)', fontVariantNumeric: 'tabular-nums' }}>
                              {model.f1_score.toFixed(2)}
                            </span>
                          </div>
                        </td>
                        <td style={{ fontVariantNumeric: 'tabular-nums', color: 'var(--color-text-secondary)' }}>
                          {(model.accuracy * 100).toFixed(1)}%
                        </td>
                        <td style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>
                          {model.size_mb} MB
                        </td>
                        <td style={{ fontSize: 12, color: 'var(--color-text-muted)', fontVariantNumeric: 'tabular-nums' }}>
                          {new Date(model.created_at).toLocaleDateString('vi-VN')}
                        </td>
                        <td>
                          <span className={`badge ${MODEL_STATUS_BADGE[model.status]}`}>
                            {model.status === 'deployed' && <CheckCircle size={10} />}
                            {model.status === 'archived' && <Archive size={10} />}
                            {model.status === 'ready' && <Clock size={10} />}
                            {model.status}
                          </span>
                        </td>
                        <td>
                          {model.deployed_to && model.deployed_to.length > 0 ? (
                            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                              {model.deployed_to.map(d => (
                                <span key={d} className="badge badge-info" style={{ fontSize: 10 }}>{d}</span>
                              ))}
                            </div>
                          ) : (
                            <span style={{ fontSize: 12, color: 'var(--color-text-placeholder)' }}>—</span>
                          )}
                        </td>
                        <td>
                          {model.status !== 'archived' && (
                            <button
                              className="btn btn-default btn-sm"
                              onClick={() => { setDeployModal({ model }); setSelectedDevices([]); }}
                            >
                              <Upload size={12} />
                              Deploy
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Deploy Modal ── */}
      {deployModal && (
        <div className="modal-overlay" onClick={() => setDeployModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Deploy {deployModal.model.id}</div>
              <button
                onClick={() => setDeployModal(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', padding: 4 }}
              >
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 14 }}>
                Chọn thiết bị để deploy <strong>{deployModal.model.id}</strong> (F1: {deployModal.model.f1_score.toFixed(2)}):
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {MOCK_DEVICES.filter(d => d.status !== 'offline').map(device => (
                  <label key={device.id} style={{
                    display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px',
                    border: `1px solid ${selectedDevices.includes(device.id) ? 'var(--color-primary)' : 'var(--color-border)'}`,
                    borderRadius: 6, cursor: 'pointer',
                    background: selectedDevices.includes(device.id) ? 'var(--color-primary-light)' : 'white',
                    transition: 'all 0.15s ease',
                  }}>
                    <input
                      type="checkbox"
                      checked={selectedDevices.includes(device.id)}
                      onChange={e => setSelectedDevices(prev =>
                        e.target.checked ? [...prev, device.id] : prev.filter(id => id !== device.id)
                      )}
                      style={{ accentColor: 'var(--color-primary)' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{device.id}</div>
                      <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                        Current: {device.model_version} · {device.location}
                      </div>
                    </div>
                    <span className={`badge badge-${device.status}`}>{device.status}</span>
                  </label>
                ))}
              </div>

              {deployMsg && (
                <div className="alert alert-success" style={{ marginTop: 12 }}>
                  <CheckCircle size={13} /> {deployMsg}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-default" onClick={() => setDeployModal(null)}>Hủy</button>
              <button
                className="btn btn-primary"
                onClick={handleDeploy}
                disabled={selectedDevices.length === 0}
              >
                <Upload size={13} />
                Deploy to {selectedDevices.length} device{selectedDevices.length !== 1 ? 's' : ''}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

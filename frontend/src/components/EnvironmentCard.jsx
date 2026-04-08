import { Settings, Monitor, HardDrive, FileText, CheckSquare, History } from 'lucide-react';
import { formatNumber } from '../utils/format';

export default function EnvironmentCard({ environment }) {
  if (!environment) return null;

  const { settings, keybinding_count, file_history, todos, tasks, telemetry_files, env } = environment;

  return (
    <div>
      {/* System Environment */}
      <div className="account-card">
        <h3 className="section-title">
          <Monitor size={18} style={{ color: '#4a9eff' }} />
          System Environment
        </h3>
        <div className="account-grid" style={{ marginTop: 16 }}>
          <div className="account-field">
            <label>Platform</label>
            <div className="value">{env?.platform || 'Unknown'}</div>
          </div>
          <div className="account-field">
            <label>Node.js</label>
            <div className="value">{env?.node_version || 'Unknown'}</div>
          </div>
          <div className="account-field">
            <label>Terminal</label>
            <div className="value" style={{ textTransform: 'capitalize' }}>{env?.terminal || 'Unknown'}</div>
          </div>
          <div className="account-field">
            <label>Claude Version</label>
            <div className="value">{env?.claude_version || 'Unknown'}</div>
          </div>
        </div>
      </div>

      {/* Configuration */}
      <div className="account-card">
        <h3 className="section-title">
          <Settings size={18} style={{ color: '#a855f7' }} />
          Configuration
        </h3>
        <div className="account-grid" style={{ marginTop: 16 }}>
          <div className="account-field">
            <label>Extended Thinking</label>
            <div className="value">
              <StatusBadge on={settings.thinking_enabled} />
            </div>
          </div>
          <div className="account-field">
            <label>Effort Level</label>
            <div className="value" style={{ textTransform: 'capitalize' }}>{settings.effort_level}</div>
          </div>
          <div className="account-field">
            <label>Auto Updates</label>
            <div className="value" style={{ textTransform: 'capitalize' }}>{settings.auto_updates}</div>
          </div>
          <div className="account-field">
            <label>Auto Memory</label>
            <div className="value">
              <StatusBadge on={settings.auto_memory} />
            </div>
          </div>
        </div>
        {settings.enabled_plugins?.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <label style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: 700 }}>
              Enabled Plugins in Settings
            </label>
            <div className="feature-tags" style={{ marginTop: 8 }}>
              {settings.enabled_plugins.map((p) => (
                <span className="feature-tag" key={p}>{p}</span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Data Storage Stats */}
      <div className="account-card">
        <h3 className="section-title">
          <HardDrive size={18} style={{ color: '#00e68a' }} />
          Local Data Storage
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, marginTop: 16 }}>
          <DataStat icon={<History size={16} />} label="File Versions" value={formatNumber(file_history.versions)} sub={`${file_history.workspaces} workspaces`} color="#4a9eff" />
          <DataStat icon={<CheckSquare size={16} />} label="Todo Files" value={formatNumber(todos)} sub="Task tracking" color="#00e68a" />
          <DataStat icon={<FileText size={16} />} label="Task Sessions" value={formatNumber(tasks)} sub="Session tasks" color="#a855f7" />
          <DataStat icon={<FileText size={16} />} label="Telemetry Logs" value={formatNumber(telemetry_files)} sub="Event files" color="#ffb627" />
          <DataStat icon={<Settings size={16} />} label="Keybindings" value={formatNumber(keybinding_count)} sub="Custom shortcuts" color="#ff6b2b" />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ on }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '4px 12px', borderRadius: 8, fontSize: 12, fontWeight: 700,
      background: on ? 'rgba(0,230,138,0.12)' : 'rgba(255,71,87,0.12)',
      color: on ? '#00e68a' : '#ff4757',
    }}>
      <span style={{
        width: 6, height: 6, borderRadius: '50%',
        background: on ? '#00e68a' : '#ff4757',
        boxShadow: `0 0 6px ${on ? '#00e68a' : '#ff4757'}`,
      }} />
      {on ? 'Enabled' : 'Disabled'}
    </span>
  );
}

function DataStat({ icon, label, value, sub, color }) {
  return (
    <div style={{
      padding: 16, borderRadius: 14, background: 'rgba(255,255,255,0.02)',
      border: '1px solid rgba(255,255,255,0.04)', textAlign: 'center',
      transition: 'all 0.2s',
    }}>
      <div style={{ color, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontSize: 24, fontWeight: 800, color }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600, marginTop: 2 }}>{label}</div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{sub}</div>
    </div>
  );
}

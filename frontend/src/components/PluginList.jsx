import { Package, Globe, FolderOpen } from 'lucide-react';
import { timeAgo } from '../utils/format';

export default function PluginList({ plugins }) {
  if (!plugins?.plugins?.length) {
    return (
      <div className="chart-card full-width">
        <h3>Plugins</h3>
        <p style={{ color: 'var(--text-muted)', padding: 20 }}>No plugins installed</p>
      </div>
    );
  }

  return (
    <div className="chart-card full-width" style={{ marginBottom: 20 }}>
      <h3 style={{ marginBottom: 4 }}>
        Installed Plugins ({plugins.total})
        <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, marginLeft: 12 }}>
          {plugins.by_scope.user} user &middot; {plugins.by_scope.project} project
        </span>
      </h3>
      <div className="project-list" style={{ marginTop: 12 }}>
        {plugins.plugins.map((p) => (
          <div className="project-item" key={p.key + p.scope}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Package size={16} style={{ color: '#a855f7', flexShrink: 0 }} />
              <div>
                <span className="project-name" style={{ fontWeight: 700 }}>{p.name}</span>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  {p.version !== 'unknown' && <span>v{p.version} &middot; </span>}
                  {p.source}
                </div>
              </div>
            </div>
            <div className="project-meta">
              <span style={{
                padding: '3px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700,
                background: p.scope === 'user' ? 'rgba(74,158,255,0.12)' : 'rgba(0,230,138,0.12)',
                color: p.scope === 'user' ? '#4a9eff' : '#00e68a',
              }}>
                {p.scope === 'user' ? <><Globe size={10} style={{ verticalAlign: -1, marginRight: 3 }} />User</> :
                  <><FolderOpen size={10} style={{ verticalAlign: -1, marginRight: 3 }} />Project</>}
              </span>
              <span>Updated {timeAgo(p.last_updated)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

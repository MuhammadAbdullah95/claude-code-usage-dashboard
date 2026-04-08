import { Bot, Cpu } from 'lucide-react';
import { timeAgo } from '../utils/format';

const MODEL_COLORS = {
  opus: '#ff6b2b',
  sonnet: '#4a9eff',
  haiku: '#ffb627',
};

export default function AgentList({ agents }) {
  if (!agents?.agents?.length) {
    return (
      <div className="chart-card">
        <h3>Custom Agents</h3>
        <p style={{ color: 'var(--text-muted)', padding: 20 }}>No custom agents defined</p>
      </div>
    );
  }

  return (
    <div className="chart-card" style={{ marginBottom: 20 }}>
      <h3>Custom Agents ({agents.total})</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
        {agents.agents.map((a) => {
          const color = MODEL_COLORS[a.model] || '#4a9eff';
          return (
            <div key={a.name} style={{
              padding: 16, borderRadius: 14, background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.04)',
              transition: 'all 0.2s',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Bot size={18} style={{ color }} />
                  <span style={{ fontWeight: 700, fontSize: 15 }}>{a.name}</span>
                </div>
                <span style={{
                  padding: '4px 12px', borderRadius: 8, fontSize: 11, fontWeight: 700,
                  background: `${color}18`, color, letterSpacing: 0.3,
                }}>
                  <Cpu size={10} style={{ verticalAlign: -1, marginRight: 4 }} />
                  {a.model}
                </span>
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5, maxHeight: 36, overflow: 'hidden' }}>
                {a.description?.substring(0, 150)}...
              </p>
              <div style={{ marginTop: 8, fontSize: 11, color: 'var(--text-muted)' }}>
                {a.memory && <span>Memory: {a.memory} &middot; </span>}
                Modified {timeAgo(a.modified)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

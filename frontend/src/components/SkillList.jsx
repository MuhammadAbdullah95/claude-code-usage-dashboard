import { Wand2 } from 'lucide-react';
import { timeAgo } from '../utils/format';

export default function SkillList({ skills }) {
  if (!skills?.skills?.length) {
    return (
      <div className="chart-card">
        <h3>Custom Skills</h3>
        <p style={{ color: 'var(--text-muted)', padding: 20 }}>No custom skills defined</p>
      </div>
    );
  }

  return (
    <div className="chart-card" style={{ marginBottom: 20 }}>
      <h3>Custom Skills ({skills.total})</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
        {skills.skills.map((s) => (
          <div key={s.name} style={{
            padding: 16, borderRadius: 14, background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.04)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Wand2 size={16} style={{ color: '#00d4aa' }} />
                <span style={{ fontWeight: 700, fontSize: 14 }}>{s.name}</span>
              </div>
              {s.user_invocable && (
                <span style={{
                  padding: '3px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700,
                  background: 'rgba(0,230,138,0.12)', color: '#00e68a',
                  fontFamily: 'monospace',
                }}>
                  /{s.name}
                </span>
              )}
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 8, lineHeight: 1.5 }}>
              {s.description?.substring(0, 150)}
            </p>
            <div style={{ marginTop: 6, fontSize: 11, color: 'var(--text-muted)' }}>
              Modified {timeAgo(s.modified)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

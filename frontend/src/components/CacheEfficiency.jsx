import { formatTokens } from '../utils/format';

export default function CacheEfficiency({ models }) {
  const totals = models.reduce(
    (acc, m) => ({
      input: acc.input + m.input_tokens,
      output: acc.output + m.output_tokens,
      cacheRead: acc.cacheRead + m.cache_read_tokens,
      cacheWrite: acc.cacheWrite + m.cache_write_tokens,
    }),
    { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }
  );

  const total = totals.input + totals.output + totals.cacheRead + totals.cacheWrite;
  if (total === 0) return null;

  const segments = [
    { label: 'Cache Read', value: totals.cacheRead, color: '#00e68a' },
    { label: 'Cache Write', value: totals.cacheWrite, color: '#4a9eff' },
    { label: 'Input', value: totals.input, color: '#ff6b2b' },
    { label: 'Output', value: totals.output, color: '#a855f7' },
  ];

  return (
    <div className="chart-card">
      <h3>Token Distribution</h3>
      <div style={{ marginTop: 8 }}>
        {segments.map((s) => {
          const pct = ((s.value / total) * 100).toFixed(1);
          return (
            <div key={s.label} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 10, height: 10, borderRadius: 3, background: s.color,
                  boxShadow: `0 0 6px ${s.color}50`,
                }} />
                <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>{s.label}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span style={{ fontSize: 14, fontWeight: 700 }}>{formatTokens(s.value)}</span>
                <span style={{
                  fontSize: 12, color: s.color, minWidth: 48, textAlign: 'right', fontWeight: 600,
                }}>
                  {pct}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="cache-bar" style={{ marginTop: 16 }}>
        {segments.map((s) => {
          const pct = (s.value / total) * 100;
          if (pct < 0.5) return null;
          return (
            <div key={s.label} className="cache-segment"
              style={{ width: `${pct}%`, background: s.color }}>
              {pct > 5 ? `${pct.toFixed(0)}%` : ''}
            </div>
          );
        })}
      </div>
    </div>
  );
}

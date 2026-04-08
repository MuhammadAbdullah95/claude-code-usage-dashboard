import { formatTokens, formatCost } from '../utils/format';

const MODEL_COLORS = {
  'claude-opus-4-6': '#a855f7',
  'claude-opus-4-5-20251101': '#4a9eff',
  'claude-sonnet-4-5-20250929': '#00e68a',
  'claude-haiku-4-5-20251001': '#ffb627',
};

export default function ModelTable({ models }) {
  const maxTokens = Math.max(...models.map((m) => m.total_tokens));

  return (
    <div className="chart-card full-width" style={{ marginBottom: 28 }}>
      <h3>Model Usage Breakdown</h3>
      <table className="model-table">
        <thead>
          <tr>
            <th>Model</th>
            <th>Input</th>
            <th>Output</th>
            <th>Cache Read</th>
            <th>Cache Write</th>
            <th>Total</th>
            <th style={{ minWidth: 120 }}>Usage</th>
            <th>Est. Cost</th>
          </tr>
        </thead>
        <tbody>
          {models.map((m) => {
            const color = MODEL_COLORS[m.model_id] || '#ff6b2b';
            const pct = maxTokens > 0 ? (m.total_tokens / maxTokens) * 100 : 0;
            return (
              <tr key={m.model_id}>
                <td>
                  <span className="model-tag">
                    <span className="model-dot" style={{ background: color }} />
                    {m.display_name}
                  </span>
                </td>
                <td style={{ color: 'var(--text-secondary)' }}>{formatTokens(m.input_tokens)}</td>
                <td style={{ color: 'var(--text-secondary)' }}>{formatTokens(m.output_tokens)}</td>
                <td style={{ color: 'var(--text-secondary)' }}>{formatTokens(m.cache_read_tokens)}</td>
                <td style={{ color: 'var(--text-secondary)' }}>{formatTokens(m.cache_write_tokens)}</td>
                <td style={{ fontWeight: 700 }}>{formatTokens(m.total_tokens)}</td>
                <td>
                  <div className="token-bar">
                    <div className="token-bar-fill" style={{
                      width: `${pct}%`,
                      background: `linear-gradient(90deg, ${color}, ${color}aa)`,
                      boxShadow: `0 0 8px ${color}40`,
                    }} />
                  </div>
                </td>
                <td style={{ fontWeight: 700, color: '#ffb627' }}>{formatCost(m.cost_usd)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

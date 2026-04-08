import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend,
} from 'recharts';

const MODEL_COLORS = {
  'claude-opus-4-6': '#a855f7',
  'claude-opus-4-5-20251101': '#4a9eff',
  'claude-sonnet-4-5-20250929': '#00e68a',
  'claude-haiku-4-5-20251001': '#ffb627',
};

const MODEL_NAMES = {
  'claude-opus-4-6': 'Opus 4.6',
  'claude-opus-4-5-20251101': 'Opus 4.5',
  'claude-sonnet-4-5-20250929': 'Sonnet 4.5',
  'claude-haiku-4-5-20251001': 'Haiku 4.5',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'rgba(12, 14, 20, 0.95)', border: '1px solid rgba(255,107,43,0.2)', borderRadius: 12,
      padding: '12px 16px', fontSize: 13, backdropFilter: 'blur(10px)',
      boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
    }}>
      <div style={{ color: '#9399ad', marginBottom: 6, fontWeight: 600 }}>{label}</div>
      {payload.map((p) => (
        <div key={p.dataKey} style={{ color: p.fill, marginBottom: 2, fontWeight: 500 }}>
          {MODEL_NAMES[p.dataKey] || p.dataKey}: {(p.value / 1000).toFixed(1)}K tokens
        </div>
      ))}
    </div>
  );
};

export default function TokenChart({ data }) {
  const allModels = new Set();
  const chartData = data.map((d) => {
    const row = { date: d.date };
    for (const [model, tokens] of Object.entries(d.tokensByModel || {})) {
      row[model] = tokens;
      allModels.add(model);
    }
    return row;
  });

  return (
    <div className="chart-card">
      <h3>Daily Token Usage by Model</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
          <XAxis dataKey="date" tick={{ fill: '#4d5468', fontSize: 11 }} tickLine={false} axisLine={false}
            tickFormatter={(v) => { const d = new Date(v); return `${d.getMonth() + 1}/${d.getDate()}`; }} />
          <YAxis tick={{ fill: '#4d5468', fontSize: 11 }} tickLine={false} axisLine={false} width={60}
            tickFormatter={(v) => v >= 1000000 ? `${(v / 1000000).toFixed(0)}M` : v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v} />
          <Tooltip content={<CustomTooltip />} />
          <Legend formatter={(v) => MODEL_NAMES[v] || v}
            wrapperStyle={{ fontSize: 12, color: '#9399ad' }} />
          {[...allModels].map((model) => (
            <Bar key={model} dataKey={model} stackId="a"
              fill={MODEL_COLORS[model] || '#ff6b2b'} radius={[3, 3, 0, 0]} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

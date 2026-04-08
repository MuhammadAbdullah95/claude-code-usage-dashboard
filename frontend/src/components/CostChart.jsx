import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'rgba(12, 14, 20, 0.95)', border: '1px solid rgba(255,182,39,0.2)', borderRadius: 12,
      padding: '12px 16px', fontSize: 13, backdropFilter: 'blur(10px)',
      boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
    }}>
      <div style={{ color: '#9399ad', marginBottom: 6, fontWeight: 600 }}>{label}</div>
      <div style={{ color: '#ffb627', fontWeight: 600 }}>Daily: ${payload[0]?.payload?.daily_cost?.toFixed(2)}</div>
      <div style={{ color: '#ff6b2b', fontWeight: 600 }}>Cumulative: ${payload[0]?.payload?.cumulative_cost?.toFixed(2)}</div>
    </div>
  );
};

export default function CostChart({ data }) {
  return (
    <div className="chart-card">
      <h3>Cost Over Time (API Equivalent)</h3>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="costGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffb627" stopOpacity={0.35} />
              <stop offset="50%" stopColor="#ff6b2b" stopOpacity={0.15} />
              <stop offset="100%" stopColor="#ff6b2b" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
          <XAxis dataKey="date" tick={{ fill: '#4d5468', fontSize: 11 }} tickLine={false} axisLine={false}
            tickFormatter={(v) => { const d = new Date(v); return `${d.getMonth() + 1}/${d.getDate()}`; }} />
          <YAxis tick={{ fill: '#4d5468', fontSize: 11 }} tickLine={false} axisLine={false} width={60}
            tickFormatter={(v) => `$${v}`} />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="cumulative_cost" name="Cost" stroke="#ffb627"
            fill="url(#costGrad)" strokeWidth={2.5} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';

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
        <div key={p.dataKey} style={{ color: p.color, marginBottom: 2, fontWeight: 500 }}>
          {p.name}: {p.value.toLocaleString()}
        </div>
      ))}
    </div>
  );
};

export default function ActivityChart({ data }) {
  return (
    <div className="chart-card">
      <h3>Daily Activity</h3>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="msgGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff6b2b" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#ff6b2b" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="toolGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00e68a" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#00e68a" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
          <XAxis dataKey="date" tick={{ fill: '#4d5468', fontSize: 11 }} tickLine={false} axisLine={false}
            tickFormatter={(v) => { const d = new Date(v); return `${d.getMonth() + 1}/${d.getDate()}`; }} />
          <YAxis tick={{ fill: '#4d5468', fontSize: 11 }} tickLine={false} axisLine={false} width={50}
            tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v} />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="messageCount" name="Messages" stroke="#ff6b2b"
            fill="url(#msgGrad)" strokeWidth={2.5} />
          <Area type="monotone" dataKey="toolCallCount" name="Tool Calls" stroke="#00e68a"
            fill="url(#toolGrad)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

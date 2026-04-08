import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell,
} from 'recharts';

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const { hour, count } = payload[0].payload;
  return (
    <div style={{
      background: 'rgba(12, 14, 20, 0.95)', border: '1px solid rgba(74,158,255,0.2)', borderRadius: 12,
      padding: '12px 16px', fontSize: 13, backdropFilter: 'blur(10px)',
      boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
    }}>
      <div style={{ color: '#9399ad', fontWeight: 600 }}>{hour}:00 - {hour}:59</div>
      <div style={{ color: '#4a9eff', fontWeight: 700, marginTop: 2 }}>{count} sessions</div>
    </div>
  );
};

export default function HourlyChart({ data }) {
  const chartData = Object.entries(data).map(([hour, count]) => ({
    hour: parseInt(hour),
    label: `${hour.padStart(2, '0')}:00`,
    count,
  })).sort((a, b) => a.hour - b.hour);

  const maxCount = Math.max(...chartData.map(d => d.count));

  return (
    <div className="chart-card">
      <h3>Session Distribution by Hour</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
          <XAxis dataKey="hour" tick={{ fill: '#4d5468', fontSize: 11 }} tickLine={false} axisLine={false}
            tickFormatter={(v) => `${v}h`} />
          <YAxis tick={{ fill: '#4d5468', fontSize: 11 }} tickLine={false} axisLine={false} width={30} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="count" radius={[5, 5, 0, 0]}>
            {chartData.map((entry) => {
              const intensity = maxCount > 0 ? entry.count / maxCount : 0;
              const r = Math.round(74 + (255 - 74) * intensity);
              const g = Math.round(158 - (158 - 107) * intensity);
              const b = Math.round(255 - (255 - 43) * intensity);
              return <Cell key={entry.hour} fill={`rgb(${r},${g},${b})`} />;
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

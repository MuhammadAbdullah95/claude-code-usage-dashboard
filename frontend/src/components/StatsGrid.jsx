import { MessageSquare, Layers, Cpu, DollarSign, Zap, Database } from 'lucide-react';
import { formatNumber, formatTokens, formatCost, formatDuration } from '../utils/format';

export default function StatsGrid({ overview, tokenFocus }) {
  if (tokenFocus) {
    return (
      <div className="stats-grid">
        <StatCard
          icon={<Zap size={18} />}
          label="Input Tokens"
          value={formatTokens(overview.total_input_tokens)}
          sub="Direct input tokens"
          color="blue"
        />
        <StatCard
          icon={<Zap size={18} />}
          label="Output Tokens"
          value={formatTokens(overview.total_output_tokens)}
          sub="Generated output tokens"
          color="green"
        />
        <StatCard
          icon={<Database size={18} />}
          label="Cache Read"
          value={formatTokens(overview.total_cache_read_tokens)}
          sub="Tokens read from cache"
          color="cyan"
        />
        <StatCard
          icon={<Database size={18} />}
          label="Cache Write"
          value={formatTokens(overview.total_cache_write_tokens)}
          sub="Tokens written to cache"
          color="purple"
        />
        <StatCard
          icon={<DollarSign size={18} />}
          label="Estimated API Cost"
          value={formatCost(overview.total_cost_usd)}
          sub={overview.account?.type === 'subscription' ? `Included in ${overview.account?.plan?.name} plan` : 'Based on API pricing'}
          color="amber"
        />
      </div>
    );
  }

  return (
    <div className="stats-grid">
      <StatCard
        icon={<Layers size={18} />}
        label="Total Sessions"
        value={formatNumber(overview.total_sessions)}
        sub={`Since ${new Date(overview.first_session).toLocaleDateString()}`}
        color="blue"
      />
      <StatCard
        icon={<MessageSquare size={18} />}
        label="Total Messages"
        value={formatNumber(overview.total_messages)}
        sub={`~${Math.round(overview.total_messages / overview.total_sessions)} per session`}
        color="green"
      />
      <StatCard
        icon={<Cpu size={18} />}
        label="Total Tokens"
        value={formatTokens(overview.total_input_tokens + overview.total_output_tokens + overview.total_cache_read_tokens + overview.total_cache_write_tokens)}
        sub={`${formatTokens(overview.total_cache_read_tokens)} cached`}
        color="purple"
      />
      <StatCard
        icon={<DollarSign size={18} />}
        label="Est. API Cost"
        value={formatCost(overview.total_cost_usd)}
        sub={overview.account?.type === 'subscription' ? `Included in plan` : 'Based on model pricing'}
        color="amber"
      />
      <StatCard
        icon={<Zap size={18} />}
        label="Longest Session"
        value={overview.longest_session ? formatDuration(overview.longest_session.duration) : '-'}
        sub={overview.longest_session ? `${formatNumber(overview.longest_session.messageCount)} messages` : ''}
        color="cyan"
      />
      <StatCard
        icon={<Database size={18} />}
        label="Cache Efficiency"
        value={
          overview.total_cache_read_tokens > 0
            ? ((overview.total_cache_read_tokens / (overview.total_cache_read_tokens + overview.total_input_tokens)) * 100).toFixed(1) + '%'
            : '0%'
        }
        sub="Cache hit rate"
        color="rose"
      />
    </div>
  );
}

function StatCard({ icon, label, value, sub, color }) {
  return (
    <div className={`stat-card ${color}`}>
      <div className="stat-header">
        <div className={`stat-icon ${color}`}>{icon}</div>
        <span className="stat-label">{label}</span>
      </div>
      <div className="stat-value">{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}

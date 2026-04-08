import { Activity } from 'lucide-react';
import LiveIndicator from './LiveIndicator';

export default function Header({ account, liveStatus, lastChange }) {
  const plan = account?.plan;
  return (
    <div className="header">
      <div className="header-left">
        <div className="header-logo">
          <Activity size={20} />
        </div>
        <div>
          <h1>Claude Code Usage Dashboard</h1>
          <div className="header-subtitle">Track your sessions, tokens, costs, and usage in real-time</div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <LiveIndicator status={liveStatus} lastChange={lastChange} />
        {plan && (
          <div className="account-badge">
            <span className="plan-name">{plan.name} Plan</span>
            {plan.price_monthly > 0 && (
              <span className="plan-price">${plan.price_monthly}/mo</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

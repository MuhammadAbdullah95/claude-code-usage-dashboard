import { Shield, CreditCard, Key, Zap } from 'lucide-react';
import { formatNumber, formatTokens, formatCost, formatDate } from '../utils/format';

export default function AccountCard({ account, overview }) {
  const plan = account?.plan;
  const isSubscription = account?.type === 'subscription';

  return (
    <div>
      {/* Plan Details */}
      <div className="account-card">
        <h3 className="section-title">
          <CreditCard size={18} style={{ color: '#ff6b2b' }} />
          Subscription Plan
        </h3>
        <div className="account-grid" style={{ marginTop: 16 }}>
          <div className="account-field">
            <label>Plan</label>
            <div className="value" style={{
              background: 'var(--gradient-brand)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>
              {plan?.name || 'Unknown'}
            </div>
          </div>
          <div className="account-field">
            <label>Monthly Price</label>
            <div className="value">
              {plan?.price_monthly > 0 ? `$${plan.price_monthly}/mo` : 'Free'}
            </div>
          </div>
          <div className="account-field">
            <label>Account Type</label>
            <div className="value" style={{ textTransform: 'capitalize' }}>
              {account?.type || 'Unknown'}
            </div>
          </div>
          <div className="account-field">
            <label>Rate Limit Tier</label>
            <div className="value" style={{ fontSize: 13 }}>
              {account?.rate_limit_tier || 'Unknown'}
            </div>
          </div>
        </div>
        {plan?.features && (
          <div style={{ marginTop: 16 }}>
            <label style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: 700 }}>
              Plan Features
            </label>
            <div className="feature-tags" style={{ marginTop: 6 }}>
              {plan.features.map((f) => (
                <span className="feature-tag" key={f}>{f}</span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Usage Summary */}
      <div className="account-card">
        <h3 className="section-title">
          <Zap size={18} style={{ color: '#ffb627' }} />
          Usage Summary
        </h3>
        <div className="account-grid" style={{ marginTop: 16 }}>
          <div className="account-field">
            <label>Total Sessions</label>
            <div className="value">{formatNumber(overview.total_sessions)}</div>
          </div>
          <div className="account-field">
            <label>Total Messages</label>
            <div className="value">{formatNumber(overview.total_messages)}</div>
          </div>
          <div className="account-field">
            <label>Total Tokens Used</label>
            <div className="value">
              {formatTokens(overview.total_input_tokens + overview.total_output_tokens)}
            </div>
          </div>
          <div className="account-field">
            <label>Cache Tokens</label>
            <div className="value">
              {formatTokens(overview.total_cache_read_tokens + overview.total_cache_write_tokens)}
            </div>
          </div>
          <div className="account-field">
            <label>Est. API Cost Equivalent</label>
            <div className="value" style={{ color: '#ffb627' }}>
              {formatCost(overview.total_cost_usd)}
            </div>
          </div>
          <div className="account-field">
            <label>Active Since</label>
            <div className="value">{formatDate(overview.first_session)}</div>
          </div>
        </div>
        {isSubscription && (
          <div style={{
            marginTop: 16, padding: '14px 18px', borderRadius: 12,
            background: 'rgba(0,230,138,0.08)', border: '1px solid rgba(0,230,138,0.15)', fontSize: 13,
            color: '#00e68a',
          }}>
            <Shield size={14} style={{ display: 'inline', verticalAlign: -2, marginRight: 6 }} />
            You're on the <strong>{plan?.name}</strong> subscription. Token usage is included in your
            monthly plan. The API cost shown is what you would pay on pay-per-use pricing.
          </div>
        )}
      </div>

      {/* Scopes */}
      {account?.scopes?.length > 0 && (
        <div className="account-card">
          <h3 className="section-title">
            <Key size={18} style={{ color: '#4a9eff' }} />
            API Scopes
          </h3>
          <div className="feature-tags" style={{ marginTop: 12 }}>
            {account.scopes.map((s) => (
              <span className="feature-tag" key={s} style={{
                background: 'rgba(74,158,255,0.12)', color: '#4a9eff',
                border: '1px solid rgba(74,158,255,0.1)',
              }}>{s}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

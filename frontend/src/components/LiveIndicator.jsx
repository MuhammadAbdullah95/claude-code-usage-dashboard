const STATUS_CONFIG = {
  connected: { color: '#00e68a', label: 'Live', pulse: true },
  connecting: { color: '#ffb627', label: 'Connecting...', pulse: false },
  disconnected: { color: '#ff4757', label: 'Disconnected', pulse: false },
};

export default function LiveIndicator({ status, lastChange }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.disconnected;

  const timeSince = lastChange?.timestamp
    ? formatTimeSince(lastChange.timestamp)
    : null;

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      background: 'rgba(16, 19, 31, 0.7)', border: '1px solid rgba(255,255,255,0.06)',
      borderRadius: 10, padding: '7px 14px', fontSize: 12,
      backdropFilter: 'blur(10px)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <div style={{
          width: 8, height: 8, borderRadius: '50%',
          background: config.color,
          boxShadow: config.pulse ? `0 0 10px ${config.color}, 0 0 4px ${config.color}` : 'none',
          animation: config.pulse ? 'livePulse 2s ease-in-out infinite' : 'none',
        }} />
        <span style={{ color: config.color, fontWeight: 700, fontSize: 12 }}>{config.label}</span>
      </div>
      {timeSince && (
        <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>
          Updated {timeSince}
        </span>
      )}
      <style>{`
        @keyframes livePulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.4); }
        }
      `}</style>
    </div>
  );
}

function formatTimeSince(date) {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 5) return 'just now';
  if (seconds < 60) return `${seconds}s ago`;
  const mins = Math.floor(seconds / 60);
  return `${mins}m ago`;
}

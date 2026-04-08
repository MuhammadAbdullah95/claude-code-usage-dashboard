import { Folder, MessageSquare, Clock } from 'lucide-react';
import { formatNumber, timeAgo } from '../utils/format';

export default function ProjectList({ projects }) {
  if (!projects?.length) {
    return (
      <div className="chart-card full-width">
        <h3>Projects</h3>
        <p style={{ color: 'var(--text-muted)', padding: 20 }}>No projects found</p>
      </div>
    );
  }

  return (
    <div className="chart-card full-width" style={{ marginBottom: 32 }}>
      <h3 style={{ marginBottom: 16 }}>Projects ({projects.length})</h3>
      <div className="project-list">
        {projects.map((p) => (
          <div className="project-item" key={p.dir_name}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Folder size={16} style={{ color: 'var(--accent-blue)', flexShrink: 0 }} />
              <span className="project-name">{p.name}</span>
            </div>
            <div className="project-meta">
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <MessageSquare size={12} />
                {formatNumber(p.total_messages)} messages
              </span>
              <span>{p.session_count} sessions</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Clock size={12} />
                {timeAgo(p.last_active)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

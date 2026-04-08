import { Package, Bot, Wand2, FolderOpen, FileCode, CheckSquare, Activity } from 'lucide-react';
import { formatNumber } from '../utils/format';

export default function SummaryCards({ summary }) {
  if (!summary) return null;

  const items = [
    { icon: <Package size={15} />, label: 'Plugins', value: summary.plugins, color: '#a855f7', bg: 'rgba(168,85,247,0.12)' },
    { icon: <Bot size={15} />, label: 'Agents', value: summary.agents, color: '#4a9eff', bg: 'rgba(74,158,255,0.12)' },
    { icon: <Wand2 size={15} />, label: 'Skills', value: summary.skills, color: '#00d4aa', bg: 'rgba(0,212,170,0.12)' },
    { icon: <FolderOpen size={15} />, label: 'Projects', value: summary.projects, color: '#00e68a', bg: 'rgba(0,230,138,0.12)' },
    { icon: <FileCode size={15} />, label: 'File Versions', value: formatNumber(summary.file_versions), color: '#ffb627', bg: 'rgba(255,182,39,0.12)' },
    { icon: <CheckSquare size={15} />, label: 'Todos', value: summary.todos, color: '#ff6b9d', bg: 'rgba(255,107,157,0.12)' },
    { icon: <Activity size={15} />, label: 'Task Sessions', value: summary.tasks, color: '#ff6b2b', bg: 'rgba(255,107,43,0.12)' },
  ];

  return (
    <div style={{
      display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap',
    }}>
      {items.map((item) => (
        <div key={item.label} style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '8px 16px', borderRadius: 12,
          background: item.bg,
          border: `1px solid ${item.color}15`,
          transition: 'all 0.2s', cursor: 'default',
          flex: '1 1 auto', minWidth: 120, justifyContent: 'center',
        }}>
          <span style={{ color: item.color }}>{item.icon}</span>
          <span style={{ fontSize: 18, fontWeight: 800, color: item.color }}>{item.value}</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>{item.label}</span>
        </div>
      ))}
    </div>
  );
}

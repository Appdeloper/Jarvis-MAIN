import React from 'react';

const SystemStatus: React.FC = () => {
  return (
    <div className="absolute bottom-0 left-0 p-4 flex items-center gap-2 text-sm text-[var(--text-secondary)] bg-[var(--bg-secondary)]/50 backdrop-blur-sm rounded-tr-lg border-t border-r border-[var(--border-primary)]">
      <div className="w-3 h-3 rounded-full bg-[var(--accent-success)] animate-pulse border-2 border-[var(--accent-success)]/50"></div>
      <div>
        <p className="font-medium text-[var(--accent-success)]">System Online</p>
        <p className="text-xs text-[var(--text-muted)]">All systems operational</p>
      </div>
    </div>
  );
};

export default SystemStatus;
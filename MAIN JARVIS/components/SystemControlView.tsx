import React from 'react';
import { ChipIcon } from './icons/index.ts';

const SystemControlView: React.FC = () => {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center p-8 bg-[var(--bg-secondary)]/30 rounded-xl border border-[var(--border-primary)] text-[var(--text-secondary)]">
      <div className="mb-6 opacity-50">
        <ChipIcon className="w-24 h-24" />
      </div>
      <h1 className="text-4xl font-orbitron mb-2 text-[var(--accent-secondary)]">System Control</h1>
      <p className="text-lg text-[var(--text-secondary)] max-w-2xl">
        This interface outlines potential system-level commands for J.A.R.V.I.S.
      </p>
      
      <div className="mt-8 text-left max-w-xl w-full bg-[var(--bg-secondary)]/50 p-6 rounded-lg border border-[var(--border-secondary)]">
        <h2 className="text-lg font-bold text-[var(--text-primary)] mb-3">Browser Security Limitations</h2>
        <p className="text-[var(--text-secondary)] text-sm">
          For your security, web applications like this one run in a "sandbox" environment. This means J.A.R.V.I.S. cannot directly access your computer's hardware or file system.
        </p>
        <ul className="list-disc list-inside mt-4 space-y-2 text-sm">
          <li><strong className="text-[var(--accent-danger)]">PC Commands:</strong> Adjusting system volume, brightness, or shutting down the PC is not possible.</li>
          <li><strong className="text-[var(--accent-danger)]">File Assistant:</strong> Searching or opening local files on your computer is restricted.</li>
          <li><strong className="text-[var(--accent-success)]">Possible Integrations:</strong> Features like email and calendar can be integrated via secure APIs (like Google's), but this requires a more complex setup not yet implemented.</li>
        </ul>
      </div>

      <p className="text-sm text-[var(--text-muted)] mt-8">
        A dedicated desktop application version would be required for full system control.
      </p>
    </div>
  );
};

export default SystemControlView;
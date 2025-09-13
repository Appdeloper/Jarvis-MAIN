
import React from 'react';
import { AppsIcon, HomeIcon, SettingsIcon } from './icons/index.ts';

interface PlaceholderViewProps {
  title: string;
}

const PlaceholderView: React.FC<PlaceholderViewProps> = ({ title }) => {
  const icons: { [key: string]: React.ReactNode } = {
    "Home": <HomeIcon className="w-16 h-16" />,
    "Apps": <AppsIcon className="w-16 h-16" />,
    "Settings": <SettingsIcon className="w-16 h-16" />,
  };
  const icon = icons[title] || <div />;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center p-8 bg-[var(--bg-secondary)]/30 rounded-xl border border-[var(--border-primary)] text-[var(--accent-secondary)]">
      <div className="mb-6 opacity-50">
        {icon}
      </div>
      <h1 className="text-4xl font-orbitron mb-2">{title}</h1>
      <p className="text-lg text-[var(--text-secondary)]">This feature is under development.</p>
      <p className="text-sm text-[var(--text-muted)] mt-4">J.A.R.V.I.S. is constantly evolving. Check back soon for updates.</p>
    </div>
  );
};

export default PlaceholderView;
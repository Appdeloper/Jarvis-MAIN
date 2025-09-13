import React from 'react';
import { Theme } from '../types.ts';

interface ThemeSelectorProps {
  currentTheme: Theme;
  onThemeChange: (theme: Theme) => void;
}

const themes: { name: Theme; colors: string[] }[] = [
  {
    name: 'classic-jarvis',
    colors: ['#020617', '#0ea5e9', '#38bdf8', '#e0f2fe'],
  },
  {
    name: 'cyberpunk',
    colors: ['#0d0221', '#f97316', '#a855f7', '#f5d0fe'],
  },
  {
    name: 'minimalist',
    colors: ['#f8fafc', '#1e40af', '#475569', '#0f172a'],
  },
  {
    name: 'matrix',
    colors: ['#050a05', '#39FF14', '#8CFF9E', '#e0f2fe'],
  },
];

const ThemeSelector: React.FC<ThemeSelectorProps> = ({ currentTheme, onThemeChange }) => {
  return (
    <div>
      <h2 className="text-xl font-bold font-orbitron text-[var(--text-primary)] mb-3">
        Interface Theme
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {themes.map(theme => (
          <div
            key={theme.name}
            onClick={() => onThemeChange(theme.name)}
            className={`cursor-pointer rounded-lg p-3 border-2 transition-all ${
              currentTheme === theme.name
                ? 'border-[var(--accent-secondary)] scale-105 shadow-lg'
                : 'border-transparent hover:border-[var(--accent-secondary)]/50'
            }`}
          >
            <div className="w-full h-20 rounded-md overflow-hidden flex mb-2">
              {theme.colors.map((color, index) => (
                <div key={index} style={{ backgroundColor: color }} className="w-1/4 h-full"></div>
              ))}
            </div>
            <p className="text-center font-semibold text-[var(--text-secondary)] capitalize">
              {theme.name.replace('-', ' ')}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ThemeSelector;
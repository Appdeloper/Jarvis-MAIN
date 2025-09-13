import React from 'react';
import { Theme, AIMode } from '../types.ts';
import ThemeSelector from './ThemeSelector.tsx';

interface SettingsViewProps {
  currentTheme: Theme;
  onThemeChange: (theme: Theme) => void;
  currentAiMode: AIMode;
  onAiModeChange: (mode: AIMode) => void;
  voiceSettings: { rate: number; pitch: number };
  onVoiceSettingsChange: (settings: { rate: number; pitch: number }) => void;
}

const AIPersonalitySelector: React.FC<{
  currentMode: AIMode;
  onModeChange: (mode: AIMode) => void;
}> = ({ currentMode, onModeChange }) => {
  const modes: AIMode[] = ['assistant', 'coding', 'gaming'];
  return (
    <div>
      <h2 className="text-xl font-bold font-orbitron text-[var(--text-primary)] mb-3">
        AI Personality
      </h2>
      <div className="flex gap-2 rounded-lg bg-[var(--bg-secondary)] p-1">
        {modes.map(mode => (
          <button
            key={mode}
            onClick={() => onModeChange(mode)}
            className={`w-full py-2 px-4 rounded-md text-sm font-semibold transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--bg-secondary)] focus:ring-[var(--accent-secondary)] ${
              currentMode === mode ? 'bg-[var(--accent-primary)] text-white' : 'hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)]'
            }`}
          >
            {mode.charAt(0).toUpperCase() + mode.slice(1)}
          </button>
        ))}
      </div>
    </div>
  );
};

const VoiceConfigurator: React.FC<{
  settings: { rate: number; pitch: number };
  onSettingsChange: (settings: { rate: number; pitch: number }) => void;
}> = ({ settings, onSettingsChange }) => {
    const voicePresets = [
        { name: 'Default', rate: 1.1, pitch: 1.0 },
        { name: 'Deep AI', rate: 0.9, pitch: 0.7 },
        { name: 'Robotic', rate: 1.0, pitch: 0.4 },
        { name: 'Cinematic', rate: 0.8, pitch: 1.2 },
    ];
    return (
    <div>
      <h2 className="text-xl font-bold font-orbitron text-[var(--text-primary)] mb-3">
        Voice Effects
      </h2>
      <div className="space-y-4 font-mono">
        <div className="flex items-center justify-between">
          <label htmlFor="rate" className="text-[var(--text-secondary)]">Rate</label>
          <input
            type="range" id="rate" min="0.5" max="2" step="0.1"
            value={settings.rate}
            onChange={e => onSettingsChange({ ...settings, rate: parseFloat(e.target.value) })}
            className="w-48 accent-[var(--accent-primary)]"
          />
          <span className="w-10 text-right">{settings.rate.toFixed(1)}</span>
        </div>
        <div className="flex items-center justify-between">
          <label htmlFor="pitch" className="text-[var(--text-secondary)]">Pitch</label>
          <input
            type="range" id="pitch" min="0" max="2" step="0.1"
            value={settings.pitch}
            onChange={e => onSettingsChange({ ...settings, pitch: parseFloat(e.target.value) })}
            className="w-48 accent-[var(--accent-primary)]"
          />
          <span className="w-10 text-right">{settings.pitch.toFixed(1)}</span>
        </div>
        <div className="pt-2 flex flex-wrap gap-2">
            {voicePresets.map(preset => (
                <button
                    key={preset.name}
                    onClick={() => onSettingsChange({ rate: preset.rate, pitch: preset.pitch })}
                    className="py-1 px-3 rounded-md text-xs font-semibold transition-colors duration-300 bg-[var(--bg-tertiary)] hover:bg-[var(--accent-secondary)]/50 text-[var(--text-secondary)] hover:text-white"
                >
                    {preset.name}
                </button>
            ))}
        </div>
      </div>
    </div>
  )
}

const SettingsView: React.FC<SettingsViewProps> = (props) => {
  return (
    <div className="w-full h-full flex flex-col gap-6 p-4 bg-[var(--bg-secondary)]/30 rounded-xl border border-[var(--border-primary)] overflow-y-auto">
      <h1 className="text-3xl font-orbitron text-[var(--accent-secondary)] border-b border-[var(--border-primary)] pb-3">
        Settings
      </h1>
      <ThemeSelector currentTheme={props.currentTheme} onThemeChange={props.onThemeChange} />
      <div className="border-t border-[var(--border-primary)]/50 my-2"></div>
      <AIPersonalitySelector currentMode={props.currentAiMode} onModeChange={props.onAiModeChange} />
      <div className="border-t border-[var(--border-primary)]/50 my-2"></div>
      <VoiceConfigurator settings={props.voiceSettings} onSettingsChange={props.onVoiceSettingsChange} />
    </div>
  );
};

export default SettingsView;
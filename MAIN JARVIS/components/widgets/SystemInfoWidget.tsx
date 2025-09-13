import React, { useState, useEffect } from 'react';
import { ClockIcon, WeatherIcon, WifiIcon, GlobeIcon } from '../icons/index.ts';
import { useWeather } from '../../hooks/useWeather.ts';

const SystemInfoWidget: React.FC = () => {
  const [time, setTime] = useState(new Date());
  const { weather, loading, error } = useWeather();

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const formattedDate = time.toLocaleDateString([], { day: '2-digit', month: '2-digit', year: 'numeric' });

  return (
    <div className="bg-[var(--bg-secondary)]/50 rounded-lg p-4 border border-[var(--border-primary)] font-mono">
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-2 text-[var(--accent-secondary)]">
            <ClockIcon className="w-5 h-5" />
            <span className="text-xs font-bold">SYSTEM TIME</span>
          </div>
          <p className="text-3xl font-bold text-[var(--text-primary)]">{formattedTime}</p>
          <p className="text-sm text-[var(--text-secondary)]">{formattedDate}</p>
        </div>
        <div className="text-right">
          <div className="flex items-center justify-end gap-2 text-[var(--accent-secondary)]">
            <span className="text-xs font-bold">WEATHER</span>
            <WeatherIcon className="w-5 h-5" />
          </div>
          {loading && <p className="text-sm text-[var(--text-secondary)]">Loading...</p>}
          {error && <p className="text-xs text-[var(--accent-danger)]">{error}</p>}
          {weather && (
            <>
              <p className="text-3xl font-bold text-[var(--text-primary)]">{weather.temperature}°F</p>
              <p className="text-sm text-[var(--text-secondary)] truncate" title={weather.condition}>{weather.condition}</p>
            </>
          )}
        </div>
      </div>
       <div className="border-t border-[var(--border-secondary)] mt-3 pt-2 flex justify-between items-center text-xs text-[var(--text-secondary)]">
            <div className="flex items-center gap-1.5">
                <GlobeIcon className="w-4 h-4 text-[var(--accent-primary)]" />
                <span className="truncate">{weather?.location || 'Locating...'}</span>
            </div>
             <div className="flex items-center gap-1.5">
                <WifiIcon className="w-4 h-4 text-[var(--accent-primary)]" />
                <span>2501i</span>
            </div>
        </div>
    </div>
  );
};

export default SystemInfoWidget;
import React, { useState, useEffect } from 'react';

// Define the structure of the Battery Manager API for TypeScript
interface BatteryManager extends EventTarget {
  charging: boolean;
  level: number;
}
declare global {
  interface Navigator {
    getBattery: () => Promise<BatteryManager>;
    connection?: {
      effectiveType: string;
    };
  }
}

const SystemInternalsWidget: React.FC = () => {
  const [battery, setBattery] = useState<BatteryManager | null>(null);
  const [networkType, setNetworkType] = useState('N/A');

  useEffect(() => {
    // Battery Status API
    if ('getBattery' in navigator) {
      navigator.getBattery().then(bm => {
        setBattery(bm);
        const updateBatteryStatus = () => setBattery({ ...bm });
        bm.addEventListener('chargingchange', updateBatteryStatus);
        bm.addEventListener('levelchange', updateBatteryStatus);
        return () => {
          bm.removeEventListener('chargingchange', updateBatteryStatus);
          bm.removeEventListener('levelchange', updateBatteryStatus);
        };
      });
    }

    // Network Information API
    if ('connection' in navigator && navigator.connection) {
      setNetworkType(navigator.connection.effectiveType.toUpperCase());
    }
  }, []);

  const batteryLevel = battery ? Math.round(battery.level * 100) : null;
  const isCharging = battery ? battery.charging : false;

  return (
    <div className="bg-[var(--bg-secondary)]/50 rounded-lg p-4 border border-[var(--border-primary)] font-mono text-xs">
      <h3 className="font-bold text-[var(--accent-secondary)] mb-2">SYSTEM INTERNALS</h3>
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-[var(--text-secondary)]">Battery:</span>
          {batteryLevel !== null ? (
            <span className={`font-semibold ${batteryLevel < 20 && !isCharging ? 'text-[var(--accent-danger)]' : 'text-[var(--text-primary)]'}`}>
              {batteryLevel}% {isCharging ? '(Charging)' : ''}
            </span>
          ) : (
            <span className="text-[var(--text-muted)]">Unavailable</span>
          )}
        </div>
        <div className="flex justify-between items-center">
          <span className="text-[var(--text-secondary)]">Network:</span>
          <span className="font-semibold text-[var(--text-primary)]">{networkType}</span>
        </div>
      </div>
    </div>
  );
};

export default SystemInternalsWidget;
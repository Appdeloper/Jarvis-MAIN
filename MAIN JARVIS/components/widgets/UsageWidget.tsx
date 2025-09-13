import React, { useState, useEffect } from 'react';
import { CpuIcon, MemoryIcon, ChipIcon, InfoIcon } from '../icons/index.ts';

const ProgressBar: React.FC<{ value: number }> = ({ value }) => (
  <div className="w-full bg-[var(--bg-tertiary)]/50 rounded-full h-1.5">
    <div
      className="bg-[var(--accent-primary)] h-1.5 rounded-full transition-all duration-500 ease-out"
      style={{ width: `${value}%` }}
    ></div>
  </div>
);

// Extend window.performance type for the non-standard memory property
interface PerformanceWithMemory extends Performance {
  memory?: {
    jsHeapSizeLimit: number;
    totalJSHeapSize: number;
    usedJSHeapSize: number;
  };
}

const UsageWidget: React.FC = () => {
  const [cpuUsage, setCpuUsage] = useState(25); // Simulated
  const [cpuCores, setCpuCores] = useState<number | string>('N/A');
  
  const [memoryInfo, setMemoryInfo] = useState<{ usage: number; total: string; used: string }>({
    usage: 0,
    total: 'N/A',
    used: 'N/A',
  });

  useEffect(() => {
    // Get static hardware info once
    if (navigator.hardwareConcurrency) {
      setCpuCores(navigator.hardwareConcurrency);
    }
    
    const deviceMemory = 'deviceMemory' in navigator ? `${(navigator as any).deviceMemory} GB` : 'N/A';

    // Update dynamic info periodically
    const interval = setInterval(() => {
      // Simulate CPU usage to represent a running system
      setCpuUsage(Math.floor(Math.random() * 30) + 5); 

      // Get real JS Heap Memory usage if available
      const performanceWithMemory = window.performance as PerformanceWithMemory;
      if (performanceWithMemory.memory) {
        const { usedJSHeapSize, totalJSHeapSize } = performanceWithMemory.memory;
        const usagePercent = totalJSHeapSize > 0 ? Math.round((usedJSHeapSize / totalJSHeapSize) * 100) : 0;
        const usedMB = (usedJSHeapSize / 1024 / 1024).toFixed(1);
        setMemoryInfo({
            usage: usagePercent,
            total: deviceMemory,
            used: `${usedMB} MB`
        });
      } else {
        // Fallback for browsers without performance.memory
         setMemoryInfo(prev => ({
            ...prev,
            usage: Math.floor(Math.random() * 20) + 10, // simulate if not available
            total: deviceMemory,
            used: 'Simulated'
        }));
      }
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-[var(--bg-secondary)]/50 rounded-lg p-4 border border-[var(--border-primary)] font-mono">
        <div className="flex flex-col gap-4">
            {/* CPU */}
            <div>
                <div className="flex items-center justify-between text-[var(--accent-secondary)] mb-1">
                    <div className="flex items-center gap-2">
                        <CpuIcon className="w-5 h-5" />
                        <span className="text-xs font-bold">CPU STATUS</span>
                    </div>
                    <div className="group relative">
                        <InfoIcon className="w-4 h-4 text-[var(--text-muted)] cursor-help" />
                        <div className="absolute bottom-full right-0 mb-2 w-48 p-2 bg-[var(--bg-tertiary)] text-xs rounded-md text-[var(--text-secondary)] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 border border-[var(--border-primary)]">
                            Real-time CPU load is restricted by browser security. This is a simulated value.
                        </div>
                    </div>
                </div>
                <div className="flex items-baseline gap-2">
                    <p className="text-2xl font-bold text-[var(--text-primary)]">{cpuUsage}%</p>
                    <p className="text-sm text-[var(--text-secondary)]">Load (Simulated)</p>
                </div>
                <p className="text-xs text-[var(--text-secondary)] mb-2">{cpuCores} Cores detected</p>
                <ProgressBar value={cpuUsage} />
            </div>

            {/* Memory */}
            <div>
                <div className="flex items-center gap-2 text-[var(--accent-secondary)] mb-1">
                    <MemoryIcon className="w-5 h-5" />
                    <span className="text-xs font-bold">MEMORY STATUS</span>
                </div>
                 <div className="flex items-baseline gap-2">
                    <p className="text-2xl font-bold text-[var(--text-primary)]">{memoryInfo.usage}%</p>
                    <p className="text-sm text-[var(--text-secondary)]">J.A.R.V.I.S. Process</p>
                </div>
                <p className="text-xs text-[var(--text-secondary)] mb-2">
                    {memoryInfo.used} used / Device RAM: {memoryInfo.total}
                </p>
                <ProgressBar value={memoryInfo.usage} />
            </div>

             {/* GPU */}
             <div>
                <div className="flex items-center justify-between text-[var(--accent-secondary)] mb-1">
                    <div className="flex items-center gap-2">
                        <ChipIcon className="w-5 h-5" />
                        <span className="text-xs font-bold">GPU STATUS</span>
                    </div>
                </div>
                <p className="text-lg font-bold text-[var(--text-muted)]">Monitoring N/A</p>
                <p className="text-xs text-[var(--text-muted)]">
                    Direct GPU access is unavailable in this environment.
                </p>
            </div>
        </div>
    </div>
  );
};

export default UsageWidget;
import React, { useState, useEffect, useRef } from 'react';
import { AIState } from '../../types.ts';

interface AudioVisualizerWidgetProps {
    aiState: AIState;
}

const AudioVisualizerWidget: React.FC<AudioVisualizerWidgetProps> = ({ aiState }) => {
  const [bars, setBars] = useState<number[]>(Array(24).fill(10));
  const isActive = aiState === AIState.LISTENING || aiState === AIState.SPEAKING;
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (isActive) {
      intervalRef.current = window.setInterval(() => {
        setBars(bars => bars.map(() => Math.random() * 80 + 10)); // height between 10% and 90%
      }, 150);
    } else {
        if(intervalRef.current) {
            clearInterval(intervalRef.current);
        }
        setBars(Array(24).fill(10));
    }

    return () => {
        if(intervalRef.current) {
            clearInterval(intervalRef.current);
        }
    };
  }, [isActive]);
  
  const getBarColorClass = (state: AIState) => {
    if (state === AIState.LISTENING) {
        return 'bg-[var(--accent-danger)]';
    }
    if (state === AIState.SPEAKING) {
        return 'bg-[var(--accent-tertiary)]';
    }
    return 'bg-[var(--bg-tertiary)]';
  }

  return (
    <div className="bg-[var(--bg-secondary)]/50 rounded-lg p-4 border border-[var(--border-primary)]">
        <div className="flex justify-between items-center mb-3">
            <h3 className="text-sm font-bold text-[var(--accent-secondary)] font-mono">AUDIO VISUALIZER</h3>
            <div className={`w-3 h-3 rounded-full transition-colors ${isActive ? 'bg-[var(--accent-success)] animate-pulse' : 'bg-[var(--text-muted)]'}`}></div>
        </div>
        <div className="flex items-end justify-between h-20">
            {bars.map((height, index) => (
            <div
                key={index}
                className={`w-1.5 rounded-full transition-all duration-150 ease-in-out ${getBarColorClass(aiState)}`}
                style={{ height: `${isActive ? height : 10}%` }}
            ></div>
            ))}
        </div>
        <p className="text-center text-xs text-[var(--text-muted)] mt-2 h-4">
            {isActive ? 'Processing audio input...' : 'Standby'}
        </p>
    </div>
  );
};

export default AudioVisualizerWidget;
import React from 'react';
import { AIState } from '../types.ts';
import { MicIcon } from './icons/index.ts';

interface JarvisOrbProps {
  state: AIState;
  onClick: () => void;
}

const JarvisOrb: React.FC<JarvisOrbProps> = ({ state, onClick }) => {
  const getStateClasses = () => {
    switch (state) {
      case AIState.LISTENING:
        return {
          core: 'scale-110 shadow-[0_0_60px_15px_rgba(var(--accent-danger),0.7)]',
          c1: 'animate-spin-slow scale-110',
          c2: 'animate-spin-reverse-medium scale-105',
          c3: 'animate-spin-fast',
          icon: 'text-[var(--accent-danger)]'
        };
      case AIState.THINKING:
        return {
          core: 'animate-pulse shadow-[0_0_60px_15px_rgba(var(--accent-primary-rgb),0.7)]',
          c1: 'animate-spin-fast',
          c2: 'animate-spin-reverse-fast',
          c3: 'animate-spin-medium',
          icon: 'text-[var(--accent-secondary)] animate-pulse'
        };
      case AIState.SPEAKING:
        return {
            core: 'shadow-[0_0_50px_10px_rgba(var(--accent-success),0.6)] animate-pulse',
            c1: 'scale-[1.02] animate-ping-slow',
            c2: 'scale-[1.01] animate-ping-medium',
            c3: 'scale-[1.03] animate-ping-fast',
            icon: 'text-[var(--accent-success)]'
        };
      case AIState.IDLE:
      default:
        return {
          core: 'shadow-[0_0_40px_10px_rgba(var(--accent-primary-rgb),0.5)]',
          c1: 'animate-spin-slow',
          c2: 'animate-spin-reverse-medium',
          c3: 'animate-spin-medium',
          icon: 'text-[var(--text-primary)]'
        };
    }
  };

  const stateClasses = getStateClasses();

  return (
    <div className="w-64 h-64 md:w-80 md:h-80 lg:w-96 lg:h-96 relative flex items-center justify-center cursor-pointer z-10" onClick={onClick} aria-label="Activate J.A.R.V.I.S.">
      <div className={`absolute w-full h-full rounded-full transition-all duration-500 ${stateClasses.c3}`}></div>
      <div className={`absolute w-[85%] h-[85%] rounded-full transition-all duration-500 ${stateClasses.c2}`}></div>
      <div className={`absolute w-[70%] h-[70%] rounded-full transition-all duration-500 ${stateClasses.c1}`}></div>
      <div className={`absolute w-1/2 h-1/2 bg-[var(--accent-primary)] rounded-full transition-all duration-500 flex items-center justify-center ${stateClasses.core}`}>
        <div className="w-full h-full rounded-full bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.3)_0,_rgba(0,0,0,0.2)_60%)]"></div>
        <MicIcon className={`absolute w-1/3 h-1/3 transition-colors duration-500 ${stateClasses.icon}`} />
      </div>
       <style>{`
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin-slow { animation: spin-slow 20s linear infinite; }

        @keyframes spin-medium { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin-medium { animation: spin-medium 15s linear infinite; }

        @keyframes spin-fast { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin-fast { animation: spin-fast 5s linear infinite; }

        @keyframes spin-reverse-medium { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
        .animate-spin-reverse-medium { animation: spin-reverse-medium 18s linear infinite; }

        @keyframes spin-reverse-fast { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
        .animate-spin-reverse-fast { animation: spin-reverse-fast 4s linear infinite; }

        @keyframes ping-slow { 0%, 100% { transform: scale(1); opacity: 0.7; } 50% { transform: scale(1.05); opacity: 1; } }
        .animate-ping-slow { animation: ping-slow 3s cubic-bezier(0, 0, 0.2, 1) infinite; }
        
        @keyframes ping-medium { 0%, 100% { transform: scale(1); opacity: 0.7; } 50% { transform: scale(1.08); opacity: 1; } }
        .animate-ping-medium { animation: ping-medium 2.5s cubic-bezier(0, 0, 0.2, 1) infinite; }

        @keyframes ping-fast { 0%, 100% { transform: scale(1); opacity: 0.7; } 50% { transform: scale(1.03); opacity: 1; } }
        .animate-ping-fast { animation: ping-fast 2s cubic-bezier(0, 0, 0.2, 1) infinite; }
      `}</style>
    </div>
  );
};

export default JarvisOrb;
import React from 'react';

const HudBackground: React.FC = () => {
  return (
    <div className="absolute inset-0 flex items-center justify-center opacity-40">
      <div className="w-[800px] h-[800px] relative animate-spin-slow">
        {/* Outer rings */}
        <div className="absolute inset-0 rounded-full border border-[var(--border-secondary)]/50"></div>
        <div className="absolute inset-[5%] rounded-full border border-[var(--border-secondary)]/30"></div>
        
        {/* Dashed ring */}
        <div className="absolute inset-[10%] rounded-full border-2 border-dashed border-[var(--accent-secondary)]/40"></div>
        
        {/* Inner solid rings */}
        <div className="absolute inset-[20%] rounded-full border border-[var(--accent-secondary)]/60"></div>
        <div className="absolute inset-[22%] rounded-full border-2 border-[var(--accent-primary)]/70"></div>
        
        {/* Decorative lines - could be more complex with SVGs */}
        <div className="absolute top-1/2 left-0 w-full h-px bg-[var(--border-primary)]"></div>
        <div className="absolute top-0 left-1/2 w-px h-full bg-[var(--border-primary)]"></div>
        <div className="absolute top-0 left-0 w-full h-full transform rotate-45">
          <div className="absolute top-1/2 left-0 w-full h-px bg-[var(--border-primary)]/70"></div>
          <div className="absolute top-0 left-1/2 w-px h-full bg-[var(--border-primary)]/70"></div>
        </div>
      </div>
    </div>
  );
};

export default HudBackground;
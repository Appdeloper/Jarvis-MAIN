
import React from 'react';

export const MuteIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    {...props}
  >
    <path d="M11 5a1 1 0 0 1 2 0v2.27l5.22 5.22A1 1 0 0 1 18 13v2a1 1 0 0 1-1.45.9L12 12.36 7.45 15.9A1 1 0 0 1 6 15v-2a1 1 0 0 1 .78-.97L11 9.27V5z" />
    <path d="M3.29 3.29a1 1 0 0 1 1.42 0l16 16a1 1 0 0 1-1.42 1.42l-16-16a1 1 0 0 1 0-1.42z" />
    <path d="M12 21a8 8 0 0 0 6.32-3.08l-1.42-1.42A6 6 0 0 1 12 19a6 6 0 0 1-5.66-4.08L4.92 13.5A8 8 0 0 0 12 21z" />
  </svg>
);

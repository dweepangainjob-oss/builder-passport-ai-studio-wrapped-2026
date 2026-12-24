import React from 'react';

/**
 * Hidden "invisible UV ink" easter-egg label that only fluoresces when global UV Torch is active.
 */
export const UvInkNote: React.FC<{
  active: boolean;
  children: React.ReactNode;
  tone?: 'cyan' | 'green' | 'violet';
  className?: string;
}> = ({ active, children, tone = 'cyan', className = '' }) => {
  const color =
    tone === 'green' ? '#42f59e' : tone === 'violet' ? '#c084fc' : '#38e4ff';
  const glow =
    tone === 'green'
      ? '0 0 10px rgba(66,245,158,0.85)'
      : tone === 'violet'
        ? '0 0 10px rgba(192,132,252,0.85)'
        : '0 0 10px rgba(56,228,255,0.85)';

  return (
    <span
      aria-hidden={!active}
      className={`pointer-events-none select-none font-mono text-[9.5px] sm:text-[10px] font-semibold tracking-[0.16em] uppercase transition-opacity duration-300 ${
        active ? 'opacity-100' : 'opacity-0'
      } ${className}`}
      style={{ color, textShadow: glow }}
    >
      {children}
    </span>
  );
};

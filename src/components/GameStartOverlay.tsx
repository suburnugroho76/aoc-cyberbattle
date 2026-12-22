import React, { useEffect } from 'react';

export function GameStartOverlay({
  visible,
  subtitle,
  onDone,
}: {
  visible: boolean;
  subtitle?: string;
  onDone: () => void;
}) {
  useEffect(() => {
    if (!visible) return;
    const t = window.setTimeout(onDone, 1300);
    return () => window.clearTimeout(t);
  }, [visible, onDone]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center overflow-hidden bg-[#120907]/72"
      aria-live="polite"
    >
      {/* Subtle rotating warm Olympic sunburst */}
      <div
        className="w-[900px] h-[900px] absolute rounded-full opacity-30 animate-rays"
        style={{
          background:
            'repeating-conic-gradient(from 0deg, rgba(242,207,120,0.4) 0deg 8deg, transparent 8deg 24deg)',
        }}
      />
      <div className="relative text-center animate-game-start px-6">
        <div className="w-40 mx-auto gold-rule mb-4" />
        <div className="font-display font-extrabold tracking-[0.14em] leading-none text-6xl sm:text-8xl gold-engraved-text">
          GAME
        </div>
        <div className="font-display font-extrabold tracking-[0.16em] leading-none text-5xl sm:text-7xl text-[#8ac3e8] drop-shadow-[0_4px_18px_rgba(0,0,0,0.75)] mt-1">
          START
        </div>
        {subtitle ? (
          <p className="mt-4 font-display text-sm sm:text-base tracking-[0.22em] text-[#f1e5cd] uppercase">
            {subtitle}
          </p>
        ) : null}
        <div className="w-40 mx-auto gold-rule mt-4" />
      </div>
    </div>
  );
}

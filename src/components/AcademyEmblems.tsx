import React from 'react';
import { getDistrictById, type EmblemKey } from '../data/districts';

function EmblemGlyph({ emblem }: { emblem: EmblemKey }) {
  switch (emblem) {
    case 'eagle':
      return (
        <path
          d="M12 4L9 8H5l3 3-1 5 5-2 5 2-1-5 3-3h-4l-3-4zm0 3.2l1.6 2.1h2l-1.5 1.5.5 2.4L12 12.2l-2.6 1 .5-2.4-1.5-1.5h2L12 7.2z"
          fill="currentColor"
        />
      );
    case 'rhino':
      return (
        <path
          d="M5 14c0-3 2.5-5 6-5h3l2-3 1 3 2 1.5-1.5 1.5L16 14v3h-2.5v-2.5H10V17H7.5v-2.5L5 14zm9.5-3.2a.8.8 0 100 1.6.8.8 0 000-1.6z"
          fill="currentColor"
        />
      );
    case 'deer':
      return (
        <path
          d="M9 4l1.5 3.5L8 9l2 .8L12 13l2-3.2 2-.8-2.5-1.5L15 4l-1.8 1.8-.4 1.2h-1.6l-.4-1.2L9 4zm1.5 10l-1 4h2l.5-2.5.5 2.5h2l-1-4h-3z"
          fill="currentColor"
        />
      );
    case 'porcupine':
      return (
        <path
          d="M12 5l1.2 3.2L16 6.2l-.7 3.2 3-.8-2.2 2.4 2.9 1-3 1 .8 2H7.2l.8-2-3-1 2.9-1-2.2-2.4 3 .8L8 6.2l2.8 2L12 5z"
          fill="currentColor"
        />
      );
    case 'peacock':
      return (
        <path
          d="M12 4a2 2 0 00-1.4 3.4l-4.2 1.2 2.1 2.6-3.1 2 3.8 1.4-1.4 3.2L12 15.6l4.2 2.2-1.4-3.2 3.8-1.4-3.1-2 2.1-2.6-4.2-1.2A2 2 0 0012 4z"
          fill="currentColor"
        />
      );
    case 'orangutan':
      return (
        <path
          d="M12 4a4.5 4.5 0 00-4.4 3.6c-.8.4-1.3 1.2-1.3 2.1 0 1.1.7 2 1.7 2.2.8 1.6 2.3 2.6 4 2.6s3.2-1 4-2.6c1-.2 1.7-1.1 1.7-2.2 0-.9-.5-1.7-1.3-2.1A4.5 4.5 0 0012 4zm-1.6 4.8a.7.7 0 110 1.4.7.7 0 010-1.4zm3.2 0a.7.7 0 110 1.4.7.7 0 010-1.4zM9 16l-2 3h2.5l1.5-2h2l1.5 2H17l-2-3H9z"
          fill="currentColor"
        />
      );
    case 'anoa':
      return (
        <path
          d="M6.5 4.5C7 7 8 8.5 9.5 9.2L9 13l3 4 3-4-.5-3.8c1.5-.7 2.5-2.2 3-4.7-1.7 1.2-2.8 2.1-3.8 2.6-.5-.2-1.1-.3-1.7-.3s-1.2.1-1.7.3C9.3 6.6 8.2 5.7 6.5 4.5z"
          fill="currentColor"
        />
      );
    case 'komodo':
      return (
        <path
          d="M4 13.5c2-1 4-2 6.5-2h3.8l3.7-2-1.5 3 2.5 1-3 .5-2.2 2H11l-1.5-1.8H7.2l-.7 1.8H4.5l.8-2.2L4 13.5z"
          fill="currentColor"
        />
      );
    case 'paradise':
      return (
        <path
          d="M15.5 4.5c-2.5 0-4.3 1.4-5.2 3.5l-5.3.5 3.6 2.5-2.1 4.2 4.3-1.9c.7 2.2 1.8 4 3.4 5.2-.4-2-.2-3.9.6-5.5l2.7-1.4-2.2-1.6c1-.8 1.8-2.1 2.2-3.6-.6.1-1.3.1-2 .1z"
          fill="currentColor"
        />
      );
    case 'elephant':
      return (
        <path
          d="M6 10c0-2.8 2.4-4.5 5.5-4.5 2.4 0 4.3 1.1 5.2 2.8l2.3 1.2-.8 2.3-1.4-.5c-.2 2-.9 3.7-1.9 5.2h-2c.8-1.3 1.2-2.6 1.2-4-1 .6-2.2.8-3.6.5V17H8.2v-3.8C6.9 12.6 6 11.4 6 10z"
          fill="currentColor"
        />
      );
    case 'bear':
      return (
        <path
          d="M8.2 5a1.8 1.8 0 100 3.6 1.8 1.8 0 000-3.6zm7.6 0a1.8 1.8 0 100 3.6 1.8 1.8 0 000-3.6zM12 6.8c-3.1 0-5.4 2.1-5.4 5 0 3.1 2.4 5.4 5.4 5.4s5.4-2.3 5.4-5.4c0-2.9-2.3-5-5.4-5zm0 6.2l1.2 1.2H10.8L12 13z"
          fill="currentColor"
        />
      );
    case 'tiger':
    default:
      return (
        <path
          d="M7.5 5.5L6 9.5l1.2 3.2L12 17.5l4.8-4.8L18 9.5l-1.5-4-2.8 1.5h-3.4L7.5 5.5zm2 4.3l1.3 1h-1.8l.5-1zm5 0l.5 1h-1.8l1.3-1zm-2.5 2.2l1.4 1.4-1.4.8-1.4-.8L12 12z"
          fill="currentColor"
        />
      );
  }
}

export function ChampionShieldEmblem({ className = 'w-24 h-24' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 168"
      className={className}
      aria-label="Lambang Academy of Champions"
      role="img"
    >
      <defs>
        <linearGradient id="aocGoldOuter" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f6d98a" />
          <stop offset="50%" stopColor="#c99530" />
          <stop offset="100%" stopColor="#7a5315" />
        </linearGradient>
        <linearGradient id="aocNavyInner" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e3f6b" />
          <stop offset="100%" stopColor="#0f2340" />
        </linearGradient>
        <linearGradient id="aocCrimsonRibbon" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a6242b" />
          <stop offset="100%" stopColor="#5d0f14" />
        </linearGradient>
      </defs>

      {/* Bottom Honor Ribbons */}
      <path d="M56 122 L46 162 L62 152 L72 162 L76 124 Z" fill="url(#aocCrimsonRibbon)" stroke="#d5a542" strokeWidth="1.5" />
      <path d="M104 122 L114 162 L98 152 L88 162 L84 124 Z" fill="#1b4d7e" stroke="#d5a542" strokeWidth="1.5" />
      <path d="M70 126 L70 165 L80 156 L90 165 L90 126 Z" fill="url(#aocGoldOuter)" stroke="#4a2e0b" strokeWidth="1.5" />

      {/* Octagonal Champion Medallion */}
      <polygon
        points="80,8 122,22 142,60 132,102 98,128 62,128 28,102 18,60 38,22"
        fill="url(#aocGoldOuter)"
        stroke="#4a2e0b"
        strokeWidth="3"
      />
      <polygon
        points="80,18 115,30 132,62 124,97 95,119 65,119 36,97 28,62 45,30"
        fill="#f1e5cd"
        stroke="#8d6218"
        strokeWidth="2"
      />
      <circle cx="80" cy="70" r="39" fill="url(#aocNavyInner)" stroke="#d5a542" strokeWidth="3" />
      <circle cx="80" cy="70" r="32" fill="none" stroke="#f4d687" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="3 3" />

      {/* Crossed Torches / Laurel & Crown Star */}
      <path d="M52 84 C52 60, 62 46, 80 40 C98 46, 108 60, 108 84" fill="none" stroke="#f4d687" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
      <polygon
        points="80,45 84.5,58 98,58 87,66.5 91.5,80 80,71.5 68.5,80 73,66.5 62,58 75.5,58"
        fill="url(#aocGoldOuter)"
        stroke="#4a2e0b"
        strokeWidth="1.2"
      />
      <text x="80" y="92" textAnchor="middle" fill="#f4d687" fontSize="6.6" fontFamily="Cinzel, Georgia, serif" fontWeight="700" letterSpacing="1">
        CHAMPION
      </text>
    </svg>
  );
}

export function DistrictBadge({
  districtId,
  size = 'md',
  tone = 'district',
  alias,
}: {
  districtId: string;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'gold' | 'sapphire' | 'crimson' | 'district';
  alias?: string;
}) {
  const d = getDistrictById(districtId);
  const dims =
    size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-14 h-14' : 'w-11 h-11';
  const palette =
    tone === 'sapphire'
      ? 'bg-[#173e67] border-[#d5a542] text-[#f5d88b]'
      : tone === 'crimson'
        ? 'bg-[#77171c] border-[#d5a542] text-[#f5d88b]'
        : tone === 'gold'
          ? 'bg-[#2c1911] border-[#d5a542] text-[#f2cf78]'
          : 'border-[#d5a542] text-[#f8df9b]';

  return (
    <div
      className={`${dims} ${palette} shrink-0 rounded-full border-2 flex items-center justify-center relative shadow-md`}
      style={tone === 'district' ? { backgroundColor: d.color } : undefined}
      title={`${d.name} · ${alias?.trim() || d.region}`}
    >
      <svg viewBox="0 0 24 24" className="w-[68%] h-[68%]" aria-hidden="true">
        <EmblemGlyph emblem={d.emblem} />
      </svg>
      <span className="absolute -bottom-1 px-1 rounded bg-[#1b0e0a] border border-[#d5a542]/70 text-[9px] font-display font-bold leading-none py-0.5 text-[#f4d687]">
        {d.roman}
      </span>
    </div>
  );
}

export function HangingPennant({
  districtId,
  className = '',
}: {
  districtId: string;
  className?: string;
}) {
  const d = getDistrictById(districtId);
  return (
    <div
      className={`pennant-banner w-16 h-28 flex flex-col items-center justify-start pt-4 px-1 border-x border-t border-[#d5a542]/55 ${className}`}
      title={`${d.name} · ${d.region} — ${d.slogan}`}
    >
      <div className="w-9 h-9 rounded-full border border-[#d5a542]/70 bg-[#4b0b0e]/70 flex items-center justify-center text-[#f4d687]">
        <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
          <EmblemGlyph emblem={d.emblem} />
        </svg>
      </div>
      <span className="font-display font-bold text-sm text-[#f4d687] mt-1.5 tracking-widest">
        {d.roman}
      </span>
    </div>
  );
}

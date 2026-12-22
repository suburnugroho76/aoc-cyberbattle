import React from 'react';
import {
  Swords,
  Users,
  Trophy,
  Map,
  BookOpen,
  BarChart3,
  Volume2,
  VolumeX,
  Maximize,
  HelpCircle,
  Sun,
  Moon,
  Shuffle,
  Info,
  Music,
} from 'lucide-react';
import type { ThemeMode } from '../utils/storage';
import { ChampionShieldEmblem, HangingPennant } from './AcademyEmblems';

export type ScreenId =
  | 'title'
  | 'setup'
  | 'solo'
  | 'arena'
  | 'result'
  | 'multiplayer'
  | 'board'
  | 'leaderboard'
  | 'bank';

export function TitleScreen({
  soundOn,
  musicOn,
  theme,
  onToggleSound,
  onToggleMusic,
  onToggleTheme,
  onToggleFullscreen,
  onOpenGuide,
  onOpenRandomizer,
  onOpenCredits,
  onQuickStart,
  onNavigate,
}: {
  soundOn: boolean;
  musicOn: boolean;
  theme: ThemeMode;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onToggleTheme: () => void;
  onToggleFullscreen: () => void;
  onOpenGuide: () => void;
  onOpenRandomizer: () => void;
  onOpenCredits: () => void;
  onQuickStart: () => void;
  onNavigate: (screen: ScreenId) => void;
}) {
  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-hidden">
      {/* Classical Temple Architectural Background Silhouette */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMax slice"
        className={`pointer-events-none fixed inset-0 w-full h-full z-0 ${
          theme === 'light' ? 'opacity-20' : 'opacity-30'
        }`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="templeLight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d5a542" stopOpacity={theme === 'light' ? '0.28' : '0.22'} />
            <stop offset="100%" stopColor="#1b0e0a" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points="560,0 880,0 1080,900 360,900" fill="url(#templeLight)" />
        <polygon
          points="720,165 1190,340 250,340"
          fill={theme === 'light' ? '#d4c1a0' : '#2c1911'}
          stroke="#d5a542"
          strokeOpacity="0.35"
          strokeWidth="2"
        />
        <rect
          x="230"
          y="340"
          width="980"
          height="32"
          fill={theme === 'light' ? '#c8b28d' : '#3a2016'}
          stroke="#d5a542"
          strokeOpacity="0.3"
        />
        {[310, 460, 610, 800, 950, 1100].map((x) => (
          <g key={x}>
            <rect
              x={x}
              y="372"
              width="44"
              height="528"
              fill={theme === 'light' ? '#dfd0b4' : '#24140e'}
              stroke="#d5a542"
              strokeOpacity="0.22"
            />
            <rect
              x={x - 6}
              y="372"
              width="56"
              height="16"
              fill={theme === 'light' ? '#c8b28d' : '#3a2016'}
            />
          </g>
        ))}
        <path
          d="M668 900V560a52 52 0 01104 0v340z"
          fill={theme === 'light' ? '#b89f76' : '#120906'}
          stroke="#d5a542"
          strokeOpacity="0.32"
          strokeWidth="2"
        />
      </svg>

      {/* Top Hanging Crimson District Pennants + Minimal Classroom Utilities */}
      <div className="relative z-10 max-w-[1360px] w-full mx-auto px-6 flex items-start justify-between">
        <div className="hidden md:flex items-start gap-5 pt-0">
          <HangingPennant districtId="d1" />
          <HangingPennant districtId="d3" className="mt-1" />
        </div>

        <div className="flex items-center gap-2 pt-4 mx-auto md:mx-0">
          <button
            type="button"
            onClick={onOpenGuide}
            className="h-10 px-3.5 rounded-lg bronze-plaque flex items-center gap-1.5 text-xs font-bold hover:border-[#f4d687] transition-colors whitespace-nowrap"
          >
            <HelpCircle className="w-4 h-4 text-[#9c6f19] dark:text-[#d5a542]" />
            Panduan
          </button>
          <button
            type="button"
            onClick={onOpenRandomizer}
            aria-label="Pengacak giliran siswa"
            title="Pengacak Giliran Siswa / Tim"
            className="w-10 h-10 rounded-lg bronze-plaque flex items-center justify-center hover:border-[#f4d687] transition-colors"
          >
            <Shuffle className="w-4 h-4 text-[#9c6f19] dark:text-[#d5a542]" />
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Aktifkan tema ruang terang IFP' : 'Aktifkan tema gelap arena'}
            title={theme === 'dark' ? 'Tema Ruang Terang (Proyektor/IFP)' : 'Tema Arena Gelap'}
            className="w-10 h-10 rounded-lg bronze-plaque flex items-center justify-center hover:border-[#f4d687] transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-[#d5a542]" /> : <Moon className="w-4 h-4 text-[#7e191e]" />}
          </button>
          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={musicOn && soundOn ? 'Matikan musik latar' : 'Nyalakan musik latar'}
            title={musicOn && soundOn ? 'Musik Latar: Aktif' : 'Musik Latar: Nonaktif'}
            className="w-10 h-10 rounded-lg bronze-plaque flex items-center justify-center hover:border-[#f4d687] transition-colors relative"
          >
            <Music
              className={`w-4 h-4 ${
                musicOn && soundOn
                  ? 'text-[#9c6f19] dark:text-[#d5a542]'
                  : 'text-[#8c735a] dark:text-[#7f6a54]'
              }`}
            />
            {(!musicOn || !soundOn) && (
              <span
                aria-hidden="true"
                className="w-5 h-[2px] bg-[#9e2228] rotate-[-45deg] rounded-full absolute"
              />
            )}
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundOn ? 'Matikan suara' : 'Nyalakan suara'}
            title={soundOn ? 'Semua Suara & Efek: Aktif' : 'Semua Suara & Efek: Mati'}
            className="w-10 h-10 rounded-lg bronze-plaque flex items-center justify-center hover:border-[#f4d687] transition-colors"
          >
            {soundOn ? <Volume2 className="w-4 h-4 text-[#9c6f19] dark:text-[#d5a542]" /> : <VolumeX className="w-4 h-4 text-[#9e2228]" />}
          </button>
          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label="Layar penuh untuk IFP"
            className="w-10 h-10 rounded-lg bronze-plaque hidden sm:flex items-center justify-center hover:border-[#f4d687] transition-colors"
          >
            <Maximize className="w-4 h-4 text-[#9c6f19] dark:text-[#d5a542]" />
          </button>
        </div>

        <div className="hidden md:flex items-start gap-5 pt-0">
          <HangingPennant districtId="d4" className="mt-1" />
          <HangingPennant districtId="d12" />
        </div>
      </div>

      {/* Main Monument Centerpiece */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-5 text-center">
        <div className="animate-float mb-3">
          <ChampionShieldEmblem className="w-28 h-28 sm:w-32 sm:h-32 drop-shadow-[0_14px_30px_rgba(0,0,0,0.45)]" />
        </div>

        <p className="font-display text-xs sm:text-sm tracking-[0.26em] text-[#7e191e] dark:text-[#e7c572] uppercase mb-2 font-bold">
          CyberBattle · Informatika Fase D / Bab 8
        </p>

        <h1 className="font-display font-extrabold gold-engraved-text tracking-[0.06em] leading-[1.08] text-balance text-4xl sm:text-6xl lg:text-[64px] max-w-4xl">
          Academy of Champions
        </h1>

        <div className="w-64 sm:w-96 max-w-full greek-divider my-4 opacity-90" />

        <p className="text-sm sm:text-base stage-muted max-w-2xl leading-relaxed mb-8 font-medium">
          Arena kuis kolaboratif kelas untuk layar sentuh IFP dan laptop. Dilengkapi Adu Cepat (Rapid Buzzer), Diskusi Serentak (Pair Duel), Multiplayer QR real-time, Klasemen 12 Distrik, serta 80 soal Bab 8 & fitur impor soal CSV lintas mapel.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3.5 mb-9">
          <button
            type="button"
            data-start="true"
            onClick={onQuickStart}
            className="px-8 py-3.5 rounded-lg bg-[#d5a542] hover:bg-[#e8be63] active:scale-[0.98] text-[#1c100a] font-display font-extrabold text-sm sm:text-base tracking-wider border border-[#f8e1a2] shadow-[0_8px_24px_rgba(213,165,66,0.3)] flex items-center gap-2.5 transition-all whitespace-nowrap"
          >
            <Swords className="w-5 h-5" />
            Mulai Arena Duel
          </button>

          <button
            type="button"
            onClick={() => onNavigate('multiplayer')}
            className="px-7 py-3.5 rounded-lg bg-[#7e191e] hover:bg-[#9b2228] active:scale-[0.98] text-[#fdf6e7] font-display font-bold text-sm sm:text-base tracking-wider border border-[#d5a542]/70 flex items-center gap-2.5 transition-all whitespace-nowrap"
          >
            <Users className="w-5 h-5 text-[#f4d687]" />
            Multiplayer Kelas
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 max-w-4xl w-full">
          {[
            { id: 'solo' as const, title: 'Solo Bracket', desc: 'Turnamen 3 babak vs AI', icon: Trophy },
            { id: 'board' as const, title: 'Papan 40 Pasang', desc: 'Subbab A, B & C otomatis', icon: Map },
            { id: 'leaderboard' as const, title: 'Klasemen Distrik', desc: 'Matriks skor 12 distrik', icon: BarChart3 },
            { id: 'bank' as const, title: 'Bank 80 Soal', desc: 'Audit, glosarium & impor CSV', icon: BookOpen },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="bronze-plaque rounded-xl p-3 sm:p-4 text-left hover:border-[#d5a542] hover:-translate-y-0.5 transition-all group min-w-0"
              >
                <div className="flex items-start sm:items-center gap-2 sm:gap-2.5 mb-1.5 min-w-0">
                  <Icon className="w-4 h-4 text-[#b38222] dark:text-[#d5a542] shrink-0 mt-0.5 sm:mt-0" />
                  <span className="font-display font-bold text-xs sm:text-sm leading-tight">
                    {item.title}
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs stage-muted leading-snug">{item.desc}</p>
              </button>
            );
          })}
        </div>
      </main>

      <footer className="relative z-10 py-4 px-6 flex flex-col items-center gap-2.5 text-center">
        <button
          type="button"
          onClick={onOpenCredits}
          className="bronze-plaque px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 hover:border-[#d5a542] hover:-translate-y-0.5 transition-all whitespace-nowrap"
        >
          <Info className="w-3.5 h-3.5 text-[#b38222] dark:text-[#d5a542]" />
          Kredit &amp; Referensi
        </button>
        <p className="text-[11px] sm:text-xs stage-muted tracking-wide">
          Enter Mulai Arena · A / L Buzzer IFP · 1–4 Pilih Jawaban · P / Esc Jeda
        </p>
      </footer>
    </div>
  );
}

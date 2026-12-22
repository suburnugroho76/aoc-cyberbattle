import React from 'react';
import { ArrowLeft, Lock, RotateCcw, Trophy } from 'lucide-react';
import { SOLO_STAGES } from '../game/rules';
import { DistrictBadge } from './AcademyEmblems';

export function SoloHubView({
  unlockedStage,
  onStartStage,
  onReset,
  onBack,
}: {
  unlockedStage: number;
  onStartStage: (stageIdx: number) => void;
  onReset: () => void;
  onBack: () => void;
}) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 animate-enter">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold text-[#7e191e] dark:text-[#e7c572] tracking-wide mb-1">
            Turnamen Solo · 3 Babak Penantang
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold gold-engraved-text">
            Solo Academy Bracket
          </h2>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onReset}
            className="px-4 py-2 rounded-lg bronze-plaque text-xs font-semibold hover:border-[#d5a542] flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#9c6f19] dark:text-[#d5a542]" />
            Reset Bracket
          </button>
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 rounded-lg bronze-plaque text-sm font-semibold hover:border-[#d5a542] flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Beranda
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {SOLO_STAGES.map((stage, i) => {
          const cleared = i < unlockedStage;
          const active = i === unlockedStage;
          const locked = i > unlockedStage;
          return (
            <div
              key={stage.id}
              className={`rounded-xl p-6 flex flex-col justify-between transition-all ${
                active
                  ? 'parchment-surface ring-2 ring-[#d5a542]'
                  : cleared
                    ? 'parchment-surface opacity-95'
                    : 'bronze-plaque'
              }`}
            >
              <div className="flex-1">
                <div className="flex items-start justify-between gap-2 mb-4 min-h-[2rem]">
                  <span
                    className={`font-display text-xs font-bold tracking-wider uppercase leading-snug ${
                      locked ? 'text-[#5c4333] dark:text-[#cbb89a]' : 'text-[#7e191e]'
                    }`}
                  >
                    Babak {i + 1} · {stage.title}
                  </span>
                  <span
                    className={`text-xs font-semibold shrink-0 ${
                      cleared
                        ? 'text-emerald-800'
                        : active
                          ? 'text-[#7e191e]'
                          : 'text-[#6e5640] dark:text-[#a8947b]'
                    }`}
                  >
                    {cleared ? 'Lulus' : active ? 'Siap' : 'Terkunci'}
                  </span>
                </div>

                <div className="flex items-center gap-3.5 mb-5">
                  <DistrictBadge
                    districtId={stage.districtId}
                    size="lg"
                    tone={i === 2 ? 'crimson' : i === 1 ? 'gold' : 'sapphire'}
                  />
                  <div className="min-w-0">
                    <h3
                      className={`font-display text-lg font-bold leading-tight ${
                        locked ? 'text-[#24150e] dark:text-[#f1e5cd]' : 'text-[#24150e]'
                      }`}
                    >
                      {stage.name}
                    </h3>
                    <p
                      className={`text-xs mt-1 tabular-nums ${
                        locked ? 'text-[#5c4333] dark:text-[#cbb89a]' : 'text-[#5c4333]'
                      }`}
                    >
                      Akurasi AI {Math.round(stage.acc * 100)}% · {stage.count} Soal · {stage.timer}d
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={locked}
                onClick={() => onStartStage(i)}
                className={`mt-auto w-full py-3 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-colors ${
                  cleared
                    ? 'bg-[#194572] hover:bg-[#22588f] text-[#fdf7ec]'
                    : active
                      ? 'bg-[#7e191e] hover:bg-[#992228] text-[#fdf7ec] border border-[#d5a542]'
                      : 'bg-[#d8cbb2] dark:bg-[#2c1911] text-[#5c4333] dark:text-[#a8947b] border border-[#b79d72]/60 dark:border-[#d5a542]/20 cursor-not-allowed'
                }`}
              >
                {locked ? (
                  <>
                    <Lock className="w-4 h-4" />
                    Terkunci
                  </>
                ) : cleared ? (
                  <>
                    <Trophy className="w-4 h-4 text-[#f4d687]" />
                    Tanding Ulang
                  </>
                ) : (
                  'Lawan Sekarang'
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

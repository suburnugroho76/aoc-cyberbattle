import React from 'react';
import { Award, Download, MessageSquare, RotateCcw, Home, ShieldCheck, RefreshCw } from 'lucide-react';
import { PARENT_TIPS } from '../data/glossary';
import { calcPureAccuracy, getPredikat, type TeamState } from '../game/rules';
import { ChampionShieldEmblem, DistrictBadge } from './AcademyEmblems';

export function ResultPodiumView({
  title,
  teamA,
  teamB,
  districtAliases,
  primaryLabel,
  onPrimaryAction,
  onExportCsv,
  onOpenPortfolio,
  onRetryWrong,
  wrongCount = 0,
  onOpenDebat,
  onHome,
  isSolo = false,
  isRemedial = false,
}: {
  title: string;
  teamA: TeamState;
  teamB: TeamState;
  districtAliases: Record<string, string>;
  primaryLabel: string;
  onPrimaryAction: () => void;
  onExportCsv: () => void;
  onOpenPortfolio: () => void;
  onRetryWrong?: () => void;
  wrongCount?: number;
  onOpenDebat: () => void;
  onHome: () => void;
  isSolo?: boolean;
  isRemedial?: boolean;
}) {
  const rows = [
    { team: teamA, acc: calcPureAccuracy(teamA.pureCorrect, teamA.pureTotal) },
    { team: teamB, acc: calcPureAccuracy(teamB.pureCorrect, teamB.pureTotal) },
  ].sort((a, b) => b.team.scoreAoc - a.team.scoreAoc || b.acc - a.acc);

  const first = rows[0];
  const second = rows[1];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 animate-enter space-y-5">
      <div className="parchment-surface rounded-2xl p-6 sm:p-10 text-center">
        <div className="flex justify-center mb-2">
          <ChampionShieldEmblem className="w-20 h-20 sm:w-24 sm:h-24" />
        </div>
        <p className="font-display text-xs tracking-[0.22em] text-[#7e191e] uppercase mb-1 font-bold">
          {isRemedial ? 'Hasil Remedial Terfokus' : 'Podium Juara · Laporan Skor Ganda'}
        </p>
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#24150e] mb-6 text-balance">
          {title}
        </h2>

        {isRemedial ? (
          <div className="max-w-xl mx-auto mb-7 rounded-2xl bg-[#fbf5e8] border-2 border-[#d5a542] p-6 text-center space-y-3">
            {(() => {
              const acc = calcPureAccuracy(teamA.pureCorrect, teamA.pureTotal);
              const pred = getPredikat(acc);
              const tuntas = acc >= 70;
              return (
                <>
                  <div className="flex justify-center">
                    <DistrictBadge districtId={teamA.districtId} size="lg" tone="district" alias={districtAliases[teamA.districtId]} />
                  </div>
                  <div className="font-display font-bold text-lg text-[#24150e]">{teamA.name}</div>
                  <div className="grid grid-cols-3 gap-3 pt-2">
                    <div className="rounded-xl bg-[#7e191e] text-[#fdf6e7] p-3">
                      <div className="text-[10px] font-bold tracking-wider text-[#e8d8b7] uppercase">Benar / Soal</div>
                      <div className="font-mono text-2xl font-extrabold text-[#f4d687] tabular-nums">{teamA.pureCorrect}/{teamA.pureTotal}</div>
                    </div>
                    <div className="rounded-xl bg-white border border-[#c8b28d] p-3">
                      <div className="text-[10px] font-bold tracking-wider text-[#5c4333] uppercase">Akurasi</div>
                      <div className={`font-mono text-2xl font-extrabold tabular-nums ${tuntas ? 'text-emerald-700' : 'text-[#7e191e]'}`}>{acc}%</div>
                    </div>
                    <div className="rounded-xl bg-white border border-[#c8b28d] p-3">
                      <div className="text-[10px] font-bold tracking-wider text-[#5c4333] uppercase">Status KKTP</div>
                      <div className={`font-display text-sm font-extrabold pt-1.5 ${tuntas ? 'text-emerald-800' : 'text-[#7e191e]'}`}>{pred.short} · {tuntas ? 'Tuntas' : 'Ulangi'}</div>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        ) : (
          <>
            {/* Stepped Classical Podium */}
            <div className="grid grid-cols-2 gap-4 items-end max-w-lg mx-auto mb-7">
              {/* #2 Silver Step */}
              <div className="rounded-t-xl bg-gradient-to-b from-[#d8d3c8] to-[#a9a091] border border-[#786e60]/60 p-4 pt-5 flex flex-col items-center">
                <DistrictBadge districtId={second.team.districtId} size="md" tone="district" alias={districtAliases[second.team.districtId]} />
                <div className="font-display font-bold text-xs text-[#2e261f] mt-2">JUARA 2</div>
                <div className="font-bold text-sm text-[#24150e] truncate max-w-full">{second.team.name}</div>
                <div className="font-mono font-extrabold text-lg text-[#4a3123] tabular-nums mt-0.5">
                  {Math.round(second.team.scoreAoc)}
                </div>
              </div>

              {/* #1 Gold Step */}
              <div className="rounded-t-xl bg-gradient-to-b from-[#f4d687] to-[#be8a24] border-2 border-[#7e191e]/55 p-4 pt-6 pb-8 flex flex-col items-center shadow-lg">
                <DistrictBadge districtId={first.team.districtId} size="lg" tone="district" alias={districtAliases[first.team.districtId]} />
                <div className="font-display font-extrabold text-xs text-[#7e191e] mt-2 tracking-wider">JUARA 1</div>
                <div className="font-bold text-base text-[#1c100a] truncate max-w-full">{first.team.name}</div>
                <div className="font-mono font-extrabold text-2xl text-[#5e1115] tabular-nums mt-0.5">
                  {Math.round(first.team.scoreAoc)}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#9c7424]/45 bg-[#fbf5e8] mb-7 text-left">
              <table className="w-full text-sm">
                <thead className="bg-[#4a1417] text-[#f4d687] font-display text-xs uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-4">Distrik / Tim</th>
                    <th className="py-3.5 px-4 text-center">Skor AOC</th>
                    <th className="py-3.5 px-4 text-center">Benar / Jawab</th>
                    <th className="py-3.5 px-4 text-center">Akurasi %</th>
                    <th className="py-3.5 px-4 text-center">Predikat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d8c4a0] font-mono tabular-nums text-[#24150e]">
                  {rows.map(({ team, acc }, idx) => {
                    const pred = getPredikat(acc);
                    const predColor =
                      pred.tone === 'emerald'
                        ? 'text-emerald-800'
                        : pred.tone === 'sapphire'
                          ? 'text-[#194572]'
                          : pred.tone === 'amber'
                            ? 'text-amber-800'
                            : 'text-[#7e191e]';
                    return (
                      <tr key={`${team.districtId}-${idx}`}>
                        <td className="py-4 px-4 font-sans font-bold">
                          <div className="flex items-center gap-3">
                            <DistrictBadge districtId={team.districtId} size="sm" tone="district" alias={districtAliases[team.districtId]} />
                            <span>{team.name}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-center font-extrabold text-lg text-[#7e191e]">
                          {Math.round(team.scoreAoc)}
                        </td>
                        <td className="py-4 px-4 text-center text-[#4a3123]">
                          {team.pureCorrect} / {team.pureTotal}
                        </td>
                        <td className="py-4 px-4 text-center font-bold text-lg text-emerald-800">
                          {acc}%
                        </td>
                        <td className={`py-4 px-4 text-center font-sans text-xs font-bold ${predColor}`}>
                          {pred.label}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            data-start="true"
            onClick={onPrimaryAction}
            className="px-6 py-3 rounded-lg bg-[#7e191e] hover:bg-[#992228] text-[#fdf6e7] font-bold text-sm border border-[#d5a542] flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            {primaryLabel}
          </button>
          {wrongCount > 0 && onRetryWrong && (
            <button
              type="button"
              onClick={onRetryWrong}
              className="px-6 py-3 rounded-lg bg-[#d5a542] hover:bg-[#e5b856] text-[#1c100a] font-bold text-sm border border-[#7e191e]/40 flex items-center gap-2 transition-colors whitespace-nowrap shadow-sm"
            >
              <RefreshCw className="w-4 h-4" />
              Latih Ulang {wrongCount} Soal Salah
            </button>
          )}
          <button
            type="button"
            onClick={onOpenPortfolio}
            className="px-6 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-[#fdf6e7] font-bold text-sm border border-[#d5a542] flex items-center gap-2 transition-colors whitespace-nowrap shadow-sm"
          >
            <Award className="w-4 h-4 text-[#f4d687]" />
            {isSolo ? 'Unduh Portofolio' : 'Portofolio Siswa'}
          </button>
          <button
            type="button"
            onClick={onExportCsv}
            className="px-5 py-3 rounded-lg bg-[#194572] hover:bg-[#22588f] text-[#fdf6e7] font-bold text-sm flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            Ekspor CSV Guru
          </button>
          <button
            type="button"
            onClick={onOpenDebat}
            className="px-5 py-3 rounded-lg bg-[#e2cfa9] hover:bg-[#d5bf94] text-[#24150e] font-bold text-sm border border-[#9c7424]/45 flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <MessageSquare className="w-4 h-4" />
            Debat Etika Mini
          </button>
          <button
            type="button"
            onClick={onHome}
            className="px-5 py-3 rounded-lg bg-transparent hover:bg-[#e2cfa9] text-[#5c4333] hover:text-[#24150e] font-bold text-sm flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <Home className="w-4 h-4" />
            Beranda
          </button>
        </div>
      </div>

      {/* Parent Digital Safety Takeaway Card */}
      <div className="parchment-surface rounded-xl p-5 flex flex-col sm:flex-row gap-4 items-start">
        <div className="w-10 h-10 rounded-lg bg-emerald-800 text-[#fdf6e7] flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-display font-bold text-sm text-[#24150e] mb-1">
            Ringkasan Aman Digital untuk Dibagikan ke Wali Murid
          </h3>
          <ul className="list-disc pl-4 text-xs text-[#3b2517] space-y-1">
            {PARENT_TIPS.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

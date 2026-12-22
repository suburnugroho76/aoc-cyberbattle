import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Eye, EyeOff, RotateCcw, Swords, X } from 'lucide-react';
import { QUESTIONS, type QuestionPair } from '../data/questions';
import { buildAllPairs } from '../game/rules';

export function StageBoardView({
  playedPairs,
  onTogglePlayed,
  onResetPlayed,
  onLaunchPair,
  onBack,
}: {
  playedPairs: number[];
  onTogglePlayed: (pairId: number) => void;
  onResetPlayed: () => void;
  onLaunchPair: (pair: QuestionPair) => void;
  onBack: () => void;
}) {
  const [activePairId, setActivePairId] = useState<number | null>(null);
  const [tab, setTab] = useState<'BOTH' | 'A' | 'B'>('BOTH');
  const [showAns, setShowAns] = useState(false);

  const allPairs = buildAllPairs(QUESTIONS);
  const pairsA = allPairs.filter((p) => p.pairId <= 30);
  const pairsBC = allPairs.filter((p) => p.pairId > 30);
  const selected = activePairId ? allPairs.find((p) => p.pairId === activePairId) ?? null : null;

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePairId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  const openPair = (pairId: number) => {
    setActivePairId(pairId);
    setTab('BOTH');
    setShowAns(false);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8 animate-enter">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold text-[#7e191e] dark:text-[#e7c572] tracking-wide mb-1">
            Peta Subtopik Bab 8 · {playedPairs.length} dari 40 Pasang Selesai
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold gold-engraved-text">
            Papan 40 Pasang
          </h2>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onResetPlayed}
            className="px-4 py-2 rounded-lg bronze-plaque text-xs font-semibold hover:border-[#d5a542] flex items-center gap-1.5 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#9c6f19] dark:text-[#d5a542]" />
            Reset Status
          </button>
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 rounded-lg bronze-plaque text-sm font-semibold hover:border-[#d5a542] flex items-center gap-2 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Beranda
          </button>
        </div>
      </div>

      {/* Subbab A */}
      <div className="mb-8">
        <h3 className="font-display text-sm font-bold text-[#7e191e] dark:text-[#f4d687] tracking-wider uppercase mb-3">
          Subbab A — Keamanan Data dan Ancamannya (Pasangan 1–30)
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-3">
          {pairsA.map((p) => {
            const done = playedPairs.includes(p.pairId);
            const hasRev = Boolean(p.qA.revised || p.qB.revised);
            return (
              <button
                key={p.pairId}
                type="button"
                onClick={() => openPair(p.pairId)}
                className={`rounded-xl p-3.5 text-left transition-all hover:-translate-y-0.5 ${
                  done
                    ? 'bg-[#1c3328] border border-emerald-500/55 text-[#eaf6ef]'
                    : 'parchment-surface hover:ring-2 hover:ring-[#d5a542]'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1.5 font-mono text-xs tabular-nums">
                  <span className={`font-bold ${done ? 'text-emerald-300' : 'text-[#7e191e]'}`}>
                    P#{p.pairId}
                  </span>
                  <span className={`text-[11px] font-sans font-semibold ${done ? 'text-emerald-200' : hasRev ? 'text-[#194572]' : 'text-[#6c5240]'}`}>
                    {done ? 'Selesai' : hasRev ? 'Revisi' : 'Siap'}
                  </span>
                </div>
                <div className={`text-xs font-bold leading-snug line-clamp-2 mb-2 ${done ? 'text-[#f1f9f4]' : 'text-[#24150e]'}`}>
                  {p.qA.subtopik}
                </div>
                <div className={`text-[11px] font-mono tabular-nums ${done ? 'text-emerald-200/80' : 'text-[#5c4333]'}`}>
                  A#{p.qA.id} · B#{p.qB.id}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Subbab B & C */}
      <div>
        <h3 className="font-display text-sm font-bold text-[#7e191e] dark:text-[#f4d687] tracking-wider uppercase mb-3">
          Subbab B & C — Perkakas Proteksi, Autentikasi dan Cookie (Pasangan 31–40)
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {pairsBC.map((p) => {
            const done = playedPairs.includes(p.pairId);
            return (
              <button
                key={p.pairId}
                type="button"
                onClick={() => openPair(p.pairId)}
                className={`rounded-xl p-3.5 text-left transition-all hover:-translate-y-0.5 ${
                  done
                    ? 'bg-[#1c3328] border border-emerald-500/55 text-[#eaf6ef]'
                    : 'bg-[#f4e7cb] border-2 border-[#d5a542]/75 text-[#24150e] shadow-md hover:ring-2 hover:ring-[#f4d687]'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1.5 font-mono text-xs tabular-nums">
                  <span className={`font-bold ${done ? 'text-emerald-300' : 'text-[#7e191e]'}`}>
                    P#{p.pairId}
                  </span>
                  <span className={`text-[11px] font-sans font-semibold ${done ? 'text-emerald-200' : 'text-[#9c7424]'}`}>
                    {done ? 'Selesai' : 'Baru'}
                  </span>
                </div>
                <div className={`text-xs font-bold leading-snug line-clamp-2 mb-2 ${done ? 'text-[#f1f9f4]' : 'text-[#24150e]'}`}>
                  {p.qA.subtopik}
                </div>
                <div className={`text-[11px] font-mono tabular-nums ${done ? 'text-emerald-200/80' : 'text-[#5c4333]'}`}>
                  A#{p.qA.id} · B#{p.qB.id}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Pair Inspection Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="qp-modal-title"
          onClick={() => setActivePairId(null)}
        >
          <div
            className="parchment-surface rounded-2xl max-w-5xl w-full p-5 sm:p-6 max-h-[90vh] flex flex-col overflow-hidden animate-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#c8b28d] mb-4 shrink-0">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#7e191e] mb-1">
                  Pasangan #{selected.pairId} · Subbab {selected.qA.subbab}
                  {selected.qA.revised || selected.qB.revised ? ' · Revisi v2.0' : selected.qA.isNew ? ' · Ekspansi Baru' : ''}
                </p>
                <h3 id="qp-modal-title" className="font-display text-lg sm:text-2xl font-bold text-[#24150e] leading-snug">
                  {selected.qA.subtopik}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActivePairId(null)}
                aria-label="Tutup inspeksi pasangan"
                className="p-2 -mr-1 -mt-1 shrink-0 rounded-lg text-[#5c4333] hover:text-[#24150e] hover:bg-[#d8c4a0]/50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 mb-4 shrink-0">
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#dfd0b1]">
                {(['BOTH', 'A', 'B'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap ${
                      tab === t
                        ? 'bg-[#7e191e] text-[#fdf6e7]'
                        : 'text-[#4a3123] hover:text-[#24150e]'
                    }`}
                  >
                    {t === 'BOTH' ? 'Berdampingan' : `Paket ${t}`}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowAns((s) => !s)}
                className="px-3.5 py-2 rounded-lg bg-[#194572] hover:bg-[#22588f] text-[#fdf6e7] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
              >
                {showAns ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showAns ? 'Sembunyikan Kunci' : 'Tampilkan Kunci'}
              </button>
            </div>

            <div className={`grid grid-cols-1 ${tab === 'BOTH' ? 'md:grid-cols-2' : ''} gap-4 mb-4 overflow-y-auto pr-1 min-h-0`}>
              {(tab === 'A' ? [selected.qA] : tab === 'B' ? [selected.qB] : [selected.qA, selected.qB]).map((q) => (
                <div
                  key={q.id}
                  className="rounded-xl p-4 bg-[#fbf5e8] border border-[#c8b28d] space-y-2.5"
                >
                  <div className="text-xs font-semibold text-[#5c4333]">
                    <span className={q.paket === 'A' ? 'text-[#194572] font-bold' : 'text-[#7e191e] font-bold'}>
                      Paket {q.paket} · #{q.id}
                    </span>{' '}
                    · {q.type === 'ringkas' ? 'Ringkas (Buzzer)' : 'Studi Kasus (Pair Duel)'}
                  </div>
                  {q.revised && (
                    <div className="text-xs text-emerald-900 bg-emerald-100/80 border border-emerald-700/25 rounded-lg p-2.5">
                      <strong>Revisi v2.0:</strong> {q.revised}
                    </div>
                  )}
                  <p className="text-sm font-bold text-[#24150e] leading-relaxed">{q.q}</p>
                  <ul className="space-y-1 text-xs text-[#3b2517] pl-4 list-disc">
                    {q.options.map((opt, idx) => (
                      <li
                        key={idx}
                        className={showAns && idx === q.ans ? 'text-emerald-800 font-bold' : ''}
                      >
                        {opt}
                      </li>
                    ))}
                  </ul>
                  {showAns && (
                    <div className="pt-2.5 border-t border-[#d8c4a0] text-xs text-[#3b2517] leading-relaxed">
                      <strong className="text-emerald-800">Kunci:</strong> {q.options[q.ans]}
                      <br />
                      {q.exp}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#c8b28d] shrink-0">
              <button
                type="button"
                onClick={() => {
                  setActivePairId(null);
                  onLaunchPair(selected);
                }}
                className="px-5 py-2.5 rounded-lg bg-[#7e191e] hover:bg-[#992228] text-[#fdf6e7] text-sm font-bold flex items-center gap-2 whitespace-nowrap"
              >
                <Swords className="w-4 h-4 text-[#f4d687]" />
                Mainkan Pasangan Ini di Arena
              </button>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onTogglePlayed(selected.pairId)}
                  className="px-4 py-2.5 rounded-lg bg-[#194572] hover:bg-[#22588f] text-[#fdf6e7] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Check className="w-4 h-4" />
                  {playedPairs.includes(selected.pairId) ? 'Tandai Belum Selesai' : 'Tandai Selesai'}
                </button>
                <button
                  type="button"
                  onClick={() => setActivePairId(null)}
                  className="px-4 py-2.5 rounded-lg bg-[#e2cfa9] hover:bg-[#d5bf94] text-[#24150e] text-xs font-bold whitespace-nowrap"
                >
                  Kembali
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

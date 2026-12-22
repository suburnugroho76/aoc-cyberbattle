import React, { useMemo, useState } from 'react';
import { ArrowLeft, Trash2, Trophy, Pencil, Check } from 'lucide-react';
import { DISTRICTS, getDistrictById, getDistrictDisplayLabel } from '../data/districts';
import type { DistrictMatchRecord, HofEntry } from '../utils/storage';
import { DistrictBadge, HangingPennant } from './AcademyEmblems';

export function LeaderboardView({
  hof,
  ledger,
  districtAliases,
  onSaveAliases,
  onClearHof,
  onBack,
}: {
  hof: HofEntry[];
  ledger: DistrictMatchRecord[];
  districtAliases: Record<string, string>;
  onSaveAliases: (aliases: Record<string, string>) => void;
  onClearHof: () => void;
  onBack: () => void;
}) {
  const [tab, setTab] = useState<'districts' | 'hof'>('districts');
  const [editingAliases, setEditingAliases] = useState(false);
  const [draftAliases, setDraftAliases] = useState<Record<string, string>>(districtAliases);

  // Aggregate ALL participating districts from District Ledger (both winners & non-winners!)
  const districtRows = useMemo(() => {
    const map = new Map<
      string,
      {
        districtId: string;
        sessions: number[];
        totalScore: number;
        accSum: number;
        accCount: number;
      }
    >();
    DISTRICTS.forEach((d) => {
      map.set(d.id, { districtId: d.id, sessions: [], totalScore: 0, accSum: 0, accCount: 0 });
    });

    const source = ledger.length > 0 ? [...ledger].reverse() : [...hof].reverse();
    source.forEach((entry) => {
      const target = map.get(entry.districtId) ?? map.get('d1')!;
      target.sessions.push(entry.score);
      target.totalScore += entry.score;
      target.accSum += entry.acc;
      target.accCount += 1;
    });

    return Array.from(map.values()).sort((a, b) => {
      if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
      const accA = a.accCount ? a.accSum / a.accCount : 0;
      const accB = b.accCount ? b.accSum / b.accCount : 0;
      return accB - accA;
    });
  }, [ledger, hof]);

  const leftCol = districtRows.slice(0, 6);
  const rightCol = districtRows.slice(6, 12);

  const openAliasEditor = () => {
    setDraftAliases(districtAliases);
    setEditingAliases(true);
  };

  const commitAliases = () => {
    onSaveAliases(draftAliases);
    setEditingAliases(false);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8 animate-enter">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="hidden lg:block -mt-8">
          <HangingPennant districtId="d1" className="w-14 h-24 pt-3" />
        </div>
        <div className="text-center flex-1">
          <p className="font-display text-xs tracking-[0.26em] text-[#7e191e] dark:text-[#e7c572] uppercase mb-1 font-bold">
            Champions Battle · Papan Klasemen Resmi
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold gold-engraved-text">
            Klasemen 12 Distrik
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bronze-plaque">
              <button
                type="button"
                onClick={() => setTab('districts')}
                className={`px-4 py-2 rounded-md text-xs font-bold transition-colors whitespace-nowrap ${
                  tab === 'districts' ? 'bg-[#d5a542] text-[#1c100a]' : 'hover:opacity-80'
                }`}
              >
                Matriks Distrik
              </button>
              <button
                type="button"
                onClick={() => setTab('hof')}
                className={`px-4 py-2 rounded-md text-xs font-bold transition-colors whitespace-nowrap ${
                  tab === 'hof' ? 'bg-[#d5a542] text-[#1c100a]' : 'hover:opacity-80'
                }`}
              >
                Hall of Fame ({hof.length})
              </button>
            </div>
            <button
              type="button"
              onClick={openAliasEditor}
              className="px-3.5 py-2.5 rounded-lg bronze-plaque text-xs font-semibold hover:border-[#d5a542] flex items-center gap-1.5 whitespace-nowrap"
            >
              <Pencil className="w-3.5 h-3.5 text-[#9c6f19] dark:text-[#d5a542]" />
              Ubah Nama Distrik
            </button>
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2.5 rounded-lg bronze-plaque text-xs font-semibold hover:border-[#d5a542] flex items-center gap-1.5 whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              Beranda
            </button>
          </div>
        </div>
        <div className="hidden lg:block -mt-8">
          <HangingPennant districtId="d12" className="w-14 h-24 pt-3" />
        </div>
      </div>

      {editingAliases && (
        <div className="parchment-surface rounded-2xl p-5 mb-6 animate-enter">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="font-display text-base font-bold text-[#24150e]">
                Sesuaikan Nama Distrik (Contoh: Kelas IX-A, Kelompok 1)
              </h3>
              <p className="text-xs text-[#5c4333]">Kosongkan jika ingin kembali memakai nama maskot asli.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  const next: Record<string, string> = { ...draftAliases };
                  ['IX-A', 'IX-B', 'IX-C', 'IX-D', 'IX-E', 'IX-F', 'IX-G', 'IX-H', 'IX-I'].forEach((cls, idx) => {
                    next[`d${idx + 1}`] = cls;
                  });
                  setDraftAliases(next);
                }}
                className="px-3.5 py-2 rounded-lg bg-[#194572] hover:bg-[#22588f] text-[#fdf6e7] text-xs font-bold whitespace-nowrap"
              >
                Preset IX-A–IX-I
              </button>
              <button
                type="button"
                onClick={() => setEditingAliases(false)}
                className="px-3.5 py-2 rounded-lg bg-[#e2cfa9] text-[#24150e] text-xs font-bold"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={commitAliases}
                className="px-4 py-2 rounded-lg bg-[#7e191e] text-[#fdf6e7] text-xs font-bold flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                Simpan Nama
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {DISTRICTS.map((d) => (
              <div key={d.id} className="flex items-center gap-2">
                <DistrictBadge districtId={d.id} size="sm" tone="district" />
                <input
                  type="text"
                  maxLength={24}
                  placeholder={d.region}
                  value={draftAliases[d.id] ?? ''}
                  onChange={(e) => setDraftAliases({ ...draftAliases, [d.id]: e.target.value })}
                  className="flex-1 min-w-0 rounded-lg bg-[#fbf5e8] border border-[#b79d72] px-2.5 py-1.5 text-xs text-[#24150e] outline-none"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'districts' ? (
        <div className="space-y-4">
          <div className="bronze-plaque rounded-xl px-4 py-3 text-center text-xs stage-muted">
            {ledger.length === 0 && hof.length === 0
              ? 'Belum ada pertandingan tercatat. Kolom L1–L3 akan terisi skor dari 3 laga terakhir setiap distrik yang ikut bertanding.'
              : `Seluruh distrik peserta tercatat otomatis (${ledger.length} catatan laga). Kolom L1–L3 menampilkan skor 3 laga terakhir tiap distrik.`}
            <span className="block md:hidden text-[11px] font-semibold mt-1">
              Geser tabel ke samping untuk melihat skor L1–L3 &amp; Total.
            </span>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {[
              { rows: leftCol, offset: 0 },
              { rows: rightCol, offset: 6 },
            ].map(({ rows, offset }) => (
              <div key={offset} className="overflow-x-auto">
                <div className="min-w-[600px] space-y-2.5">
                  <div className="grid grid-cols-[40px_minmax(190px,1fr)_52px_52px_52px_68px_82px] gap-1.5 px-2 text-[11px] font-display font-bold tracking-wider text-[#7e191e] dark:text-[#e7c572] uppercase">
                    <span className="text-center">Rk</span>
                    <span>Distrik</span>
                    <span className="text-center" title="Laga ke-1 terakhir">L1</span>
                    <span className="text-center" title="Laga ke-2 terakhir">L2</span>
                    <span className="text-center" title="Laga ke-3 terakhir">L3</span>
                    <span className="text-center">Akurasi</span>
                    <span className="text-center">Total</span>
                  </div>

                  {rows.map((row, idx) => {
                    const rank = offset + idx + 1;
                    const d = getDistrictById(row.districtId);
                    const label = getDistrictDisplayLabel(row.districtId, districtAliases);
                    const avgAcc = row.accCount ? Math.round(row.accSum / row.accCount) : 0;
                    const dimmed = row.accCount === 0;

                    return (
                      <div
                        key={row.districtId}
                        className={`grid grid-cols-[40px_minmax(190px,1fr)_52px_52px_52px_68px_82px] gap-1.5 items-stretch ${
                          dimmed ? 'opacity-75' : ''
                        }`}
                      >
                        <div className="rounded-l-md bg-gradient-to-b from-[#d8bd82] to-[#9b7838] border border-[#f2dca2]/50 flex items-center justify-center font-display font-extrabold text-base text-[#1c100a] tabular-nums">
                          {rank}
                        </div>

                        <div className="parchment-surface px-2.5 py-2 flex items-center gap-2.5 min-w-0 rounded-sm">
                          <DistrictBadge
                            districtId={row.districtId}
                            size="sm"
                            tone="district"
                            alias={districtAliases[row.districtId]}
                          />
                          <div className="min-w-0">
                            <div className="font-display font-bold text-xs text-[#7e191e] leading-none">
                              {d.name}
                            </div>
                            <div className="font-sans font-bold text-xs sm:text-sm text-[#24150e] truncate mt-0.5">
                              {label}
                            </div>
                          </div>
                        </div>

                        {[0, 1, 2].map((cellIdx) => {
                          const lastThree = row.sessions.slice(-3);
                          const val = lastThree[cellIdx];
                          return (
                            <div
                              key={cellIdx}
                              className="bg-[#fbf5e8] border border-[#b79d72]/70 flex items-center justify-center font-mono font-bold text-xs text-[#24150e] tabular-nums rounded-sm"
                            >
                              {val !== undefined ? val : ''}
                            </div>
                          );
                        })}

                        <div className="bg-[#e8d9bd] border border-[#b79d72]/70 flex items-center justify-center font-mono font-bold text-xs text-[#194572] tabular-nums rounded-sm">
                          {row.accCount ? `${avgAcc}%` : '—'}
                        </div>

                        <div className="rounded-r-md bg-gradient-to-b from-[#8c1d24] to-[#5e1115] border border-[#d5a542]/50 flex items-center justify-center font-mono font-extrabold text-base text-[#fdf6e7] tabular-nums">
                          {row.totalScore}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="parchment-surface rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#c8b28d] mb-4">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#7e191e]" />
              <h3 className="font-display text-lg font-bold text-[#24150e]">
                Riwayat Juara Pertandingan
              </h3>
            </div>
            {(hof.length > 0 || ledger.length > 0) && (
              <button
                type="button"
                onClick={onClearHof}
                className="px-3.5 py-2 rounded-lg bg-[#e2cfa9] hover:bg-[#d5bf94] text-[#7e191e] text-xs font-bold flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Bersihkan Semua Riwayat
              </button>
            )}
          </div>

          {hof.length === 0 ? (
            <p className="text-sm text-[#5c4333] text-center py-10">
              Belum ada juara tersimpan. Selesaikan satu pertandingan untuk mencatat sejarah pertama.
            </p>
          ) : (
            <div className="divide-y divide-[#d8c4a0]">
              {hof.map((entry, idx) => (
                <div key={entry.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 font-display font-extrabold text-base text-[#7e191e] tabular-nums">
                      #{idx + 1}
                    </span>
                    <DistrictBadge districtId={entry.districtId} size="sm" tone="district" alias={districtAliases[entry.districtId]} />
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-[#24150e] truncate">{entry.winner}</div>
                      <div className="text-xs text-[#5c4333]">
                        {entry.mode} · {entry.date}
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums shrink-0">
                    <div className="font-extrabold text-base text-[#7e191e]">{entry.score} AOC</div>
                    <div className="text-xs font-semibold text-emerald-800">Akurasi {entry.acc}%</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

import React from 'react';
import { ArrowLeft, Swords, Zap, Scale, Lightbulb } from 'lucide-react';
import { DISTRICTS, getDistrictById, getDistrictDisplayLabel } from '../data/districts';
import type { ScopeFilter, TypeFilter } from '../game/rules';
import { DistrictBadge } from './AcademyEmblems';

export type DuelFormat = 'buzzer' | 'parallel';

export interface DuelConfig {
  format: DuelFormat;
  scope: ScopeFilter;
  typeFilter: TypeFilter;
  roundCount: number;
  timerLimit: number;
  teamAName: string;
  teamADistrict: string;
  teamBName: string;
  teamBDistrict: string;
  useCustomQuestions?: boolean;
}

export function DuelSetupView({
  config,
  districtAliases,
  customQuestionCount,
  onChange,
  onStart,
  onBack,
}: {
  config: DuelConfig;
  districtAliases: Record<string, string>;
  customQuestionCount: number;
  onChange: (next: DuelConfig) => void;
  onStart: () => void;
  onBack: () => void;
}) {
  const showTip = config.format === 'buzzer' && config.typeFilter !== 'ringkas' && !config.useCustomQuestions;
  const distA = getDistrictById(config.teamADistrict);
  const distB = getDistrictById(config.teamBDistrict);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 animate-enter">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold text-[#7e191e] dark:text-[#e7c572] tracking-wide mb-1">
            Arena Dua Tim · IFP dan Laptop
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold gold-engraved-text">
            Pengaturan Duel Distrik
          </h2>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 rounded-lg bronze-plaque text-sm font-semibold hover:border-[#d5a542] flex items-center gap-2 whitespace-nowrap transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Beranda
        </button>
      </div>

      {/* Team / District Identity Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="rounded-xl bg-[#12263e] border border-[#3b82b6]/55 p-5 text-[#f6efe0]">
          <div className="flex items-center gap-3.5 mb-2.5">
            <DistrictBadge districtId={config.teamADistrict} size="lg" tone="district" alias={districtAliases[config.teamADistrict]} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#9ec7e6]">
                Tim Kiri · Paket A · Tombol [A]
              </p>
              <input
                type="text"
                aria-label="Nama Tim Alpha"
                value={config.teamAName}
                onChange={(e) => onChange({ ...config, teamAName: e.target.value })}
                className="mt-1 w-full rounded-lg bg-[#0a1728] border border-[#3b82b6]/45 focus:border-[#d5a542] px-3 py-2 text-sm font-bold text-[#f6efe0] outline-none"
                maxLength={24}
              />
            </div>
          </div>
          <p className="text-[11px] text-[#b5cde0] italic mb-2">“{distA.slogan}”</p>
          <label className="block text-xs text-[#b5cde0] mb-1">Pilih Distrik (I–XII)</label>
          <select
            value={config.teamADistrict}
            onChange={(e) => onChange({ ...config, teamADistrict: e.target.value })}
            className="w-full rounded-lg bg-[#0a1728] border border-[#3b82b6]/45 px-3 py-2 text-sm text-[#f6efe0] outline-none"
          >
            {DISTRICTS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} — {getDistrictDisplayLabel(d.id, districtAliases)}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-xl bg-[#341115] border border-[#b4363d]/55 p-5 text-[#f6efe0]">
          <div className="flex items-center gap-3.5 mb-2.5">
            <DistrictBadge districtId={config.teamBDistrict} size="lg" tone="district" alias={districtAliases[config.teamBDistrict]} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#f0a5a8]">
                Tim Kanan · Paket B · Tombol [L]
              </p>
              <input
                type="text"
                aria-label="Nama Tim Bravo"
                value={config.teamBName}
                onChange={(e) => onChange({ ...config, teamBName: e.target.value })}
                className="mt-1 w-full rounded-lg bg-[#1c080a] border border-[#b4363d]/45 focus:border-[#d5a542] px-3 py-2 text-sm font-bold text-[#f6efe0] outline-none"
                maxLength={24}
              />
            </div>
          </div>
          <p className="text-[11px] text-[#e8c6c7] italic mb-2">“{distB.slogan}”</p>
          <label className="block text-xs text-[#dfc0c1] mb-1">Pilih Distrik (I–XII)</label>
          <select
            value={config.teamBDistrict}
            onChange={(e) => onChange({ ...config, teamBDistrict: e.target.value })}
            className="w-full rounded-lg bg-[#1c080a] border border-[#b4363d]/45 px-3 py-2 text-sm text-[#f6efe0] outline-none"
          >
            {DISTRICTS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} — {getDistrictDisplayLabel(d.id, districtAliases)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Format & Filters Plaque */}
      <div className="parchment-surface rounded-xl p-6 sm:p-7">
        <h3 className="font-display text-lg font-bold text-[#24150e] mb-4">
          Pilih Format Pertandingan
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          <button
            type="button"
            onClick={() => onChange({ ...config, format: 'buzzer' })}
            className={`text-left p-5 rounded-xl border-2 transition-all ${
              config.format === 'buzzer'
                ? 'border-[#7e191e] bg-[#e9d8b9]'
                : 'border-[#c8b28d] bg-[#f7eedb] hover:border-[#9c7424]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="font-display font-bold text-base text-[#24150e] flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#7e191e]" />
                Rapid Buzzer (Adu Cepat)
              </span>
              <span className="text-xs font-semibold text-[#7e191e]">
                {config.format === 'buzzer' ? 'Dipilih' : 'Rebutan'}
              </span>
            </div>
            <p className="text-xs text-[#4a3123] leading-relaxed">
              Dua tombol sentuh besar kiri/kanan IFP plus tombol [A] dan [L]. Jika salah jawab, lawan mendapat kesempatan rebut 10 detik.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onChange({ ...config, format: 'parallel' })}
            className={`text-left p-5 rounded-xl border-2 transition-all ${
              config.format === 'parallel'
                ? 'border-[#194572] bg-[#e9d8b9]'
                : 'border-[#c8b28d] bg-[#f7eedb] hover:border-[#9c7424]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="font-display font-bold text-base text-[#24150e] flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#194572]" />
                Pair Duel (Diskusi Serentak)
              </span>
              <span className="text-xs font-semibold text-[#194572]">
                {config.format === 'parallel' ? 'Dipilih' : 'Serentak'}
              </span>
            </div>
            <p className="text-xs text-[#4a3123] leading-relaxed">
              Kedua tim menjawab paket setara secara serentak dan terlindungi, lengkap dengan <strong>Poin Tantangan</strong> (maksimal sesuai skor saat ini).
            </p>
          </button>
        </div>

        {showTip && (
          <div className="mb-5 flex items-start gap-2.5 p-3.5 rounded-lg bg-[#e2cda3]/75 border border-[#9c7424]/45 text-xs text-[#3b2517]">
            <Lightbulb className="w-4 h-4 text-[#7e191e] shrink-0 mt-0.5" />
            <p>
              <strong>Saran IFP:</strong> Soal studi kasus panjang lebih adil dimainkan di <strong>Pair Duel (Diskusi Serentak)</strong> atau pilih tipe <strong>Ringkas</strong> agar siswa sempat membaca teliti.
            </p>
          </div>
        )}

        {customQuestionCount > 0 && (
          <label className="mb-5 flex items-center gap-2.5 p-3 rounded-lg bg-[#fbf5e8] border border-[#9c7424]/40 text-xs font-semibold text-[#24150e] cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(config.useCustomQuestions)}
              onChange={(e) => onChange({ ...config, useCustomQuestions: e.target.checked })}
              className="w-4 h-4 accent-[#7e191e]"
            />
            Gunakan paket soal kustom hasil impor CSV ({customQuestionCount} soal)
          </label>
        )}

        <div className="gold-rule my-5 opacity-55" />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div>
            <label htmlFor="scope-select" className="block text-xs font-semibold text-[#4a3123] mb-1.5">
              Cakupan Materi
            </label>
            <select
              id="scope-select"
              value={config.scope}
              disabled={Boolean(config.useCustomQuestions)}
              onChange={(e) => onChange({ ...config, scope: e.target.value as ScopeFilter })}
              className="w-full rounded-lg bg-[#fbf5e8] border border-[#b79d72] px-3 py-2.5 text-sm text-[#24150e] font-medium outline-none disabled:opacity-50"
            >
              <option value="ALL">Semua Bab 8 (80)</option>
              <option value="A">Subbab A (60)</option>
              <option value="BC">Subbab B &amp; C (20)</option>
            </select>
          </div>

          <div>
            <label htmlFor="type-select" className="block text-xs font-semibold text-[#4a3123] mb-1.5">
              Tipe Soal
            </label>
            <select
              id="type-select"
              value={config.typeFilter}
              disabled={Boolean(config.useCustomQuestions)}
              onChange={(e) => onChange({ ...config, typeFilter: e.target.value as TypeFilter })}
              className="w-full rounded-lg bg-[#fbf5e8] border border-[#b79d72] px-3 py-2.5 text-sm text-[#24150e] font-medium outline-none disabled:opacity-50"
            >
              <option value="ALL">Semua Tipe</option>
              <option value="ringkas">Ringkas (Optimal Buzzer)</option>
              <option value="kasus">Studi Kasus (Pair Duel)</option>
            </select>
          </div>

          <div>
            <label htmlFor="rounds-select" className="block text-xs font-semibold text-[#4a3123] mb-1.5">
              Jumlah Ronde
            </label>
            <select
              id="rounds-select"
              value={config.roundCount}
              onChange={(e) => onChange({ ...config, roundCount: Number(e.target.value) })}
              className="w-full rounded-lg bg-[#fbf5e8] border border-[#b79d72] px-3 py-2.5 text-sm text-[#24150e] font-mono tabular-nums outline-none"
            >
              <option value={5}>5 Ronde</option>
              <option value={10}>10 Ronde</option>
              <option value={15}>15 Ronde</option>
              <option value={20}>20 Ronde</option>
              <option value={40}>Semua Pasang Tersedia</option>
            </select>
          </div>

          <div>
            <label htmlFor="timer-select" className="block text-xs font-semibold text-[#4a3123] mb-1.5">
              Waktu per Soal
            </label>
            <select
              id="timer-select"
              value={config.timerLimit}
              onChange={(e) => onChange({ ...config, timerLimit: Number(e.target.value) })}
              className="w-full rounded-lg bg-[#fbf5e8] border border-[#b79d72] px-3 py-2.5 text-sm text-[#24150e] font-mono tabular-nums outline-none"
            >
              <option value={20}>20 Detik (Cepat)</option>
              <option value={35}>35 Detik (IFP)</option>
              <option value={50}>50 Detik (Analisis)</option>
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={onStart}
          className="w-full py-4 rounded-xl bg-[#7e191e] hover:bg-[#9b2228] text-[#fdf6e7] font-display font-bold text-base sm:text-lg tracking-wider border border-[#d5a542] shadow-lg flex items-center justify-center gap-2.5 transition-colors"
        >
          <Swords className="w-5 h-5 text-[#f4d687]" />
          Mulai Pertandingan
        </button>
      </div>
    </div>
  );
}

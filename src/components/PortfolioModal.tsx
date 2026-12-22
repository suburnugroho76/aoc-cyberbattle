import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  buildSubtopicSummary,
  calcPureAccuracy,
  computeVerifyCode,
  escapeCsvCell,
  getPredikat,
  type QuestionAttempt,
  type TeamState,
} from '../game/rules';
import {
  downloadPortfolioPng,
  renderPortfolioCanvas,
  type PortfolioCertificateData,
} from '../utils/portfolioCanvas';
import {
  downloadTextFile,
  getStudentProfile,
  saveStudentProfile,
  type SoloHistoryRecord,
  type StudentProfile,
} from '../utils/storage';

export function PortfolioModal({
  open,
  onClose,
  isSolo,
  modeLabel,
  dateIso,
  dateLabel,
  teamA,
  teamB,
  attempts,
  districtAliases,
  soloHistory,
}: {
  open: boolean;
  onClose: () => void;
  isSolo: boolean;
  modeLabel: string;
  dateIso: string;
  dateLabel: string;
  teamA: TeamState;
  teamB: TeamState;
  attempts: QuestionAttempt[];
  districtAliases: Record<string, string>;
  soloHistory: SoloHistoryRecord[];
}) {
  const [profile, setProfile] = useState<StudentProfile>(() => getStudentProfile());
  const [selectedSide, setSelectedSide] = useState<'A' | 'B'>('A');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  // Sync saved profile and reset target side whenever modal opens
  useEffect(() => {
    if (!open) return;
    setProfile(getStudentProfile());
    setSelectedSide('A');
    setCopied(false);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const targetSide: 'A' | 'B' = isSolo ? 'A' : selectedSide;
  const targetTeam = targetSide === 'A' ? teamA : teamB;
  const accuracy = calcPureAccuracy(targetTeam.pureCorrect, targetTeam.pureTotal);
  const pred = getPredikat(accuracy);

  const subtopicSummary = useMemo(() => {
    const filtered = attempts.filter((a) => a.side === targetSide);
    return buildSubtopicSummary(filtered);
  }, [attempts, targetSide]);

  const soloStats = useMemo(() => {
    if (!isSolo || soloHistory.length === 0) return null;
    const chron = [...soloHistory].reverse();
    const firstScore = chron[0].acc;
    const bestScore = Math.max(...soloHistory.map((h) => h.acc));
    return {
      attemptCount: soloHistory.length,
      firstScore,
      bestScore,
    };
  }, [isSolo, soloHistory]);

  const effectiveName = profile.fullName.trim() || targetTeam.name;

  const verifyCode = useMemo(
    () =>
      computeVerifyCode({
        name: effectiveName,
        kelas: profile.kelas,
        absen: profile.absen,
        scoreAoc: targetTeam.scoreAoc,
        correct: targetTeam.pureCorrect,
        total: targetTeam.pureTotal,
        dateStamp: dateIso,
      }),
    [effectiveName, profile.kelas, profile.absen, targetTeam.scoreAoc, targetTeam.pureCorrect, targetTeam.pureTotal, dateIso]
  );

  const certData: PortfolioCertificateData = useMemo(
    () => ({
      studentName: effectiveName,
      kelas: profile.kelas,
      absen: profile.absen,
      school: profile.school,
      districtId: targetTeam.districtId,
      districtAliases,
      modeLabel,
      dateLabel,
      scoreAoc: targetTeam.scoreAoc,
      pureCorrect: targetTeam.pureCorrect,
      pureTotal: targetTeam.pureTotal,
      accuracy,
      verifyCode,
      reflection: profile.reflection,
      masteredTopics: subtopicSummary.mastered,
      reviewTopics: subtopicSummary.review,
      attemptCount: soloStats?.attemptCount,
      firstScore: soloStats?.firstScore,
      bestScore: soloStats?.bestScore,
    }),
    [
      effectiveName,
      profile.kelas,
      profile.absen,
      profile.school,
      profile.reflection,
      targetTeam.districtId,
      targetTeam.scoreAoc,
      targetTeam.pureCorrect,
      targetTeam.pureTotal,
      districtAliases,
      modeLabel,
      dateLabel,
      accuracy,
      verifyCode,
      subtopicSummary.mastered,
      subtopicSummary.review,
      soloStats,
    ]
  );

  // Debounced live canvas preview
  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      try {
        const canvas = renderPortfolioCanvas(certData);
        setPreviewUrl(canvas.toDataURL('image/png'));
      } catch {
        setPreviewUrl('');
      }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [open, certData]);

  if (!open) return null;

  const updateField = <K extends keyof StudentProfile>(key: K, value: StudentProfile[K]) => {
    setProfile((prev) => {
      const next = { ...prev, [key]: value };
      saveStudentProfile(next);
      return next;
    });
  };

  const handleDownloadPng = () => {
    saveStudentProfile(profile);
    downloadPortfolioPng(certData);
  };

  const handleDownloadCsv = () => {
    saveStudentProfile(profile);
    const headers = [
      'Nama_Siswa',
      'Kelas',
      'No_Absen',
      'Sekolah',
      'Aktivitas',
      'Tanggal',
      'Skor_AOC',
      'Benar_Murni',
      'Total_Dijawab',
      'Akurasi_Persen',
      'Predikat_KKTP',
      'Kode_Verifikasi',
      'Subtopik_Dikuasai',
      'Perlu_Dipelajari_Ulang',
      'Refleksi_Siswa',
    ];
    const row = [
      effectiveName,
      profile.kelas.trim() || '-',
      profile.absen.trim() || '-',
      profile.school.trim() || 'SMP Negeri 1 Purbalingga',
      modeLabel,
      dateLabel,
      Math.round(targetTeam.scoreAoc),
      targetTeam.pureCorrect,
      targetTeam.pureTotal,
      accuracy,
      pred.label,
      verifyCode,
      subtopicSummary.mastered.join('; ') || '-',
      subtopicSummary.review.join('; ') || '-',
      profile.reflection.trim() || '-',
    ]
      .map(escapeCsvCell)
      .join(',');

    const safeSlug = effectiveName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 28);
    downloadTextFile(
      `rekap_portofolio_${safeSlug || 'siswa'}.csv`,
      [headers.join(','), row].join('\n'),
      'text/csv;charset=utf-8'
    );
  };

  const handleCopySummary = async () => {
    saveStudentProfile(profile);
    const lines = [
      '*PORTOFOLIO BELAJAR MANDIRI — ACADEMY OF CHAMPIONS: CYBERBATTLE*',
      `Nama: ${effectiveName}`,
      `Kelas / Absen: ${profile.kelas.trim() || '-'} / No. ${profile.absen.trim() || '-'}`,
      `Sekolah: ${profile.school.trim() || 'SMP Negeri 1 Purbalingga'}`,
      `Aktivitas: ${modeLabel}`,
      `Waktu Selesai: ${dateLabel}`,
      `Skor AOC: ${Math.round(targetTeam.scoreAoc)}`,
      `Akurasi Murni: ${accuracy}% (${targetTeam.pureCorrect}/${targetTeam.pureTotal}) · ${pred.label}`,
      ...(soloStats && soloStats.attemptCount > 1
        ? [`Jejak Latihan: Percobaan ke-${soloStats.attemptCount} (${soloStats.firstScore}% → Terbaik ${soloStats.bestScore}%)`]
        : []),
      `Subtopik Dikuasai: ${subtopicSummary.mastered.join(', ') || '-'}`,
      `Perlu Dipelajari Ulang: ${subtopicSummary.review.join(', ') || 'Tidak ada'}`,
      `Refleksi: "${profile.reflection.trim() || 'Saya akan selalu mengecek tautan sebelum mengklik dan menjaga kata sandi serta data pribadi.'}"`,
      `Kode Verifikasi: ${verifyCode}`,
    ];
    const text = lines.join('\n');

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error('Clipboard unavailable');
      }
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch {
        // ignore fallback failure
      }
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="portfolio-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[92vh] rounded-2xl overflow-hidden shadow-2xl border-2 border-[#d5a542] flex flex-col parchment-surface"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#4a1417] via-[#7e191e] to-[#4a1417] text-[#fdf6e7] px-5 py-4 flex items-center justify-between gap-3 border-b-2 border-[#d5a542] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#d5a542] text-[#2c1214] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="portfolio-modal-title"
                className="font-display font-extrabold text-base sm:text-xl leading-tight truncate text-[#f4d687]"
              >
                Kartu Portofolio Siswa
              </h2>
              <p className="text-[11px] sm:text-xs text-[#e8d8b7] truncate">
                Bukti belajar mandiri (PNG / CSV / Salin WA)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup kartu portofolio"
            className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-[#fdf6e7] flex items-center justify-center shrink-0 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-[370px_1fr] gap-5 items-start">
            {/* Left Form */}
            <div className="space-y-4">
              {!isSolo && (
                <div className="rounded-xl bg-[#fbf5e8] border border-[#c8b28d] p-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#5c4333] mb-2">
                    Pilih Tim untuk Sertifikat
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(['A', 'B'] as const).map((side) => {
                      const t = side === 'A' ? teamA : teamB;
                      const active = selectedSide === side;
                      return (
                        <button
                          key={side}
                          type="button"
                          onClick={() => setSelectedSide(side)}
                          className={`px-3 py-2 rounded-lg text-xs font-bold border-2 transition-colors truncate ${
                            active
                              ? 'bg-[#7e191e] border-[#d5a542] text-[#fdf6e7]'
                              : 'bg-white border-[#c8b28d] text-[#3b2517] hover:bg-[#f2e5c9]'
                          }`}
                        >
                          {t.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {soloStats && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-700/45 p-3 flex items-start gap-2.5 text-emerald-950">
                  <TrendingUp className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div className="text-xs leading-relaxed">
                    <div className="font-bold">Jejak Latihan Mandiri Tercatat</div>
                    {soloStats.attemptCount > 1 ? (
                      <span>
                        Percobaan ke-{soloStats.attemptCount} · Awal {soloStats.firstScore}% → Terbaik{' '}
                        <strong>{soloStats.bestScore}%</strong>
                      </span>
                    ) : (
                      <span>Percobaan ke-1 tersimpan di perangkat ini.</span>
                    )}
                  </div>
                </div>
              )}

              <div className="rounded-xl bg-[#fbf5e8] border border-[#c8b28d] p-4 space-y-3">
                <div>
                  <label htmlFor="pf-name" className="block text-xs font-bold text-[#3b2517] mb-1">
                    Nama Lengkap Siswa
                  </label>
                  <input
                    id="pf-name"
                    type="text"
                    maxLength={40}
                    value={profile.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder={`Contoh: ${targetTeam.name}`}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#b79d72] text-sm text-[#24150e] focus:outline-none focus:border-[#7e191e] focus:ring-2 focus:ring-[#7e191e]/20"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="pf-kelas" className="block text-xs font-bold text-[#3b2517] mb-1">
                      Kelas
                    </label>
                    <input
                      id="pf-kelas"
                      type="text"
                      maxLength={12}
                      value={profile.kelas}
                      onChange={(e) => updateField('kelas', e.target.value)}
                      placeholder="Contoh: 8A"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#b79d72] text-sm text-[#24150e] focus:outline-none focus:border-[#7e191e] focus:ring-2 focus:ring-[#7e191e]/20"
                    />
                  </div>
                  <div>
                    <label htmlFor="pf-absen" className="block text-xs font-bold text-[#3b2517] mb-1">
                      No. Absen
                    </label>
                    <input
                      id="pf-absen"
                      type="text"
                      maxLength={6}
                      value={profile.absen}
                      onChange={(e) => updateField('absen', e.target.value)}
                      placeholder="Contoh: 12"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#b79d72] text-sm text-[#24150e] focus:outline-none focus:border-[#7e191e] focus:ring-2 focus:ring-[#7e191e]/20"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="pf-school" className="block text-xs font-bold text-[#3b2517] mb-1">
                    Sekolah
                  </label>
                  <input
                    id="pf-school"
                    type="text"
                    maxLength={48}
                    value={profile.school}
                    onChange={(e) => updateField('school', e.target.value)}
                    placeholder="SMP Negeri 1 Purbalingga"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#b79d72] text-sm text-[#24150e] focus:outline-none focus:border-[#7e191e] focus:ring-2 focus:ring-[#7e191e]/20"
                  />
                </div>

                <div>
                  <label htmlFor="pf-ref" className="block text-xs font-bold text-[#3b2517] mb-1">
                    Refleksi Singkat (1–2 kalimat)
                  </label>
                  <textarea
                    id="pf-ref"
                    rows={4}
                    maxLength={220}
                    value={profile.reflection}
                    onChange={(e) => updateField('reflection', e.target.value)}
                    placeholder="Kebiasaan aman digital apa yang akan kamu terapkan mulai hari ini?"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#b79d72] text-sm text-[#24150e] resize-none focus:outline-none focus:border-[#7e191e] focus:ring-2 focus:ring-[#7e191e]/20"
                  />
                  <div className="text-[11px] text-[#6c5240] text-right mt-0.5 tabular-nums">
                    {profile.reflection.length}/220
                  </div>
                </div>

                <div className="rounded-lg bg-[#24150e] border border-[#d5a542]/70 px-3 py-2 flex items-center justify-between text-xs">
                  <span className="text-[#e8d8b7]">Kode Verifikasi:</span>
                  <span className="font-mono font-bold text-[#f4d687] tracking-wider">
                    {verifyCode}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-[#fdf6e7] font-bold text-sm border border-[#d5a542]/70 flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  Unduh Portofolio (PNG)
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadCsv}
                    className="py-2.5 px-3 rounded-xl bg-[#194572] hover:bg-[#22588f] text-[#fdf6e7] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <FileSpreadsheet className="w-4 h-4 shrink-0" />
                    Rekap CSV
                  </button>
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="py-2.5 px-3 rounded-xl bg-[#e2cfa9] hover:bg-[#d5bf94] text-[#24150e] font-bold text-xs border border-[#9c7424]/50 flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    {copied ? <Check className="w-4 h-4 shrink-0 text-emerald-800" /> : <Copy className="w-4 h-4 shrink-0" />}
                    {copied ? 'Tersalin!' : 'Salin WA / GC'}
                  </button>
                </div>
              </div>
            </div>

            {/* Right Live Certificate Preview */}
            <div className="flex flex-col items-center">
              <div className="w-full rounded-xl bg-[#24150e]/10 border border-[#b79d72] p-3 flex flex-col items-center">
                <div className="w-full flex items-center justify-between gap-2 text-[11px] font-semibold text-[#5c4333] mb-2 px-1">
                  <span className="truncate">Pratinjau A4 (1240×1754 PNG)</span>
                  <span className="font-mono text-[#7e191e] whitespace-nowrap shrink-0">Siap Cetak / GC</span>
                </div>
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Pratinjau Portofolio CyberBattle"
                    className="w-full max-w-[440px] h-auto rounded-lg shadow-lg border border-[#c8b28d]"
                  />
                ) : (
                  <div className="w-full max-w-[440px] aspect-[1240/1754] rounded-lg bg-[#f2e4c7] border border-[#c8b28d] flex items-center justify-center text-sm text-[#5c4333]">
                    Menyiapkan pratinjau sertifikat...
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

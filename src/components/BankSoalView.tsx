import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardPaste,
  Download,
  Eye,
  EyeOff,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { QUESTIONS, type Question } from '../data/questions';
import { GLOSSARY_TERMS } from '../data/glossary';
import {
  answerIndexToLetter,
  buildCsvTemplate,
  computeVerifyCode,
  escapeCsvCell,
  filterQuestions,
  normalizeVerifyCode,
  parseImportedQuestionsCsv,
  parsePortfolioSummaryText,
  toLocalDateStamp,
  type AuditFilter,
  type ScopeFilter,
  type TypeFilter,
} from '../game/rules';
import { downloadTextFile, getLastMatchSummary } from '../utils/storage';

export function BankSoalView({
  customQuestions,
  onImportCustomQuestions,
  onClearCustomQuestions,
  onBack,
}: {
  customQuestions: Question[];
  onImportCustomQuestions: (qs: Question[]) => void;
  onClearCustomQuestions: () => void;
  onBack: () => void;
}) {
  const [search, setSearch] = useState('');
  const [subbab, setSubbab] = useState<ScopeFilter>('ALL');
  const [type, setType] = useState<TypeFilter>('ALL');
  const [audit, setAudit] = useState<AuditFilter>('ALL');
  const [showAns, setShowAns] = useState(true);
  const [showGlossary, setShowGlossary] = useState(false);
  const [showVerifier, setShowVerifier] = useState(false);
  const [showCustomOnly, setShowCustomOnly] = useState(false);
  const [importMsg, setImportMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  // Teacher portfolio verification code checker state
  const [vName, setVName] = useState('');
  const [vKelas, setVKelas] = useState('');
  const [vAbsen, setVAbsen] = useState('');
  const [vScore, setVScore] = useState('');
  const [vCorrect, setVCorrect] = useState('');
  const [vTotal, setVTotal] = useState('');
  const [vDate, setVDate] = useState(() => toLocalDateStamp(new Date()));
  const [vInputCode, setVInputCode] = useState('');
  const [vPasteText, setVPasteText] = useState('');
  const [vPasteNotice, setVPasteNotice] = useState('');

  const sourcePool = showCustomOnly ? customQuestions : [...QUESTIONS, ...customQuestions];

  const filtered = useMemo(
    () => filterQuestions({ search, subbab, type, audit }, sourcePool),
    [search, subbab, type, audit, sourcePool]
  );

  const exportJson = () => {
    downloadTextFile(
      'academy_champions_cyberbattle_soal.json',
      JSON.stringify(sourcePool, null, 2),
      'application/json;charset=utf-8'
    );
  };

  const exportCsvQuestions = () => {
    const headers = ['id', 'pairId', 'paket', 'subbab', 'subtopik', 'type', 'q', 'optionA', 'optionB', 'optionC', 'optionD', 'kunci_huruf', 'kunci_teks', 'exp'];
    const rows = sourcePool.map((q) =>
      [q.id, q.pairId, q.paket, q.subbab, q.subtopik, q.type, q.q, q.options[0], q.options[1], q.options[2], q.options[3], answerIndexToLetter(q.ans), q.options[q.ans], q.exp]
        .map(escapeCsvCell)
        .join(',')
    );
    downloadTextFile(
      'academy_champions_cyberbattle_soal.csv',
      [headers.join(','), ...rows].join('\n'),
      'text/csv;charset=utf-8'
    );
  };

  const exportLastMatch = () => {
    const data = getLastMatchSummary();
    if (data.length === 0) return;
    const headers = ['Tim', 'Distrik', 'Skor_AOC', 'Benar_Murni', 'Total_Dijawab', 'Akurasi_Persen', 'Tanggal'];
    const rows = data.map((r) =>
      [r.team, r.districtId, r.scoreAoc, r.pureCorrect, r.pureTotal, r.acc, r.date]
        .map(escapeCsvCell)
        .join(',')
    );
    downloadTextFile(
      'academy_champions_hasil_terakhir.csv',
      [headers.join(','), ...rows].join('\n'),
      'text/csv;charset=utf-8'
    );
  };

  const handleDownloadTemplate = () => {
    downloadTextFile('template_soal_cyberbattle.csv', buildCsvTemplate(), 'text/csv;charset=utf-8');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const { questions, errors } = parseImportedQuestionsCsv(text);
      if (questions.length === 0) {
        setImportMsg({ ok: false, text: errors[0] || 'Tidak ada soal valid yang berhasil dibaca.' });
        return;
      }
      onImportCustomQuestions(questions);
      setImportMsg({
        ok: true,
        text: `Berhasil mengimpor ${questions.length} soal kustom.${errors.length ? ` (${errors.length} baris dilewati)` : ''}`,
      });
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const hasLastMatch = getLastMatchSummary().length > 0;

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8 animate-enter">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold text-[#7e191e] dark:text-[#e7c572] tracking-wide mb-1">
            Arsip Lengkap Bab 8 + Soal Kustom · Menampilkan {filtered.length} dari {sourcePool.length} Soal
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold gold-engraved-text">
            Bank Soal, Glosarium & Impor CSV
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowVerifier((s) => !s)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap border transition-colors ${
              showVerifier
                ? 'bg-emerald-700 border-[#d5a542] text-[#fdf6e7]'
                : 'bronze-plaque hover:border-[#d5a542]'
            }`}
          >
            <ShieldCheck className={`w-3.5 h-3.5 ${showVerifier ? 'text-[#f4d687]' : 'text-emerald-700 dark:text-emerald-400'}`} />
            Cek Kode Bukti
          </button>
          <button
            type="button"
            onClick={() => setShowGlossary((s) => !s)}
            className="px-3.5 py-2 rounded-lg bronze-plaque text-xs font-semibold hover:border-[#d5a542] flex items-center gap-1.5 whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#9c6f19] dark:text-[#d5a542]" />
            Glosarium
          </button>
          <button
            type="button"
            onClick={exportJson}
            className="px-3.5 py-2 rounded-lg bronze-plaque text-xs font-semibold hover:border-[#d5a542] flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-[#9c6f19] dark:text-[#d5a542]" />
            Ekspor JSON
          </button>
          <button
            type="button"
            onClick={exportCsvQuestions}
            className="px-3.5 py-2 rounded-lg bronze-plaque text-xs font-semibold hover:border-[#d5a542] flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-[#9c6f19] dark:text-[#d5a542]" />
            CSV Soal (A–D)
          </button>
          <button
            type="button"
            disabled={!hasLastMatch}
            onClick={exportLastMatch}
            title={!hasLastMatch ? 'Belum ada hasil laga yang tersimpan' : 'Unduh rekap CSV pertandingan terakhir'}
            className="px-3.5 py-2 rounded-lg bronze-plaque text-xs font-semibold hover:border-[#d5a542] disabled:bg-[#dfd0b1] disabled:text-[#6e5640] disabled:cursor-not-allowed dark:disabled:bg-[#231510] dark:disabled:text-[#8c7862] flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-[#9c6f19] dark:text-[#d5a542]" />
            CSV Nilai Terakhir
          </button>
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 rounded-lg bronze-plaque text-xs font-semibold hover:border-[#d5a542] flex items-center gap-1.5 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Beranda
          </button>
        </div>
      </div>

      {/* Teacher Verification Code Checker Panel */}
      {showVerifier && (() => {
        const hasCoreData = vName.trim().length > 0 && vScore.trim() !== '' && vCorrect.trim() !== '' && vTotal.trim() !== '' && vDate.trim().length === 10;
        const expectedCode = hasCoreData
          ? computeVerifyCode({
              name: vName,
              kelas: vKelas,
              absen: vAbsen,
              scoreAoc: Number(vScore) || 0,
              correct: Number(vCorrect) || 0,
              total: Number(vTotal) || 0,
              dateStamp: vDate,
            })
          : '';
        const cleanedInput = normalizeVerifyCode(vInputCode);
        const hasCheck = Boolean(expectedCode && cleanedInput);
        const isMatch = hasCheck && expectedCode === cleanedInput;

        const handleAutoFill = () => {
          const parsed = parsePortfolioSummaryText(vPasteText);
          let count = 0;
          if (parsed.name !== undefined) { setVName(parsed.name); count++; }
          if (parsed.kelas !== undefined) { setVKelas(parsed.kelas); count++; }
          if (parsed.absen !== undefined) { setVAbsen(parsed.absen); count++; }
          if (parsed.scoreAoc !== undefined) { setVScore(parsed.scoreAoc); count++; }
          if (parsed.correct !== undefined) { setVCorrect(parsed.correct); count++; }
          if (parsed.total !== undefined) { setVTotal(parsed.total); count++; }
          if (parsed.dateStamp !== undefined) { setVDate(parsed.dateStamp); count++; }
          if (parsed.verifyCode !== undefined) { setVInputCode(parsed.verifyCode); count++; }
          setVPasteNotice(
            count > 0
              ? `Berhasil mengisi ${count} data dari teks laporan.`
              : 'Format laporan tidak ditemukan. Pastikan menyalin dari tombol Salin WA / GC.'
          );
        };

        return (
          <div className="parchment-surface rounded-xl p-4 sm:p-5 mb-5 border-2 border-emerald-700/45 space-y-4 animate-enter">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#c8b28d] pb-3">
              <div className="flex items-start gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-emerald-700 text-[#fdf6e7] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-[#f4d687]" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm sm:text-base text-[#24150e]">
                    Alat Cek Keaslian Kode Portofolio Siswa
                  </h3>
                  <p className="text-xs text-[#5c4333]">
                    Cocokkan kode <strong className="font-mono">CB-XXXX-XXXX</strong> dari gambar PNG atau tempel teks kiriman WA / Google Classroom murid.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setVName(''); setVKelas(''); setVAbsen(''); setVScore('');
                  setVCorrect(''); setVTotal(''); setVDate(toLocalDateStamp(new Date()));
                  setVInputCode(''); setVPasteText(''); setVPasteNotice('');
                }}
                className="text-xs font-bold text-[#7e191e] hover:underline whitespace-nowrap"
              >
                Reset Form
              </button>
            </div>

            {/* Optional Paste from WA/GC */}
            <div className="rounded-lg bg-[#fbf5e8] border border-[#c8b28d] p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="vf-paste" className="text-xs font-bold text-[#3b2517] flex items-center gap-1.5">
                  <ClipboardPaste className="w-3.5 h-3.5 text-[#194572]" />
                  Tempel Teks Laporan WA / Google Classroom (Opsional)
                </label>
                <button
                  type="button"
                  onClick={handleAutoFill}
                  disabled={!vPasteText.trim()}
                  className="px-3 py-1 rounded-md bg-[#194572] hover:bg-[#22588f] text-[#fdf6e7] text-xs font-bold disabled:opacity-45"
                >
                  Isi Otomatis
                </button>
              </div>
              <textarea
                id="vf-paste"
                rows={2}
                value={vPasteText}
                onChange={(e) => { setVPasteText(e.target.value); setVPasteNotice(''); }}
                placeholder="Tempel ringkasan dari pesan murid di sini untuk langsung mengisi form & mengecek kode..."
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#b79d72] text-xs text-[#24150e] resize-none focus:outline-none focus:border-[#194572]"
              />
              {vPasteNotice && <p className="text-[11px] font-semibold text-[#194572]">{vPasteNotice}</p>}
            </div>

            {/* Manual Fields */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              <div className="col-span-2">
                <label htmlFor="vf-name" className="block text-[11px] font-bold text-[#3b2517] mb-1">Nama di Sertifikat</label>
                <input
                  id="vf-name"
                  type="text"
                  value={vName}
                  onChange={(e) => setVName(e.target.value)}
                  placeholder="Contoh: Alya Putri"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#b79d72] text-xs text-[#24150e] focus:outline-none focus:border-[#7e191e]"
                />
              </div>
              <div>
                <label htmlFor="vf-kelas" className="block text-[11px] font-bold text-[#3b2517] mb-1">Kelas</label>
                <input
                  id="vf-kelas"
                  type="text"
                  value={vKelas}
                  onChange={(e) => setVKelas(e.target.value)}
                  placeholder="8A"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#b79d72] text-xs text-[#24150e] focus:outline-none focus:border-[#7e191e]"
                />
              </div>
              <div>
                <label htmlFor="vf-absen" className="block text-[11px] font-bold text-[#3b2517] mb-1">No. Absen</label>
                <input
                  id="vf-absen"
                  type="text"
                  value={vAbsen}
                  onChange={(e) => setVAbsen(e.target.value)}
                  placeholder="04"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#b79d72] text-xs text-[#24150e] focus:outline-none focus:border-[#7e191e]"
                />
              </div>
              <div>
                <label htmlFor="vf-score" className="block text-[11px] font-bold text-[#3b2517] mb-1">Skor AOC</label>
                <input
                  id="vf-score"
                  type="number"
                  value={vScore}
                  onChange={(e) => setVScore(e.target.value)}
                  placeholder="420"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#b79d72] text-xs font-mono text-[#24150e] focus:outline-none focus:border-[#7e191e]"
                />
              </div>
              <div>
                <label htmlFor="vf-correct" className="block text-[11px] font-bold text-[#3b2517] mb-1">Benar</label>
                <input
                  id="vf-correct"
                  type="number"
                  min={0}
                  value={vCorrect}
                  onChange={(e) => setVCorrect(e.target.value)}
                  placeholder="4"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#b79d72] text-xs font-mono text-[#24150e] focus:outline-none focus:border-[#7e191e]"
                />
              </div>
              <div>
                <label htmlFor="vf-total" className="block text-[11px] font-bold text-[#3b2517] mb-1">Total Soal</label>
                <input
                  id="vf-total"
                  type="number"
                  min={0}
                  value={vTotal}
                  onChange={(e) => setVTotal(e.target.value)}
                  placeholder="5"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#b79d72] text-xs font-mono text-[#24150e] focus:outline-none focus:border-[#7e191e]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr_1fr] gap-3 items-end">
              <div>
                <label htmlFor="vf-date" className="block text-[11px] font-bold text-[#3b2517] mb-1">Tanggal Selesai</label>
                <input
                  id="vf-date"
                  type="date"
                  value={vDate}
                  onChange={(e) => setVDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#b79d72] text-xs font-mono text-[#24150e] focus:outline-none focus:border-[#7e191e]"
                />
              </div>
              <div>
                <label htmlFor="vf-code" className="block text-[11px] font-bold text-[#3b2517] mb-1">Kode Verifikasi dari Murid</label>
                <input
                  id="vf-code"
                  type="text"
                  maxLength={14}
                  value={vInputCode}
                  onChange={(e) => setVInputCode(e.target.value.toUpperCase())}
                  placeholder="CB-XXXX-XXXX"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#b79d72] text-xs font-mono font-bold tracking-wider text-[#24150e] focus:outline-none focus:border-[#7e191e]"
                />
              </div>
              <div className="rounded-lg bg-[#24150e] border border-[#d5a542]/70 px-3 py-2 flex items-center justify-between text-xs min-h-[36px]">
                <span className="text-[#e8d8b7]">Kode Seharusnya:</span>
                <span className="font-mono font-bold text-[#f4d687] tracking-wider">
                  {expectedCode || '—'}
                </span>
              </div>
            </div>

            {hasCheck && (
              <div
                className={`rounded-lg px-4 py-3 border-2 flex items-center gap-2.5 text-xs sm:text-sm font-bold ${
                  isMatch
                    ? 'bg-emerald-50 border-emerald-700 text-emerald-950'
                    : 'bg-red-50 border-[#7e191e] text-[#5e1115]'
                }`}
              >
                {isMatch ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                    <span>VALID — Data sesuai dengan kode verifikasi ({expectedCode}). Bukti belajar autentik.</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-5 h-5 text-[#7e191e] shrink-0" />
                    <span>TIDAK COCOK — Kode seharusnya {expectedCode}, tertulis {cleanedInput}. Periksa kembali nama, kelas/absen, skor, atau tanggal.</span>
                  </>
                )}
              </div>
            )}
          </div>
        );
      })()}

      {/* Impor Soal CSV Panel (For all teachers across subjects!) */}
      <div className="parchment-surface rounded-xl p-4 sm:p-5 mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-xl">
          <h3 className="font-display font-bold text-sm text-[#24150e]">
            Impor Soal Kustom (Untuk Guru Semua Mata Pelajaran)
          </h3>
          <p className="text-xs text-[#5c4333] mt-0.5 leading-relaxed">
            Unduh template CSV, isi soal & kunci huruf (A/B/C/D) dari Excel/Spreadsheet, lalu unggah untuk langsung dimainkan di Arena Duel maupun Multiplayer Kelas.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="px-3.5 py-2 rounded-lg bg-[#e2cfa9] hover:bg-[#d4bd91] text-[#24150e] text-xs font-bold border border-[#9c7424]/45 flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Template CSV
          </button>
          <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={handleFileChange} />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="px-3.5 py-2 rounded-lg bg-[#194572] hover:bg-[#22588f] text-[#fdf6e7] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            Unggah CSV
          </button>
          {customQuestions.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => setShowCustomOnly((s) => !s)}
                className="px-3 py-2 rounded-lg bg-[#d5a542] text-[#1c100a] text-xs font-bold whitespace-nowrap"
              >
                {showCustomOnly ? 'Tampilkan Semua' : `Hanya Kustom (${customQuestions.length})`}
              </button>
              <button
                type="button"
                onClick={onClearCustomQuestions}
                className="px-3 py-2 rounded-lg bg-[#7e191e] text-[#fdf6e7] text-xs font-bold flex items-center gap-1 whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus Kustom
              </button>
            </>
          )}
        </div>
        {importMsg && (
          <div className={`w-full text-xs font-semibold rounded-lg px-3 py-2 ${importMsg.ok ? 'bg-emerald-100 text-emerald-900 border border-emerald-700/35' : 'bg-red-100 text-red-900 border border-red-700/35'}`}>
            {importMsg.text}
          </div>
        )}
      </div>

      {/* Collapsible Glossary */}
      {showGlossary && (
        <div className="parchment-surface rounded-xl p-5 mb-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 animate-enter">
          {GLOSSARY_TERMS.map((g) => (
            <div key={g.term} className="rounded-lg bg-[#fbf5e8] border border-[#c8b28d] p-3">
              <div className="font-display font-bold text-xs text-[#7e191e] mb-1">{g.term}</div>
              <p className="text-xs text-[#24150e] leading-snug mb-1">{g.meaning}</p>
              <p className="text-[11px] text-[#5c4333] italic">Contoh: {g.example}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filter Bar */}
      <div className="bronze-plaque rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
        <div className="relative">
          <Search className="w-4 h-4 stage-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            aria-label="Cari soal atau subtopik"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari soal atau subtopik..."
            className="w-full rounded-lg bg-[#fbf5e8] dark:bg-[#140b08] border border-[#b79d72] dark:border-[#d5a542]/30 focus:border-[#d5a542] pl-9 pr-3 py-2 text-sm text-[#24150e] dark:text-[#f6efe0] outline-none"
          />
        </div>
        <select
          aria-label="Filter subbab"
          value={subbab}
          onChange={(e) => setSubbab(e.target.value as ScopeFilter)}
          className="rounded-lg bg-[#fbf5e8] dark:bg-[#140b08] border border-[#b79d72] dark:border-[#d5a542]/30 px-3 py-2 text-sm text-[#24150e] dark:text-[#f6efe0] outline-none"
        >
          <option value="ALL">Semua Subbab (A, B, C)</option>
          <option value="A">Subbab A (1–60)</option>
          <option value="BC">Subbab B & C (61–80)</option>
        </select>
        <select
          aria-label="Filter tipe soal"
          value={type}
          onChange={(e) => setType(e.target.value as TypeFilter)}
          className="rounded-lg bg-[#fbf5e8] dark:bg-[#140b08] border border-[#b79d72] dark:border-[#d5a542]/30 px-3 py-2 text-sm text-[#24150e] dark:text-[#f6efe0] outline-none"
        >
          <option value="ALL">Semua Tipe</option>
          <option value="ringkas">Ringkas (Buzzer)</option>
          <option value="kasus">Studi Kasus (Pair Duel)</option>
        </select>
        <select
          aria-label="Filter status audit"
          value={audit}
          onChange={(e) => setAudit(e.target.value as AuditFilter)}
          className="rounded-lg bg-[#fbf5e8] dark:bg-[#140b08] border border-[#b79d72] dark:border-[#d5a542]/30 px-3 py-2 text-sm text-[#24150e] dark:text-[#f6efe0] outline-none"
        >
          <option value="ALL">Semua Status Audit</option>
          <option value="REVISED">Revisi v2.0 (5 Soal)</option>
          <option value="NEW">Ekspansi Baru / Kustom</option>
        </select>
        <button
          type="button"
          onClick={() => setShowAns((s) => !s)}
          className="rounded-lg bg-[#7e191e] hover:bg-[#992228] text-[#fdf6e7] px-3 py-2 text-xs font-bold border border-[#d5a542]/45 flex items-center justify-center gap-1.5 whitespace-nowrap"
        >
          {showAns ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          {showAns ? 'Sembunyikan Kunci' : 'Tampilkan Kunci'}
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="parchment-surface rounded-xl p-10 text-center text-[#5c4333] text-sm">
          Tidak ada soal yang cocok dengan pencarian dan filter saat ini.
        </div>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((item) => (
            <article key={item.id} className="parchment-surface rounded-xl p-5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5c4333] mb-2">
                <span className={`font-bold ${item.paket === 'A' ? 'text-[#194572]' : 'text-[#7e191e]'}`}>
                  Paket {item.paket} · #{item.id}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">P#{item.pairId} / Bab {item.subbab}</span>
                <span aria-hidden="true">·</span>
                <span>{item.type === 'ringkas' ? 'Ringkas' : 'Studi Kasus'}</span>
                {item.id >= 1000 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#194572] font-bold">Soal Kustom Guru</span>
                  </>
                )}
                {item.revised && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerald-800 font-bold">Revisi v2.0</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#24150e]">{item.subtopik}</span>
              </div>

              {item.revised && (
                <p className="text-xs text-emerald-900 bg-emerald-100/80 border border-emerald-700/25 rounded-lg px-3 py-1.5 mb-2.5">
                  <strong>Catatan Audit:</strong> {item.revised}
                </p>
              )}

              <p className="text-sm sm:text-base font-bold text-[#24150e] leading-snug mb-3">
                {item.q}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs mb-2">
                {item.options.map((opt, idx) => {
                  const isKey = showAns && idx === item.ans;
                  return (
                    <div
                      key={idx}
                      className={`px-3 py-2 rounded-lg border ${
                        isKey
                          ? 'bg-emerald-100/90 border-emerald-700/50 text-emerald-950 font-bold'
                          : 'bg-[#fbf5e8] border-[#d3be97] text-[#3b2517]'
                      }`}
                    >
                      {answerIndexToLetter(idx)}. {opt}
                    </div>
                  );
                })}
              </div>

              {showAns && (
                <p className="pt-2.5 mt-2.5 border-t border-[#d8c4a0] text-xs text-[#3b2517] leading-relaxed">
                  <strong className="text-emerald-800">Kunci {answerIndexToLetter(item.ans)}:</strong> {item.exp}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

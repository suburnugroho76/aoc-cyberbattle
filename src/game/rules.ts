import { QUESTIONS, type Question, type QuestionPair, type QuestionType, type Subbab } from '../data/questions';

export type ScopeFilter = 'ALL' | 'A' | 'BC';
export type TypeFilter = 'ALL' | QuestionType;
export type AuditFilter = 'ALL' | 'REVISED' | 'NEW';

export interface PowerUps {
  '5050': boolean;
  freeze: boolean;
  double: boolean;
  hint: boolean;
}

export interface TeamState {
  name: string;
  districtId: string;
  scoreAoc: number;
  pureCorrect: number;
  pureTotal: number;
  streak: number;
  roundScores: number[];
  pu: PowerUps;
}

export interface Predikat {
  label: string;
  short: string;
  tone: 'emerald' | 'sapphire' | 'amber' | 'crimson';
}

export interface SoloStageConfig {
  id: number;
  name: string;
  title: string;
  districtId: string;
  acc: number;
  count: number;
  timer: number;
}

export const SOLO_STAGES: SoloStageConfig[] = [
  { id: 0, name: 'Rookie Firewall', title: 'Perempat Final', districtId: 'd2', acc: 0.6, count: 5, timer: 30 },
  { id: 1, name: 'Cipher Specialist', title: 'Semifinal', districtId: 'd6', acc: 0.75, count: 7, timer: 25 },
  { id: 2, name: 'Grandmaster Warden', title: 'Grand Final', districtId: 'd12', acc: 0.85, count: 10, timer: 20 },
];

export const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function createTeamState(name: string, districtId: string): TeamState {
  return {
    name,
    districtId,
    scoreAoc: 0,
    pureCorrect: 0,
    pureTotal: 0,
    streak: 0,
    roundScores: [],
    pu: { '5050': true, freeze: true, double: true, hint: true },
  };
}

export function shuffleArray<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function calcPureAccuracy(pureCorrect: number, pureTotal: number): number {
  if (pureTotal <= 0) return 0;
  return Math.round((pureCorrect / pureTotal) * 100);
}

export function calcBuzzerPoints(streakAfterWin: number, doubleActive: boolean): number {
  const bonus = Math.min(Math.max(streakAfterWin - 1, 0), 4) * 20;
  const base = 100 + bonus;
  return doubleActive ? base * 2 : base;
}

export function clampChallengePoints(requested: number, currentScore: number): number {
  const safeReq = Math.max(0, Math.round(requested));
  const safeScore = Math.max(0, Math.round(currentScore));
  return Math.min(safeReq, safeScore);
}

export function calcStakeDelta(isCorrect: boolean, currentScore: number, stake: number): number {
  const effectiveStake = clampChallengePoints(stake, currentScore);
  if (isCorrect) return currentScore + 100 + effectiveStake;
  return Math.max(0, currentScore - effectiveStake);
}

export function getPredikat(pct: number): Predikat {
  if (pct >= 90) return { label: 'Sangat Baik (A)', short: 'A', tone: 'emerald' };
  if (pct >= 75) return { label: 'Baik (B)', short: 'B', tone: 'sapphire' };
  if (pct >= 60) return { label: 'Cukup (C)', short: 'C', tone: 'amber' };
  return { label: 'Perlu Bimbingan', short: 'D', tone: 'crimson' };
}

export function answerIndexToLetter(ans: number): string {
  return OPTION_LETTERS[ans] ?? 'A';
}

export function buildAllPairs(questions: Question[] = QUESTIONS): QuestionPair[] {
  const pairIds = Array.from(new Set(questions.map((q) => q.pairId))).sort((a, b) => a - b);
  const pairs: QuestionPair[] = [];
  for (const pid of pairIds) {
    const qA = questions.find((q) => q.pairId === pid && q.paket === 'A');
    const qB = questions.find((q) => q.pairId === pid && q.paket === 'B');
    if (qA && qB) pairs.push({ pairId: pid, qA, qB });
  }
  return pairs;
}

export function filterPairs(
  scope: ScopeFilter,
  typeFilter: TypeFilter,
  questions: Question[] = QUESTIONS
): QuestionPair[] {
  return buildAllPairs(questions).filter(({ qA, qB }) => {
    if (scope === 'A' && qA.subbab !== 'A') return false;
    if (scope === 'BC' && qA.subbab === 'A') return false;
    if (typeFilter !== 'ALL' && qA.type !== typeFilter && qB.type !== typeFilter) return false;
    return true;
  });
}

export function filterQuestions(
  params: {
    search: string;
    subbab: ScopeFilter;
    type: TypeFilter;
    audit: AuditFilter;
  },
  questions: Question[] = QUESTIONS
): Question[] {
  const kw = params.search.trim().toLowerCase();
  return questions.filter((item) => {
    if (params.subbab === 'A' && item.subbab !== 'A') return false;
    if (params.subbab === 'BC' && item.subbab === 'A') return false;
    if (params.type !== 'ALL' && item.type !== params.type) return false;
    if (params.audit === 'REVISED' && !item.revised) return false;
    if (params.audit === 'NEW' && !item.isNew) return false;
    if (
      kw &&
      !item.q.toLowerCase().includes(kw) &&
      !item.subtopik.toLowerCase().includes(kw) &&
      !String(item.id).includes(kw)
    ) {
      return false;
    }
    return true;
  });
}

export function generateRoomCode(length = 4): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < length; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function escapeCsvCell(value: unknown): string {
  return `"${String(value ?? '').replace(/"/g, '""')}"`;
}

export function calcLiveAnswerPoints(isCorrect: boolean, elapsedMs: number, limitSec: number): number {
  if (!isCorrect) return 0;
  const maxMs = Math.max(limitSec * 1000, 1000);
  const ratio = Math.max(0, Math.min(1, 1 - elapsedMs / maxMs));
  return 100 + Math.round(ratio * 50);
}

export interface DistrictMatrixRow {
  districtId: string;
  roundScores: number[];
  bonus: number;
  grandTotal: number;
  accuracy: number;
  membersCount: number;
}

export function sortDistrictStandings(rows: DistrictMatrixRow[]): DistrictMatrixRow[] {
  return [...rows].sort((a, b) => {
    if (b.grandTotal !== a.grandTotal) return b.grandTotal - a.grandTotal;
    if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
    return a.districtId.localeCompare(b.districtId);
  });
}

// Parse simple RFC-4180 CSV lines (supports quoted fields with commas & escaped quotes)
export function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      cells.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}

export function parseImportedQuestionsCsv(csvText: string): { questions: Question[]; errors: string[] } {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return { questions: [], errors: ['Berkas CSV minimal berisi 1 baris header dan 1 baris soal.'] };
  }

  const errors: string[] = [];
  const questions: Question[] = [];
  const header = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  const col = (names: string[], fallback: number) => {
    const idx = header.findIndex((h) => names.includes(h));
    return idx >= 0 ? idx : fallback;
  };

  const iSubtopik = col(['subtopik', 'topik', 'materi'], 0);
  const iSubbab = col(['subbab', 'bab'], 1);
  const iType = col(['type', 'tipe'], 2);
  const iQ = col(['q', 'soal', 'pertanyaan'], 3);
  const iA = col(['optiona', 'a', 'pilihan_a'], 4);
  const iB = col(['optionb', 'b', 'pilihan_b'], 5);
  const iC = col(['optionc', 'c', 'pilihan_c'], 6);
  const iD = col(['optiond', 'd', 'pilihan_d'], 7);
  const iAns = col(['ans', 'kunci', 'kunci_huruf', 'jawaban'], 8);
  const iHint = col(['hint', 'petunjuk'], 9);
  const iExp = col(['exp', 'pembahasan'], 10);

  for (let r = 1; r < lines.length; r++) {
    const cells = parseCsvLine(lines[r]);
    const qText = cells[iQ] || '';
    const optA = cells[iA] || '';
    const optB = cells[iB] || '';
    const optC = cells[iC] || '';
    const optD = cells[iD] || '';
    if (!qText || !optA || !optB || !optC || !optD) {
      errors.push(`Baris ${r + 1}: pertanyaan atau opsi A–D ada yang kosong.`);
      continue;
    }

    const rawAns = String(cells[iAns] ?? '').trim().toUpperCase();
    let ans = 0;
    if (['A', 'B', 'C', 'D'].includes(rawAns)) ans = ['A', 'B', 'C', 'D'].indexOf(rawAns);
    else if (['0', '1', '2', '3'].includes(rawAns)) ans = Number(rawAns);
    else {
      errors.push(`Baris ${r + 1}: kunci jawaban "${rawAns}" tidak valid (gunakan A/B/C/D atau 0–3).`);
      continue;
    }

    const rawSubbab = String(cells[iSubbab] ?? 'A').trim().toUpperCase();
    const subbab: Subbab = rawSubbab === 'B' || rawSubbab === 'C' ? rawSubbab : 'A';
    const rawType = String(cells[iType] ?? 'ringkas').trim().toLowerCase();
    const type: QuestionType = rawType === 'kasus' ? 'kasus' : 'ringkas';

    const idx = questions.length;
    questions.push({
      id: 1001 + idx,
      pairId: 101 + Math.floor(idx / 2),
      paket: idx % 2 === 0 ? 'A' : 'B',
      subbab,
      subtopik: cells[iSubtopik] || 'Soal Kustom Guru',
      type,
      q: qText,
      options: [optA, optB, optC, optD],
      ans,
      hint: cells[iHint] || 'Baca pertanyaan dengan teliti.',
      exp: cells[iExp] || `Jawaban yang tepat adalah ${OPTION_LETTERS[ans]}.`,
      isNew: true,
    });
  }

  return { questions, errors };
}

export function buildCsvTemplate(): string {
  const header = ['subtopik', 'subbab', 'type', 'q', 'optionA', 'optionB', 'optionC', 'optionD', 'kunci_huruf', 'hint', 'exp'];
  const sample1 = [
    'Contoh Topik Keamanan',
    'A',
    'ringkas',
    'Contoh pertanyaan: simbol protokol web terenkripsi pada peramban adalah...',
    'HTTP',
    'HTTPS',
    'FTP',
    'TELNET',
    'B',
    'Perhatikan huruf S di belakangnya.',
    'HTTPS menambahkan lapisan enkripsi TLS/SSL untuk mengamankan komunikasi peramban.',
  ].map(escapeCsvCell);
  const sample2 = [
    'Contoh Topik Keamanan',
    'A',
    'ringkas',
    'Contoh pertanyaan pasangan: ikon gembok pada bilah alamat peramban menandakan...',
    'Koneksi terenkripsi HTTPS aktif',
    'Wi-Fi tanpa kata sandi',
    'Komputer bebas virus selamanya',
    'Mode hemat baterai aktif',
    'A',
    'Terkait keamanan jalur transmisi.',
    'Ikon gembok menunjukkan sambungan memakai HTTPS sehingga data lebih aman dari penyadapan.',
  ].map(escapeCsvCell);
  return [header.join(','), sample1.join(','), sample2.join(',')].join('\n');
}

export function disambiguatePlayerName(desired: string, existingNames: string[]): string {
  const base = desired.trim().slice(0, 24) || 'Peserta';
  const taken = new Set(existingNames.map((n) => n.trim().toLowerCase()));
  if (!taken.has(base.toLowerCase())) return base;
  let i = 2;
  while (taken.has(`${base} (${i})`.toLowerCase())) i += 1;
  return `${base} (${i})`;
}

export interface QuestionAttempt {
  qId: number;
  subbab: string;
  subtopik: string;
  correct: boolean;
  side: 'A' | 'B';
}

export function computeVerifyCode(params: {
  name: string;
  kelas: string;
  absen: string;
  scoreAoc: number;
  correct: number;
  total: number;
  dateStamp: string;
}): string {
  const raw = [
    params.name.trim().toUpperCase(),
    params.kelas.trim().toUpperCase(),
    params.absen.trim().toUpperCase(),
    Math.round(params.scoreAoc),
    params.correct,
    params.total,
    params.dateStamp.slice(0, 10),
    'CYBERBATTLE-AOC',
  ].join('|');

  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 = (Math.imul(h2 ^ ch, 0x85ebca6b) >>> 0);
  }
  const p1 = h1.toString(16).toUpperCase().padStart(8, '0').slice(0, 4);
  const p2 = h2.toString(16).toUpperCase().padStart(8, '0').slice(0, 4);
  return `CB-${p1}-${p2}`;
}

export function buildSubtopicSummary(attempts: QuestionAttempt[]): {
  mastered: string[];
  review: string[];
} {
  const stats = new Map<string, { ok: number; total: number }>();
  for (const a of attempts) {
    const key = a.subtopik.trim() || `Subbab ${a.subbab}`;
    const cur = stats.get(key) ?? { ok: 0, total: 0 };
    cur.total += 1;
    if (a.correct) cur.ok += 1;
    stats.set(key, cur);
  }
  const mastered: string[] = [];
  const review: string[] = [];
  for (const [topic, s] of stats.entries()) {
    if (s.ok === s.total) mastered.push(topic);
    else review.push(topic);
  }
  return { mastered, review };
}

export function toLocalDateStamp(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function normalizeVerifyCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
}

const ID_MONTHS: Record<string, string> = {
  januari: '01',
  februari: '02',
  maret: '03',
  april: '04',
  mei: '05',
  juni: '06',
  juli: '07',
  agustus: '08',
  september: '09',
  oktober: '10',
  november: '11',
  desember: '12',
};

export function parsePortfolioSummaryText(text: string): {
  name?: string;
  kelas?: string;
  absen?: string;
  scoreAoc?: string;
  correct?: string;
  total?: string;
  dateStamp?: string;
  verifyCode?: string;
} {
  const out: {
    name?: string;
    kelas?: string;
    absen?: string;
    scoreAoc?: string;
    correct?: string;
    total?: string;
    dateStamp?: string;
    verifyCode?: string;
  } = {};

  const nameMatch = text.match(/Nama:\s*(.+)/i);
  if (nameMatch) out.name = nameMatch[1].trim();

  const kelasAbsenMatch = text.match(/Kelas\s*\/\s*Absen:\s*([^/\n]+?)\s*\/\s*No\.?\s*([^\n]+)/i);
  if (kelasAbsenMatch) {
    const k = kelasAbsenMatch[1].trim();
    const a = kelasAbsenMatch[2].trim();
    out.kelas = k === '-' ? '' : k;
    out.absen = a === '-' ? '' : a;
  }

  const scoreMatch = text.match(/Skor AOC:\s*(\d+)/i);
  if (scoreMatch) out.scoreAoc = scoreMatch[1];

  const accMatch = text.match(/Akurasi Murni:.*?\((\d+)\s*\/\s*(\d+)\)/i);
  if (accMatch) {
    out.correct = accMatch[1];
    out.total = accMatch[2];
  }

  const dateMatch = text.match(/Waktu Selesai:\s*(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/i);
  if (dateMatch) {
    const day = dateMatch[1].padStart(2, '0');
    const month = ID_MONTHS[dateMatch[2].toLowerCase()];
    const year = dateMatch[3];
    if (month) out.dateStamp = `${year}-${month}-${day}`;
  }

  const codeMatch = text.match(/(CB-[A-F0-9]{4}-[A-F0-9]{4})/i);
  if (codeMatch) out.verifyCode = codeMatch[1].toUpperCase();

  return out;
}



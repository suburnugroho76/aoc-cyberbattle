import type { Question } from '../data/questions';

export type ThemeMode = 'dark' | 'light';

export interface HofEntry {
  id: string;
  mode: string;
  winner: string;
  districtId: string;
  score: number;
  acc: number;
  date: string;
}

export interface DistrictMatchRecord {
  id: string;
  districtId: string;
  teamName: string;
  score: number;
  acc: number;
  mode: string;
  date: string;
}

export interface LastMatchSummaryRow {
  team: string;
  districtId: string;
  scoreAoc: number;
  pureCorrect: number;
  pureTotal: number;
  acc: number;
  date: string;
}

const LS_HOF = 'aoc_v2_hof';
const LS_DISTRICT_LEDGER = 'aoc_v2_district_ledger';
const LS_PAIRS = 'aoc_v2_played_pairs';
const LS_BRACKET = 'aoc_v2_bracket';
const LS_LAST_MATCH = 'aoc_v2_last_match';
const LS_ALIASES = 'aoc_v2_district_aliases';
const LS_THEME = 'aoc_v2_theme';
const LS_CUSTOM_QUESTIONS = 'aoc_v2_custom_questions';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function getHofEntries(): HofEntry[] {
  return readJson<HofEntry[]>(LS_HOF, []);
}

export function saveHofEntry(entry: Omit<HofEntry, 'id' | 'date'>): HofEntry[] {
  const list = getHofEntries();
  const next: HofEntry[] = [
    {
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date: new Date().toLocaleString('id-ID'),
    },
    ...list,
  ].slice(0, 40);
  try {
    localStorage.setItem(LS_HOF, JSON.stringify(next));
  } catch {
    // ignore quota
  }
  return next;
}

export function getDistrictLedger(): DistrictMatchRecord[] {
  return readJson<DistrictMatchRecord[]>(LS_DISTRICT_LEDGER, []);
}

export function saveDistrictMatchRecords(
  entries: Omit<DistrictMatchRecord, 'id' | 'date'>[]
): DistrictMatchRecord[] {
  const list = getDistrictLedger();
  const now = new Date().toLocaleString('id-ID');
  const stamped = entries.map((e, idx) => ({
    ...e,
    id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
    date: now,
  }));
  const next = [...stamped, ...list].slice(0, 120);
  try {
    localStorage.setItem(LS_DISTRICT_LEDGER, JSON.stringify(next));
  } catch {
    // ignore quota
  }
  return next;
}

export function clearHofAndLedger(): void {
  try {
    localStorage.removeItem(LS_HOF);
    localStorage.removeItem(LS_DISTRICT_LEDGER);
  } catch {
    // ignore
  }
}

export function getPlayedPairs(): number[] {
  return readJson<number[]>(LS_PAIRS, []);
}

export function setPlayedPairs(ids: number[]): void {
  try {
    localStorage.setItem(LS_PAIRS, JSON.stringify([...new Set(ids)]));
  } catch {
    // ignore
  }
}

export function getBracketUnlocked(): number {
  try {
    const val = parseInt(localStorage.getItem(LS_BRACKET) || '0', 10);
    return Number.isFinite(val) ? val : 0;
  } catch {
    return 0;
  }
}

export function setBracketUnlocked(level: number): void {
  try {
    localStorage.setItem(LS_BRACKET, String(Math.max(0, Math.min(2, level))));
  } catch {
    // ignore
  }
}

export function getLastMatchSummary(): LastMatchSummaryRow[] {
  return readJson<LastMatchSummaryRow[]>(LS_LAST_MATCH, []);
}

export function saveLastMatchSummary(rows: LastMatchSummaryRow[]): void {
  try {
    localStorage.setItem(LS_LAST_MATCH, JSON.stringify(rows));
  } catch {
    // ignore
  }
}

export function getDistrictAliases(): Record<string, string> {
  return readJson<Record<string, string>>(LS_ALIASES, {});
}

export function saveDistrictAliases(aliases: Record<string, string>): void {
  try {
    localStorage.setItem(LS_ALIASES, JSON.stringify(aliases));
  } catch {
    // ignore
  }
}

export function getStoredTheme(): ThemeMode {
  try {
    return localStorage.getItem(LS_THEME) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveStoredTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(LS_THEME, theme);
  } catch {
    // ignore
  }
}

export function getCustomQuestions(): Question[] {
  return readJson<Question[]>(LS_CUSTOM_QUESTIONS, []);
}

export function saveCustomQuestions(questions: Question[]): void {
  try {
    localStorage.setItem(LS_CUSTOM_QUESTIONS, JSON.stringify(questions));
  } catch {
    // ignore
  }
}

export function downloadTextFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export interface StudentProfile {
  fullName: string;
  kelas: string;
  absen: string;
  school: string;
  reflection: string;
}

export interface SoloHistoryRecord {
  id: string;
  dateIso: string;
  dateLabel: string;
  stageTitle: string;
  opponentName: string;
  scoreAoc: number;
  pureCorrect: number;
  pureTotal: number;
  acc: number;
}

const LS_STUDENT_PROFILE = 'aoc_v2_student_profile';
const LS_SOLO_HISTORY = 'aoc_v2_solo_history';

export function getStudentProfile(): StudentProfile {
  return readJson<StudentProfile>(LS_STUDENT_PROFILE, {
    fullName: '',
    kelas: '',
    absen: '',
    school: 'SMP Negeri 1 Purbalingga',
    reflection: '',
  });
}

export function saveStudentProfile(profile: StudentProfile): void {
  try {
    localStorage.setItem(LS_STUDENT_PROFILE, JSON.stringify(profile));
  } catch {
    // ignore quota
  }
}

export function getSoloHistory(): SoloHistoryRecord[] {
  return readJson<SoloHistoryRecord[]>(LS_SOLO_HISTORY, []);
}

export function saveSoloHistory(
  entry: Omit<SoloHistoryRecord, 'id' | 'dateIso' | 'dateLabel'>
): SoloHistoryRecord[] {
  const now = new Date();
  const list = getSoloHistory();
  const next: SoloHistoryRecord[] = [
    {
      ...entry,
      id: `${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
      dateIso: now.toISOString(),
      dateLabel: now.toLocaleString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    },
    ...list,
  ].slice(0, 30);
  try {
    localStorage.setItem(LS_SOLO_HISTORY, JSON.stringify(next));
  } catch {
    // ignore quota
  }
  return next;
}


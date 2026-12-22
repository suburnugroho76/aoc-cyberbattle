import type { Question, Subbab, QuestionType, Paket } from '../data/questions';
import type { ScopeFilter, TypeFilter } from './rules';

export type RoomPhase = 'lobby' | 'question' | 'reveal' | 'finished';

export interface PublicQuestion {
  id: number;
  pairId: number;
  paket: Paket;
  subbab: Subbab;
  subtopik: string;
  type: QuestionType;
  q: string;
  options: [string, string, string, string];
  ans?: number;
  exp?: string;
}

export interface RoomPlayerSnapshot {
  playerId: string;
  name: string;
  districtId: string;
  score: number;
  correct: number;
  total: number;
  connected: boolean;
  answeredCurrent: boolean;
  lastCorrect: boolean | null;
  lastPoints: number;
}

export interface DistrictStandingSnapshot {
  districtId: string;
  roundScores: number[];
  grandTotal: number;
  accuracy: number;
  membersCount: number;
  answeredCount: number;
}

export interface RoomConfig {
  scope: ScopeFilter;
  typeFilter: TypeFilter;
  roundCount: number;
  timerSec: number;
  useCustomQuestions?: boolean;
}

export interface RoomSnapshot {
  code: string;
  hostName: string;
  phase: RoomPhase;
  config: RoomConfig;
  roundIndex: number;
  totalRounds: number;
  timeLeft: number;
  currentQuestion: PublicQuestion | null;
  players: RoomPlayerSnapshot[];
  districtStandings: DistrictStandingSnapshot[];
  answerDistribution: [number, number, number, number];
  createdAt: number;
}

export type ServerEvent =
  | { type: 'room:state'; state: RoomSnapshot }
  | { type: 'room:joined'; code: string; role: 'host' | 'player'; playerId: string; hostToken?: string; state: RoomSnapshot }
  | { type: 'room:error'; message: string }
  | { type: 'answer:ack'; accepted: boolean; roundIndex: number; choice: number };

export type ClientEvent =
  | { type: 'room:create'; hostName: string; config: RoomConfig; customQuestions?: Question[] }
  | { type: 'room:join'; code: string; name: string; districtId: string; playerId?: string }
  | { type: 'room:rejoin_host'; code: string; hostToken: string }
  | { type: 'game:start'; code: string; hostToken: string }
  | { type: 'game:reveal'; code: string; hostToken: string }
  | { type: 'game:next'; code: string; hostToken: string }
  | { type: 'game:end'; code: string; hostToken: string }
  | { type: 'game:restart'; code: string; hostToken: string }
  | { type: 'answer:submit'; code: string; playerId: string; roundIndex: number; choice: number };

export function sanitizeQuestion(q: Question, includeAnswer: boolean): PublicQuestion {
  const base: PublicQuestion = {
    id: q.id,
    pairId: q.pairId,
    paket: q.paket,
    subbab: q.subbab,
    subtopik: q.subtopik,
    type: q.type,
    q: q.q,
    options: q.options,
  };
  if (includeAnswer) {
    base.ans = q.ans;
    base.exp = q.exp;
  }
  return base;
}

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Pause,
  Volume2,
  VolumeX,
  Zap,
  Shield,
  Clock,
  Lightbulb,
  Sparkles,
  LogOut,
  Check,
  X,
  EyeOff,
  Music,
} from 'lucide-react';
import type { Question, QuestionPair } from '../data/questions';
import {
  SOLO_STAGES,
  calcBuzzerPoints,
  calcPureAccuracy,
  calcStakeDelta,
  clampChallengePoints,
  createTeamState,
  shuffleArray,
  type QuestionAttempt,
  type TeamState,
} from '../game/rules';
import { sfx } from '../utils/audio';
import { DistrictBadge } from './AcademyEmblems';

export type ArenaMode = 'buzzer' | 'parallel' | 'solo';

export interface ArenaSessionConfig {
  mode: ArenaMode;
  soloStage: number;
  timerLimit: number;
  rounds: QuestionPair[] | Question[];
  teamAName: string;
  teamADistrict: string;
  teamBName: string;
  teamBDistrict: string;
  isRemedial?: boolean;
}

export function ArenaView({
  session,
  paused,
  soundOn,
  musicOn,
  districtAliases,
  onTogglePause,
  onToggleSound,
  onToggleMusic,
  onRequestExit,
  onFinish,
}: {
  session: ArenaSessionConfig;
  paused: boolean;
  soundOn: boolean;
  musicOn: boolean;
  districtAliases: Record<string, string>;
  onTogglePause: () => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onRequestExit: () => void;
  onFinish: (
    teamA: TeamState,
    teamB: TeamState,
    playedPairIds: number[],
    attempts: QuestionAttempt[]
  ) => void;
}) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [teamA, setTeamA] = useState<TeamState>(() =>
    createTeamState(session.teamAName, session.teamADistrict)
  );
  const [teamB, setTeamB] = useState<TeamState>(() =>
    createTeamState(session.teamBName, session.teamBDistrict)
  );
  const [timeLeft, setTimeLeft] = useState(session.timerLimit);
  const [phase, setPhase] = useState<'buzz' | 'answer' | 'done'>(
    session.mode === 'buzzer' ? 'buzz' : 'answer'
  );
  const [buzzedTeam, setBuzzedTeam] = useState<'A' | 'B' | null>(
    session.mode === 'solo' ? 'A' : null
  );
  const [stolenOnce, setStolenOnce] = useState(false);
  const [doubleActive, setDoubleActive] = useState(false);
  const [eliminatedOpts, setEliminatedOpts] = useState<number[]>([]);
  const [wrongOpts, setWrongOpts] = useState<number[]>([]);
  const [hintShown, setHintShown] = useState(false);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; title: string; exp: string } | null>(null);
  const [shakeSide, setShakeSide] = useState<'A' | 'B' | null>(null);
  const [aiStatus, setAiStatus] = useState<'idle' | 'thinking' | 'done'>('idle');
  const [aiLastResult, setAiLastResult] = useState<string>('');

  // Parallel Pair Duel states (Poin Tantangan clamped to <= current score)
  const [parPickA, setParPickA] = useState<number | null>(null);
  const [parPickB, setParPickB] = useState<number | null>(null);
  const [parStakeA, setParStakeA] = useState(0);
  const [parStakeB, setParStakeB] = useState(0);
  const [parRevealed, setParRevealed] = useState(false);

  const [buzzerSidePick, setBuzzerSidePick] = useState<'A' | 'B'>(() =>
    Math.random() < 0.5 ? 'A' : 'B'
  );

  const playedPairIdsRef = useRef<Set<number>>(new Set());
  const attemptsRef = useRef<QuestionAttempt[]>([]);

  const currentPair =
    session.mode === 'solo' ? null : (session.rounds[roundIdx] as QuestionPair | undefined) ?? null;
  const currentQ: Question | null =
    session.mode === 'solo'
      ? ((session.rounds[roundIdx] as Question | undefined) ?? null)
      : session.mode === 'buzzer' && currentPair
        ? buzzerSidePick === 'A'
          ? currentPair.qA
          : currentPair.qB
        : null;

  useEffect(() => {
    if (currentPair) {
      playedPairIdsRef.current.add(currentPair.pairId);
    } else if (currentQ) {
      playedPairIdsRef.current.add(currentQ.pairId);
    }
  }, [currentPair, currentQ]);

  const teamARef = useRef(teamA);
  const teamBRef = useRef(teamB);
  teamARef.current = teamA;
  teamBRef.current = teamB;

  const resetRoundUi = useCallback(() => {
    setTimeLeft(session.timerLimit);
    setPhase(session.mode === 'buzzer' ? 'buzz' : 'answer');
    setBuzzedTeam(session.mode === 'solo' ? 'A' : null);
    setStolenOnce(false);
    setDoubleActive(false);
    setEliminatedOpts([]);
    setWrongOpts([]);
    setHintShown(false);
    setSelectedOpt(null);
    setFeedback(null);
    setAiStatus('idle');
    setAiLastResult('');
    setParPickA(null);
    setParPickB(null);
    setParStakeA((prev) => clampChallengePoints(prev, teamARef.current.scoreAoc));
    setParStakeB((prev) => clampChallengePoints(prev, teamBRef.current.scoreAoc));
    setParRevealed(false);
    setBuzzerSidePick(Math.random() < 0.5 ? 'A' : 'B');
  }, [session.mode, session.timerLimit]);

  const triggerAiSoloTurn = useCallback(() => {
    if (session.isRemedial) return;
    setAiStatus('thinking');
    window.setTimeout(() => {
      const cfg = SOLO_STAGES[session.soloStage] ?? SOLO_STAGES[0];
      const ok = Math.random() < cfg.acc;
      setTeamB((prev) => {
        const nextStreak = ok ? prev.streak + 1 : 0;
        const gain = ok ? 100 + Math.min(nextStreak - 1, 3) * 15 : 0;
        setAiLastResult(ok ? `${prev.name} menjawab tepat (+${gain} AOC)` : `${prev.name} meleset pada ronde ini`);
        return {
          ...prev,
          pureTotal: prev.pureTotal + 1,
          pureCorrect: prev.pureCorrect + (ok ? 1 : 0),
          streak: nextStreak,
          scoreAoc: prev.scoreAoc + gain,
          roundScores: [...prev.roundScores, gain],
        };
      });
      setAiStatus('done');
    }, 550);
  }, [session.soloStage, session.isRemedial]);

  const revealParallel = useCallback(
    (pickA: number | null, pickB: number | null) => {
      if (parRevealed || !currentPair) return;
      setParRevealed(true);
      setPhase('done');
      sfx.correct();

      const okA = pickA === currentPair.qA.ans;
      const okB = pickB === currentPair.qB.ans;
      const effStakeA = clampChallengePoints(parStakeA, teamARef.current.scoreAoc);
      const effStakeB = clampChallengePoints(parStakeB, teamBRef.current.scoreAoc);

      if (pickA !== null) {
        attemptsRef.current.push({
          qId: currentPair.qA.id,
          subbab: currentPair.qA.subbab,
          subtopik: currentPair.qA.subtopik,
          correct: okA,
          side: 'A',
        });
      }
      if (pickB !== null) {
        attemptsRef.current.push({
          qId: currentPair.qB.id,
          subbab: currentPair.qB.subbab,
          subtopik: currentPair.qB.subtopik,
          correct: okB,
          side: 'B',
        });
      }

      setTeamA((prev) => ({
        ...prev,
        pureTotal: prev.pureTotal + (pickA !== null ? 1 : 0),
        pureCorrect: prev.pureCorrect + (okA ? 1 : 0),
        streak: okA ? prev.streak + 1 : 0,
        scoreAoc: pickA === null ? prev.scoreAoc : calcStakeDelta(okA, prev.scoreAoc, effStakeA),
        roundScores: [
          ...prev.roundScores,
          pickA === null ? 0 : okA ? 100 + effStakeA : -effStakeA,
        ],
      }));

      setTeamB((prev) => ({
        ...prev,
        pureTotal: prev.pureTotal + (pickB !== null ? 1 : 0),
        pureCorrect: prev.pureCorrect + (okB ? 1 : 0),
        streak: okB ? prev.streak + 1 : 0,
        scoreAoc: pickB === null ? prev.scoreAoc : calcStakeDelta(okB, prev.scoreAoc, effStakeB),
        roundScores: [
          ...prev.roundScores,
          pickB === null ? 0 : okB ? 100 + effStakeB : -effStakeB,
        ],
      }));
    },
    [parRevealed, currentPair, parStakeA, parStakeB]
  );

  const handleBuzz = useCallback(
    (side: 'A' | 'B') => {
      if (session.mode !== 'buzzer' || phase !== 'buzz' || paused) return;
      if (side === 'A') sfx.buzzAlpha();
      else sfx.buzzBravo();
      setBuzzedTeam(side);
      setPhase('answer');
    },
    [session.mode, phase, paused]
  );

  const handleSubmitChoice = useCallback(
    (idx: number) => {
      if (session.mode === 'parallel' || phase !== 'answer' || paused || !currentQ) return;
      if (eliminatedOpts.includes(idx) || wrongOpts.includes(idx)) return;

      const side = buzzedTeam ?? 'A';
      const isOk = idx === currentQ.ans;
      const team = side === 'A' ? teamARef.current : teamBRef.current;
      const updateTeam = side === 'A' ? setTeamA : setTeamB;

      setSelectedOpt(idx);
      attemptsRef.current.push({
        qId: currentQ.id,
        subbab: currentQ.subbab,
        subtopik: currentQ.subtopik,
        correct: isOk,
        side,
      });

      if (isOk) {
        sfx.correct();
        const nextStreak = team.streak + 1;
        const pts = calcBuzzerPoints(nextStreak, doubleActive);
        updateTeam((prev) => ({
          ...prev,
          pureTotal: prev.pureTotal + 1,
          pureCorrect: prev.pureCorrect + 1,
          streak: nextStreak,
          scoreAoc: prev.scoreAoc + pts,
          roundScores: [...prev.roundScores, pts],
        }));
        if (session.mode === 'solo') triggerAiSoloTurn();
        setPhase('done');
        setFeedback({
          ok: true,
          title: `${team.name} Benar · +${pts} Poin AOC`,
          exp: currentQ.exp,
        });
      } else {
        sfx.wrong();
        setShakeSide(side);
        window.setTimeout(() => setShakeSide(null), 320);

        updateTeam((prev) => ({
          ...prev,
          pureTotal: prev.pureTotal + 1,
          streak: 0,
        }));

        if (session.mode === 'buzzer' && !stolenOnce) {
          setStolenOnce(true);
          setWrongOpts((prev) => [...prev, idx]);
          setDoubleActive(false);
          setBuzzedTeam(side === 'A' ? 'B' : 'A');
          setTimeLeft(10);
          return;
        }

        if (session.mode === 'solo') triggerAiSoloTurn();
        setPhase('done');
        setFeedback({
          ok: false,
          title: `Kurang Tepat · Kunci: ${currentQ.options[currentQ.ans]}`,
          exp: currentQ.exp,
        });
      }
    },
    [
      session.mode,
      phase,
      paused,
      currentQ,
      eliminatedOpts,
      wrongOpts,
      buzzedTeam,
      doubleActive,
      stolenOnce,
      triggerAiSoloTurn,
    ]
  );

  const handlePowerUp = (kind: '5050' | 'freeze' | 'double' | 'hint') => {
    if (phase !== 'answer' || paused || !currentQ) return;
    const side = buzzedTeam ?? 'A';
    const team = side === 'A' ? teamA : teamB;
    if (!team.pu[kind]) return;

    sfx.powerup();
    const updater = side === 'A' ? setTeamA : setTeamB;
    updater((prev) => ({ ...prev, pu: { ...prev.pu, [kind]: false } }));

    if (kind === '5050') {
      const wrongIndices = shuffleArray([0, 1, 2, 3].filter((i) => i !== currentQ.ans && !wrongOpts.includes(i))).slice(0, 2);
      setEliminatedOpts((prev) => [...prev, ...wrongIndices]);
    } else if (kind === 'freeze') {
      setTimeLeft((t) => t + 10);
    } else if (kind === 'double') {
      setDoubleActive(true);
    } else if (kind === 'hint') {
      setHintShown(true);
    }
  };

  const handleAdvance = useCallback(() => {
    if (roundIdx + 1 >= session.rounds.length) {
      onFinish(
        teamARef.current,
        teamBRef.current,
        Array.from(playedPairIdsRef.current),
        [...attemptsRef.current]
      );
      return;
    }
    setRoundIdx((r) => r + 1);
    resetRoundUi();
  }, [roundIdx, session.rounds.length, onFinish, resetRoundUi]);

  const handleParallelPick = (side: 'A' | 'B', choice: number) => {
    if (parRevealed || paused) return;
    const nextA = side === 'A' ? choice : parPickA;
    const nextB = side === 'B' ? choice : parPickB;
    if (side === 'A') setParPickA(choice);
    else setParPickB(choice);
    if (nextA !== null && nextB !== null) {
      revealParallel(nextA, nextB);
    }
  };

  // Timer interval (FIXED: also ends cleanly when phase === 'buzz' reaches 0s!)
  useEffect(() => {
    if (paused || phase === 'done') return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (session.mode === 'parallel') {
            revealParallel(parPickA, parPickB);
          } else if (currentQ) {
            sfx.wrong();
            if (session.mode === 'solo' && phase === 'answer') triggerAiSoloTurn();
            setPhase('done');
            setFeedback({
              ok: false,
              title:
                phase === 'buzz'
                  ? `Waktu Rebutan Habis · Kunci: ${currentQ.options[currentQ.ans]}`
                  : `Waktu Habis · Kunci: ${currentQ.options[currentQ.ans]}`,
              exp: currentQ.exp,
            });
          }
          return 0;
        }
        if (prev <= 6) sfx.tick();
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [paused, phase, session.mode, currentQ, parPickA, parPickB, revealParallel, triggerAiSoloTurn]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (paused) return;

      if (session.mode !== 'parallel') {
        if (phase === 'buzz') {
          if (e.key === 'a' || e.key === 'A') handleBuzz('A');
          if (e.key === 'l' || e.key === 'L') handleBuzz('B');
        } else if (phase === 'answer' && ['1', '2', '3', '4'].includes(e.key)) {
          handleSubmitChoice(Number(e.key) - 1);
        } else if (phase === 'done' && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleAdvance();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paused, session.mode, phase, handleBuzz, handleSubmitChoice, handleAdvance]);

  const activeTeam = buzzedTeam === 'B' ? teamB : teamA;
  const pctTime = Math.max(0, Math.min(100, (timeLeft / Math.max(session.timerLimit, 1)) * 100));
  const timerBarColor =
    pctTime > 50 ? 'bg-emerald-500' : pctTime > 25 ? 'bg-amber-400' : 'bg-[#c43a40]';
  const timerText =
    pctTime > 50 ? 'text-emerald-600 dark:text-emerald-300' : pctTime > 25 ? 'text-amber-700 dark:text-[#f4d687]' : 'text-[#b42329] dark:text-[#ff9ea2]';

  const accA = calcPureAccuracy(teamA.pureCorrect, teamA.pureTotal);
  const accB = calcPureAccuracy(teamB.pureCorrect, teamB.pureTotal);

  return (
    <div className="max-w-[1400px] mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4">
      {/* Compact Arena Score HUD */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_220px_1fr] gap-3 items-stretch">
        <div
          className={`rounded-xl bg-[#12263e] border p-3 sm:p-4 flex items-center justify-between gap-3 transition-all text-[#f6efe0] ${
            buzzedTeam === 'A' ? 'border-[#f4d687] ring-2 ring-[#f4d687]/40' : 'border-[#3b82b6]/45'
          } ${shakeSide === 'A' ? 'animate-shake' : ''}`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <DistrictBadge districtId={teamA.districtId} size="md" tone="district" alias={districtAliases[teamA.districtId]} />
            <div className="min-w-0">
              <div className="font-display font-bold text-sm sm:text-base truncate">
                {teamA.name}
              </div>
              <div className="text-xs text-[#9ec7e6] font-mono tabular-nums">
                Akurasi {accA}% ({teamA.pureCorrect}/{teamA.pureTotal}) · Seri {teamA.streak}
              </div>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="font-mono text-2xl sm:text-3xl font-extrabold text-[#f4d687] tabular-nums leading-none">
              {Math.round(teamA.scoreAoc)}
            </div>
            <div className="text-[11px] font-display text-[#9ec7e6] tracking-wider mt-1">
              POIN AOC
            </div>
          </div>
        </div>

        <div className="bronze-plaque rounded-xl p-3 flex flex-col items-center justify-center text-center order-first md:order-none">
          <div className="w-full flex items-center justify-between text-[11px] font-mono stage-muted mb-1">
            <span className="tabular-nums font-bold">
              Ronde {roundIdx + 1}/{session.rounds.length}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleMusic();
                }}
                aria-label={musicOn && soundOn ? 'Matikan musik latar' : 'Nyalakan musik latar'}
                title={musicOn && soundOn ? 'Musik Latar: Aktif' : 'Musik Latar: Nonaktif'}
                className="relative p-1 rounded hover:bg-[#d5a542]/20 flex items-center justify-center text-[#9c6f19] dark:text-[#e7c572]"
              >
                <Music
                  className={`w-3.5 h-3.5 ${
                    musicOn && soundOn ? '' : 'opacity-50'
                  }`}
                />
                {(!musicOn || !soundOn) && (
                  <span
                    aria-hidden="true"
                    className="w-4 h-[1.5px] bg-[#9e2228] dark:bg-[#f0a5a8] rotate-[-45deg] rounded-full absolute"
                  />
                )}
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleSound();
                }}
                aria-label={soundOn ? 'Matikan suara' : 'Nyalakan suara'}
                title={soundOn ? 'Semua Suara & Efek: Aktif' : 'Semua Suara & Efek: Mati'}
                className="p-1 rounded hover:bg-[#d5a542]/20 text-[#9c6f19] dark:text-[#e7c572]"
              >
                {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onTogglePause();
                }}
                aria-label="Jeda pertandingan"
                className="p-1 rounded hover:bg-[#d5a542]/20 text-[#9c6f19] dark:text-[#e7c572]"
              >
                <Pause className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onRequestExit();
                }}
                aria-label="Keluar dari arena"
                className="p-1 rounded hover:bg-[#7e191e]/20 text-[#9e2228] dark:text-[#f0a5a8]"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <div className={`font-mono text-3xl font-extrabold tabular-nums leading-none ${timerText}`}>
            {timeLeft}s
          </div>
          <div className="w-full h-2 bg-black/25 rounded-full overflow-hidden mt-2">
            <div
              className={`h-full transition-all duration-200 ${timerBarColor}`}
              style={{ width: `${pctTime}%` }}
            />
          </div>
        </div>

        <div
          className={`rounded-xl bg-[#341115] border p-3 sm:p-4 flex items-center justify-between gap-3 transition-all text-[#f6efe0] ${
            buzzedTeam === 'B' ? 'border-[#f4d687] ring-2 ring-[#f4d687]/40' : 'border-[#b4363d]/45'
          } ${shakeSide === 'B' ? 'animate-shake' : ''}`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <DistrictBadge districtId={teamB.districtId} size="md" tone="district" alias={districtAliases[teamB.districtId]} />
            <div className="min-w-0">
              <div className="font-display font-bold text-sm sm:text-base truncate">
                {teamB.name}
              </div>
              <div className="text-xs text-[#f0b4b7] font-mono tabular-nums">
                {session.isRemedial
                  ? 'Mode Remedial'
                  : `Akurasi ${accB}% (${teamB.pureCorrect}/${teamB.pureTotal}) · ${session.mode === 'solo' ? 'AI' : `Seri ${teamB.streak}`}`}
              </div>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="font-mono text-2xl sm:text-3xl font-extrabold text-[#f4d687] tabular-nums leading-none">
              {Math.round(teamB.scoreAoc)}
            </div>
            <div className="text-[11px] font-display text-[#f0b4b7] tracking-wider mt-1">
              POIN AOC
            </div>
          </div>
        </div>
      </div>

      {/* Solo AI live thinking strip */}
      {session.mode === 'solo' && aiStatus !== 'idle' && (
        <div className="bronze-plaque rounded-lg px-4 py-2 text-xs font-semibold flex items-center justify-center gap-2">
          {aiStatus === 'thinking' ? (
            <>
              <Sparkles className="w-3.5 h-3.5 text-[#d5a542] animate-pulse" />
              <span>{teamB.name} (AI) sedang menganalisis soal...</span>
            </>
          ) : (
            <span className="text-[#194572] dark:text-[#f4d687]">{aiLastResult}</span>
          )}
        </div>
      )}

      {/* ===== MODE A & C: RAPID BUZZER / SOLO ===== */}
      {session.mode !== 'parallel' && currentQ && (
        <div className="flex flex-col xl:flex-row items-stretch gap-4">
          {session.mode === 'buzzer' && (
            <button
              type="button"
              disabled={phase !== 'buzz'}
              onClick={() => handleBuzz('A')}
              className={`buzzer-pad hidden xl:flex xl:w-52 shrink-0 rounded-2xl border-2 p-5 flex-col items-center justify-center text-center transition-all active:scale-95 ${
                phase === 'buzz'
                  ? 'bg-[#173e67] border-[#f4d687] text-[#fdf6e7] pulse-sapphire cursor-pointer'
                  : buzzedTeam === 'A'
                    ? 'bg-[#173e67] border-[#f4d687] text-[#fdf6e7]'
                    : 'bg-[#112338]/60 border-[#3b82b6]/30 text-[#7fa4c2] opacity-50 cursor-not-allowed'
              }`}
            >
              <Zap className="w-9 h-9 text-[#f4d687] mb-2" />
              <span className="font-display font-bold text-lg leading-tight">Buzzer Alpha</span>
              <span className="text-xs text-[#b5cde0] mt-1.5 truncate max-w-full">{teamA.name}</span>
              <span className="mt-3 text-xs font-mono text-[#f4d687]">Tombol [A]</span>
            </button>
          )}

          <div className="flex-1 min-w-0 parchment-surface rounded-2xl p-5 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#c8b28d] mb-4 text-xs text-[#5c4333]">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
                  <span className={`font-bold whitespace-nowrap ${currentQ.paket === 'A' ? 'text-[#194572]' : 'text-[#7e191e]'}`}>
                    Paket {currentQ.paket} · #{currentQ.id}
                  </span>
                  <span className="whitespace-nowrap">· Bab {currentQ.subbab}</span>
                  <span className="hidden sm:inline" aria-hidden="true">·</span>
                  <span className="font-semibold text-[#24150e] w-full sm:w-auto leading-snug">{currentQ.subtopik}</span>
                </div>
                <div className="flex items-center gap-3 font-bold">
                  {doubleActive && <span className="text-[#9c7424]">2x Poin Aktif</span>}
                  {stolenOnce && phase === 'answer' && (
                    <span className="text-[#7e191e]">
                      Rebut 10d · {activeTeam.name} (opsi lawan dicoret)
                    </span>
                  )}
                </div>
              </div>

              <h2 className="font-sans text-lg sm:text-2xl font-bold text-[#24150e] leading-snug mb-5">
                {currentQ.q}
              </h2>

              {session.mode === 'buzzer' && phase === 'buzz' && (
                <div className="grid xl:hidden grid-cols-2 gap-3 mb-5">
                  <button
                    type="button"
                    onClick={() => handleBuzz('A')}
                    className="buzzer-pad min-h-[88px] rounded-xl bg-[#173e67] border-2 border-[#d5a542] text-[#fdf6e7] font-display font-bold text-sm sm:text-base flex flex-col items-center justify-center p-3 pulse-sapphire leading-tight"
                  >
                    <Zap className="w-5 h-5 text-[#f4d687] mb-1" />
                    <span>Buzzer Alpha</span>
                    <span className="text-xs font-mono text-[#f4d687] mt-0.5">[A]</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBuzz('B')}
                    className="buzzer-pad min-h-[88px] rounded-xl bg-[#77171c] border-2 border-[#d5a542] text-[#fdf6e7] font-display font-bold text-sm sm:text-base flex flex-col items-center justify-center p-3 pulse-crimson leading-tight"
                  >
                    <Zap className="w-5 h-5 text-[#f4d687] mb-1" />
                    <span>Buzzer Bravo</span>
                    <span className="text-xs font-mono text-[#f4d687] mt-0.5">[L]</span>
                  </button>
                </div>
              )}

              {hintShown && (
                <div className="mb-4 p-3 rounded-lg bg-[#e2cda3] border border-[#9c7424]/45 text-xs sm:text-sm text-[#3b2517] flex items-start gap-2">
                  <Lightbulb className="w-4 h-4 text-[#7e191e] shrink-0 mt-0.5" />
                  <span>
                    <strong>Petunjuk:</strong> {currentQ.hint}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                {currentQ.options.map((opt, idx) => {
                  const isElim = eliminatedOpts.includes(idx);
                  const isWrongPrev = wrongOpts.includes(idx);
                  const isCorrectOpt = idx === currentQ.ans;
                  const isPicked = selectedOpt === idx;

                  let style =
                    'bg-[#fbf5e8] border-[#c4ac82] text-[#24150e] hover:border-[#7e191e] hover:bg-[#f2e5c9]';
                  if (phase === 'done') {
                    if (isCorrectOpt) {
                      style = 'bg-emerald-100 border-emerald-700 text-emerald-950 font-bold';
                    } else if (isPicked) {
                      style = 'bg-red-100 border-[#7e191e] text-[#5e1115]';
                    } else {
                      style = 'bg-[#f1e5cd]/70 border-[#d6c29d] text-[#6e5645] opacity-70';
                    }
                  } else if (isElim || isWrongPrev) {
                    style = 'bg-[#e3d3b6] border-[#d3be97] text-[#8c735f] line-through opacity-45';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={phase !== 'answer' || isElim || isWrongPrev}
                      onClick={() => handleSubmitChoice(idx)}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-start gap-3 disabled:cursor-not-allowed ${style}`}
                    >
                      <span className="w-8 h-8 rounded-lg bg-[#2c1911] text-[#f4d687] font-mono font-bold text-sm flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="text-sm sm:text-base leading-snug pt-0.5">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-4 border-t border-[#c8b28d]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-[#5c4333]">
                    {phase === 'answer' ? `Bantuan ${activeTeam.name}:` : 'Bantuan (1x):'}
                  </span>
                  <button
                    type="button"
                    disabled={phase !== 'answer' || !activeTeam.pu['5050']}
                    onClick={() => handlePowerUp('5050')}
                    className="px-3 py-2 rounded-lg bg-[#e2cfa9] hover:bg-[#d4bd91] border border-[#9c7424]/40 text-xs font-bold text-[#24150e] flex items-center gap-1 disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    <Shield className="w-3.5 h-3.5 text-[#194572]" />
                    50:50
                  </button>
                  <button
                    type="button"
                    disabled={phase !== 'answer' || !activeTeam.pu.freeze}
                    onClick={() => handlePowerUp('freeze')}
                    className="px-3 py-2 rounded-lg bg-[#e2cfa9] hover:bg-[#d4bd91] border border-[#9c7424]/40 text-xs font-bold text-[#24150e] flex items-center gap-1 disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    <Clock className="w-3.5 h-3.5 text-emerald-800" />
                    +10 Detik
                  </button>
                  <button
                    type="button"
                    disabled={phase !== 'answer' || !activeTeam.pu.double}
                    onClick={() => handlePowerUp('double')}
                    title="Hanya menggandakan Poin AOC, bukan Akurasi %"
                    className="px-3 py-2 rounded-lg bg-[#e2cfa9] hover:bg-[#d4bd91] border border-[#9c7424]/40 text-xs font-bold text-[#24150e] flex items-center gap-1 disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#7e191e]" />
                    2x Poin
                  </button>
                  <button
                    type="button"
                    disabled={phase !== 'answer' || !activeTeam.pu.hint}
                    onClick={() => handlePowerUp('hint')}
                    className="px-3 py-2 rounded-lg bg-[#e2cfa9] hover:bg-[#d4bd91] border border-[#9c7424]/40 text-xs font-bold text-[#24150e] flex items-center gap-1 disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    <Lightbulb className="w-3.5 h-3.5 text-[#9c7424]" />
                    Petunjuk
                  </button>
                </div>

                <span className="text-xs text-[#5c4333] font-medium">
                  {phase === 'buzz'
                    ? 'Tekan buzzer untuk merebut giliran'
                    : phase === 'answer'
                      ? `Giliran ${activeTeam.name}`
                      : 'Tekan Enter untuk lanjut'}
                </span>
              </div>

              {feedback && (
                <div
                  className={`mt-4 rounded-xl p-4 sm:p-5 border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-enter ${
                    feedback.ok
                      ? 'bg-emerald-50 border-emerald-700/60 text-emerald-950'
                      : 'bg-red-50 border-[#7e191e]/60 text-[#3c0f12]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="font-display font-bold text-base flex items-center gap-2">
                      {feedback.ok ? (
                        <Check className="w-5 h-5 text-emerald-700 shrink-0" />
                      ) : (
                        <X className="w-5 h-5 text-[#7e191e] shrink-0" />
                      )}
                      {feedback.title}
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed opacity-90">{feedback.exp}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAdvance}
                    className="shrink-0 px-6 py-3 rounded-lg bg-[#7e191e] hover:bg-[#992228] text-[#fdf6e7] font-bold text-sm border border-[#d5a542] whitespace-nowrap"
                  >
                    {roundIdx + 1 >= session.rounds.length ? 'Lihat Podium' : 'Lanjut Ronde'}
                  </button>
                </div>
              )}
            </div>
          </div>

          {session.mode === 'buzzer' && (
            <button
              type="button"
              disabled={phase !== 'buzz'}
              onClick={() => handleBuzz('B')}
              className={`buzzer-pad hidden xl:flex xl:w-52 shrink-0 rounded-2xl border-2 p-5 flex-col items-center justify-center text-center transition-all active:scale-95 ${
                phase === 'buzz'
                  ? 'bg-[#77171c] border-[#f4d687] text-[#fdf6e7] pulse-crimson cursor-pointer'
                  : buzzedTeam === 'B'
                    ? 'bg-[#77171c] border-[#f4d687] text-[#fdf6e7]'
                    : 'bg-[#361216]/60 border-[#b4363d]/30 text-[#bd8184] opacity-50 cursor-not-allowed'
              }`}
            >
              <Zap className="w-9 h-9 text-[#f4d687] mb-2" />
              <span className="font-display font-bold text-lg leading-tight">Buzzer Bravo</span>
              <span className="text-xs text-[#f0b4b7] mt-1.5 truncate max-w-full">{teamB.name}</span>
              <span className="mt-3 text-xs font-mono text-[#f4d687]">Tombol [L]</span>
            </button>
          )}
        </div>
      )}

      {/* ===== MODE B: PAIR DUEL PARALEL + POIN TANTANGAN (CLAMPED) ===== */}
      {session.mode === 'parallel' && currentPair && (
        <div className="space-y-4">
          <div className="bronze-plaque rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#7e191e] dark:text-[#e7c572]">
                Pasangan #{currentPair.pairId} · Bab {currentPair.qA.subbab} · Poin Tantangan maksimal sesuai skor saat ini
              </p>
              <h3 className="font-display text-lg font-bold">{currentPair.qA.subtopik}</h3>
            </div>
            {!parRevealed ? (
              <button
                type="button"
                onClick={() => revealParallel(parPickA, parPickB)}
                className="px-5 py-2.5 rounded-lg bg-[#d5a542] hover:bg-[#e8be63] text-[#1c100a] font-bold text-sm whitespace-nowrap"
              >
                Buka Kedua Jawaban
              </button>
            ) : (
              <button
                type="button"
                onClick={handleAdvance}
                className="px-6 py-2.5 rounded-lg bg-[#7e191e] hover:bg-[#992228] text-[#fdf6e7] font-bold text-sm border border-[#d5a542] whitespace-nowrap"
              >
                {roundIdx + 1 >= session.rounds.length ? 'Lihat Podium' : 'Lanjut Pasangan'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[
              {
                side: 'A' as const,
                q: currentPair.qA,
                team: teamA,
                pick: parPickA,
                stake: clampChallengePoints(parStakeA, teamA.scoreAoc),
                setStake: setParStakeA,
                accent: 'text-[#194572]',
              },
              {
                side: 'B' as const,
                q: currentPair.qB,
                team: teamB,
                pick: parPickB,
                stake: clampChallengePoints(parStakeB, teamB.scoreAoc),
                setStake: setParStakeB,
                accent: 'text-[#7e191e]',
              },
            ].map((panel) => {
              const ok = panel.pick === panel.q.ans;
              const isHiddenLocked = !parRevealed && panel.pick !== null;
              return (
                <div key={panel.side} className="parchment-surface rounded-2xl p-5 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#c8b28d] mb-3">
                      <span className={`font-display font-bold text-sm ${panel.accent}`}>
                        {panel.team.name} · Paket {panel.side} (#{panel.q.id})
                      </span>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-[#4a3123]">
                        <span>Poin Tantangan:</span>
                        <select
                          disabled={parRevealed || panel.team.scoreAoc < 50}
                          value={panel.stake}
                          onChange={(e) => panel.setStake(Number(e.target.value))}
                          title={panel.team.scoreAoc < 50 ? 'Butuh minimal 50 poin untuk memasang Poin Tantangan' : 'Pilih jumlah Poin Tantangan'}
                          className="max-w-[140px] rounded bg-[#fbf5e8] border border-[#b79d72] px-2 py-1 font-mono text-xs text-[#24150e] disabled:opacity-60"
                        >
                          {[0, 50, 100, 200].map((v) => (
                            <option key={v} value={v} disabled={v > panel.team.scoreAoc}>
                              {v}{v > panel.team.scoreAoc ? ' (kurang)' : ''}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <p className="text-base font-bold text-[#24150e] leading-snug mb-4">
                      {panel.q.q}
                    </p>

                    {isHiddenLocked ? (
                      <div className="rounded-xl bg-[#e3d3b6] border-2 border-dashed border-[#9c7424] p-8 text-center">
                        <EyeOff className="w-7 h-7 mx-auto text-[#5c4333] mb-2" />
                        <div className="font-display font-bold text-sm text-[#24150e]">
                          Jawaban {panel.team.name} Terkunci
                        </div>
                        <p className="text-xs text-[#5c4333] mt-1">
                          Pilihan disembunyikan agar tidak terlihat lawan hingga dibuka serentak.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {panel.q.options.map((opt, idx) => {
                          const isSel = panel.pick === idx;
                          const isKey = idx === panel.q.ans;
                          let cls = 'bg-[#fbf5e8] border-[#c8b28d] text-[#24150e] hover:border-[#9c7424]';
                          if (parRevealed) {
                            if (isKey) cls = 'bg-emerald-100 border-emerald-700 text-emerald-950 font-bold';
                            else if (isSel) cls = 'bg-red-100 border-[#7e191e] text-[#5e1115]';
                          }
                          return (
                            <button
                              key={idx}
                              type="button"
                              disabled={parRevealed}
                              onClick={() => handleParallelPick(panel.side, idx)}
                              className={`w-full text-left p-3.5 rounded-lg border-2 text-sm transition-colors flex items-start gap-2.5 disabled:cursor-not-allowed ${cls}`}
                            >
                              <span className="font-mono font-bold text-[#5c4333]">
                                {['A', 'B', 'C', 'D'][idx]}.
                              </span>
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-[#c8b28d] text-xs">
                    {!parRevealed ? (
                      <p className={`font-semibold ${panel.accent}`}>
                        {panel.pick !== null ? 'Menunggu tim lawan selesai.' : 'Sentuh pilihan untuk mengunci jawaban.'}
                      </p>
                    ) : (
                      <div className="space-y-1 text-[#3b2517]">
                        <p className={`font-bold ${panel.pick === null ? 'text-amber-800' : ok ? 'text-emerald-800' : 'text-[#7e191e]'}`}>
                          {panel.pick === null
                            ? 'Tidak sempat menjawab'
                            : ok
                              ? `Benar · +${100 + panel.stake} poin AOC`
                              : `Salah · -${panel.stake} poin tantangan`}
                        </p>
                        <p className="leading-relaxed">
                          <strong className="text-emerald-800">Kunci:</strong> {panel.q.options[panel.q.ans]}. {panel.q.exp}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

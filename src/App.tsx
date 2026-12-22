import React, { useCallback, useEffect, useState } from 'react';
import { QUESTIONS, type Question, type QuestionPair } from './data/questions';
import {
  SOLO_STAGES,
  buildAllPairs,
  calcPureAccuracy,
  escapeCsvCell,
  filterPairs,
  shuffleArray,
  toLocalDateStamp,
  type QuestionAttempt,
  type TeamState,
} from './game/rules';
import {
  isMusicEnabled,
  isSoundEnabled,
  setMusicEnabled,
  setMusicMood,
  setMusicPaused,
  setSoundEnabled,
  sfx,
  unlockAudio,
} from './utils/audio';
import {
  clearHofAndLedger,
  downloadTextFile,
  getBracketUnlocked,
  getCustomQuestions,
  getDistrictAliases,
  getDistrictLedger,
  getHofEntries,
  getPlayedPairs,
  getSoloHistory,
  getStoredTheme,
  saveCustomQuestions,
  saveDistrictAliases,
  saveDistrictMatchRecords,
  saveHofEntry,
  saveLastMatchSummary,
  saveSoloHistory,
  saveStoredTheme,
  setBracketUnlocked,
  setPlayedPairs,
  type DistrictMatchRecord,
  type HofEntry,
  type SoloHistoryRecord,
  type ThemeMode,
} from './utils/storage';
import { AmbientEmbersCanvas, ConfettiBurst } from './components/AmbientStageCanvas';
import { GameStartOverlay } from './components/GameStartOverlay';
import { TitleScreen, type ScreenId } from './components/TitleScreen';
import { DuelSetupView, type DuelConfig } from './components/DuelSetupView';
import { SoloHubView } from './components/SoloHubView';
import { ArenaView, type ArenaSessionConfig } from './components/ArenaView';
import { ResultPodiumView } from './components/ResultPodiumView';
import { MultiplayerHub } from './components/MultiplayerHub';
import { StageBoardView } from './components/StageBoardView';
import { LeaderboardView } from './components/LeaderboardView';
import { BankSoalView } from './components/BankSoalView';
import {
  ConfirmModal,
  DebatEtikaModal,
  GuideModal,
  PauseModal,
  RandomizerModal,
} from './components/Modals';
import { CreditsModal } from './components/CreditsModal';
import { PortfolioModal } from './components/PortfolioModal';

const DEFAULT_DUEL_CONFIG: DuelConfig = {
  format: 'buzzer',
  scope: 'ALL',
  typeFilter: 'ALL',
  roundCount: 10,
  timerLimit: 35,
  teamAName: 'Tim Alpha',
  teamADistrict: 'd1',
  teamBName: 'Tim Bravo',
  teamBDistrict: 'd4',
  useCustomQuestions: false,
};

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('title');
  const [theme, setTheme] = useState<ThemeMode>(() => getStoredTheme());
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  const [musicOn, setMusicOn] = useState(() => isMusicEnabled());
  const [duelConfig, setDuelConfig] = useState<DuelConfig>(DEFAULT_DUEL_CONFIG);
  const [session, setSession] = useState<ArenaSessionConfig | null>(null);
  const [sessionKey, setSessionKey] = useState(0);
  const [paused, setPaused] = useState(false);
  const [showGameStart, setShowGameStart] = useState(false);
  const [gameStartSubtitle, setGameStartSubtitle] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);

  const [hof, setHof] = useState<HofEntry[]>(() => getHofEntries());
  const [ledger, setLedger] = useState<DistrictMatchRecord[]>(() => getDistrictLedger());
  const [playedPairs, setPlayedPairsState] = useState<number[]>(() => getPlayedPairs());
  const [unlockedStage, setUnlockedStage] = useState<number>(() => getBracketUnlocked());
  const [districtAliases, setDistrictAliases] = useState<Record<string, string>>(() =>
    getDistrictAliases()
  );
  const [customQuestions, setCustomQuestions] = useState<Question[]>(() => getCustomQuestions());
  const [initialRoomCode, setInitialRoomCode] = useState('');

  const [resultState, setResultState] = useState<{
    title: string;
    teamA: TeamState;
    teamB: TeamState;
    primaryLabel: string;
    returnTo: ScreenId;
    mode: 'buzzer' | 'parallel' | 'solo';
    modeLabel: string;
    attempts: QuestionAttempt[];
    dateIso: string;
    dateLabel: string;
    soloHistory: SoloHistoryRecord[];
    isRemedial?: boolean;
    wrongQuestionIds: number[];
  } | null>(null);

  const [debatOpen, setDebatOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [randomizerOpen, setRandomizerOpen] = useState(false);
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [portfolioOpen, setPortfolioOpen] = useState(false);
  const [confirmExitOpen, setConfirmExitOpen] = useState(false);
  const [confirmClearHofOpen, setConfirmClearHofOpen] = useState(false);

  // Sync theme to <html data-theme="..."> for Tailwind v4 dark: variant + CSS vars
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveStoredTheme(theme);
  }, [theme]);

  // Sync game state to document.body.dataset.state
  useEffect(() => {
    if (screen === 'arena') {
      document.body.dataset.state = paused ? 'paused' : 'playing';
    } else if (screen === 'result') {
      document.body.dataset.state = 'gameover';
    } else if (screen === 'title') {
      document.body.dataset.state = 'title';
    } else {
      document.body.dataset.state = 'menu';
    }
  }, [screen, paused]);

  const launchDuel = useCallback(
    (cfg: DuelConfig, forcedPair?: QuestionPair) => {
      let rounds: QuestionPair[];
      if (forcedPair) {
        rounds = [forcedPair];
      } else if (cfg.useCustomQuestions && customQuestions.length >= 2) {
        let pool = shuffleArray(buildAllPairs(customQuestions));
        if (pool.length === 0) pool = shuffleArray(filterPairs(cfg.scope, cfg.typeFilter, QUESTIONS));
        rounds = pool.slice(0, Math.min(cfg.roundCount, pool.length));
      } else {
        let pool = shuffleArray(filterPairs(cfg.scope, cfg.typeFilter, QUESTIONS));
        if (pool.length === 0) pool = shuffleArray(filterPairs('ALL', 'ALL', QUESTIONS));
        rounds = pool.slice(0, Math.min(cfg.roundCount, pool.length));
      }

      const nextSession: ArenaSessionConfig = {
        mode: forcedPair ? 'parallel' : cfg.format,
        soloStage: 0,
        timerLimit: cfg.timerLimit,
        rounds,
        teamAName: cfg.teamAName.trim() || 'Tim Alpha',
        teamADistrict: cfg.teamADistrict,
        teamBName: cfg.teamBName.trim() || 'Tim Bravo',
        teamBDistrict: cfg.teamBDistrict,
      };
      setSession(nextSession);
      setSessionKey((k) => k + 1);
      setPaused(false);
      setShowConfetti(false);
      setScreen('arena');
      setGameStartSubtitle(
        nextSession.mode === 'buzzer' ? 'Rapid Buzzer Duel' : 'Pair Duel Paralel'
      );
      setShowGameStart(true);
      sfx.startGong();
      (document.activeElement as HTMLElement | null)?.blur?.();
    },
    [customQuestions]
  );

  const launchSoloStage = useCallback(
    (stageIdx: number) => {
      const cfg = SOLO_STAGES[stageIdx] ?? SOLO_STAGES[0];
      const pool = shuffleArray(QUESTIONS).slice(0, cfg.count);
      setSession({
        mode: 'solo',
        soloStage: stageIdx,
        timerLimit: cfg.timer,
        rounds: pool,
        teamAName: duelConfig.teamAName.trim() || 'Tim Alpha',
        teamADistrict: duelConfig.teamADistrict,
        teamBName: cfg.name,
        teamBDistrict: cfg.districtId,
      });
      setSessionKey((k) => k + 1);
      setPaused(false);
      setShowConfetti(false);
      setScreen('arena');
      setGameStartSubtitle(`Babak ${stageIdx + 1} · ${cfg.name}`);
      setShowGameStart(true);
      sfx.startGong();
      (document.activeElement as HTMLElement | null)?.blur?.();
    },
    [duelConfig.teamAName, duelConfig.teamADistrict]
  );

  const launchRemedial = useCallback(
    (wrongIds: number[]) => {
      const bank = [...QUESTIONS, ...customQuestions];
      const byId = new Map(bank.map((q) => [q.id, q]));
      const rounds = Array.from(new Set(wrongIds))
        .map((id) => byId.get(id))
        .filter((q): q is Question => Boolean(q));
      if (rounds.length === 0) return;

      setPortfolioOpen(false);
      setSession({
        mode: 'solo',
        soloStage: 0,
        timerLimit: 45,
        rounds,
        teamAName: resultState?.teamA.name || duelConfig.teamAName.trim() || 'Tim Alpha',
        teamADistrict: resultState?.teamA.districtId || duelConfig.teamADistrict,
        teamBName: 'Target Tuntas 70%',
        teamBDistrict: 'd12',
        isRemedial: true,
      });
      setSessionKey((k) => k + 1);
      setPaused(false);
      setShowConfetti(false);
      setScreen('arena');
      setGameStartSubtitle(`Remedial Terfokus · ${rounds.length} Soal`);
      setShowGameStart(true);
      sfx.startGong();
      (document.activeElement as HTMLElement | null)?.blur?.();
    },
    [customQuestions, duelConfig.teamAName, duelConfig.teamADistrict, resultState]
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const room = params.get('room');
    if (room) {
      setInitialRoomCode(room.toUpperCase());
      setScreen('multiplayer');
      return;
    }
    if (params.get('autostart') === '1') {
      launchDuel(DEFAULT_DUEL_CONFIG);
    }
  }, [launchDuel]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        guideOpen ||
        randomizerOpen ||
        creditsOpen ||
        debatOpen ||
        portfolioOpen ||
        confirmExitOpen ||
        confirmClearHofOpen
      )
        return;
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        setScreen('setup');
      } else if (screen === 'arena' && (e.key === 'Escape' || e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    screen,
    guideOpen,
    randomizerOpen,
    creditsOpen,
    debatOpen,
    portfolioOpen,
    confirmExitOpen,
    confirmClearHofOpen,
  ]);

  useEffect(() => {
    if (screen === 'arena') setMusicMood('arena');
    else if (screen === 'result') setMusicMood('victory');
    else setMusicMood('menu');
  }, [screen]);

  useEffect(() => {
    setMusicPaused(screen === 'arena' && paused);
  }, [screen, paused]);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
    if (next) {
      unlockAudio();
      sfx.chime();
    }
  };

  const toggleMusic = () => {
    if (!soundOn && !musicOn) {
      setSoundOn(true);
      setSoundEnabled(true);
      setMusicOn(true);
      setMusicEnabled(true);
      unlockAudio();
      sfx.chime();
      return;
    }
    if (!soundOn && musicOn) {
      setSoundOn(true);
      setSoundEnabled(true);
      unlockAudio();
      sfx.chime();
      return;
    }
    const next = !musicOn;
    setMusicOn(next);
    setMusicEnabled(next);
    if (next) unlockAudio();
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleFinishMatch = useCallback(
    (
      teamA: TeamState,
      teamB: TeamState,
      finishedPairIds: number[],
      attempts: QuestionAttempt[] = []
    ) => {
      if (!session) return;
      sfx.victory();
      setShowConfetti(true);

      // Auto-mark played pairs (only official 1..40 pairs) on Papan 40 Pasang
      const officialPlayed = finishedPairIds.filter((id) => id >= 1 && id <= 40);
      if (officialPlayed.length > 0 && session.mode !== 'solo') {
        setPlayedPairsState((prev) => {
          const merged = Array.from(new Set([...prev, ...officialPlayed]));
          setPlayedPairs(merged);
          return merged;
        });
      }

      const accA = calcPureAccuracy(teamA.pureCorrect, teamA.pureTotal);
      const accB = calcPureAccuracy(teamB.pureCorrect, teamB.pureTotal);
      const now = new Date().toLocaleString('id-ID');

      saveLastMatchSummary([
        {
          team: teamA.name,
          districtId: teamA.districtId,
          scoreAoc: teamA.scoreAoc,
          pureCorrect: teamA.pureCorrect,
          pureTotal: teamA.pureTotal,
          acc: accA,
          date: now,
        },
        {
          team: teamB.name,
          districtId: teamB.districtId,
          scoreAoc: teamB.scoreAoc,
          pureCorrect: teamB.pureCorrect,
          pureTotal: teamB.pureTotal,
          acc: accB,
          date: now,
        },
      ]);

      const modeLabel = session.isRemedial
        ? 'Remedial Terfokus'
        : session.mode === 'buzzer'
          ? 'Rapid Buzzer'
          : session.mode === 'parallel'
            ? 'Pair Duel Paralel'
            : `Solo ${SOLO_STAGES[session.soloStage]?.name ?? ''}`;

      // Record ALL participating teams to the District Ledger (skip remedial to keep standings fair)
      if (session.isRemedial) {
        // Remedial practice does not alter competitive district leaderboard
      } else if (session.mode === 'solo') {
        setLedger(
          saveDistrictMatchRecords([
            {
              districtId: teamA.districtId,
              teamName: teamA.name,
              score: teamA.scoreAoc,
              acc: accA,
              mode: modeLabel,
            },
          ])
        );
      } else {
        setLedger(
          saveDistrictMatchRecords([
            {
              districtId: teamA.districtId,
              teamName: teamA.name,
              score: teamA.scoreAoc,
              acc: accA,
              mode: modeLabel,
            },
            {
              districtId: teamB.districtId,
              teamName: teamB.name,
              score: teamB.scoreAoc,
              acc: accB,
              mode: modeLabel,
            },
          ])
        );
      }

      let title = '';
      let primaryLabel = 'Main Lagi';
      let returnTo: ScreenId = 'setup';

      if (session.isRemedial) {
        title = accA >= 70 ? `Remedial Tuntas! (${accA}%)` : `Terus Berlatih Remedial (${accA}%)`;
        primaryLabel = 'Kembali ke Bracket';
        returnTo = 'solo';
      } else if (session.mode === 'solo') {
        const won = teamA.scoreAoc >= teamB.scoreAoc;
        if (won && session.soloStage >= unlockedStage && session.soloStage < 2) {
          const next = session.soloStage + 1;
          setUnlockedStage(next);
          setBracketUnlocked(next);
        }
        title = won ? `${teamA.name} Memenangkan Babak Ini` : `${teamB.name} Bertahan`;
        primaryLabel = 'Kembali ke Bracket';
        returnTo = 'solo';
        if (won) {
          setHof(
            saveHofEntry({
              mode: modeLabel,
              winner: teamA.name,
              districtId: teamA.districtId,
              score: teamA.scoreAoc,
              acc: accA,
            })
          );
        }
      } else {
        const winA = teamA.scoreAoc > teamB.scoreAoc;
        const winB = teamB.scoreAoc > teamA.scoreAoc;
        title = winA
          ? `${teamA.name} Meraih Gelar Juara`
          : winB
            ? `${teamB.name} Meraih Gelar Juara`
            : 'Pertandingan Berakhir Seri';
        const winner = winB ? teamB : teamA;
        const winnerAcc = winB ? accB : accA;
        setHof(
          saveHofEntry({
            mode: modeLabel,
            winner: winner.name,
            districtId: winner.districtId,
            score: winner.scoreAoc,
            acc: winnerAcc,
          })
        );
      }

      const nowDate = new Date();
      const dateIso = toLocalDateStamp(nowDate);
      const dateLabel = nowDate.toLocaleString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      let soloHistory: SoloHistoryRecord[] = getSoloHistory();
      if (session.mode === 'solo' && !session.isRemedial) {
        soloHistory = saveSoloHistory({
          stageTitle: `Babak ${session.soloStage + 1}`,
          opponentName: teamB.name,
          scoreAoc: teamA.scoreAoc,
          pureCorrect: teamA.pureCorrect,
          pureTotal: teamA.pureTotal,
          acc: accA,
        });
      }

      const wrongQuestionIds = Array.from(
        new Set(
          attempts
            .filter((a) => (session.mode === 'solo' ? a.side === 'A' : true) && !a.correct)
            .map((a) => a.qId)
        )
      );

      setResultState({
        title,
        teamA,
        teamB,
        primaryLabel,
        returnTo,
        mode: session.mode,
        modeLabel,
        attempts,
        dateIso,
        dateLabel,
        soloHistory,
        isRemedial: session.isRemedial,
        wrongQuestionIds,
      });
      setScreen('result');
    },
    [session, unlockedStage]
  );

  const handleSaveMultiplayerDistricts = useCallback(
    (standings: { districtId: string; name: string; score: number; acc: number }[]) => {
      if (standings.length === 0) return;
      setLedger(
        saveDistrictMatchRecords(
          standings.map((s) => ({
            districtId: s.districtId,
            teamName: s.name,
            score: s.score,
            acc: s.acc,
            mode: 'Multiplayer Kelas',
          }))
        )
      );
      const top = standings[0];
      setHof(
        saveHofEntry({
          mode: 'Multiplayer Kelas',
          winner: top.name,
          districtId: top.districtId,
          score: top.score,
          acc: top.acc,
        })
      );
    },
    []
  );

  const exportLastMatchCsv = () => {
    if (!resultState) return;
    const headers = ['Tim', 'Distrik', 'Skor_AOC', 'Benar_Murni', 'Total_Dijawab', 'Akurasi_Persen'];
    const rows = [resultState.teamA, resultState.teamB].map((t) =>
      [t.name, t.districtId, t.scoreAoc, t.pureCorrect, t.pureTotal, calcPureAccuracy(t.pureCorrect, t.pureTotal)]
        .map(escapeCsvCell)
        .join(',')
    );
    downloadTextFile(
      'academy_champions_hasil_duel.csv',
      [headers.join(','), ...rows].join('\n'),
      'text/csv;charset=utf-8'
    );
  };

  const togglePlayedPair = (pairId: number) => {
    const next = playedPairs.includes(pairId)
      ? playedPairs.filter((id) => id !== pairId)
      : [...playedPairs, pairId];
    setPlayedPairsState(next);
    setPlayedPairs(next);
  };

  const handleSaveAliases = (next: Record<string, string>) => {
    setDistrictAliases(next);
    saveDistrictAliases(next);
  };

  const handleImportCustomQuestions = (qs: Question[]) => {
    const next = [...customQuestions, ...qs];
    setCustomQuestions(next);
    saveCustomQuestions(next);
  };

  const handleClearCustomQuestions = () => {
    setCustomQuestions([]);
    saveCustomQuestions([]);
    setDuelConfig((prev) => ({ ...prev, useCustomQuestions: false }));
  };

  return (
    <div className="min-h-screen academy-stage-bg relative">
      {theme === 'dark' && <AmbientEmbersCanvas />}
      <ConfettiBurst active={showConfetti} />
      <GameStartOverlay
        visible={showGameStart}
        subtitle={gameStartSubtitle}
        onDone={() => setShowGameStart(false)}
      />

      <div className="relative z-10 min-h-screen">
        {screen === 'title' && (
          <TitleScreen
            soundOn={soundOn}
            musicOn={musicOn}
            theme={theme}
            onToggleSound={toggleSound}
            onToggleMusic={toggleMusic}
            onToggleTheme={toggleTheme}
            onToggleFullscreen={toggleFullscreen}
            onOpenGuide={() => setGuideOpen(true)}
            onOpenRandomizer={() => setRandomizerOpen(true)}
            onOpenCredits={() => setCreditsOpen(true)}
            onQuickStart={() => setScreen('setup')}
            onNavigate={(next) => {
              setShowConfetti(false);
              setScreen(next);
            }}
          />
        )}

        {screen === 'setup' && (
          <DuelSetupView
            config={duelConfig}
            districtAliases={districtAliases}
            customQuestionCount={customQuestions.length}
            onChange={setDuelConfig}
            onStart={() => launchDuel(duelConfig)}
            onBack={() => setScreen('title')}
          />
        )}

        {screen === 'solo' && (
          <SoloHubView
            unlockedStage={unlockedStage}
            onStartStage={launchSoloStage}
            onReset={() => {
              setUnlockedStage(0);
              setBracketUnlocked(0);
            }}
            onBack={() => setScreen('title')}
          />
        )}

        {screen === 'arena' && session && (
          <ArenaView
            key={sessionKey}
            session={session}
            paused={paused}
            soundOn={soundOn}
            musicOn={musicOn}
            districtAliases={districtAliases}
            onTogglePause={() => setPaused((p) => !p)}
            onToggleSound={toggleSound}
            onToggleMusic={toggleMusic}
            onRequestExit={() => setConfirmExitOpen(true)}
            onFinish={handleFinishMatch}
          />
        )}

        {screen === 'result' && resultState && (
          <ResultPodiumView
            title={resultState.title}
            teamA={resultState.teamA}
            teamB={resultState.teamB}
            districtAliases={districtAliases}
            primaryLabel={resultState.primaryLabel}
            isSolo={resultState.mode === 'solo'}
            isRemedial={resultState.isRemedial}
            wrongCount={resultState.wrongQuestionIds.length}
            onRetryWrong={() => launchRemedial(resultState.wrongQuestionIds)}
            onPrimaryAction={() => {
              setShowConfetti(false);
              setScreen(resultState.returnTo);
            }}
            onOpenPortfolio={() => setPortfolioOpen(true)}
            onExportCsv={exportLastMatchCsv}
            onOpenDebat={() => setDebatOpen(true)}
            onHome={() => {
              setShowConfetti(false);
              setScreen('title');
            }}
          />
        )}

        {screen === 'multiplayer' && (
          <MultiplayerHub
            initialRoomCode={initialRoomCode}
            districtAliases={districtAliases}
            customQuestions={customQuestions}
            onSaveFinishedDistricts={handleSaveMultiplayerDistricts}
            onBack={() => {
              setInitialRoomCode('');
              setScreen('title');
            }}
          />
        )}

        {screen === 'board' && (
          <StageBoardView
            playedPairs={playedPairs}
            onTogglePlayed={togglePlayedPair}
            onResetPlayed={() => {
              setPlayedPairsState([]);
              setPlayedPairs([]);
            }}
            onLaunchPair={(pair) => launchDuel(duelConfig, pair)}
            onBack={() => setScreen('title')}
          />
        )}

        {screen === 'leaderboard' && (
          <LeaderboardView
            hof={hof}
            ledger={ledger}
            districtAliases={districtAliases}
            onSaveAliases={handleSaveAliases}
            onClearHof={() => setConfirmClearHofOpen(true)}
            onBack={() => setScreen('title')}
          />
        )}

        {screen === 'bank' && (
          <BankSoalView
            customQuestions={customQuestions}
            onImportCustomQuestions={handleImportCustomQuestions}
            onClearCustomQuestions={handleClearCustomQuestions}
            onBack={() => setScreen('title')}
          />
        )}
      </div>

      {/* Global Modals */}
      <PauseModal
        open={paused && screen === 'arena'}
        onResume={() => setPaused(false)}
        onRestart={() => {
          setPaused(false);
          if (session) {
            if (session.isRemedial) {
              const ids = (session.rounds as Question[]).map((q) => q.id);
              launchRemedial(ids);
            } else if (session.mode === 'solo') launchSoloStage(session.soloStage);
            else launchDuel(duelConfig);
          }
        }}
        onHome={() => {
          setPaused(false);
          setScreen('title');
        }}
      />

      <ConfirmModal
        open={confirmExitOpen}
        title="Akhiri Pertandingan?"
        message="Progres pertandingan saat ini akan dihentikan dan Anda akan kembali ke beranda."
        confirmLabel="Ya, Akhiri"
        onCancel={() => setConfirmExitOpen(false)}
        onConfirm={() => {
          setConfirmExitOpen(false);
          setPaused(false);
          setScreen('title');
        }}
      />

      <ConfirmModal
        open={confirmClearHofOpen}
        title="Bersihkan Semua Riwayat?"
        message="Seluruh catatan kemenangan pada Hall of Fame dan matriks klasemen distrik lokal akan dihapus."
        confirmLabel="Hapus Riwayat"
        onCancel={() => setConfirmClearHofOpen(false)}
        onConfirm={() => {
          clearHofAndLedger();
          setHof([]);
          setLedger([]);
          setConfirmClearHofOpen(false);
        }}
      />

      <DebatEtikaModal open={debatOpen} onClose={() => setDebatOpen(false)} />
      <GuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
      <RandomizerModal open={randomizerOpen} onClose={() => setRandomizerOpen(false)} />
      <CreditsModal open={creditsOpen} onClose={() => setCreditsOpen(false)} />
      {resultState && (
        <PortfolioModal
          open={portfolioOpen}
          onClose={() => setPortfolioOpen(false)}
          isSolo={resultState.mode === 'solo'}
          modeLabel={resultState.modeLabel}
          dateIso={resultState.dateIso}
          dateLabel={resultState.dateLabel}
          teamA={resultState.teamA}
          teamB={resultState.teamB}
          attempts={resultState.attempts}
          districtAliases={districtAliases}
          soloHistory={resultState.soloHistory}
        />
      )}
    </div>
  );
}

import React, { useCallback, useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  Copy,
  Check,
  Users,
  Play,
  Eye,
  ChevronRight,
  Flag,
  Download,
  RotateCcw,
} from 'lucide-react';
import { DISTRICTS, getDistrictById, getDistrictDisplayLabel } from '../data/districts';
import type { Question } from '../data/questions';
import type { ClientEvent, RoomConfig, RoomSnapshot, ServerEvent } from '../game/multiplayerTypes';
import { escapeCsvCell, type ScopeFilter, type TypeFilter } from '../game/rules';
import { sfx } from '../utils/audio';
import { downloadTextFile } from '../utils/storage';
import { DistrictBadge } from './AcademyEmblems';

const SS_MP_SESSION = 'aoc_v2_mp_session';

interface SavedSession {
  role: 'host' | 'player';
  code: string;
  hostToken?: string;
  playerId?: string;
  name?: string;
  districtId?: string;
}

function loadSavedSession(): SavedSession | null {
  try {
    const raw = sessionStorage.getItem(SS_MP_SESSION);
    return raw ? (JSON.parse(raw) as SavedSession) : null;
  } catch {
    return null;
  }
}

function persistSession(s: SavedSession | null) {
  try {
    if (!s) sessionStorage.removeItem(SS_MP_SESSION);
    else sessionStorage.setItem(SS_MP_SESSION, JSON.stringify(s));
  } catch {
    // ignore
  }
}

export function MultiplayerHub({
  initialRoomCode = '',
  districtAliases,
  customQuestions,
  onSaveFinishedDistricts,
  onBack,
}: {
  initialRoomCode?: string;
  districtAliases: Record<string, string>;
  customQuestions: Question[];
  onSaveFinishedDistricts: (
    standings: { districtId: string; name: string; score: number; acc: number }[]
  ) => void;
  onBack: () => void;
}) {
  const [role, setRole] = useState<'menu' | 'host' | 'player'>('menu');
  const [wsConnected, setWsConnected] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [roomState, setRoomState] = useState<RoomSnapshot | null>(null);
  const [playerId, setPlayerId] = useState<string>('');
  const [hostToken, setHostToken] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  // Host setup
  const [hostName, setHostName] = useState('Guru / Host Kelas');
  const [hostConfig, setHostConfig] = useState<RoomConfig>({
    scope: 'ALL',
    typeFilter: 'ALL',
    roundCount: 8,
    timerSec: 25,
    useCustomQuestions: false,
  });

  // Student join form
  const [joinCode, setJoinCode] = useState(initialRoomCode.toUpperCase());
  const [studentName, setStudentName] = useState('');
  const [studentDistrict, setStudentDistrict] = useState('d1');
  const [myChoice, setMyChoice] = useState<number | null>(null);

  const savedFinishedKeyRef = useRef<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const manualExitRef = useRef(false);
  const reconnectTimerRef = useRef<number | null>(null);

  const closeSocket = useCallback((isManual = false) => {
    manualExitRef.current = isManual;
    if (reconnectTimerRef.current) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setWsConnected(false);
  }, []);

  const sendEvent = useCallback((evt: ClientEvent) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(evt));
    }
  }, []);

  const connectAndSend = useCallback(
    (initialPayload: ClientEvent, isReconnectAttempt = false) => {
      if (reconnectTimerRef.current) {
        window.clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.close();
        wsRef.current = null;
      }
      manualExitRef.current = false;
      if (!isReconnectAttempt) setErrorMsg('');
      const proto = window.location.protocol === 'https:' ? 'wss' : 'ws';
      const socket = new WebSocket(`${proto}://${window.location.host}/ws`);
      wsRef.current = socket;

      socket.onopen = () => {
        setWsConnected(true);
        setReconnecting(false);
        socket.send(JSON.stringify(initialPayload));
      };

      socket.onmessage = (event) => {
        try {
          const msg = JSON.parse(String(event.data)) as ServerEvent;
          if (msg.type === 'room:error') {
            setErrorMsg(msg.message);
            setReconnecting(false);
            if (isReconnectAttempt) persistSession(null);
            return;
          }
          if (msg.type === 'room:joined') {
            setRole(msg.role);
            setPlayerId(msg.playerId);
            if (msg.hostToken) setHostToken(msg.hostToken);
            setRoomState(msg.state);
            setMyChoice(null);
            setReconnecting(false);

            if (msg.role === 'host' && msg.hostToken) {
              persistSession({ role: 'host', code: msg.code, hostToken: msg.hostToken });
            } else if (msg.role === 'player') {
              const myEntry = msg.state.players.find((p) => p.playerId === msg.playerId);
              persistSession({
                role: 'player',
                code: msg.code,
                playerId: msg.playerId,
                name: myEntry?.name || studentName,
                districtId: myEntry?.districtId || studentDistrict,
              });
            }
            return;
          }
          if (msg.type === 'room:state') {
            setRoomState((prev) => {
              if (prev && (prev.roundIndex !== msg.state.roundIndex || msg.state.phase === 'lobby')) {
                setMyChoice(null);
              }
              if (prev && prev.phase === 'lobby' && msg.state.phase === 'question') {
                sfx.startGong();
              } else if (prev && prev.phase === 'question' && msg.state.phase === 'reveal') {
                sfx.correct();
              }
              return msg.state;
            });
          }
        } catch {
          // ignore malformed frames
        }
      };

      socket.onerror = () => {
        if (!manualExitRef.current) setWsConnected(false);
      };

      socket.onclose = () => {
        setWsConnected(false);
        if (!manualExitRef.current) {
          const saved = loadSavedSession();
          if (saved && saved.code) {
            setReconnecting(true);
            reconnectTimerRef.current = window.setTimeout(() => {
              if (saved.role === 'host' && saved.hostToken) {
                connectAndSend(
                  { type: 'room:rejoin_host', code: saved.code, hostToken: saved.hostToken },
                  true
                );
              } else if (saved.role === 'player' && saved.playerId) {
                connectAndSend(
                  {
                    type: 'room:join',
                    code: saved.code,
                    name: saved.name || 'Peserta',
                    districtId: saved.districtId || 'd1',
                    playerId: saved.playerId,
                  },
                  true
                );
              }
            }, 2000);
          }
        }
      };
    },
    [studentName, studentDistrict]
  );

  // Attempt session restore automatically on mount (if no explicit different ?room= code)
  useEffect(() => {
    const saved = loadSavedSession();
    if (!saved) return;
    if (initialRoomCode && saved.code !== initialRoomCode.toUpperCase()) return;

    if (saved.role === 'host' && saved.hostToken) {
      connectAndSend({ type: 'room:rejoin_host', code: saved.code, hostToken: saved.hostToken }, true);
    } else if (saved.role === 'player' && saved.playerId) {
      setJoinCode(saved.code);
      if (saved.name) setStudentName(saved.name);
      if (saved.districtId) setStudentDistrict(saved.districtId);
      connectAndSend(
        {
          type: 'room:join',
          code: saved.code,
          name: saved.name || 'Peserta',
          districtId: saved.districtId || 'd1',
          playerId: saved.playerId,
        },
        true
      );
    }
    return () => closeSocket(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Generate QR Code data URL locally whenever Host shows a room code
  useEffect(() => {
    if (role !== 'host' || !roomState?.code) {
      setQrDataUrl('');
      return;
    }
    const url = `${window.location.origin}/?room=${roomState.code}`;
    QRCode.toDataURL(url, { width: 168, margin: 1, color: { dark: '#24150e', light: '#fffdf7' } })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [role, roomState?.code]);

  // Save ALL participating districts when room finishes (once per finish cycle)
  useEffect(() => {
    if (role !== 'host' || !roomState || roomState.phase !== 'finished') return;
    const key = `${roomState.code}-${roomState.players.map((p) => p.score).join(',')}`;
    if (savedFinishedKeyRef.current === key) return;
    savedFinishedKeyRef.current = key;
    const list = roomState.districtStandings.map((ds) => {
      const label = getDistrictDisplayLabel(ds.districtId, districtAliases);
      const d = getDistrictById(ds.districtId);
      return {
        districtId: ds.districtId,
        name: `${d.name} (${label})`,
        score: ds.grandTotal,
        acc: ds.accuracy,
      };
    });
    if (list.length > 0) onSaveFinishedDistricts(list);
  }, [role, roomState, districtAliases, onSaveFinishedDistricts]);

  const handleCreateRoom = () => {
    savedFinishedKeyRef.current = null;
    connectAndSend({
      type: 'room:create',
      hostName,
      config: hostConfig,
      customQuestions: hostConfig.useCustomQuestions ? customQuestions : undefined,
    });
  };

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) {
      setErrorMsg('Masukkan kode ruang 4 karakter dari layar guru.');
      return;
    }
    if (!studentName.trim()) {
      setErrorMsg('Masukkan nama siswa atau tim terlebih dahulu.');
      return;
    }
    connectAndSend({
      type: 'room:join',
      code: joinCode.trim().toUpperCase(),
      name: studentName.trim(),
      districtId: studentDistrict,
    });
  };

  const handleCopyInvite = () => {
    if (!roomState) return;
    const url = `${window.location.origin}/?room=${roomState.code}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleExportMultiplayerCsv = () => {
    if (!roomState) return;
    const headers = ['Peringkat', 'Nama_Siswa', 'Distrik', 'Skor_Total', 'Benar', 'Total_Dijawab', 'Akurasi_Persen'];
    const rows = roomState.players.map((p, idx) => {
      const d = getDistrictById(p.districtId);
      const acc = p.total > 0 ? Math.round((p.correct / p.total) * 100) : 0;
      return [
        idx + 1,
        p.name,
        `${d.name} (${getDistrictDisplayLabel(p.districtId, districtAliases)})`,
        p.score,
        p.correct,
        p.total,
        acc,
      ]
        .map(escapeCsvCell)
        .join(',');
    });
    downloadTextFile(
      `hasil_multiplayer_ruang_${roomState.code}.csv`,
      [headers.join(','), ...rows].join('\n'),
      'text/csv;charset=utf-8'
    );
  };

  const handleStudentAnswer = (choice: number) => {
    if (!roomState || roomState.phase !== 'question' || myChoice !== null) return;
    setMyChoice(choice);
    sfx.buzzAlpha();
    sendEvent({
      type: 'answer:submit',
      code: roomState.code,
      playerId,
      roundIndex: roomState.roundIndex,
      choice,
    });
  };

  const leaveRoom = () => {
    closeSocket(true);
    persistSession(null);
    setRoomState(null);
    setHostToken('');
    setPlayerId('');
    setRole('menu');
    setMyChoice(null);
    setErrorMsg('');
    setReconnecting(false);
  };

  // ========== MENU: HOST OR JOIN ==========
  if (role === 'menu' || !roomState) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 animate-enter">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold text-[#7e191e] dark:text-[#e7c572] tracking-wide mb-1">
              Kuis Langsung · QR Code & Sinkronisasi Real-Time Kelas
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold gold-engraved-text">
              Multiplayer Kelas
            </h2>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 rounded-lg bronze-plaque text-sm font-semibold hover:border-[#d5a542] flex items-center gap-2 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Beranda
          </button>
        </div>

        {errorMsg && (
          <div className="mb-5 p-3.5 rounded-xl bg-[#541418] border border-[#c43a40] text-sm text-[#ffe3e4]">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* HOST PANEL */}
          <div className="parchment-surface rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <p className="font-display text-xs font-bold tracking-wider text-[#7e191e] uppercase mb-1">
                Untuk Guru · Layar IFP
              </p>
              <h3 className="font-display text-xl font-bold text-[#24150e] mb-2">
                Buat Ruang Pertandingan
              </h3>
              <p className="text-xs text-[#5c4333] leading-relaxed mb-5">
                Tampilkan kode ruang & QR Code besar di layar IFP. Siswa tinggal pindai dari ponsel/laptop dan menyumbang poin ke distrik masing-masing.
              </p>

              <div className="space-y-3 mb-5">
                <div>
                  <label htmlFor="host-name-input" className="block text-xs font-semibold text-[#4a3123] mb-1">
                    Nama Host / Guru
                  </label>
                  <input
                    id="host-name-input"
                    type="text"
                    value={hostName}
                    onChange={(e) => setHostName(e.target.value)}
                    className="w-full rounded-lg bg-[#fbf5e8] border border-[#b79d72] px-3 py-2 text-sm text-[#24150e] outline-none"
                  />
                </div>
                {customQuestions.length > 0 && (
                  <label className="flex items-center gap-2 text-xs font-semibold text-[#24150e] bg-[#e9d8b9] px-3 py-2 rounded-lg cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(hostConfig.useCustomQuestions)}
                      onChange={(e) => setHostConfig({ ...hostConfig, useCustomQuestions: e.target.checked })}
                      className="w-4 h-4 accent-[#7e191e]"
                    />
                    Gunakan soal kustom impor CSV ({customQuestions.length} soal)
                  </label>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="mp-scope" className="block text-xs font-semibold text-[#4a3123] mb-1">
                      Cakupan Materi
                    </label>
                    <select
                      id="mp-scope"
                      disabled={Boolean(hostConfig.useCustomQuestions)}
                      value={hostConfig.scope}
                      onChange={(e) => setHostConfig({ ...hostConfig, scope: e.target.value as ScopeFilter })}
                      className="w-full rounded-lg bg-[#fbf5e8] border border-[#b79d72] px-2.5 py-2 text-xs text-[#24150e] disabled:opacity-50"
                    >
                      <option value="ALL">Semua Bab 8</option>
                      <option value="A">Subbab A</option>
                      <option value="BC">Subbab B & C</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="mp-type" className="block text-xs font-semibold text-[#4a3123] mb-1">
                      Tipe Soal
                    </label>
                    <select
                      id="mp-type"
                      disabled={Boolean(hostConfig.useCustomQuestions)}
                      value={hostConfig.typeFilter}
                      onChange={(e) => setHostConfig({ ...hostConfig, typeFilter: e.target.value as TypeFilter })}
                      className="w-full rounded-lg bg-[#fbf5e8] border border-[#b79d72] px-2.5 py-2 text-xs text-[#24150e] disabled:opacity-50"
                    >
                      <option value="ALL">Semua Tipe</option>
                      <option value="ringkas">Ringkas</option>
                      <option value="kasus">Studi Kasus</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="mp-rounds" className="block text-xs font-semibold text-[#4a3123] mb-1">
                      Jumlah Soal
                    </label>
                    <select
                      id="mp-rounds"
                      value={hostConfig.roundCount}
                      onChange={(e) => setHostConfig({ ...hostConfig, roundCount: Number(e.target.value) })}
                      className="w-full rounded-lg bg-[#fbf5e8] border border-[#b79d72] px-2.5 py-2 text-xs font-mono text-[#24150e]"
                    >
                      <option value={5}>5 Soal</option>
                      <option value={8}>8 Soal</option>
                      <option value={10}>10 Soal</option>
                      <option value={15}>15 Soal</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="mp-timer" className="block text-xs font-semibold text-[#4a3123] mb-1">
                      Waktu / Soal
                    </label>
                    <select
                      id="mp-timer"
                      value={hostConfig.timerSec}
                      onChange={(e) => setHostConfig({ ...hostConfig, timerSec: Number(e.target.value) })}
                      className="w-full rounded-lg bg-[#fbf5e8] border border-[#b79d72] px-2.5 py-2 text-xs font-mono text-[#24150e]"
                    >
                      <option value={20}>20 Detik</option>
                      <option value={25}>25 Detik</option>
                      <option value={35}>35 Detik</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCreateRoom}
              className="w-full py-3.5 rounded-xl bg-[#7e191e] hover:bg-[#992228] text-[#fdf6e7] font-display font-bold text-sm tracking-wider border border-[#d5a542] transition-colors"
            >
              Buat Ruang & Tampilkan QR
            </button>
          </div>

          {/* STUDENT JOIN PANEL */}
          <form onSubmit={handleJoinRoom} className="bronze-plaque rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <p className="font-display text-xs font-bold tracking-wider text-[#7e191e] dark:text-[#e7c572] uppercase mb-1">
                Untuk Siswa · Laptop atau Gawai
              </p>
              <h3 className="font-display text-xl font-bold mb-2">
                Gabung ke Ruang Kelas
              </h3>
              <p className="text-xs stage-muted leading-relaxed mb-5">
                Masukkan kode ruang 4 huruf dari layar guru, tulis nama kamu, lalu pilih distrik. Jika nama kembar, sistem otomatis menambahkan nomor urut.
              </p>

              <div className="space-y-3.5 mb-6">
                <div>
                  <label htmlFor="join-code" className="block text-xs font-semibold text-[#7e191e] dark:text-[#e7c572] mb-1">
                    Kode Ruang
                  </label>
                  <input
                    id="join-code"
                    type="text"
                    maxLength={6}
                    placeholder="ABCD"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    className="w-full rounded-lg bg-[#fbf5e8] dark:bg-[#140b08] border border-[#b79d72] dark:border-[#d5a542]/45 focus:border-[#d5a542] px-3 py-2.5 text-lg font-mono font-bold tracking-[0.25em] placeholder:tracking-normal text-[#7e191e] dark:text-[#f4d687] uppercase outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="student-name" className="block text-xs font-semibold text-[#7e191e] dark:text-[#e7c572] mb-1">
                    Nama Siswa / Kelompok
                  </label>
                  <input
                    id="student-name"
                    type="text"
                    maxLength={24}
                    placeholder="Masukkan nama panggilan"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="w-full rounded-lg bg-[#fbf5e8] dark:bg-[#140b08] border border-[#b79d72] dark:border-[#d5a542]/35 focus:border-[#d5a542] px-3 py-2.5 text-sm text-[#24150e] dark:text-[#f6efe0] outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="student-district" className="block text-xs font-semibold text-[#7e191e] dark:text-[#e7c572] mb-1">
                    Pilih Distrik (I–XII)
                  </label>
                  <select
                    id="student-district"
                    value={studentDistrict}
                    onChange={(e) => setStudentDistrict(e.target.value)}
                    className="w-full rounded-lg bg-[#fbf5e8] dark:bg-[#140b08] border border-[#b79d72] dark:border-[#d5a542]/35 px-3 py-2.5 text-sm text-[#24150e] dark:text-[#f6efe0] outline-none"
                  >
                    {DISTRICTS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} — {getDistrictDisplayLabel(d.id, districtAliases)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#d5a542] hover:bg-[#e8be63] text-[#1c100a] font-display font-bold text-sm tracking-wider transition-colors"
            >
              Gabung Ruang Kelas
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ========== LIVE HOST VIEW (FOR IFP) ==========
  if (role === 'host') {
    const q = roomState.currentQuestion;
    const answeredCount = roomState.players.filter((p) => p.answeredCurrent).length;
    const maxDistCols = Math.min(roomState.totalRounds, 6);
    const topThree = roomState.districtStandings.slice(0, 3);

    return (
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-6 space-y-5 animate-enter">
        <div className="bronze-plaque rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-5">
            <div>
              <p className="text-[11px] font-display text-[#7e191e] dark:text-[#e7c572] tracking-wider uppercase font-bold">
                Kode Ruang Kelas
              </p>
              <div className="font-mono text-3xl font-extrabold tracking-[0.22em] leading-none mt-1">
                {roomState.code}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyInvite}
              className="px-3.5 py-2 rounded-lg bg-[#e2cfa9] dark:bg-[#352018] hover:opacity-90 border border-[#d5a542]/45 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#9c6f19] dark:text-[#d5a542]" />}
              {copied ? 'Tautan Disalin' : 'Salin Tautan Siswa'}
            </button>
            <div className="text-xs stage-muted font-mono tabular-nums flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[#b38222] dark:text-[#d5a542]" />
              {roomState.players.length} peserta ·{' '}
              {reconnecting ? 'Menyambung ulang...' : wsConnected ? 'Terhubung' : 'Terputus'}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {roomState.phase === 'lobby' && (
              <button
                type="button"
                disabled={roomState.players.length === 0}
                onClick={() => sendEvent({ type: 'game:start', code: roomState.code, hostToken })}
                className="px-5 py-2.5 rounded-lg bg-[#d5a542] hover:bg-[#e8be63] disabled:bg-[#d8cbb2] disabled:text-[#5c4333] disabled:border disabled:border-[#b79d72] disabled:cursor-not-allowed text-[#1c100a] font-bold text-sm flex items-center gap-2 whitespace-nowrap transition-colors"
              >
                <Play className="w-4 h-4" />
                Mulai Kuis
              </button>
            )}
            {roomState.phase === 'question' && (
              <button
                type="button"
                onClick={() => sendEvent({ type: 'game:reveal', code: roomState.code, hostToken })}
                className="px-5 py-2.5 rounded-lg bg-[#d5a542] hover:bg-[#e8be63] text-[#1c100a] font-bold text-sm flex items-center gap-2 whitespace-nowrap"
              >
                <Eye className="w-4 h-4" />
                Tampilkan Kunci
              </button>
            )}
            {roomState.phase === 'reveal' && (
              <button
                type="button"
                onClick={() => sendEvent({ type: 'game:next', code: roomState.code, hostToken })}
                className="px-5 py-2.5 rounded-lg bg-[#7e191e] hover:bg-[#992228] text-[#fdf6e7] border border-[#d5a542] font-bold text-sm flex items-center gap-2 whitespace-nowrap"
              >
                <ChevronRight className="w-4 h-4" />
                {roomState.roundIndex + 1 >= roomState.totalRounds ? 'Lihat Podium Akhir' : 'Soal Berikutnya'}
              </button>
            )}
            {roomState.phase === 'finished' && (
              <>
                <button
                  type="button"
                  onClick={handleExportMultiplayerCsv}
                  className="px-4 py-2.5 rounded-lg bg-[#194572] hover:bg-[#22588f] text-[#fdf6e7] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  Ekspor CSV Nilai
                </button>
                <button
                  type="button"
                  onClick={() => {
                    savedFinishedKeyRef.current = null;
                    sendEvent({ type: 'game:restart', code: roomState.code, hostToken });
                  }}
                  className="px-4 py-2.5 rounded-lg bg-[#d5a542] hover:bg-[#e8be63] text-[#1c100a] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Main Lagi
                </button>
              </>
            )}
            {roomState.phase !== 'finished' && roomState.phase !== 'lobby' && (
              <button
                type="button"
                onClick={() => sendEvent({ type: 'game:end', code: roomState.code, hostToken })}
                className="px-3.5 py-2.5 rounded-lg bg-[#7e191e]/15 text-[#9e2228] dark:text-[#f0a5a8] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
              >
                <Flag className="w-3.5 h-3.5" />
                Akhiri
              </button>
            )}
            <button
              type="button"
              onClick={leaveRoom}
              className="px-3.5 py-2.5 rounded-lg bg-[#e2cfa9] dark:bg-[#2c1710] hover:opacity-85 text-xs font-semibold whitespace-nowrap"
            >
              Tutup Ruang
            </button>
          </div>
        </div>

        {/* LOBBY WITH QR CODE */}
        {roomState.phase === 'lobby' && (
          <div className="parchment-surface rounded-2xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-6 items-start">
            <div className="flex flex-col items-center text-center bg-[#fbf5e8] border border-[#c8b28d] rounded-xl p-3">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt={`QR Code bergabung ruang ${roomState.code}`} className="w-36 h-36 rounded" />
              ) : (
                <div className="w-36 h-36 bg-[#e9d8b9] rounded flex items-center justify-center text-xs text-[#5c4333]">
                  Memuat QR...
                </div>
              )}
              <span className="mt-2 font-mono font-extrabold text-sm tracking-[0.2em] text-[#7e191e]">
                {roomState.code}
              </span>
              <span className="text-[11px] text-[#5c4333]">Pindai dengan kamera HP</span>
            </div>

            <div>
              <h3 className="font-display text-2xl font-bold text-[#24150e] mb-2">
                Menunggu Peserta Bergabung
              </h3>
              <p className="text-sm text-[#5c4333] mb-5">
                Pindai QR di samping atau buka <strong>Multiplayer Kelas</strong> lalu masukkan kode <strong className="font-mono text-[#7e191e]">{roomState.code}</strong>. Jika halaman guru tidak sengaja ter-refresh, sesi ini otomatis kembali.
              </p>
              {roomState.players.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#b79d72] bg-[#fbf5e8] p-8 text-center text-sm text-[#6c5240]">
                  Belum ada siswa yang masuk. Tombol Mulai Kuis aktif setelah minimal satu peserta bergabung.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {roomState.players.map((p) => {
                    const d = getDistrictById(p.districtId);
                    return (
                      <div key={p.playerId} className="rounded-xl bg-[#fbf5e8] border border-[#c8b28d] p-3 flex items-center gap-3">
                        <DistrictBadge districtId={p.districtId} size="sm" tone="district" alias={districtAliases[p.districtId]} />
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-[#24150e] truncate">{p.name}</div>
                          <div className="text-xs text-[#5c4333] truncate">
                            {d.name} · {getDistrictDisplayLabel(p.districtId, districtAliases)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TIERED PODIUM ON FINISHED */}
        {roomState.phase === 'finished' && topThree.length > 0 && (
          <div className="parchment-surface rounded-2xl p-6 text-center">
            <p className="font-display text-xs tracking-[0.22em] text-[#7e191e] uppercase font-bold mb-1">
              Podium Juara Kelas
            </p>
            <h3 className="font-display text-2xl font-extrabold text-[#24150e] mb-6">
              Distrik Terbaik Ruang {roomState.code}
            </h3>
            <div className="flex items-end justify-center gap-3 sm:gap-5 max-w-2xl mx-auto">
              {[topThree[1], topThree[0], topThree[2]].map((ds, slot) => {
                if (!ds) return null;
                const rank = slot === 1 ? 1 : slot === 0 ? 2 : 3;
                const d = getDistrictById(ds.districtId);
                const bg =
                  rank === 1
                    ? 'from-[#f4d687] to-[#be8a24] border-[#7e191e]/55 pb-9 pt-6'
                    : rank === 2
                      ? 'from-[#e0dcd2] to-[#aaa192] border-[#7a7062]/50 pb-6 pt-5'
                      : 'from-[#d7a980] to-[#98643a] border-[#663d1e]/50 pb-4 pt-4';
                return (
                  <div
                    key={ds.districtId}
                    className={`flex-1 max-w-[200px] rounded-t-xl bg-gradient-to-b border-2 px-3 flex flex-col items-center shadow-md ${bg}`}
                  >
                    <DistrictBadge districtId={ds.districtId} size={rank === 1 ? 'lg' : 'md'} tone="district" alias={districtAliases[ds.districtId]} />
                    <span className="font-display font-extrabold text-xs text-[#24150e] mt-2">
                      JUARA {rank}
                    </span>
                    <span className="font-bold text-xs sm:text-sm text-[#1c100a] truncate max-w-full">
                      {getDistrictDisplayLabel(d.id, districtAliases)}
                    </span>
                    <span className="font-mono font-extrabold text-lg sm:text-xl text-[#5e1115] tabular-nums">
                      {ds.grandTotal}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* LIVE QUESTION / REVEAL */}
        {(roomState.phase === 'question' || roomState.phase === 'reveal') && q && (
          <div className="parchment-surface rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#c8b28d]">
              <div className="text-xs font-semibold text-[#5c4333]">
                <span className="font-bold text-[#7e191e]">
                  Soal {roomState.roundIndex + 1}/{roomState.totalRounds}
                </span>{' '}
                · {q.subtopik} · Terjawab {answeredCount}/{roomState.players.length}
              </div>
              <div className="font-mono text-2xl font-extrabold text-[#7e191e] tabular-nums">
                {roomState.phase === 'reveal' ? 'SELESAI' : `${roomState.timeLeft}s`}
              </div>
            </div>

            <h3 className="font-sans text-xl sm:text-2xl font-bold text-[#24150e] leading-snug">
              {q.q}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {q.options.map((opt, idx) => {
                const isKey = roomState.phase === 'reveal' && q.ans === idx;
                const count = roomState.answerDistribution[idx] || 0;
                const pct = roomState.players.length ? Math.round((count / roomState.players.length) * 100) : 0;
                return (
                  <div
                    key={opt}
                    className={`rounded-xl border-2 p-4 ${
                      isKey
                        ? 'bg-emerald-100 border-emerald-700 text-emerald-950'
                        : 'bg-[#fbf5e8] border-[#c8b28d] text-[#24150e]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="w-7 h-7 rounded-md bg-[#2c1911] text-[#f4d687] font-mono font-bold text-xs flex items-center justify-center shrink-0">
                        {['A', 'B', 'C', 'D'][idx]}
                      </span>
                      <span className="text-sm font-semibold leading-snug flex-1">{opt}</span>
                      {roomState.phase === 'reveal' && (
                        <span className="font-mono text-xs font-bold tabular-nums shrink-0">
                          {count} ({pct}%)
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {roomState.phase === 'reveal' && q.exp && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-700/40 text-sm text-emerald-950 leading-relaxed">
                <strong>Pembahasan:</strong> {q.exp}
              </div>
            )}
          </div>
        )}

        {/* LIVE DISTRICT SCOREBOARD MATRIX */}
        {roomState.districtStandings.length > 0 && (
          <div className="space-y-2.5">
            <h3 className="font-display text-sm font-bold text-[#7e191e] dark:text-[#f4d687] tracking-wider uppercase">
              {roomState.phase === 'finished' ? 'Klasemen Akhir Distrik' : 'Papan Skor Distrik Langsung'}
            </h3>
            <div className="overflow-x-auto">
              <div className="min-w-[640px] space-y-2">
                {roomState.districtStandings.map((ds, idx) => {
                  const d = getDistrictById(ds.districtId);
                  return (
                    <div
                      key={ds.districtId}
                      className="grid gap-1.5 items-stretch"
                      style={{
                        gridTemplateColumns: `40px 1fr repeat(${maxDistCols}, 54px) 74px 86px`,
                      }}
                    >
                      <div className="rounded-l-md bg-gradient-to-b from-[#d8bd82] to-[#9b7838] flex items-center justify-center font-display font-extrabold text-[#1c100a] tabular-nums">
                        {idx + 1}
                      </div>
                      <div className="parchment-surface px-3 py-2 flex items-center gap-2.5 rounded-sm min-w-0">
                        <DistrictBadge districtId={ds.districtId} size="sm" tone="district" alias={districtAliases[ds.districtId]} />
                        <div className="min-w-0">
                          <div className="font-display font-bold text-xs text-[#7e191e] leading-none">
                            {d.name}
                          </div>
                          <div className="text-xs font-bold text-[#24150e] truncate mt-0.5">
                            {getDistrictDisplayLabel(d.id, districtAliases)} · {ds.membersCount} siswa
                          </div>
                        </div>
                      </div>
                      {Array.from({ length: maxDistCols }).map((_, cIdx) => {
                        const val = ds.roundScores[cIdx];
                        return (
                          <div
                            key={cIdx}
                            className="bg-[#fbf5e8] border border-[#b79d72]/70 flex items-center justify-center font-mono font-bold text-xs text-[#24150e] tabular-nums rounded-sm"
                          >
                            {val ? val : ''}
                          </div>
                        );
                      })}
                      <div className="bg-[#e8d9bd] border border-[#b79d72]/70 flex items-center justify-center font-mono font-bold text-xs text-[#194572] tabular-nums rounded-sm">
                        {ds.accuracy}%
                      </div>
                      <div className="rounded-r-md bg-gradient-to-b from-[#8c1d24] to-[#5e1115] border border-[#d5a542]/50 flex items-center justify-center font-mono font-extrabold text-base text-[#fdf6e7] tabular-nums">
                        {ds.grandTotal}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ========== LIVE STUDENT VIEW ==========
  const me = roomState.players.find((p) => p.playerId === playerId) ?? null;
  const myRank = roomState.players.findIndex((p) => p.playerId === playerId) + 1;
  const q = roomState.currentQuestion;
  const myDist = me ? getDistrictById(me.districtId) : getDistrictById(studentDistrict);

  return (
    <div className="max-w-2xl mx-auto px-4 py-5 space-y-4 animate-enter">
      <div className="bronze-plaque rounded-xl px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <DistrictBadge districtId={myDist.id} size="sm" tone="district" alias={districtAliases[myDist.id]} />
          <div className="min-w-0">
            <div className="font-bold text-sm truncate">{me?.name ?? studentName}</div>
            <div className="text-xs text-[#7e191e] dark:text-[#e7c572] truncate">
              Ruang {roomState.code} · {getDistrictDisplayLabel(myDist.id, districtAliases)}
              {reconnecting ? ' · Menyambung ulang...' : ''}
            </div>
          </div>
        </div>
        <div className="text-right font-mono tabular-nums shrink-0">
          <div className="font-extrabold text-lg text-[#7e191e] dark:text-[#f4d687] leading-none">
            {me?.score ?? 0}
          </div>
          <div className="text-[11px] stage-muted">Rank #{myRank || '-'}</div>
        </div>
      </div>

      {roomState.phase === 'lobby' && (
        <div className="parchment-surface rounded-2xl p-8 text-center">
          <h3 className="font-display text-2xl font-bold text-[#24150e] mb-2">
            Kamu Sudah Masuk
          </h3>
          <p className="text-sm text-[#5c4333] leading-relaxed">
            Menunggu guru memulai pertandingan dari layar utama kelas. Bersiaplah membela{' '}
            <strong>{getDistrictDisplayLabel(myDist.id, districtAliases)}</strong>!
          </p>
        </div>
      )}

      {(roomState.phase === 'question' || roomState.phase === 'reveal') && q && (
        <div className="parchment-surface rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5c4333] pb-2.5 border-b border-[#c8b28d]">
            <span>Soal {roomState.roundIndex + 1}/{roomState.totalRounds}</span>
            <span className="font-mono text-lg font-extrabold text-[#7e191e] tabular-nums">
              {roomState.phase === 'reveal' ? 'SELESAI' : `${roomState.timeLeft}s`}
            </span>
          </div>

          <p className="text-base sm:text-lg font-bold text-[#24150e] leading-snug">{q.q}</p>

          <div className="grid grid-cols-1 gap-2.5">
            {q.options.map((opt, idx) => {
              const isPicked = myChoice === idx;
              const isKey = roomState.phase === 'reveal' && q.ans === idx;
              let cls = 'bg-[#fbf5e8] border-[#c8b28d] text-[#24150e] hover:border-[#7e191e]';
              if (roomState.phase === 'reveal') {
                if (isKey) cls = 'bg-emerald-100 border-emerald-700 text-emerald-950 font-bold';
                else if (isPicked) cls = 'bg-red-100 border-[#7e191e] text-[#5e1115]';
              } else if (isPicked) {
                cls = 'bg-[#194572] border-[#d5a542] text-[#fdf6e7] font-bold';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={roomState.phase !== 'question' || myChoice !== null}
                  onClick={() => handleStudentAnswer(idx)}
                  className={`w-full text-left p-4 rounded-xl border-2 text-sm transition-colors flex items-start gap-3 disabled:cursor-not-allowed ${cls}`}
                >
                  <span className="font-mono font-bold shrink-0">
                    {['A', 'B', 'C', 'D'][idx]}.
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {roomState.phase === 'question' && myChoice !== null && (
            <p className="text-center text-xs font-semibold text-[#194572]">
              Jawaban terkirim. Menunggu peserta lain atau waktu habis.
            </p>
          )}

          {roomState.phase === 'reveal' && (
            <div
              className={`p-3.5 rounded-xl border text-xs sm:text-sm ${
                me?.lastCorrect
                  ? 'bg-emerald-50 border-emerald-700/45 text-emerald-950'
                  : 'bg-red-50 border-[#7e191e]/45 text-[#4a0e12]'
              }`}
            >
              <strong>
                {me?.lastCorrect ? `Benar! +${me.lastPoints} poin` : 'Belum tepat pada ronde ini.'}
              </strong>{' '}
              {q.exp}
            </div>
          )}
        </div>
      )}

      {roomState.phase === 'finished' && (
        <div className="parchment-surface rounded-2xl p-8 text-center space-y-4">
          <h3 className="font-display text-2xl font-bold text-[#24150e]">
            Pertandingan Selesai
          </h3>
          <div className="font-mono text-3xl font-extrabold text-[#7e191e] tabular-nums">
            {me?.score ?? 0} Poin
          </div>
          <p className="text-sm text-[#5c4333]">
            Peringkat akhir kamu: <strong>#{myRank}</strong> dari {roomState.players.length} peserta · Akurasi{' '}
            <strong>{me?.total ? Math.round((me.correct / me.total) * 100) : 0}%</strong>
          </p>
          <button
            type="button"
            onClick={leaveRoom}
            className="px-6 py-3 rounded-lg bg-[#7e191e] text-[#fdf6e7] font-bold text-sm"
          >
            Selesai & Keluar
          </button>
        </div>
      )}
    </div>
  );
}

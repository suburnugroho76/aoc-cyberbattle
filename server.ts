import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';
import { QUESTIONS, type Question } from './src/data/questions';
import {
  calcLiveAnswerPoints,
  calcPureAccuracy,
  disambiguatePlayerName,
  generateRoomCode,
  shuffleArray,
} from './src/game/rules';
import {
  sanitizeQuestion,
  type ClientEvent,
  type DistrictStandingSnapshot,
  type RoomConfig,
  type RoomPhase,
  type RoomSnapshot,
  type ServerEvent,
} from './src/game/multiplayerTypes';

interface PlayerRecord {
  playerId: string;
  name: string;
  districtId: string;
  score: number;
  correct: number;
  total: number;
  roundScores: number[];
  connected: boolean;
  lastCorrect: boolean | null;
  lastPoints: number;
  socket: WebSocket | null;
}

interface RoomRecord {
  code: string;
  hostName: string;
  hostToken: string;
  phase: RoomPhase;
  config: RoomConfig;
  sourcePool: Question[];
  questions: Question[];
  roundIndex: number;
  questionStartedAt: number;
  timeLeft: number;
  answersCurrentRound: Map<string, { choice: number; elapsedMs: number; correct: boolean; points: number }>;
  players: Map<string, PlayerRecord>;
  hostSocket: WebSocket | null;
  timer: ReturnType<typeof setInterval> | null;
  createdAt: number;
}

const rooms = new Map<string, RoomRecord>();

function validateCustomQuestions(raw: unknown): Question[] {
  if (!Array.isArray(raw)) return [];
  const valid: Question[] = [];
  for (const item of raw.slice(0, 120)) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<Question>;
    if (
      typeof obj.q === 'string' &&
      Array.isArray(obj.options) &&
      obj.options.length === 4 &&
      obj.options.every((o) => typeof o === 'string' && o.trim().length > 0) &&
      typeof obj.ans === 'number' &&
      obj.ans >= 0 &&
      obj.ans <= 3
    ) {
      valid.push({
        id: Number(obj.id) || 2000 + valid.length,
        pairId: Number(obj.pairId) || 200 + Math.floor(valid.length / 2),
        paket: obj.paket === 'B' ? 'B' : 'A',
        subbab: obj.subbab === 'B' || obj.subbab === 'C' ? obj.subbab : 'A',
        subtopik: String(obj.subtopik || 'Soal Kustom').slice(0, 80),
        type: obj.type === 'kasus' ? 'kasus' : 'ringkas',
        q: obj.q.slice(0, 400),
        options: [
          obj.options[0].slice(0, 180),
          obj.options[1].slice(0, 180),
          obj.options[2].slice(0, 180),
          obj.options[3].slice(0, 180),
        ],
        ans: obj.ans,
        hint: String(obj.hint || 'Baca dengan cermat.').slice(0, 160),
        exp: String(obj.exp || `Jawaban benar: ${obj.options[obj.ans]}`).slice(0, 360),
        isNew: true,
      });
    }
  }
  return valid;
}

function pickQuestions(config: RoomConfig, sourcePool: Question[]): Question[] {
  const basePool = sourcePool.length > 0 ? sourcePool : QUESTIONS;
  const filtered = basePool.filter((q) => {
    if (config.scope === 'A' && q.subbab !== 'A') return false;
    if (config.scope === 'BC' && q.subbab === 'A') return false;
    if (config.typeFilter !== 'ALL' && q.type !== config.typeFilter) return false;
    return true;
  });
  const pool = filtered.length > 0 ? filtered : basePool;
  const count = Math.max(1, Math.min(config.roundCount || 8, pool.length));
  return shuffleArray(pool).slice(0, count);
}

function buildDistrictStandings(room: RoomRecord): DistrictStandingSnapshot[] {
  const map = new Map<
    string,
    {
      roundScores: number[];
      grandTotal: number;
      correct: number;
      total: number;
      membersCount: number;
      answeredCount: number;
    }
  >();

  const numCols = Math.max(room.questions.length, 1);

  for (const p of room.players.values()) {
    let entry = map.get(p.districtId);
    if (!entry) {
      entry = {
        roundScores: Array(numCols).fill(0),
        grandTotal: 0,
        correct: 0,
        total: 0,
        membersCount: 0,
        answeredCount: 0,
      };
      map.set(p.districtId, entry);
    }
    entry.membersCount += 1;
    entry.grandTotal += p.score;
    entry.correct += p.correct;
    entry.total += p.total;
    if (room.answersCurrentRound.has(p.playerId)) {
      entry.answeredCount += 1;
    }
    for (let i = 0; i < numCols; i++) {
      entry.roundScores[i] += p.roundScores[i] || 0;
    }
  }

  return Array.from(map.entries())
    .map(([districtId, e]) => ({
      districtId,
      roundScores: e.roundScores,
      grandTotal: e.grandTotal,
      accuracy: calcPureAccuracy(e.correct, e.total),
      membersCount: e.membersCount,
      answeredCount: e.answeredCount,
    }))
    .sort((a, b) => {
      if (b.grandTotal !== a.grandTotal) return b.grandTotal - a.grandTotal;
      return b.accuracy - a.accuracy;
    });
}

function buildSnapshot(room: RoomRecord): RoomSnapshot {
  const q = room.questions[room.roundIndex] ?? null;
  const dist: [number, number, number, number] = [0, 0, 0, 0];
  for (const a of room.answersCurrentRound.values()) {
    if (a.choice >= 0 && a.choice <= 3) dist[a.choice] += 1;
  }

  return {
    code: room.code,
    hostName: room.hostName,
    phase: room.phase,
    config: room.config,
    roundIndex: room.roundIndex,
    totalRounds: room.questions.length,
    timeLeft: room.timeLeft,
    currentQuestion:
      room.phase === 'lobby' || !q
        ? null
        : sanitizeQuestion(q, room.phase === 'reveal' || room.phase === 'finished'),
    players: Array.from(room.players.values())
      .map((p) => ({
        playerId: p.playerId,
        name: p.name,
        districtId: p.districtId,
        score: p.score,
        correct: p.correct,
        total: p.total,
        connected: p.connected,
        answeredCurrent: room.answersCurrentRound.has(p.playerId),
        lastCorrect: room.phase === 'reveal' || room.phase === 'finished' ? p.lastCorrect : null,
        lastPoints: room.phase === 'reveal' || room.phase === 'finished' ? p.lastPoints : 0,
      }))
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)),
    districtStandings: buildDistrictStandings(room),
    answerDistribution: room.phase === 'reveal' || room.phase === 'finished' ? dist : [0, 0, 0, 0],
    createdAt: room.createdAt,
  };
}

function sendJson(ws: WebSocket | null, payload: ServerEvent) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcastRoom(room: RoomRecord) {
  const snap = buildSnapshot(room);
  sendJson(room.hostSocket, { type: 'room:state', state: snap });
  for (const p of room.players.values()) {
    sendJson(p.socket, { type: 'room:state', state: snap });
  }
}

function clearRoomTimer(room: RoomRecord) {
  if (room.timer) {
    clearInterval(room.timer);
    room.timer = null;
  }
}

function revealRound(room: RoomRecord) {
  if (room.phase !== 'question') return;
  clearRoomTimer(room);
  room.phase = 'reveal';
  room.timeLeft = 0;

  for (const p of room.players.values()) {
    const ans = room.answersCurrentRound.get(p.playerId);
    if (!ans) {
      p.lastCorrect = false;
      p.lastPoints = 0;
      p.roundScores[room.roundIndex] = 0;
    }
  }
  broadcastRoom(room);
}

function startQuestionTimer(room: RoomRecord) {
  clearRoomTimer(room);
  room.questionStartedAt = Date.now();
  room.timeLeft = room.config.timerSec;
  room.timer = setInterval(() => {
    if (room.phase !== 'question') {
      clearRoomTimer(room);
      return;
    }
    const elapsedSec = Math.floor((Date.now() - room.questionStartedAt) / 1000);
    const nextLeft = Math.max(0, room.config.timerSec - elapsedSec);
    if (nextLeft !== room.timeLeft) {
      room.timeLeft = nextLeft;
      broadcastRoom(room);
    }
    if (nextLeft <= 0) {
      revealRound(room);
    }
  }, 500);
}

function startRound(room: RoomRecord, idx: number) {
  if (idx >= room.questions.length) {
    clearRoomTimer(room);
    room.phase = 'finished';
    room.timeLeft = 0;
    broadcastRoom(room);
    return;
  }
  room.roundIndex = idx;
  room.phase = 'question';
  room.answersCurrentRound.clear();
  for (const p of room.players.values()) {
    p.lastCorrect = null;
    p.lastPoints = 0;
  }
  startQuestionTimer(room);
  broadcastRoom(room);
}

function resetRoomForReplay(room: RoomRecord) {
  clearRoomTimer(room);
  room.questions = pickQuestions(room.config, room.sourcePool);
  room.phase = 'lobby';
  room.roundIndex = 0;
  room.timeLeft = room.config.timerSec;
  room.answersCurrentRound.clear();
  for (const p of room.players.values()) {
    p.score = 0;
    p.correct = 0;
    p.total = 0;
    p.roundScores = Array(room.questions.length).fill(0);
    p.lastCorrect = null;
    p.lastPoints = 0;
  }
  broadcastRoom(room);
}

function isAuthorizedHost(room: RoomRecord, token: string | undefined, ws: WebSocket): boolean {
  if (!token || token !== room.hostToken) return false;
  if (room.hostSocket !== ws) room.hostSocket = ws;
  return true;
}

// Periodically clean up old idle rooms (2 hours)
setInterval(() => {
  const cutoff = Date.now() - 2 * 60 * 60 * 1000;
  for (const [code, room] of rooms.entries()) {
    if (room.createdAt < cutoff) {
      clearRoomTimer(room);
      rooms.delete(code);
    }
  }
}, 10 * 60 * 1000);

async function bootstrap() {
  const app = express();
  app.use(express.json());

  app.get('/api/rooms/:code', (req, res) => {
    const code = String(req.params.code || '').trim().toUpperCase();
    const room = rooms.get(code);
    if (!room) {
      res.status(404).json({ ok: false, message: 'Kode ruang tidak ditemukan.' });
      return;
    }
    res.json({
      ok: true,
      code: room.code,
      phase: room.phase,
      playerCount: room.players.size,
      hostName: room.hostName,
    });
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, activeRooms: rooms.size });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 256 * 1024 });

  wss.on('connection', (ws) => {
    let joinedCode: string | null = null;
    let joinedRole: 'host' | 'player' | null = null;
    let joinedPlayerId: string | null = null;

    ws.on('message', (raw) => {
      let msg: ClientEvent;
      try {
        msg = JSON.parse(String(raw)) as ClientEvent;
      } catch {
        sendJson(ws, { type: 'room:error', message: 'Format pesan tidak valid.' });
        return;
      }

      if (msg.type === 'room:create') {
        let code = generateRoomCode(4);
        while (rooms.has(code)) code = generateRoomCode(4);

        const safeConfig: RoomConfig = {
          scope: msg.config?.scope === 'A' || msg.config?.scope === 'BC' ? msg.config.scope : 'ALL',
          typeFilter: msg.config?.typeFilter === 'ringkas' || msg.config?.typeFilter === 'kasus' ? msg.config.typeFilter : 'ALL',
          roundCount: Math.max(3, Math.min(20, Number(msg.config?.roundCount) || 8)),
          timerSec: Math.max(15, Math.min(60, Number(msg.config?.timerSec) || 30)),
          useCustomQuestions: Boolean(msg.config?.useCustomQuestions),
        };

        const customPool = safeConfig.useCustomQuestions ? validateCustomQuestions(msg.customQuestions) : [];
        const sourcePool = customPool.length > 0 ? [...QUESTIONS, ...customPool] : QUESTIONS;
        const selectedPool = safeConfig.useCustomQuestions && customPool.length > 0 ? customPool : sourcePool;
        const hostToken = crypto.randomBytes(12).toString('hex');

        const room: RoomRecord = {
          code,
          hostName: String(msg.hostName || 'Guru / Host').trim().slice(0, 32) || 'Guru / Host',
          hostToken,
          phase: 'lobby',
          config: safeConfig,
          sourcePool: selectedPool,
          questions: pickQuestions(safeConfig, selectedPool),
          roundIndex: 0,
          questionStartedAt: 0,
          timeLeft: safeConfig.timerSec,
          answersCurrentRound: new Map(),
          players: new Map(),
          hostSocket: ws,
          timer: null,
          createdAt: Date.now(),
        };

        rooms.set(code, room);
        joinedCode = code;
        joinedRole = 'host';
        joinedPlayerId = 'host';
        sendJson(ws, {
          type: 'room:joined',
          code,
          role: 'host',
          playerId: 'host',
          hostToken,
          state: buildSnapshot(room),
        });
        return;
      }

      if (msg.type === 'room:rejoin_host') {
        const code = String(msg.code || '').trim().toUpperCase();
        const room = rooms.get(code);
        if (!room) {
          sendJson(ws, { type: 'room:error', message: `Ruang "${code}" sudah berakhir atau tidak ditemukan.` });
          return;
        }
        if (!msg.hostToken || msg.hostToken !== room.hostToken) {
          sendJson(ws, { type: 'room:error', message: 'Token host tidak valid untuk ruang ini.' });
          return;
        }
        room.hostSocket = ws;
        joinedCode = code;
        joinedRole = 'host';
        joinedPlayerId = 'host';
        sendJson(ws, {
          type: 'room:joined',
          code,
          role: 'host',
          playerId: 'host',
          hostToken: room.hostToken,
          state: buildSnapshot(room),
        });
        return;
      }

      if (msg.type === 'room:join') {
        const code = String(msg.code || '').trim().toUpperCase();
        const room = rooms.get(code);
        if (!room) {
          sendJson(ws, { type: 'room:error', message: `Ruang "${code}" tidak ditemukan.` });
          return;
        }
        const rawName = String(msg.name || '').trim().slice(0, 24);
        if (!rawName) {
          sendJson(ws, { type: 'room:error', message: 'Masukkan nama siswa atau tim terlebih dahulu.' });
          return;
        }
        const districtId = String(msg.districtId || 'd1');
        const requestedId = msg.playerId && room.players.has(msg.playerId) ? msg.playerId : null;
        const playerId = requestedId ?? `p_${crypto.randomBytes(5).toString('hex')}`;

        let player = room.players.get(playerId);
        if (player) {
          player.connected = true;
          player.socket = ws;
          const otherNames = Array.from(room.players.values())
            .filter((p) => p.playerId !== playerId)
            .map((p) => p.name);
          player.name = disambiguatePlayerName(rawName, otherNames);
          player.districtId = districtId;
        } else {
          if (room.players.size >= 80) {
            sendJson(ws, { type: 'room:error', message: 'Ruang sudah penuh (maksimal 80 peserta).' });
            return;
          }
          const existingNames = Array.from(room.players.values()).map((p) => p.name);
          const uniqueName = disambiguatePlayerName(rawName, existingNames);
          player = {
            playerId,
            name: uniqueName,
            districtId,
            score: 0,
            correct: 0,
            total: 0,
            roundScores: Array(room.questions.length).fill(0),
            connected: true,
            lastCorrect: null,
            lastPoints: 0,
            socket: ws,
          };
          room.players.set(playerId, player);
        }

        joinedCode = code;
        joinedRole = 'player';
        joinedPlayerId = playerId;

        sendJson(ws, {
          type: 'room:joined',
          code,
          role: 'player',
          playerId,
          state: buildSnapshot(room),
        });
        broadcastRoom(room);
        return;
      }

      if (msg.type === 'game:start') {
        const room = rooms.get(String(msg.code || '').toUpperCase());
        if (!room || !isAuthorizedHost(room, msg.hostToken, ws)) return;
        startRound(room, 0);
        return;
      }

      if (msg.type === 'game:reveal') {
        const room = rooms.get(String(msg.code || '').toUpperCase());
        if (!room || !isAuthorizedHost(room, msg.hostToken, ws)) return;
        revealRound(room);
        return;
      }

      if (msg.type === 'game:next') {
        const room = rooms.get(String(msg.code || '').toUpperCase());
        if (!room || !isAuthorizedHost(room, msg.hostToken, ws)) return;
        startRound(room, room.roundIndex + 1);
        return;
      }

      if (msg.type === 'game:end') {
        const room = rooms.get(String(msg.code || '').toUpperCase());
        if (!room || !isAuthorizedHost(room, msg.hostToken, ws)) return;
        clearRoomTimer(room);
        room.phase = 'finished';
        room.timeLeft = 0;
        broadcastRoom(room);
        return;
      }

      if (msg.type === 'game:restart') {
        const room = rooms.get(String(msg.code || '').toUpperCase());
        if (!room || !isAuthorizedHost(room, msg.hostToken, ws)) return;
        resetRoomForReplay(room);
        return;
      }

      if (msg.type === 'answer:submit') {
        const room = rooms.get(String(msg.code || '').toUpperCase());
        if (!room || room.phase !== 'question') return;
        if (msg.roundIndex !== room.roundIndex) return;

        if (joinedRole !== 'player' || !joinedPlayerId || msg.playerId !== joinedPlayerId) return;
        const player = room.players.get(joinedPlayerId);
        if (!player) return;

        // Idempotent guard: ignore duplicate answer in same round
        if (room.answersCurrentRound.has(player.playerId)) {
          sendJson(ws, { type: 'answer:ack', accepted: false, roundIndex: room.roundIndex, choice: msg.choice });
          return;
        }

        const q = room.questions[room.roundIndex];
        if (!q || msg.choice < 0 || msg.choice > 3) return;

        const elapsedMs = Date.now() - room.questionStartedAt;
        const isCorrect = msg.choice === q.ans;
        const points = calcLiveAnswerPoints(isCorrect, elapsedMs, room.config.timerSec);

        player.total += 1;
        if (isCorrect) player.correct += 1;
        player.score += points;
        player.roundScores[room.roundIndex] = points;
        player.lastCorrect = isCorrect;
        player.lastPoints = points;

        room.answersCurrentRound.set(player.playerId, {
          choice: msg.choice,
          elapsedMs,
          correct: isCorrect,
          points,
        });

        sendJson(ws, { type: 'answer:ack', accepted: true, roundIndex: room.roundIndex, choice: msg.choice });

        // Auto-reveal if every connected player has answered
        const activePlayers = Array.from(room.players.values()).filter((p) => p.connected);
        if (activePlayers.length > 0 && activePlayers.every((p) => room.answersCurrentRound.has(p.playerId))) {
          revealRound(room);
        } else {
          broadcastRoom(room);
        }
      }
    });

    ws.on('close', () => {
      if (!joinedCode) return;
      const room = rooms.get(joinedCode);
      if (!room) return;
      if (joinedRole === 'host' && room.hostSocket === ws) {
        room.hostSocket = null;
      } else if (joinedRole === 'player' && joinedPlayerId) {
        const p = room.players.get(joinedPlayerId);
        if (p && p.socket === ws) {
          p.connected = false;
          p.socket = null;
          broadcastRoom(room);
        }
      }
    });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  const PORT = Number(process.env.PORT) || 3000;
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Academy of Champions server listening on http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Server boot error:', err);
  process.exit(1);
});

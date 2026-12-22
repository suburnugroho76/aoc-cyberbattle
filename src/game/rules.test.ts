import test from 'node:test';
import assert from 'node:assert/strict';
import {
  answerIndexToLetter,
  buildAllPairs,
  buildCsvTemplate,
  buildSubtopicSummary,
  calcBuzzerPoints,
  calcLiveAnswerPoints,
  calcPureAccuracy,
  calcStakeDelta,
  clampChallengePoints,
  computeVerifyCode,
  disambiguatePlayerName,
  escapeCsvCell,
  filterPairs,
  filterQuestions,
  generateRoomCode,
  getPredikat,
  normalizeVerifyCode,
  parseImportedQuestionsCsv,
  parsePortfolioSummaryText,
  sortDistrictStandings,
  toLocalDateStamp,
} from './rules';
import { QUESTIONS } from '../data/questions';

test('dataset contains 80 questions and 40 balanced pairs', () => {
  assert.equal(QUESTIONS.length, 80);
  const pairs = buildAllPairs(QUESTIONS);
  assert.equal(pairs.length, 40);
  assert.equal(filterPairs('A', 'ALL').length, 30);
  assert.equal(filterPairs('BC', 'ALL').length, 10);
});

test('filterQuestions supports audit and search filters', () => {
  assert.equal(filterQuestions({ search: '', subbab: 'ALL', type: 'ALL', audit: 'REVISED' }).length, 5);
  assert.equal(filterQuestions({ search: '', subbab: 'ALL', type: 'ALL', audit: 'NEW' }).length, 20);
  assert.ok(filterQuestions({ search: 'phishing', subbab: 'A', type: 'ALL', audit: 'ALL' }).length >= 2);
});

test('pure accuracy and predikat calculation', () => {
  assert.equal(calcPureAccuracy(0, 0), 0);
  assert.equal(calcPureAccuracy(9, 10), 90);
  assert.equal(calcPureAccuracy(3, 4), 75);
  assert.equal(getPredikat(92).short, 'A');
  assert.equal(getPredikat(75).short, 'B');
  assert.equal(getPredikat(60).short, 'C');
  assert.equal(getPredikat(40).short, 'D');
});

test('buzzer points apply streak cap and double down multiplier', () => {
  assert.equal(calcBuzzerPoints(1, false), 100);
  assert.equal(calcBuzzerPoints(2, false), 120);
  assert.equal(calcBuzzerPoints(6, false), 180);
  assert.equal(calcBuzzerPoints(2, true), 240);
});

test('challenge points (stake) are clamped to current score so round 1 cannot exploit risk-free 200', () => {
  assert.equal(clampChallengePoints(200, 0), 0);
  assert.equal(clampChallengePoints(200, 120), 120);
  assert.equal(clampChallengePoints(50, 120), 50);
  assert.equal(calcStakeDelta(true, 0, 200), 100);
  assert.equal(calcStakeDelta(true, 100, 200), 300);
  assert.equal(calcStakeDelta(false, 150, 200), 0);
  assert.equal(calcStakeDelta(false, 300, 100), 200);
});

test('answerIndexToLetter converts indices to A-D', () => {
  assert.equal(answerIndexToLetter(0), 'A');
  assert.equal(answerIndexToLetter(1), 'B');
  assert.equal(answerIndexToLetter(2), 'C');
  assert.equal(answerIndexToLetter(3), 'D');
});

test('live answer points reward speed and give zero for wrong answers', () => {
  assert.equal(calcLiveAnswerPoints(false, 1000, 30), 0);
  assert.equal(calcLiveAnswerPoints(true, 0, 30), 150);
  assert.equal(calcLiveAnswerPoints(true, 15000, 30), 125);
  assert.equal(calcLiveAnswerPoints(true, 45000, 30), 100);
});

test('room code generator returns valid 4-char uppercase code', () => {
  const code = generateRoomCode(4);
  assert.match(code, /^[A-Z2-9]{4}$/);
});

test('csv escaping wraps quotes cleanly', () => {
  assert.equal(escapeCsvCell('Tim "Alpha"'), '"Tim ""Alpha"""');
});

test('CSV question template parses cleanly into balanced pair', () => {
  const csv = buildCsvTemplate();
  const parsed = parseImportedQuestionsCsv(csv);
  assert.equal(parsed.errors.length, 0);
  assert.equal(parsed.questions.length, 2);
  assert.equal(parsed.questions[0].ans, 1);
  assert.equal(parsed.questions[1].ans, 0);
  assert.equal(parsed.questions[0].paket, 'A');
  assert.equal(parsed.questions[1].paket, 'B');
});

test('disambiguatePlayerName appends counter for duplicate names', () => {
  assert.equal(disambiguatePlayerName('Budi', ['Ani']), 'Budi');
  assert.equal(disambiguatePlayerName('Budi', ['budi', 'Ani']), 'Budi (2)');
  assert.equal(disambiguatePlayerName('Budi', ['Budi', 'Budi (2)']), 'Budi (3)');
});

test('sortDistrictStandings sorts by grandTotal then accuracy', () => {
  const sorted = sortDistrictStandings([
    { districtId: 'd1', roundScores: [10], bonus: 0, grandTotal: 100, accuracy: 80, membersCount: 2 },
    { districtId: 'd2', roundScores: [20], bonus: 0, grandTotal: 200, accuracy: 70, membersCount: 2 },
    { districtId: 'd3', roundScores: [10], bonus: 0, grandTotal: 100, accuracy: 95, membersCount: 2 },
  ]);
  assert.deepEqual(sorted.map((s) => s.districtId), ['d2', 'd3', 'd1']);
});

test('computeVerifyCode is deterministic, formatted, and sensitive to inputs', () => {
  const base = {
    name: 'Alya Putri',
    kelas: '8A',
    absen: '04',
    scoreAoc: 420,
    correct: 4,
    total: 5,
    dateStamp: '2026-12-21T10:00:00.000Z',
  };
  const code1 = computeVerifyCode(base);
  const code2 = computeVerifyCode({ ...base, name: ' alya putri ' });
  const code3 = computeVerifyCode({ ...base, scoreAoc: 520 });

  assert.match(code1, /^CB-[A-F0-9]{4}-[A-F0-9]{4}$/);
  assert.equal(code1, code2);
  assert.notEqual(code1, code3);
});

test('buildSubtopicSummary separates mastered topics from topics needing review', () => {
  const summary = buildSubtopicSummary([
    { qId: 1, subbab: 'A', subtopik: 'Phishing', correct: true, side: 'A' },
    { qId: 2, subbab: 'A', subtopik: 'Phishing', correct: true, side: 'A' },
    { qId: 3, subbab: 'A', subtopik: 'Kata Sandi', correct: true, side: 'A' },
    { qId: 4, subbab: 'A', subtopik: 'Kata Sandi', correct: false, side: 'A' },
    { qId: 5, subbab: 'B', subtopik: 'Backup Data', correct: false, side: 'A' },
  ]);
  assert.deepEqual(summary.mastered, ['Phishing']);
  assert.deepEqual(summary.review, ['Kata Sandi', 'Backup Data']);
});

test('toLocalDateStamp formats local YYYY-MM-DD', () => {
  const d = new Date(2026, 11, 5, 2, 30);
  assert.equal(toLocalDateStamp(d), '2026-12-05');
});

test('normalizeVerifyCode cleans spaces and uppercases', () => {
  assert.equal(normalizeVerifyCode(' cb-2b35-e8ff '), 'CB-2B35-E8FF');
});

test('parsePortfolioSummaryText extracts fields from WA/GC summary and verifies code match', () => {
  const text = [
    '*PORTOFOLIO BELAJAR MANDIRI — ACADEMY OF CHAMPIONS: CYBERBATTLE*',
    'Nama: Alya Putri',
    'Kelas / Absen: 8A / No. 04',
    'Waktu Selesai: 22 Desember 2026 pukul 02.28',
    'Skor AOC: 420',
    'Akurasi Murni: 80% (4/5) · Baik (B)',
    'Kode Verifikasi: CB-1234-ABCD',
  ].join('\n');

  const parsed = parsePortfolioSummaryText(text);
  assert.equal(parsed.name, 'Alya Putri');
  assert.equal(parsed.kelas, '8A');
  assert.equal(parsed.absen, '04');
  assert.equal(parsed.dateStamp, '2026-12-22');
  assert.equal(parsed.scoreAoc, '420');
  assert.equal(parsed.correct, '4');
  assert.equal(parsed.total, '5');
  assert.equal(parsed.verifyCode, 'CB-1234-ABCD');
});



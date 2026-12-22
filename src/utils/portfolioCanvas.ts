import { getDistrictById, getDistrictDisplayLabel } from '../data/districts';
import { getPredikat } from '../game/rules';

export interface PortfolioCertificateData {
  studentName: string;
  kelas: string;
  absen: string;
  school: string;
  districtId: string;
  districtAliases: Record<string, string>;
  modeLabel: string;
  dateLabel: string;
  scoreAoc: number;
  pureCorrect: number;
  pureTotal: number;
  accuracy: number;
  verifyCode: string;
  reflection: string;
  masteredTopics: string[];
  reviewTopics: string[];
  attemptCount?: number;
  firstScore?: number;
  bestScore?: number;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  if (maxLines <= 1) {
    let single = text.trim();
    if (ctx.measureText(single).width <= maxWidth) return [single];
    while (ctx.measureText(`${single}...`).width > maxWidth && single.length > 3) {
      single = single.slice(0, -1).trimEnd();
    }
    return [`${single}...`];
  }
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      if (lines.length >= maxLines - 1) {
        let rest = words.slice(i).join(' ');
        if (ctx.measureText(rest).width > maxWidth) {
          while (ctx.measureText(`${rest}...`).width > maxWidth && rest.length > 3) {
            rest = rest.slice(0, -1).trimEnd();
          }
          rest = `${rest}...`;
        }
        lines.push(rest);
        return lines;
      }
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function renderPortfolioCanvas(data: PortfolioCertificateData): HTMLCanvasElement {
  const W = 1240;
  const H = 1754;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const district = getDistrictById(data.districtId);
  const districtLabel = getDistrictDisplayLabel(data.districtId, data.districtAliases);
  const pred = getPredikat(data.accuracy);

  // Parchment base background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, '#faf3e4');
  bgGrad.addColorStop(0.5, '#f2e4c7');
  bgGrad.addColorStop(1, '#e8d5af');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle horizontal parchment grain
  ctx.fillStyle = 'rgba(90, 62, 38, 0.025)';
  for (let y = 0; y < H; y += 8) {
    ctx.fillRect(0, y, W, 1);
  }

  // Outer Crimson & Gold Ornamental Borders
  ctx.strokeStyle = '#7e191e';
  ctx.lineWidth = 14;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  ctx.strokeStyle = '#d5a542';
  ctx.lineWidth = 4;
  ctx.strokeRect(56, 56, W - 112, H - 112);

  // Corner Gold Squares
  const corners = [
    [46, 46],
    [W - 70, 46],
    [46, H - 70],
    [W - 70, H - 70],
  ];
  ctx.fillStyle = '#d5a542';
  for (const [cx, cy] of corners) {
    ctx.fillRect(cx, cy, 24, 24);
  }

  // Top Academy Crimson Banner
  const headerGrad = ctx.createLinearGradient(80, 80, W - 80, 340);
  headerGrad.addColorStop(0, '#4a0d11');
  headerGrad.addColorStop(0.5, '#7e191e');
  headerGrad.addColorStop(1, '#4a0d11');
  drawRoundedRect(ctx, 84, 88, W - 168, 250, 22);
  ctx.fillStyle = headerGrad;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#d5a542';
  ctx.stroke();

  // Header Crest Medallion
  const sealX = W / 2;
  const sealY = 160;
  ctx.beginPath();
  ctx.arc(sealX, sealY, 42, 0, Math.PI * 2);
  ctx.fillStyle = '#d5a542';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(sealX, sealY, 34, 0, Math.PI * 2);
  ctx.fillStyle = district.color || '#194572';
  ctx.fill();
  ctx.fillStyle = '#f4d687';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(district.roman, sealX, sealY + 1);

  // Header Titles
  ctx.fillStyle = '#f4d687';
  ctx.font = 'bold 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('ACADEMY OF CHAMPIONS: CYBERBATTLE', W / 2, 232);

  ctx.fillStyle = '#fdf6e7';
  ctx.font = 'bold 42px Georgia, "Times New Roman", serif';
  ctx.fillText('PORTOFOLIO BELAJAR MANDIRI', W / 2, 286);

  ctx.fillStyle = '#e8d8b7';
  ctx.font = '20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Informatika Fase D · Bab 8: Keamanan Data dan Informasi', W / 2, 318);

  // Student Identity Card
  drawRoundedRect(ctx, 84, 368, W - 168, 225, 18);
  ctx.fillStyle = '#fffaf0';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#c8b28d';
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#7e191e';
  ctx.font = 'bold 17px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('DIBERIKAN KEPADA', 124, 412);

  const safeName = data.studentName.trim() || 'Peserta CyberBattle';
  ctx.fillStyle = '#24150e';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText(safeName.slice(0, 32), 124, 466);

  // Divider line
  ctx.strokeStyle = '#d5c19c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(124, 490);
  ctx.lineTo(W - 124, 490);
  ctx.stroke();

  // Meta grid inside identity card
  const metaItems = [
    { label: 'Kelas / Absen', val: `${data.kelas.trim() || '-'} / No. ${data.absen.trim() || '-'}`, x: 124 },
    { label: 'Distrik', val: `${district.name} (${districtLabel})`, x: 430 },
    { label: 'Sekolah', val: data.school.trim() || 'SMP Negeri 1 Purbalingga', x: 785 },
  ];
  for (const m of metaItems) {
    ctx.fillStyle = '#6c5240';
    ctx.font = 'bold 15px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(m.label.toUpperCase(), m.x, 526);
    ctx.fillStyle = '#24150e';
    ctx.font = 'bold 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(m.val.slice(0, 26), m.x, 560);
  }

  // Activity Meta Strip
  ctx.fillStyle = '#4a3123';
  ctx.font = '19px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Aktivitas: ${data.modeLabel}   ·   Selesai: ${data.dateLabel}`, W / 2, 632);

  // 4-Box Score Dashboard
  const boxY = 662;
  const boxH = 165;
  const gap = 22;
  const totalW = W - 168;
  const boxW = (totalW - gap * 3) / 4;

  const predColor =
    pred.tone === 'emerald'
      ? '#065f46'
      : pred.tone === 'sapphire'
        ? '#194572'
        : pred.tone === 'amber'
          ? '#92400e'
          : '#7e191e';

  const boxes = [
    { title: 'SKOR AOC', val: String(Math.round(data.scoreAoc)), sub: 'Poin Kompetitif', bg: '#7e191e', fg: '#f4d687', subFg: '#e8d8b7' },
    { title: 'BENAR / SOAL', val: `${data.pureCorrect}/${data.pureTotal}`, sub: 'Jawaban Tepat', bg: '#194572', fg: '#fdf6e7', subFg: '#b7d4ed' },
    { title: 'AKURASI MURNI', val: `${data.accuracy}%`, sub: 'Asesmen Formatif', bg: '#fffaf0', fg: '#065f46', subFg: '#5c4333' },
    { title: 'PREDIKAT KKTP', val: pred.short, sub: pred.label, bg: '#fffaf0', fg: predColor, subFg: '#5c4333' },
  ];

  boxes.forEach((b, i) => {
    const x = 84 + i * (boxW + gap);
    drawRoundedRect(ctx, x, boxY, boxW, boxH, 16);
    ctx.fillStyle = b.bg;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = i < 2 ? '#d5a542' : '#c8b28d';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = b.subFg;
    ctx.font = 'bold 14px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(b.title, x + boxW / 2, boxY + 38);

    ctx.fillStyle = b.fg;
    ctx.font = b.val.length > 7 ? 'bold 30px Georgia, serif' : 'bold 50px "JetBrains Mono", monospace';
    ctx.fillText(b.val, x + boxW / 2, boxY + 104);

    ctx.fillStyle = b.subFg;
    ctx.font = '15px "Plus Jakarta Sans", system-ui, sans-serif';
    const subLines = wrapText(ctx, b.sub, boxW - 24, 1);
    ctx.fillText(subLines[0] || '', x + boxW / 2, boxY + 140);
  });

  // Growth Progress Strip (when student practiced more than once)
  let curY = 860;
  if (data.attemptCount && data.attemptCount > 0) {
    drawRoundedRect(ctx, 84, curY, W - 168, 72, 12);
    ctx.fillStyle = '#e8d9bd';
    ctx.fill();
    ctx.strokeStyle = '#b79d72';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#3b2517';
    ctx.font = 'bold 19px "Plus Jakarta Sans", system-ui, sans-serif';
    const growthTxt =
      data.attemptCount > 1
        ? `Jejak Latihan Mandiri: Percobaan ke-${data.attemptCount}   ·   Skor Awal: ${data.firstScore ?? data.accuracy}%   →   Skor Terbaik: ${data.bestScore ?? data.accuracy}%`
        : `Jejak Latihan Mandiri: Percobaan ke-1 tercatat   ·   Coba ulang untuk meningkatkan akurasi!`;
    ctx.fillText(growthTxt, W / 2, curY + 44);
    curY += 100;
  } else {
    curY += 14;
  }

  // Subtopic Mastery Columns
  const colW = (W - 168 - 28) / 2;
  const colH = 300;

  // Left: Mastered
  drawRoundedRect(ctx, 84, curY, colW, colH, 16);
  ctx.fillStyle = '#f2faf5';
  ctx.fill();
  ctx.strokeStyle = '#047857';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#065f46';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`Subtopik Dikuasai (${data.masteredTopics.length})`, 112, curY + 44);
  ctx.font = '16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#1f2937';
  const masteredShown = data.masteredTopics.slice(0, 6);
  if (masteredShown.length === 0) {
    ctx.fillText('Terus berlatih untuk menguasai subtopik.', 112, curY + 88);
  } else {
    masteredShown.forEach((t, idx) => {
      const clipped = wrapText(ctx, `✓  ${t}`, colW - 56, 1)[0];
      ctx.fillText(clipped, 112, curY + 88 + idx * 34);
    });
  }

  // Right: Review
  const rx = 84 + colW + 28;
  drawRoundedRect(ctx, rx, curY, colW, colH, 16);
  ctx.fillStyle = '#fdf4f2';
  ctx.fill();
  ctx.strokeStyle = '#7e191e';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#7e191e';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`Perlu Dipelajari Ulang (${data.reviewTopics.length})`, rx + 28, curY + 44);
  ctx.font = '16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#3b2517';
  const reviewShown = data.reviewTopics.slice(0, 6);
  if (reviewShown.length === 0) {
    ctx.fillText('Luar biasa! Tidak ada subtopik yang keliru.', rx + 28, curY + 88);
  } else {
    reviewShown.forEach((t, idx) => {
      const clipped = wrapText(ctx, `•  ${t}`, colW - 56, 1)[0];
      ctx.fillText(clipped, rx + 28, curY + 88 + idx * 34);
    });
  }

  curY += colH + 34;

  // Student Reflection Box
  drawRoundedRect(ctx, 84, curY, W - 168, 170, 16);
  ctx.fillStyle = '#fffaf0';
  ctx.fill();
  ctx.strokeStyle = '#c8b28d';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#194572';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Refleksi Kebiasaan Aman Digital Siswa', 116, curY + 42);

  ctx.fillStyle = '#24150e';
  ctx.font = 'italic 22px Georgia, serif';
  const refText =
    data.reflection.trim() ||
    '"Saya akan selalu mengecek tautan sebelum mengklik dan menjaga kata sandi serta data pribadi."';
  const refLines = wrapText(ctx, refText, W - 236, 3);
  refLines.forEach((line, idx) => {
    ctx.fillText(line, 116, curY + 86 + idx * 32);
  });

  curY += 206;

  // Signature & Verification Footer Row
  const sigW = (W - 168 - 40) / 3;
  const sigItems = [
    { label: 'Paraf Wali Murid', sub: '( ________________________ )' },
    { label: 'Mengetahui, Guru Informatika', sub: 'Subur Agung Nugroho, S.Pd.' },
    { label: 'Kode Verifikasi Bukti', sub: data.verifyCode, mono: true },
  ];
  sigItems.forEach((item, idx) => {
    const sx = 84 + idx * (sigW + 20);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#5c4333';
    ctx.font = 'bold 16px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(item.label, sx + sigW / 2, curY + 34);

    if (item.mono) {
      drawRoundedRect(ctx, sx + 18, curY + 52, sigW - 36, 62, 12);
      ctx.fillStyle = '#24150e';
      ctx.fill();
      ctx.strokeStyle = '#d5a542';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#f4d687';
      ctx.font = 'bold 26px "JetBrains Mono", monospace';
      ctx.fillText(item.sub, sx + sigW / 2, curY + 92);
    } else {
      ctx.fillStyle = '#24150e';
      ctx.font = 'bold 17px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(item.sub, sx + sigW / 2, curY + 114);
    }
  });

  // Footer Attribution
  ctx.textAlign = 'center';
  ctx.fillStyle = '#6c5240';
  ctx.font = '15px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    'Dokumen ini dibuat otomatis oleh Academy of Champions: CyberBattle · Simpan & kirim ke Guru / Google Classroom',
    W / 2,
    H - 86
  );

  return canvas;
}

export function downloadPortfolioPng(data: PortfolioCertificateData): void {
  const canvas = renderPortfolioCanvas(data);
  const safeSlug = (data.studentName.trim() || 'siswa')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 28);
  const filename = `portofolio_cyberbattle_${safeSlug || 'siswa'}.png`;
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }, 'image/png');
}

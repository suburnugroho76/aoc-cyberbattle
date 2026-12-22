import React, { useEffect, useState } from 'react';
import { X, Pause, Play, RotateCcw, Home, Shuffle, BookOpen, ShieldCheck, Keyboard, MessageSquare } from 'lucide-react';
import { GLOSSARY_TERMS, PARENT_TIPS } from '../data/glossary';

function useEscapeClose(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Ya, Lanjutkan',
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEscapeClose(open, onCancel);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="parchment-surface rounded-xl max-w-md w-full p-6 animate-enter">
        <h3 id="confirm-modal-title" className="font-display text-xl font-bold text-[#7e191e] mb-2">
          {title}
        </h3>
        <p className="text-sm text-[#3b2517] leading-relaxed mb-6">{message}</p>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-lg bg-[#e2cfa9] hover:bg-[#d5bf94] text-[#24150e] text-sm font-semibold border border-[#9c7424]/40 transition-colors whitespace-nowrap"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-5 py-2.5 rounded-lg bg-[#8c1d24] hover:bg-[#a8262e] text-[#fdf7ec] text-sm font-bold border border-[#d5a542]/50 transition-colors whitespace-nowrap"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function PauseModal({
  open,
  onResume,
  onRestart,
  onHome,
}: {
  open: boolean;
  onResume: () => void;
  onRestart: () => void;
  onHome: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
    >
      <div className="parchment-surface rounded-xl max-w-sm w-full p-7 text-center animate-enter">
        <div className="w-12 h-12 mx-auto rounded-full border border-[#d5a542] bg-[#7e191e] flex items-center justify-center text-[#f4d687] mb-3">
          <Pause className="w-5 h-5" />
        </div>
        <h3 id="pause-modal-title" className="font-display text-2xl font-bold text-[#24150e] mb-1">
          Pertandingan Dijeda
        </h3>
        <p className="text-xs text-[#5c4333] mb-6">
          Tekan Esc atau P untuk kembali ke arena.
        </p>
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-3 rounded-lg bg-[#d5a542] hover:bg-[#e5ba5c] text-[#1c100a] font-bold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Play className="w-4 h-4" />
            Lanjutkan
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full py-3 rounded-lg bg-[#7e191e] hover:bg-[#992228] text-[#fdf6e7] font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Ulangi Laga
          </button>
          <button
            type="button"
            onClick={onHome}
            className="w-full py-3 rounded-lg bg-[#e2cfa9] hover:bg-[#d5bf94] text-[#24150e] font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Home className="w-4 h-4" />
            Kembali ke Beranda
          </button>
        </div>
      </div>
    </div>
  );
}

function DebatEtikaContent() {
  return (
    <div className="space-y-4 text-sm text-[#2c1c14] leading-relaxed">
      <div className="p-4 rounded-lg bg-[#e6d5b7] border border-[#194572]/35">
        <div className="font-display font-bold text-[#194572] text-sm mb-1">
          Pro · Etika dan Batas Hukum (Ken Thompson)
        </div>
        <p>
          Akses tanpa izin tetap melanggar etika dan hukum. Eksplorasi teknologi seharusnya dilakukan di laboratorium resmi, CTF legal, atau program <em>bug bounty</em> yang disetujui pemilik sistem.
        </p>
      </div>
      <div className="p-4 rounded-lg bg-[#e6d5b7] border border-[#7e191e]/35">
        <div className="font-display font-bold text-[#7e191e] text-sm mb-1">
          Kontra · Rasa Ingin Tahu (Peretas Muda)
        </div>
        <p>
          Banyak kelemahan besar baru terungkap karena rasa ingin tahu peretas independen yang menguji batasan sistem secara kreatif seperti semangat <em>Era Peretasan 1</em>.
        </p>
      </div>
      <p className="text-xs text-[#4a3123] bg-[#d9c49d]/60 border border-[#9c7424]/40 rounded-lg p-3.5">
        <strong>Pertanyaan pemantik kelas (2–3 menit):</strong> Jika kamu menemukan celah berbahaya pada aplikasi sekolah secara tidak sengaja, langkah konkret apa yang membedakan kamu sebagai <em>topi putih/abu-abu</em> dibanding <em>topi hitam</em>?
      </p>
    </div>
  );
}

export function DebatEtikaModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  useEscapeClose(open, onClose);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="debat-modal-title"
    >
      <div className="parchment-surface rounded-xl max-w-2xl w-full p-6 sm:p-8 animate-enter">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <p className="text-xs font-semibold text-[#7e191e] tracking-wide">
              Diskusi Penutup · Bab 8 hlm. 184
            </p>
            <h3 id="debat-modal-title" className="font-display text-2xl font-bold text-[#24150e] mt-1">
              Debat Etika Mini: Ken Thompson vs Peretas Muda
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan debat"
            className="p-2 rounded-lg text-[#5c4333] hover:text-[#24150e] hover:bg-[#d8c4a0]/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-6">
          <DebatEtikaContent />
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-3 rounded-lg bg-[#7e191e] hover:bg-[#992228] text-[#fdf7ec] font-bold text-sm border border-[#d5a542]/50 transition-colors"
        >
          Tutup Panduan Debat
        </button>
      </div>
    </div>
  );
}

export function GuideModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<'guide' | 'glossary' | 'parents' | 'debate'>('guide');
  useEscapeClose(open, onClose);
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
    >
      <div className="parchment-surface rounded-2xl max-w-3xl w-full p-6 sm:p-7 my-6 animate-enter max-h-[90vh] flex flex-col">
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#c8b28d]">
          <div>
            <p className="text-xs font-semibold text-[#7e191e] tracking-wide">
              Panduan Ringkas Guru & Siswa
            </p>
            <h3 id="guide-modal-title" className="font-display text-2xl font-bold text-[#24150e]">
              Cara Bermain & Referensi Bab 8
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan"
            className="p-2 rounded-lg text-[#5c4333] hover:text-[#24150e] hover:bg-[#d8c4a0]/50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 my-4">
          {[
            { id: 'guide' as const, label: 'Alur & Tombol IFP', icon: Keyboard },
            { id: 'glossary' as const, label: 'Glosarium Istilah', icon: BookOpen },
            { id: 'parents' as const, label: 'Untuk Wali Murid', icon: ShieldCheck },
            { id: 'debate' as const, label: 'Debat Etika Mini', icon: MessageSquare },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  tab === t.id
                    ? 'bg-[#7e191e] text-[#fdf6e7]'
                    : 'bg-[#e2cfa9] text-[#3b2517] hover:bg-[#d4bd91]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="overflow-y-auto pr-1 space-y-4 text-sm text-[#2c1c14] leading-relaxed">
          {tab === 'guide' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-[#fbf5e8] border border-[#c8b28d]">
                  <h4 className="font-display font-bold text-[#7e191e] text-sm mb-1">
                    1. Rapid Buzzer (Adu Cepat IFP)
                  </h4>
                  <p className="text-xs leading-relaxed">
                    Dua tim berebut menekan tombol besar kiri/kanan di layar sentuh IFP atau tombol keyboard <strong>[A]</strong> dan <strong>[L]</strong>. Jika tim pertama salah, lawan otomatis mendapat <strong>Rebut 10 detik</strong>.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#fbf5e8] border border-[#c8b28d]">
                  <h4 className="font-display font-bold text-[#194572] text-sm mb-1">
                    2. Pair Duel Paralel (Diskusi Serentak)
                  </h4>
                  <p className="text-xs leading-relaxed">
                    Cocok untuk soal studi kasus dan siswa yang lebih nyaman berdiskusi pelan. Tiap tim mengatur <strong>Poin Tantangan</strong> (maksimal sesuai skor saat ini) dan memilih jawaban secara terkunci.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#fbf5e8] border border-[#c8b28d]">
                  <h4 className="font-display font-bold text-[#7e191e] text-sm mb-1">
                    3. Multiplayer Kelas (HP / Laptop)
                  </h4>
                  <p className="text-xs leading-relaxed">
                    Guru klik <em>Buat Ruang</em> di IFP untuk menampilkan <strong>Kode Ruang 4 huruf & QR Code</strong>. Siswa cukup memindai QR, menulis nama, dan memilih Distrik untuk berlomba secara kolaboratif.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#fbf5e8] border border-[#c8b28d]">
                  <h4 className="font-display font-bold text-[#194572] text-sm mb-1">
                    4. Skor AOC vs Akurasi Murni %
                  </h4>
                  <p className="text-xs leading-relaxed">
                    <strong>Skor AOC</strong> memberi keseruan permainan (bonus beruntun, 2x poin, poin tantangan). <strong>Akurasi %</strong> murni menghitung jawaban benar dibagi total dijawab—cocok untuk asesmen formatif guru.
                  </p>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#e6d5b7] border border-[#9c7424]/45 text-xs">
                <strong>Pintasan Keyboard:</strong> <span className="font-mono">[Enter]</span> Mulai / Lanjut Ronde · <span className="font-mono">[A]</span> Buzzer Kiri · <span className="font-mono">[L]</span> Buzzer Kanan · <span className="font-mono">[1–4]</span> Pilih Jawaban · <span className="font-mono">[P] / [Esc]</span> Jeda Pertandingan.
              </div>
              <div className="p-3.5 rounded-xl bg-[#e6d5b7] border border-[#9c7424]/45 text-xs">
                <strong>Tips Inklusif Guru:</strong> Untuk mata pelajaran lain atau kelas VII/VIII, gunakan fitur <strong>Impor Soal CSV</strong> di halaman <em>Bank 80 Soal</em> agar satu arena bisa dipakai lintas mata pelajaran!
              </div>
            </>
          )}

          {tab === 'glossary' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {GLOSSARY_TERMS.map((g) => (
                <div key={g.term} className="p-3.5 rounded-xl bg-[#fbf5e8] border border-[#c8b28d]">
                  <div className="font-display font-bold text-xs text-[#7e191e] mb-1">{g.term}</div>
                  <p className="text-xs text-[#24150e] leading-snug mb-1">{g.meaning}</p>
                  <p className="text-[11px] text-[#5c4333] italic">Contoh: {g.example}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'parents' && (
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-[#fbf5e8] border border-[#c8b28d] text-xs leading-relaxed">
                Aplikasi ini berjalan tanpa iklan, tanpa fitur obrolan bebas antarsiswa, dan tidak mengumpulkan akun pribadi maupun surel anak. Setiap mode menekankan literasi keamanan digital agar siswa bijak menggunakan ponsel dan internet.
              </div>
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-700/35 space-y-2">
                <h4 className="font-display font-bold text-sm text-emerald-900">
                  3 Kebiasaan Aman Digital untuk Dipraktikkan di Rumah
                </h4>
                <ul className="list-disc pl-5 text-xs text-emerald-950 space-y-1.5">
                  {PARENT_TIPS.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {tab === 'debate' && (
            <div className="space-y-3">
              <div>
                <p className="text-xs font-semibold text-[#7e191e] tracking-wide">
                  Diskusi Penutup · Bab 8 hlm. 184
                </p>
                <h4 className="font-display text-lg font-bold text-[#24150e] mt-0.5">
                  Debat Etika Mini: Ken Thompson vs Peretas Muda
                </h4>
              </div>
              <DebatEtikaContent />
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full py-3 rounded-lg bg-[#7e191e] hover:bg-[#992228] text-[#fdf6e7] font-bold text-sm shrink-0"
        >
          Mengerti, Tutup Panduan
        </button>
      </div>
    </div>
  );
}

export function RandomizerModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [rawInput, setRawInput] = useState('Kelompok 1\nKelompok 2\nKelompok 3\nKelompok 4\nKelompok 5\nKelompok 6');
  const [picked, setPicked] = useState<string | null>(null);
  const [rolling, setRolling] = useState(false);

  useEscapeClose(open, onClose);
  if (!open) return null;

  const entries = rawInput
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const handlePick = () => {
    if (entries.length === 0 || rolling) return;
    setRolling(true);
    let ticks = 0;
    const interval = window.setInterval(() => {
      setPicked(entries[Math.floor(Math.random() * entries.length)]);
      ticks += 1;
      if (ticks >= 12) {
        window.clearInterval(interval);
        setRolling(false);
      }
    }, 70);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rand-modal-title"
    >
      <div className="parchment-surface rounded-2xl max-w-md w-full p-6 animate-enter">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <p className="text-xs font-semibold text-[#7e191e]">Alat Bantu Kelas</p>
            <h3 id="rand-modal-title" className="font-display text-xl font-bold text-[#24150e]">
              Pengacak Giliran Siswa / Tim
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengacak giliran"
            className="p-2 rounded-lg text-[#5c4333] hover:text-[#24150e] hover:bg-[#d8c4a0]/50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <label htmlFor="rand-names" className="block text-xs font-semibold text-[#4a3123] mb-1">
          Daftar Nama (pisahkan baris atau koma)
        </label>
        <textarea
          id="rand-names"
          rows={5}
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          className="w-full rounded-lg bg-[#fbf5e8] border border-[#b79d72] p-3 text-sm text-[#24150e] outline-none mb-4"
        />

        {picked && (
          <div className="rounded-xl bg-[#7e191e] border-2 border-[#d5a542] text-center py-5 px-4 mb-4">
            <div className="text-xs text-[#f4d687] font-display uppercase tracking-widest mb-1">
              Giliran Maju ke IFP
            </div>
            <div className="font-display text-2xl font-extrabold text-[#fdf6e7]">{picked}</div>
          </div>
        )}

        <button
          type="button"
          disabled={entries.length === 0 || rolling}
          onClick={handlePick}
          className="w-full py-3 rounded-lg bg-[#d5a542] hover:bg-[#e5ba5c] disabled:opacity-45 text-[#1c100a] font-bold text-sm flex items-center justify-center gap-2 transition-colors"
        >
          <Shuffle className="w-4 h-4" />
          {rolling ? 'Mengacak...' : `Acak dari ${entries.length} Peserta`}
        </button>
      </div>
    </div>
  );
}

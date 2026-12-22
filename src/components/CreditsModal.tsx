import React, { useEffect, useState } from 'react';
import {
  X,
  UserCheck,
  CheckCircle2,
  BookOpen,
  Layers,
  Info,
  Mail,
  School,
  Calendar,
} from 'lucide-react';

type CreditsTab = 'profil' | 'cp' | 'pustaka' | 'aset';

const TABS: { id: CreditsTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'profil', label: 'Profil Pengembang', icon: UserCheck },
  { id: 'cp', label: 'CP & Panduan', icon: CheckCircle2 },
  { id: 'pustaka', label: 'Daftar Pustaka', icon: BookOpen },
  { id: 'aset', label: 'Sumber Aset', icon: Layers },
];

export function CreditsModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<CreditsTab>('profil');

  // Silently preload & decode the 38 KB avatar on app load so opening Credits is instantaneous
  useEffect(() => {
    const img = new Image();
    img.src = '/assets/aistudio/foto_profil_avatar.jpg';
    img.decode?.().catch(() => {});
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-2.5 sm:p-4 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="credits-modal-title"
      onClick={onClose}
    >
      <div
        className="parchment-surface rounded-2xl w-full max-w-4xl max-h-[92vh] sm:max-h-[88vh] flex flex-col overflow-hidden border-2 border-[#d5a542]/75 shadow-[0_24px_60px_rgba(0,0,0,0.55)] animate-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Academy Grand Banner Header */}
        <div className="bg-gradient-to-r from-[#4f0e12] via-[#7e191e] to-[#4f0e12] border-b-2 border-[#d5a542] px-4 py-4 sm:px-6 sm:py-5 flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] text-[#f4d687]">
              Kredit &amp; Referensi
            </p>
            <h2
              id="credits-modal-title"
              className="font-display text-xl sm:text-2xl md:text-3xl font-extrabold text-[#fdf6e7] leading-tight mt-0.5"
            >
              Informasi <span className="italic text-[#f4d687]">CyberBattle</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#e8d8b7] mt-1 leading-snug">
              Profil pengembang, capaian pembelajaran, daftar pustaka, dan atribusi aset media.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup kredit dan referensi"
            className="w-10 h-10 rounded-xl bg-[#4b0b0e]/80 hover:bg-[#992228] border border-[#d5a542]/60 text-[#fdf6e7] flex items-center justify-center shrink-0 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Responsive Split Layout: Horizontal tabs on mobile, sidebar on desktop */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
          <nav
            aria-label="Kategori Kredit dan Referensi"
            className="bg-[#e8d8b7] border-b md:border-b-0 md:border-r border-[#c2aa80] p-2.5 sm:p-3 md:p-4 grid grid-cols-2 md:flex md:flex-col gap-1.5 shrink-0 md:w-60 lg:w-64"
          >
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl text-[11px] sm:text-xs md:text-sm font-bold flex items-center gap-2 sm:gap-2.5 transition-all whitespace-nowrap md:w-full text-left border ${
                    active
                      ? 'bg-[#7e191e] text-[#fdf6e7] border-[#d5a542] shadow-sm'
                      : 'bg-[#f4e9d3]/65 md:bg-transparent text-[#3b2517] border-[#c8b28d]/45 md:border-transparent hover:bg-[#d9c49d]/70 hover:text-[#24150e]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-[#f4d687]' : 'text-[#7e191e]'
                    }`}
                  />
                  {t.label}
                </button>
              );
            })}
          </nav>

          {/* Main Scrollable Content Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-7 bg-[#f6ecd6] text-[#24150e] space-y-4 sm:space-y-5">
            <div className={tab === 'profil' ? 'space-y-5' : 'hidden'}>
                <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4 sm:gap-6 text-center sm:text-left pb-4 border-b border-[#d5c19c]">
                  <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-[3px] border-[#d5a542] ring-4 ring-[#7e191e]/20 bg-gradient-to-br from-[#7e191e] to-[#4a1417] shadow-lg shrink-0 flex items-center justify-center">
                    <span aria-hidden="true" className="font-display font-extrabold text-2xl text-[#f4d687] select-none">
                      SA
                    </span>
                    <img
                      src="/assets/aistudio/foto_profil_avatar.jpg"
                      alt="Foto Profil Subur Agung Nugroho, S.Pd."
                      width={128}
                      height={128}
                      loading="eager"
                      decoding="sync"
                      fetchPriority="high"
                      className="absolute inset-0 w-full h-full object-cover object-top"
                    />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#7e191e] mb-1">
                      Pengembang Media
                    </p>
                    <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#24150e] leading-snug">
                      Subur Agung Nugroho, S.Pd.
                    </h3>
                    <p className="text-xs sm:text-sm text-[#5c4333] mt-1">
                      Guru Informatika · Academy of Champions: CyberBattle
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="rounded-xl bg-[#fbf5e8] border border-[#c8b28d] p-4 shadow-sm">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5c4333] mb-1">
                      <School className="w-3.5 h-3.5 text-[#7e191e]" />
                      Instansi
                    </div>
                    <div className="font-display font-bold text-base text-[#24150e]">
                      SMP Negeri 1 Purbalingga
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#fbf5e8] border border-[#c8b28d] p-4 shadow-sm">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5c4333] mb-1">
                      <Calendar className="w-3.5 h-3.5 text-[#7e191e]" />
                      Tahun Pembuatan
                    </div>
                    <div className="font-mono font-bold text-base text-[#24150e]">
                      2027
                    </div>
                  </div>
                  <div className="sm:col-span-2 rounded-xl bg-[#fbf5e8] border border-[#c8b28d] p-4 shadow-sm">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5c4333] mb-1">
                      <Mail className="w-3.5 h-3.5 text-[#7e191e]" />
                      Surel Elektronik
                    </div>
                    <a
                      href="mailto:suburnugroho76@guru.smp.belajar.id"
                      className="font-mono font-semibold text-sm sm:text-base text-[#7e191e] hover:text-[#194572] underline decoration-[#d5a542] underline-offset-4 break-all transition-colors"
                    >
                      suburnugroho76@guru.smp.belajar.id
                    </a>
                  </div>
                </div>
            </div>

            {tab === 'cp' && (
              <div className="space-y-4">
                <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#24150e] flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#7e191e] shrink-0" />
                  Capaian, Tujuan &amp; Panduan Bermain
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="rounded-xl bg-[#fbf5e8] border border-[#c8b28d] border-l-4 border-l-[#7e191e] p-4">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#7e191e] mb-1.5">
                      Sasaran &amp; Fase
                    </div>
                    <p className="text-xs sm:text-sm text-[#2c1c14] leading-relaxed">
                      Siswa SMP/MTs (Informatika Fase D — Kelas VIII/IX) · Elemen Literasi Digital &amp; Dampak Sosial Informatika (Bab 8: Keamanan Data dan Informasi).
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#fbf5e8] border border-[#c8b28d] border-l-4 border-l-[#194572] p-4">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#194572] mb-1.5">
                      Capaian Pembelajaran (CP)
                    </div>
                    <p className="text-xs sm:text-sm text-[#2c1c14] leading-relaxed">
                      Peserta didik mampu memahami konsep keamanan data dan informasi, melindungi data pribadi dan akun digital, mengenali ancaman siber, serta menjaga etika dan keselamatan di ruang digital.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-[#fbf5e8] border border-[#c8b28d] p-4 sm:p-5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#7e191e] mb-2">
                    Tujuan Pembelajaran (TP)
                  </div>
                  <ol className="list-decimal pl-5 space-y-2 text-xs sm:text-sm text-[#2c1c14] leading-relaxed">
                    <li>
                      Membedakan analogi keamanan fisik dan digital, jenis data (<em>datum</em>), serta hubungan ancaman dan kerentanan sistem.
                    </li>
                    <li>
                      Mengidentifikasi risiko tautan/pesan jebakan (<em>phishing</em>), aplikasi tidak terpercaya, <em>malware</em>, dan rekayasa sosial (<em>social engineering</em>).
                    </li>
                    <li>
                      Menerapkan strategi perlindungan akun menggunakan kata sandi kuat, autentikasi dua faktor (<em>2FA</em>), pencadangan data (<em>backup</em>), dan konsep dasar enkripsi.
                    </li>
                    <li>
                      Menunjukkan sikap etis dalam dunia siber (peretas topi putih, abu-abu, dan hitam) serta bernalar kritis melalui diskusi <strong>Debat Etika Mini</strong> dan kompetisi kolaboratif kelas.
                    </li>
                  </ol>
                </div>

                <div className="rounded-xl bg-[#fbf5e8] border border-[#c8b28d] p-4 sm:p-5 space-y-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#194572]">
                    Panduan Singkat &amp; Kriteria Ketuntasan (KKTP)
                  </div>
                  <p className="text-xs sm:text-sm text-[#2c1c14] leading-relaxed">
                    Pilih mode bermain (<strong>Rapid Buzzer</strong> / <strong>Pair Duel</strong> di IFP, <strong>Solo Bracket</strong> vs AI, atau <strong>Multiplayer QR</strong> kelas) → jawab pasangan soal setara Subbab A, B &amp; C dengan fitur Bantuan 1× dan <em>Poin Tantangan</em> → bahas kunci jawaban serta <strong>Debat Etika Mini</strong> → pantau <strong>Klasemen 12 Distrik</strong> dan ekspor CSV nilai berbasis <em>Akurasi Murni %</em>.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                    <div className="rounded-lg bg-emerald-50 border border-emerald-700/35 px-3 py-2.5 text-center text-xs font-bold text-emerald-900">
                      ≥ 85% · Tuntas Sangat Baik
                    </div>
                    <div className="rounded-lg bg-[#e6eef7] border border-[#194572]/35 px-3 py-2.5 text-center text-xs font-bold text-[#194572]">
                      70–84% · Tuntas
                    </div>
                    <div className="rounded-lg bg-[#fae9e2] border border-[#7e191e]/35 px-3 py-2.5 text-center text-xs font-bold text-[#7e191e]">
                      &lt; 70% · Perlu Penguatan
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'pustaka' && (
              <div className="space-y-4">
                <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#24150e] flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#7e191e] shrink-0" />
                  Daftar Pustaka
                </h3>

                <div className="rounded-xl bg-[#fbf5e8] border border-[#c8b28d] p-4 sm:p-5">
                  <ol className="list-decimal pl-5 space-y-3 text-xs sm:text-sm text-[#2c1c14] leading-relaxed">
                    <li>
                      Adikara, G. J., Kurnia, N., Adhrianti, L., Astuty, S., Wijayanto, X. A., Setyaningsih, F. D., &amp; Astuti, S. I. (2021). <em className="pr-0.5">Aman Bermedia Digital</em> (G. J. Adikara &amp; N. Kurnia, Ed.). Jakarta: Direktorat Jenderal Aplikasi Informatika Kemkominfo, Japelidi, dan GNLD Siberkreasi.
                    </li>
                    <li>
                      Monggilo, Z. M. Z., Kurnia, N., Wirawanda, Y., Desi, Y. P., Sukmawati, A. I., Anwar, C. R., Wenerda, I., &amp; Astuti, S. I. (2021). <em className="pr-0.5">Cakap Bermedia Digital</em> (Z. M. Z. Monggilo &amp; N. Kurnia, Ed.). Jakarta: Direktorat Jenderal Aplikasi Informatika Kemkominfo, Japelidi, dan GNLD Siberkreasi.
                    </li>
                    <li>
                      Natali, V., Ayub, M., Wijanto, M. C., Wisnubhadra, I., dkk. (2021). <em className="pr-0.5">Informatika untuk SMP Kelas VIII</em> (ISBN 978-602-244-682-8). Jakarta: Pusat Perbukuan, Badan Standar, Kurikulum, dan Asesmen Pendidikan, Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi.
                    </li>
                    <li>
                      Republik Indonesia. (2022). <em className="pr-0.5">Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi</em>. Jakarta: Lembaran Negara Republik Indonesia.
                    </li>
                    <li>
                      Subeno, B., Budiman, I., &amp; Fenti, D. E. (2024). <em className="pr-0.5">Informatika untuk SMP/MTs Kelas VIII (Edisi Revisi)</em> (ISBN 978-623-388-167-8). Jakarta: Pusat Perbukuan, Badan Standar, Kurikulum, dan Asesmen Pendidikan, Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi.
                      <span className="block text-[11px] sm:text-xs text-[#5c4333] mt-0.5 italic">
                        Rujukan utama Bab 8: Keamanan Data dan Informasi (hlm. 165–184) untuk penyusunan Bank 80 Soal &amp; Debat Etika Mini.
                      </span>
                    </li>
                    <li>
                      Wijanto, M. C., Wisnubhadra, I., Natali, V., dkk. (2021). <em className="pr-0.5">Informatika untuk SMP Kelas VII</em> (ISBN 978-602-244-428-2). Jakarta: Pusat Kurikulum dan Perbukuan, Balitbang dan Perbukuan, Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi.
                    </li>
                  </ol>
                </div>

                <div className="rounded-xl bg-[#e9d8b9] border border-[#9c7424]/45 p-3.5 text-xs text-[#3b2517] leading-relaxed">
                  <strong>Catatan Adaptasi Lintas Mapel:</strong> Seluruh soal pada Bank 80 Soal Bab 8 merujuk pada pustaka di atas. Guru mata pelajaran lain dapat menambahkan referensi dan soal sendiri melalui fitur <strong>Impor Soal CSV</strong> di menu <em>Bank 80 Soal</em>.
                </div>
              </div>
            )}

            {tab === 'aset' && (
              <div className="space-y-4">
                <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#24150e] flex items-center gap-2">
                  <Layers className="w-5 h-5 text-[#7e191e] shrink-0" />
                  Sumber Aset &amp; Teknologi
                </h3>

                <div className="rounded-xl bg-[#fbf5e8] border border-[#c8b28d] p-4 sm:p-5">
                  <ol className="list-decimal pl-5 space-y-3 text-xs sm:text-sm text-[#2c1c14] leading-relaxed">
                    <li>
                      <strong>Ilustrasi, Lambang &amp; Ikon Vektor:</strong> Lambang 12 Distrik Nusantara, perisai juara (<em>Champion Shield</em>), pita gantung (<em>pennant</em>), siluet panggung akademi, dan ornamen klasik dibangun sebagai grafik vektor <em className="pr-0.5">inline SVG</em> mandiri bersama pustaka ikon <strong>Lucide React</strong> (tajam di layar sentuh IFP maupun laptop).
                    </li>
                    <li>
                      <strong>Tipografi:</strong> Menggunakan perpaduan huruf klasik <strong>Cinzel</strong> (judul akademi), <strong>Plus Jakarta Sans</strong> (teks soal &amp; keterbacaan siswa SMP), dan <strong>JetBrains Mono</strong> (skor, timer, serta kode ruang) dari Google Fonts.
                    </li>
                    <li>
                      <strong>Mesin Permainan, Multiplayer &amp; Ekspor Data:</strong> Dibangun menggunakan <strong>React 19, TypeScript, Tailwind CSS v4, dan Vite</strong>; layanan <strong>Node.js, Express, dan WebSocket (<code>ws</code>)</strong> untuk kuis real-time Multiplayer Kelas; pembuatan <strong>QR Code lokal</strong> (<code>qrcode</code>); sintesis audio <strong>Web Audio API</strong>; penyimpanan lokal (<code>localStorage</code>); serta ekspor <strong>CSV</strong> dan <strong>JSON</strong>.
                    </li>
                    <li>
                      <strong>Foto Profil Pengembang:</strong> Foto pribadi milik Subur Agung Nugroho, S.Pd. yang disematkan secara lokal.
                    </li>
                  </ol>
                </div>

                <div className="rounded-xl bg-[#f1e1c6] border-2 border-[#7e191e]/35 p-4 sm:p-5 space-y-2.5">
                  <div className="flex items-center gap-2 font-display font-bold text-sm sm:text-base text-[#7e191e]">
                    <Info className="w-4 h-4 shrink-0" />
                    Penggunaan AI
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-[#24150e]">
                    Aplikasi <span className="italic">Academy of Champions: CyberBattle</span> ini dikembangkan dengan bantuan Kecerdasan Buatan (AI).
                  </p>
                  <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-[#3b2517] leading-relaxed">
                    <li>
                      Arsitektur kode program, mekanika kuis real-time, dan antarmuka visual dikembangkan dengan bantuan Google AI Studio (Gemini).
                    </li>
                    <li>
                      Seluruh lambang distrik, ikon, dan ilustrasi panggung dibangun menggunakan kode vektor mandiri (<em>inline SVG</em> &amp; <em>Lucide React</em>), bukan gambar hasil generator AI.
                    </li>
                    <li>
                      Skenario materi, Bank 80 Soal Bab 8, panduan debat etika, serta kriteria evaluasi dikembangkan dan dikurasi oleh pengembang.
                    </li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

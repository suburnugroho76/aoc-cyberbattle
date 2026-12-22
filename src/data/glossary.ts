export interface GlossaryTerm {
  term: string;
  meaning: string;
  example: string;
}

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'Plaintext & Ciphertext',
    meaning: 'Plaintext adalah teks asli yang mudah dibaca, sedangkan ciphertext adalah teks yang sudah disandikan agar tidak terbaca pihak tanpa izin.',
    example: '"Halo9" dienkripsi menjadi "@12d1324fa..."',
  },
  {
    term: 'Enkripsi & Dekripsi',
    meaning: 'Enkripsi mengubah data asli menjadi sandi; dekripsi mengembalikannya menjadi data asli memakai kunci (key) yang sah.',
    example: 'Pesan chat terenkripsi ujung-ke-ujung (end-to-end).',
  },
  {
    term: 'Phishing & Pharming',
    meaning: 'Phishing menipu pengguna lewat pesan/tautan palsu; pharming membajak DNS agar alamat resmi tetap mengarah ke situs palsu.',
    example: 'Surel bank palsu (phishing) vs situs tiruan di DNS (pharming).',
  },
  {
    term: 'Possession Factor (OTP)',
    meaning: 'Bukti identitas berbasis "sesuatu yang dimiliki" pengguna secara fisik, seperti ponsel penerima kode sekali pakai.',
    example: 'Kode OTP 6 digit lewat SMS atau aplikasi autentikator.',
  },
  {
    term: 'Request Flooding (DDoS)',
    meaning: 'Serangan membanjiri server dengan jutaan permintaan palsu secara serentak hingga layanan menjadi lambat atau lumpuh.',
    example: 'Jaringan komputer terinfeksi (botnet) menyerang satu situs.',
  },
  {
    term: 'Backdoor',
    meaning: 'Jalur akses tersembunyi di dalam aplikasi yang melewati pemeriksaan login normal.',
    example: 'Kode pemeliharaan rahasia yang lupa ditutup pengembang.',
  },
  {
    term: 'Cookie',
    meaning: 'Berkas data kecil yang disimpan peramban untuk mengingat login, preferensi situs, dan aktivitas penjelajahan.',
    example: 'Keranjang belanja toko daring tetap tersimpan saat tab dibuka ulang.',
  },
  {
    term: 'Trusted Application',
    meaning: 'Aplikasi resmi bersertifikat digital dari pengembang terverifikasi sehingga lebih aman dijalankan oleh sistem operasi.',
    example: 'Aplikasi bertanda verifikasi di toko resmi Android/iOS/Windows.',
  },
];

export const PARENT_TIPS = [
  'Aktifkan verifikasi dua langkah (2FA/OTP) bersama anak pada akun surel, media sosial, dan gim.',
  'Biasakan anak memeriksa ejaan URL & ikon gembok HTTPS sebelum login, serta hindari transaksi di Wi-Fi publik terbuka.',
  'Ingatkan anak untuk tidak membagikan kata sandi, kode OTP, atau data pribadi (alamat rumah, foto kartu) ke orang tak dikenal.',
];

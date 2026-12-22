// server.ts
import express from "express";
import http from "http";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { WebSocketServer, WebSocket } from "ws";
import { createServer as createViteServer } from "vite";

// src/data/questions.ts
var QUESTIONS = [
  // --- SUBBAB A: PASANGAN 1–30 (ID 1–60) ---
  { id: 7, pairId: 1, paket: "A", subbab: "A", subtopik: "Analogi Keamanan Fisik dan Digital", type: "ringkas", q: "Analogi keamanan fisik di bandara atau objek penting negara tidak hanya mengandalkan dinding dan kunci sebagai benda mati, melainkan juga melibatkan komponen...", options: ["Kabel serat optik, router, dan sakelar", "Orang, proses, pengawasan, dan otorisasi", "Kata sandi, firewall, dan enkripsi simetris", "Perangkat keras, media sosial, dan cloud"], ans: 1, hint: "Bukan benda mati maupun perangkat jaringan.", exp: "Menurut Buku Siswa hlm. 165, keamanan fisik mencakup benda mati (dinding, kunci) serta unsur orang, proses, pengawasan, dan otorisasi." },
  { id: 44, pairId: 1, paket: "B", subbab: "A", subtopik: "Analogi Keamanan Fisik dan Digital", type: "ringkas", q: "Dalam kehidupan nyata, seseorang memasang kunci dan pagar untuk melindungi rumah. Bila diterjemahkan ke dunia digital, objek utama yang dilindungi dari ancaman kejahatan adalah...", options: ["Data dan informasi pada peranti digital yang terhubung", "Desain casing dan tampilan luar ponsel pintar", "Kecepatan pengisian daya baterai gawai", "Jumlah pengikut pada akun hiburan daring"], ans: 0, hint: "Fokus pada isi yang bernilai di dalam perangkat.", exp: "Dalam informatika, keamanan data dan informasi melindungi data pada ponsel, PC, dan gawai yang terhubung ke internet." },
  { id: 20, pairId: 2, paket: "A", subbab: "A", subtopik: "Asal Kata Data (Datum) dan Jenisnya", type: "kasus", q: "Dalam buku catatan observasi kebun sekolah, tertulis catatan 'daun tampak menguning dan agak layu' serta 'tinggi tanaman 24 cm'. Menurut konsep data, masing-masing catatan tersebut tergolong...", options: ["Pertama kuantitatif dan kedua kualitatif", "Keduanya merupakan data numerik murni", "Pertama kualitatif dan kedua kuantitatif", "Keduanya merupakan informasi akhir yang sudah diproses"], ans: 2, hint: "Kualitas = deskripsi sifat; kuantitas = angka terukur.", exp: "Data kualitatif menggambarkan ciri/sifat (menguning, layu), sedangkan data kuantitatif berupa angka/numerik (24 cm)." },
  { id: 34, pairId: 2, paket: "B", subbab: "A", subtopik: "Asal Kata Data (Datum) dan Jenisnya", type: "ringkas", q: "Kata data berasal dari bahasa Latin datum yang bermakna fakta, keterangan yang benar, dan nyata yang dapat diobservasi. Bentuk representasi digital data yang diproses komputer mencakup...", options: ["Hanya deretan angka desimal dan rumus statistik", "Hanya kalimat berita yang sudah disimpulkan", "Hanya berkas program sistem operasi", "Teks, angka, gambar, grafis, suara, atau video"], ans: 3, hint: "Komputer modern mengolah multimedia lengkap.", exp: "Komputer menyimpan dan memproses data digital dalam bentuk teks, angka, gambar, grafis, audio (suara), maupun video." },
  { id: 3, pairId: 3, paket: "A", subbab: "A", subtopik: "Perbedaan Data vs Informasi dan Sifat Informasi", type: "kasus", q: "Sekumpulan angka mentah hasil pengukuran suhu harian disebut data, sedangkan hasil olahan yang menunjukkan tren kenaikan suhu pekan ini disebut informasi. Manakah yang merupakan sifat informasi?", options: ["Akurat, tepat waktu, kontekstual, dan relevan", "Mentah, acak, belum bermakna, dan tak beraturan", "Berwujud perangkat keras dan selalu berbayar", "Rahasia mutlak dan tidak dapat dikelola"], ans: 0, hint: "Pilih sifat yang membantu pengambilan keputusan.", exp: "Informasi yang bermakna memiliki sifat akurat, tepat waktu, kontekstual, relevan, bertujuan, spesifik, dan dapat dikelola." },
  { id: 55, pairId: 3, paket: "B", subbab: "A", subtopik: "Perbedaan Data vs Informasi dan Sifat Informasi", type: "ringkas", q: "Walaupun dalam percakapan sehari-hari kata data dan informasi kerap dipertukarkan, perbedaan mendasar keduanya adalah...", options: ["Data selalu berbentuk gambar, sedangkan informasi selalu berbentuk angka", "Data adalah fakta mentah, sedangkan informasi adalah makna hasil pemrosesan data", "Data hanya ada di internet, sedangkan informasi hanya ada di buku cetak", "Data dihasilkan oleh manusia, sedangkan informasi tidak memiliki makna"], ans: 1, hint: "Data adalah bahan baku; informasi adalah hasil olahan.", exp: "Data merupakan fakta mentah (datum), sedangkan informasi adalah makna yang muncul setelah data diproses." },
  { id: 14, pairId: 4, paket: "A", subbab: "A", subtopik: "Pengembangan Artefak Komputasional dan Bug", type: "ringkas", q: "Dalam pengembangan artefak komputasional yang aman, kesalahan atau kelemahan kode yang dapat berubah menjadi celah keamanan informasi disebut...", options: ["Cookie", "Backup", "Bug", "Datum"], ans: 2, hint: "Istilah ini secara harfiah berarti 'serangga'.", exp: "Kesalahan pemrograman (bug) dalam perangkat lunak dapat dieksploitasi menjadi celah keamanan informasi." },
  { id: 49, pairId: 4, paket: "B", subbab: "A", subtopik: "Pengembangan Artefak Komputasional dan Bug", type: "ringkas", q: "Kapan aspek keamanan informasi mulai diperhatikan dalam pengembangan sebuah artefak komputasional (perangkat lunak) yang aman?", options: ["Hanya setelah aplikasi diretas dan dilaporkan pengguna", "Hanya pada tahap pemasaran produk ke toko aplikasi", "Hanya saat pengguna membeli lisensi antivirus tambahan", "Sejak analisis kebutuhan, perancangan, pengkodean, hingga perbaikan bug"], ans: 3, hint: "Keamanan bukan tempelan di akhir, melainkan sejak awal.", exp: "Keamanan harus dibangun menyeluruh sejak analisis kebutuhan, perancangan, pengkodean, pengujian, pengoperasian, sampai perbaikan bug." },
  { id: 27, pairId: 5, paket: "A", subbab: "A", subtopik: "Cakupan Cybersecurity vs Keamanan Data", type: "ringkas", q: "Pernyataan mana yang paling tepat membedakan konsep cybersecurity dengan keamanan data dan informasi?", options: ["Keamanan data dan informasi lebih luas daripada keamanan dunia maya", "Cybersecurity jauh lebih luas daripada keamanan data secara umum", "Keduanya hanya melindungi dokumen cetak di lemari arsip", "Keamanan data hanya berlaku untuk media sosial"], ans: 0, hint: "Dunia maya hanyalah salah satu bagian dari data.", exp: "Buku Siswa hlm. 166 menegaskan keamanan data dan informasi lebih luas cakupannya daripada keamanan dunia maya (cybersecurity)." },
  { id: 38, pairId: 5, paket: "B", subbab: "A", subtopik: "Cakupan Cybersecurity vs Keamanan Data", type: "ringkas", q: "Mengapa cybersecurity (keamanan informasi di internet) bersifat multidisiplin dan tidak hanya dikerjakan oleh ahli pemrograman?", options: ["Karena komputer hanya dapat dijalankan oleh ahli ekonomi", "Karena mencakup aspek manusia, hukum, kebijakan, etika, dan hubungan antarnegara", "Karena jaringan internet tidak menggunakan kode perangkat lunak", "Karena semua celah keamanan diselesaikan lewat desain grafis"], ans: 1, hint: "Melibatkan aturan, perilaku pengguna, hingga diplomasi.", exp: "Cybersecurity terkait erat dengan bidang manusia, hukum, kebijakan, etika, serta hubungan antarnegara." },
  { id: 11, pairId: 6, paket: "A", subbab: "A", subtopik: "Aktivitas Daring dan Sebaran Data Pribadi", type: "ringkas", q: "Mengapa beralihnya aktivitas manusia dari kegiatan fisik ke kegiatan daring seperti e-commerce, perbankan, dan media sosial memicu kerawanan pencurian informasi?", options: ["Karena seluruh data hanya tersimpan dalam kertas di rumah", "Karena perangkat keras tidak memerlukan listrik saat terhubung", "Karena data pribadi sensitif mudah tersebar di jaringan dan penyimpan awan", "Karena internet secara otomatis menghapus data setiap hari"], ans: 2, hint: "Data kita kini tersimpan di banyak server daring.", exp: "Transaksi daring membuat data pribadi tersebar di ponsel, cloud aplikasi, instansi pemerintah, dan bank sehingga rawan dicuri." },
  { id: 58, pairId: 6, paket: "B", subbab: "A", subtopik: "Aktivitas Daring dan Sebaran Data Pribadi", type: "ringkas", q: "Institusi mana saja yang dicontohkan dalam materi menyimpan data pribadi kita saat beraktivitas di era digital?", options: ["Hanya perpustakaan keliling dan taman kota", "Hanya stasiun radio lokal dan toko buku fisik", "Hanya aplikasi kalkulator luring di ponsel", "Media sosial, e-commerce, instansi pemerintah, bank, dan asuransi"], ans: 3, hint: "Pilih kelompok layanan daring, pemerintah, dan finansial.", exp: "Buku Siswa mencatat data pribadi disimpan oleh aplikasi (media sosial, e-commerce), instansi pemerintah, serta institusi bisnis (bank, asuransi)." },
  { id: 23, pairId: 7, paket: "A", subbab: "A", subtopik: "Urutan Tiga Era Evolusi Peretasan", type: "ringkas", q: "Periode evolusi peretasan dari akhir 1990-an hingga saat ini ditandai oleh meluasnya Web, e-commerce, dan smartphone sehingga...", options: ["Batas antara makna positif dan negatif peretasan menjadi kabur", "Seluruh peretas sepakat bekerja tanpa memakai internet", "Istilah peretas hanya bermakna positif bagi akademisi", "Tidak ada lagi serangan terhadap sistem perbankan maupun pemerintah"], ans: 0, hint: "Ada peretas etis sekaligus penjahat siber di era modern.", exp: "Pada Era 3 (akhir 1990-an\u2013kini), batas makna positif dan negatif hacker menjadi kabur karena meluasnya ekosistem Web dan perangkat pintar." },
  { id: 32, pairId: 7, paket: "B", subbab: "A", subtopik: "Urutan Tiga Era Evolusi Peretasan", type: "ringkas", q: "Manakah urutan evolusi makna istilah peretasan (hacking) dari Era 1, Era 2, hingga Era 3 yang benar?", options: ["Negatif pada 1960-an, positif pada 1980-an, lalu hilang pada 2000-an", "Positif pada 1960\u20131970-an, lebih negatif hingga akhir 1990-an, lalu batasnya kabur", "Selalu bermakna kriminal sejak pertama kali diciptakan", "Bermakna kabur pada 1960-an, lalu murni positif sejak 2000-an"], ans: 1, hint: "Mulai dari inovasi kampus, lalu kriminalitas, lalu abu-abu.", exp: "Evolusi makna peretasan dimulai positif (Era 1), berubah lebih negatif (Era 2), hingga batas positif-negatifnya kabur (Era 3)." },
  { id: 17, pairId: 8, paket: "A", subbab: "A", subtopik: "Era Peretasan 1 (Makna Positif dan Hack-a-thon)", type: "ringkas", q: "Jude Milhon mendeskripsikan peretasan pada masa awalnya sebagai usaha pintar untuk mengeksploitasi batasan-batasan. Contoh aktivitas era ini yang bermakna positif adalah...", options: ["Menyebarkan ransomware ke komputer rumah sakit", "Mencuri kata sandi nasabah melalui surel palsu", "Menyelenggarakan hack-a-thon untuk berinovasi membuat perangkat lunak baru", "Melumpuhkan server publik dengan botnet"], ans: 2, hint: "Kegiatan lomba inovasi pemrograman.", exp: "Hack-a-thon adalah maraton pemrograman positif yang mencerminkan semangat eksplorasi dan inovasi pada Era Peretasan 1." },
  { id: 42, pairId: 8, paket: "B", subbab: "A", subtopik: "Era Peretasan 1 (Makna Positif dan Hack-a-thon)", type: "ringkas", q: "The New Hacker's Dictionary menggambarkan sosok peretas pada Era 1 sebagai...", options: ["Pelaku pemerasan digital yang mengunci data memakai kripto", "Sindikat internasional penyebar iklan palsu di media sosial", "Petugas bank yang mencetak kartu kredit nasabah", "Orang yang antusias menjelajahi detail sistem dan memprogram secara obsesif"], ans: 3, hint: "Deskripsi positif tentang antusiasme pemrograman.", exp: "Pada awalnya (1960\u20131970-an), hacker dipandang positif sebagai pemrogram antusias yang suka menjelajahi detail sistem komputer." },
  { id: 5, pairId: 9, paket: "A", subbab: "A", subtopik: "Era Peretasan 2 (Disket dan Film War Games)", type: "ringkas", q: "Pada Era Peretasan 2 sekitar tahun 1980-an, media fisik yang umum dipakai untuk memperdagangkan perangkat lunak sekaligus menjadi sarana penyebaran virus komputer adalah...", options: ["Disket", "Cloud drive", "Kabel HDMI", "Pita suara magnetik"], ans: 0, hint: "Media penyimpanan pipih berbentuk kotak era 80-an.", exp: "Pada 1980-an, program komputer diperdagangkan melalui disket yang juga mempercepat penyebaran virus antarkomputer." },
  { id: 52, pairId: 9, paket: "B", subbab: "A", subtopik: "Era Peretasan 2 (Disket dan Film War Games)", type: "ringkas", q: "Film era 1980-an yang mengisahkan remaja bernama David Lightman meretas superkomputer Departemen Pertahanan Amerika dan turut menginspirasi aksi peretasan Era 2 adalah...", options: ["V for Vendetta", "War Games", "The Cuckoo's Egg", "Matrix Reloaded"], ans: 1, hint: "Judulnya berkaitan dengan simulasi 'permainan perang'.", exp: "Film War Games (1983) tentang David Lightman menjadi salah satu pemicu tren dan imajinasi peretasan sistem di Era 2." },
  { id: 25, pairId: 10, paket: "A", subbab: "A", subtopik: "Kasus The Cuckoo's Egg (Clifford Stoll)", type: "ringkas", q: "Dalam buku The Cuckoo's Egg karya Clifford Stoll, kejanggalan awal yang akhirnya membongkar aksi spionase peretas Jerman terhadap sistem militer AS adalah...", options: ["Hilangnya seluruh data pasien rumah sakit", "Pesan surel massal bertajuk surat cinta", "Kesalahan akuntansi sebesar 75 sen", "Perubahan warna latar layar komputer menjadi hitam"], ans: 2, hint: "Selisih uang receh pada laporan biaya komputer.", exp: "Clifford Stoll melacak selisih biaya pemakaian komputer hanya 75 sen hingga mengungkap peretas Jerman." },
  { id: 47, pairId: 10, paket: "B", subbab: "A", subtopik: "Kasus The Cuckoo's Egg (Clifford Stoll)", type: "ringkas", q: "Pada kasus The Cuckoo's Egg di Era Peretasan 2, informasi sensitif apa yang dicuri peretas Jerman lalu dijual kepada Uni Soviet?", options: ["Resep makanan dan jadwal penerbangan sipil", "Kode gim konsol PlayStation terbaru", "Data alamat surel pelanggan toko buku daring", "Informasi mengenai nuklir dan intelijen Amerika Serikat"], ans: 3, hint: "Terkait rahasia pertahanan negara adidaya.", exp: "Peretas tersebut mencuri rahasia nuklir dan intelijen AS dari sistem militer lalu menjualnya kepada KGB/Uni Soviet." },
  { id: 9, pairId: 11, paket: "A", subbab: "A", subtopik: "Morris Worm / Internet Worm (1988)", type: "ringkas", q: "Dampak utama yang ditimbulkan oleh Morris Worm (Internet Worm) pada tahun 1988 terhadap komputer bersistem operasi UNIX adalah...", options: ["Memperlambat sistem karena menjalankan banyak salinan dirinya", "Menghapus seluruh dokumen teks milik pengguna", "Mengenkripsi hard disk dan meminta tebusan bitcoin", "Mengaktifkan kamera laptop secara diam-diam"], ans: 0, hint: "Tidak menghapus file, tetapi memakan sumber daya.", exp: "Morris Worm memperbanyak salinan dirinya tanpa henti sehingga sumber daya komputer habis dan sistem melambat drastis." },
  { id: 53, pairId: 11, paket: "B", subbab: "A", subtopik: "Morris Worm / Internet Worm (1988)", type: "ringkas", q: "Apa yang melatarbelakangi kekhawatiran besar para ahli terhadap Morris Worm pada tahun 1988 meskipun worm tersebut tidak menghapus file pengguna?", options: ["Karena dapat mengubah gambar latar layar menjadi topeng anonim", "Karena berpotensi mengganggu layanan komputer vital seperti rumah sakit dan reaktor nuklir", "Karena hanya menyerang ponsel pintar keluaran terbaru", "Karena memicu penghapusan pajak transaksi daring"], ans: 1, hint: "Bayangkan jika sistem kritis mendadak melambat.", exp: "Gangguan performa massal pada komputer terhubung dapat melumpuhkan layanan kritis seperti rumah sakit dan reaktor nuklir." },
  { id: 16, pairId: 12, paket: "A", subbab: "A", subtopik: "Pembentukan CERT dan Peran BSSN", type: "ringkas", q: "Di Indonesia, unit di bawah Badan Siber dan Sandi Negara (BSSN) yang bertugas menyusun, melaksanakan, mengevaluasi, dan melaporkan pengendalian operasi keamanan siber nasional adalah...", options: ["Direktorat Sistem Komunikasi Publik", "Kantor Arsip Digital Pendidikan", "Pusat Operasi Keamanan Siber Nasional", "Pusat Sertifikasi Perangkat Lunak Komersial"], ans: 2, hint: "Disingkat Pusopskamsinas.", exp: "Pusopskamsinas (Pusat Operasi Keamanan Siber Nasional) di bawah BSSN mengendalikan operasi keamanan siber Indonesia." },
  { id: 36, pairId: 12, paket: "B", subbab: "A", subtopik: "Pembentukan CERT dan Peran BSSN", type: "ringkas", q: "Kejadian besar yang melumpuhkan ribuan pengguna internet pada tahun 1988 akhirnya memicu pembentukan lembaga koordinasi global bernama...", options: ["World Wide Web Consortium (W3C)", "International Bank Security Union", "Internet Gaming Safety Board", "Computer Emergency Response Team (CERT)"], ans: 3, hint: "Tim respons darurat komputer.", exp: "Pasca insiden Morris Worm tahun 1988, dibentuk CERT untuk merespons darurat keamanan siber secara terkoordinasi." },
  { id: 29, pairId: 13, paket: "A", subbab: "A", subtopik: "Kasus Citicorp / Vladimir Levin (1994)", type: "kasus", q: "Dalam salah satu kasus kejahatan bank daring pertama pada tahun 1994, Vladimir Levin berhasil mentransfer 11 juta dolar AS dari Citicorp dengan cara...", options: ["Menggunakan kata sandi karyawan bank secara tidak sah", "Memblokir pintu gedung bank memakai robot fisik", "Mengirimkan disket berisi virus lewat pos ke nasabah", "Mengganti sinyal satelit perbankan nasional"], ans: 0, hint: "Memakai kredensial orang dalam.", exp: "Vladimir Levin memanfaatkan kredensial/kata sandi karyawan bank untuk membobol sistem transfer daring Citicorp." },
  { id: 41, pairId: 13, paket: "B", subbab: "A", subtopik: "Kasus Citicorp / Vladimir Levin (1994)", type: "kasus", revised: "Diseimbangkan v2.0: dari trivia lokasi ke penalaran akses kredensial (trivia Bandara Stansted tetap di pembahasan).", q: "Salah satu pelajaran penting dari kasus peretasan bank Citicorp oleh Vladimir Levin (1994) adalah kerawanan akses internal. Mengapa ia dapat memindahkan dana dalam jumlah besar tanpa membobol brankas fisik?", options: ["Karena ia mengubah desain kartu ATM fisik milik seluruh nasabah", "Karena menyalahgunakan kredensial karyawan bank untuk menembus verifikasi sistem daring", "Karena bank menyimpan seluruh uang tunai di disket komputer", "Karena ia meretas kamera pengawas lalu lintas di dekat bank"], ans: 1, hint: "Kunci akses internal bukan kunci besi brankas.", exp: "Dengan kata sandi karyawan sah, penyerang mampu mengotorisasi transfer dari jarak jauh. Info tambahan AOC: Levin akhirnya ditangkap pada 1994 di Bandara Stansted, London." },
  { id: 1, pairId: 14, paket: "A", subbab: "A", subtopik: "Virus Melissa (1999) dan ILOVEYOU (2000)", type: "kasus", q: "Pada tahun 1999, sebuah virus memanfaatkan kode tersembunyi di Microsoft Word untuk mengirim surel berisi salinan file ke 50 orang pertama di daftar kontak komputer korban. Virus yang dimaksud adalah...", options: ["Conficker", "Morris Worm", "Virus Melissa", "ILOVEYOU"], ans: 2, hint: "Virus makro Word tahun 1999.", exp: "Virus Melissa (1999) menyisipkan makro di dokumen Word dan mengirim dirinya ke 50 kontak pertama buku alamat surel." },
  { id: 60, pairId: 14, paket: "B", subbab: "A", subtopik: "Virus Melissa (1999) dan ILOVEYOU (2000)", type: "kasus", revised: "Diseimbangkan v2.0: setara dengan Pasangan No. 1 (identifikasi malware + mekanisme penyebaran dan dampak).", q: "Pada tahun 2000, sebuah malware menyebar sangat cepat melalui lampiran surel berkedok pesan cinta hingga menginfeksi puluhan juta komputer dan menimbulkan kerugian sekitar Rp160 triliun. Malware beserta pemicu utamanya adalah...", options: ["Morris Worm; menyalin diri lewat celah server UNIX tanpa lampiran surel", "Virus Melissa; menyembunyikan makro pada Microsoft Word ke 50 kontak", "Conficker; menginfeksi kamera kepolisian melalui jaringan lokal", "ILOVEYOU; memanfaatkan rasa penasaran pengguna agar membuka lampiran surel dan menyebar ke daftar kontak"], ans: 3, hint: "Berkedok 'pesan cinta' di tahun 2000.", exp: "ILOVEYOU (2000) memicu korban membuka lampiran surel bertajuk surat cinta lalu menggandakan diri ke kontak korban dengan kerugian sekitar Rp160 triliun." },
  { id: 21, pairId: 15, paket: "A", subbab: "A", subtopik: "Kasus Infrastruktur dan Balas Dendam Era 3", type: "kasus", q: "Ketika perusahaan Sony menggugat George Hotz karena membeberkan cara menjalankan aplikasi tak sah di PlayStation, kelompok peretas membalas dengan melancarkan serangan Denial-of-Service ke situs Sony. Peristiwa ini menggambarkan...", options: ["Peretasan sebagai bentuk serangan balas dendam di Era 3", "Era 1 saat hacker hanya berinovasi secara akademik", "Penyebaran virus melalui media disket pada Era 2", "Kerja sama resmi antara pengembang dan peretas topi putih"], ans: 0, hint: "Terjadi pada era modern sebagai aksi balasan.", exp: "Pada Era 3, peretasan kerap dipakai sebagai aksi balas dendam digital maupun protes terhadap korporasi." },
  { id: 45, pairId: 15, paket: "B", subbab: "A", subtopik: "Kasus Infrastruktur dan Balas Dendam Era 3", type: "ringkas", q: "Selain kasus pencurian uang dari mesin penjual karcis kereta bawah tanah New York, contoh peretasan berbahaya pada infrastruktur telekomunikasi dan transportasi di Era 3 adalah...", options: ["Mengubah ukuran huruf pada dokumen tugas sekolah", "Melumpuhkan komunikasi menara bandara dan menggeser posisi satelit", "Mempercepat waktu pemuatan halaman blog pribadi", "Membuat animasi interaktif untuk presentasi kelas"], ans: 1, hint: "Terkait penerbangan dan luar angkasa.", exp: "Buku Siswa mencatat ancaman Era 3 menjangkau infrastruktur vital seperti komunikasi menara bandara dan kendali satelit." },
  { id: 12, pairId: 16, paket: "A", subbab: "A", subtopik: "Pengertian dan Bentuk Kredensial", type: "ringkas", q: "Selain kombinasi nama pengguna dan kata sandi, manakah kelompok yang seluruhnya termasuk contoh kredensial pada sistem informasi?", options: ["Mouse, keyboard, monitor, dan printer", "Disket, flashdisk, kartu memori, dan SSD", "Sidik jari, pengenalan suara, pemindaian retina, dan X.509", "Iklan daring, halaman blog, tautan promo, dan meme"], ans: 2, hint: "Mencakup faktor biometrik dan sertifikat digital.", exp: "Kredensial mengontrol akses; contohnya password, biometrik (sidik jari, suara, retina), dan sertifikat digital seperti X.509." },
  { id: 33, pairId: 16, paket: "B", subbab: "A", subtopik: "Pengertian dan Bentuk Kredensial", type: "ringkas", q: "Menurut Kamus Besar Bahasa Indonesia yang dirujuk pada materi, istilah kredensial secara umum memiliki arti...", options: ["Kumpulan iklan berbayar yang tampil di peramban", "Perangkat keras pemindai berkas gambar dan teks", "Laporan keuangan tahunan sebuah perusahaan bank", "Sertifikat atau pernyataan kemampuan yang menjamin kepercayaan atau kerahasiaan"], ans: 3, hint: "Menjamin kepercayaan atau kerahasiaan.", exp: "Menurut KBBI dalam kotak 'Tahukah kalian?' hlm. 172, kredensial berarti sertifikat/surat/pernyataan yang menjamin kepercayaan atau kerahasiaan." },
  { id: 30, pairId: 17, paket: "A", subbab: "A", subtopik: "Kerentanan m-Banking dan Umpan Media Sosial", type: "kasus", q: "Saat berselancar di media sosial, seseorang mengeklik tautan gambar promo diskon besar-besaran yang ternyata palsu. Risiko keamanan langsung dari tindakan tersebut adalah...", options: ["Malware dapat berjalan dan mencuri informasi pribadi pengguna", "Kapasitas memori penyimpanan ponsel otomatis bertambah", "Kecepatan unduhan internet menjadi dua kali lipat", "Aplikasi perbankan langsung mendapatkan enkripsi tambahan"], ans: 0, hint: "Tautan palsu sering menjadi pintu masuk kode berbahaya.", exp: "Tautan umpan promo palsu di media sosial sering memuat skrip/unduhan malware yang mencuri data pribadi." },
  { id: 50, pairId: 17, paket: "B", subbab: "A", subtopik: "Kerentanan m-Banking dan Umpan Media Sosial", type: "kasus", q: "Seorang pengguna melakukan transaksi m-banking melalui jaringan WiFi publik terbuka di tempat umum. Kerentanan utama pada aktivitas tersebut adalah...", options: ["Layar ponsel akan mengalami kerusakan fisik secara otomatis", "Kredensial perbankan rawan dicuri lewat jalur telekomunikasi tidak aman", "Baterai perangkat langsung habis dalam satu detik", "Nomor rekening bank otomatis terhapus oleh sistem operasi"], ans: 1, hint: "Data melintas pada jaringan tanpa sandi.", exp: "Jaringan Wi-Fi publik tidak terenkripsi memudahkan peretas menyadap data login dan kredensial transaksi." },
  { id: 4, pairId: 18, paket: "A", subbab: "A", subtopik: "Peretas Topi Putih, Hitam, dan Abu-Abu", type: "kasus", revised: "Diperjelas v2.0 sesuai Buku Siswa hlm. 174: ditambahkan keterangan 'segera melaporkannya' agar tidak tumpang tindih dengan topi hitam.", q: "Rani menemukan celah keamanan pada aplikasi sekolah tanpa izin awal pengelola sistem. Ia tidak meminta uang, tidak merusak maupun menjual data, serta segera melaporkannya kepada pengelola sistem agar celah tersebut ditutup. Kategori peretas yang paling tepat untuk Rani adalah...", options: ["Peretas topi hitam", "Peretas topi putih", "Peretas topi abu-abu", "Operator botnet"], ans: 2, hint: "Tanpa izin awal, tetapi berniat baik & melapor.", exp: "Topi abu-abu berada di tengah: masuk tanpa izin awal (bukan topi putih murni), namun tidak merusak/memeras dan tetap melapor ke pemilik sistem agar tidak jatuh ke kategori topi hitam (hlm. 174)." },
  { id: 56, pairId: 18, paket: "B", subbab: "A", subtopik: "Peretas Topi Putih, Hitam, dan Abu-Abu", type: "kasus", q: "Sebuah perusahaan menyewa pakar keamanan siber secara resmi untuk menguji ketahanan server mereka dan melaporkan setiap celah agar segera diperbaiki. Profesi tersebut termasuk...", options: ["Peretas topi hitam (cracker)", "Peretas topi abu-abu", "Penyebar spyware ilegal", "Peretas topi putih"], ans: 3, hint: "Bekerja secara resmi dan etis.", exp: "Peretas topi putih (white hat) bekerja secara etis dengan izin resmi untuk memperkuat keamanan sistem." },
  { id: 26, pairId: 19, paket: "A", subbab: "A", subtopik: "Gerakan Anonymous (Anon)", type: "ringkas", q: "Kelompok aktivis siber Anonymous (anon) yang dibentuk pada 2003 melalui imageboard 4chan memiliki ciri identitas visual berupa...", options: ["Topeng Guy Fawkes dari kisah V for Vendetta", "Helm astronaut berwarna perak metalik", "Logo piringan disket warna kuning terang", "Lencana perisai biru bertuliskan CERT"], ans: 0, hint: "Topeng ikonik berwarna putih dengan senyum tipis.", exp: "Anggota Anonymous dikenal mengenakan topeng Guy Fawkes seperti dalam novel grafis dan film V for Vendetta." },
  { id: 39, pairId: 19, paket: "B", subbab: "A", subtopik: "Gerakan Anonymous (Anon)", type: "ringkas", q: "Selain menutupi wajah, cara yang kadang digunakan anggota gerakan Anonymous (anon) untuk menyamarkan identitas suara mereka adalah...", options: ["Menulis pesan hanya dengan huruf kapital tebal", "Memakai pengubah suara atau program text-to-speech", "Mematikan sambungan internet selama siaran berlangsung", "Menggunakan pelantang suara berukuran besar di ruang terbuka"], ans: 1, hint: "Suara diubah menjadi nada sintetis/robot.", exp: "Untuk melindungi anonimitas, sebagian anggota anon memakai voice changer atau program text-to-speech." },
  { id: 18, pairId: 20, paket: "A", subbab: "A", subtopik: "Malware: Virus", type: "ringkas", q: "Mengapa virus komputer baru mulai menyebar dan merusak perangkat korban ketika ada tindakan dari pengguna?", options: ["Karena virus hanya bekerja ketika baterai komputer penuh", "Karena virus memerlukan izin cetak dari printer", "Karena virus menempel pada program lain dan aktif saat file terinfeksi dijalankan", "Karena virus selalu dibagikan lewat sambungan listrik PLN"], ans: 2, hint: "Membutuhkan program inang untuk aktif.", exp: "Virus komputer membutuhkan berkas inang dan baru aktif bereplikasi ketika file/program yang terinfeksi dijalankan." },
  { id: 46, pairId: 20, paket: "B", subbab: "A", subtopik: "Malware: Virus", type: "ringkas", q: "Manakah tindakan berbahaya berikut yang umum dilakukan oleh virus komputer setelah berhasil menginfeksi perangkat lunak?", options: ["Menyusun jadwal pelajaran otomatis di kalender", "Membuat cadangan data terenkripsi secara gratis", "Memperbarui daftar sertifikat keamanan peramban", "Menghapus file, mengubah ekstensi, atau menyembunyikan file"], ans: 3, hint: "Tindakan merusak pada berkas korban.", exp: "Virus dapat menghapus berkas, mengganti ekstensi nama file, serta menyembunyikan berkas milik pengguna." },
  { id: 8, pairId: 21, paket: "A", subbab: "A", subtopik: "Malware: Worm vs Virus dan Conficker", type: "ringkas", q: "Pada tahun 2015, varian dari sebuah worm yang pertama kali terdeteksi pada tahun 2008 kembali menginfeksi kamera milik lembaga kepolisian Amerika. Worm yang dimaksud adalah...", options: ["Conficker", "Virus Melissa", "ILOVEYOU", "Morris Worm"], ans: 0, hint: "Worm yang muncul pertama kali tahun 2008.", exp: "Worm Conficker (2008) memiliki varian yang kembali menginfeksi kamera kepolisian di AS pada 2015." },
  { id: 59, pairId: 21, paket: "B", subbab: "A", subtopik: "Malware: Worm vs Virus dan Conficker", type: "ringkas", q: "Apa perbedaan cara kerja utama antara worm dan virus komputer?", options: ["Worm hanya menyebar lewat disket sedangkan virus lewat jaringan", "Worm tidak perlu menempel pada program lain dan memindai sistem terdekat", "Virus selalu dibuat oleh pemerintah sedangkan worm oleh sekolah", "Worm tidak dapat bereplikasi sama sekali di dalam sistem"], ans: 1, hint: "Worm bersifat mandiri tanpa berkas inang.", exp: "Berbeda dari virus yang butuh program inang, worm berdiri sendiri dan otomatis memindai celah jaringan untuk menyebar." },
  { id: 28, pairId: 22, paket: "A", subbab: "A", subtopik: "Malware: Trojan Horse (Kuda Troya)", type: "kasus", q: "Aldi mengunduh aplikasi pemutar musik gratis yang terlihat rapi dan berfungsi normal. Tanpa ia sadari, di balik aplikasi tersebut tersembunyi program yang memasang virus dan mengirim spam ke seluruh kontak surelnya. Aplikasi tersebut termasuk...", options: ["Cookie peramban", "Antivirus portabel", "Trojan horse", "Sertifikat digital"], ans: 2, hint: "Menyamar sebagai aplikasi berguna.", exp: "Trojan horse menyamar sebagai aplikasi berguna dan jinak, padahal memuat kode berbahaya tersembunyi di dalamnya." },
  { id: 31, pairId: 22, paket: "B", subbab: "A", subtopik: "Malware: Trojan Horse (Kuda Troya)", type: "kasus", q: "Perhatikan analogi berikut: sebuah peti hadiah tampak cantik dari luar sehingga pemilik rumah membawanya masuk, padahal di dalamnya bersembunyi penyerang. Konsep keamanan digital yang paling tepat mewakili analogi tersebut adalah...", options: ["Pharming", "Request flooding", "Enkripsi simetris", "Trojan horse"], ans: 3, hint: "Diambil dari kisah legendaris Yunani.", exp: "Istilah Trojan horse diambil dari kisah Kuda Troya Yunani: tampak menarik dari luar tetapi menyembunyikan ancaman." },
  { id: 13, pairId: 23, paket: "A", subbab: "A", subtopik: "Rekayasa Sosial (Social Engineering)", type: "ringkas", q: "Berbeda dengan malware yang mengandalkan celah teknis pada perangkat lunak, teknik rekayasa sosial bekerja dengan cara...", options: ["Memanipulasi manusia agar memberikan informasi atau melanggar protokol keamanan", "Memperbesar ukuran paket data sampai memori penuh", "Mengubah kode sumber sistem operasi dari pabrik", "Mengunci file menggunakan algoritma kriptografi"], ans: 0, hint: "Target utamanya adalah psikologi pengguna.", exp: "Social engineering mengeksploitasi kelengahan dan psikologi manusia untuk membocorkan kredensial atau melanggar prosedur." },
  { id: 54, pairId: 23, paket: "B", subbab: "A", subtopik: "Rekayasa Sosial (Social Engineering)", type: "kasus", q: "Seseorang menelepon ayahmu mengaku dari layanan dukungan teknis Windows, mengatakan laptop ayahmu terkena virus, lalu menyuruh mengunduh file patch tertentu. Langkah manipulatif ini dikenal sebagai...", options: ["Pemindaian full scan", "Rekayasa sosial", "Dekripsi kunci publik", "Pencadangan awan"], ans: 1, hint: "Penipuan berbasis interaksi manusia.", exp: "Menyamar sebagai dukungan teknis melalui telepon untuk menipu korban agar mengunduh file jahat adalah contoh rekayasa sosial." },
  { id: 22, pairId: 24, paket: "A", subbab: "A", subtopik: "Phishing dan Kasus Bank 2001", type: "kasus", q: "Dito menerima surel seolah dari bank yang mengabarkan baru terjadi transaksi belanja bernilai sangat besar. Ia diminta segera mengeklik tautan untuk membatalkannya dan mengisi PIN serta kata sandi. Modus ini adalah...", options: ["Backdoor", "Worm", "Phishing", "DoS"], ans: 2, hint: "Berasal dari kata 'fishing' (memancing).", exp: "Phishing memancing kepanikan korban melalui surel/pesan palsu agar menyerahkan PIN, kata sandi, atau data akun." },
  { id: 37, pairId: 24, paket: "B", subbab: "A", subtopik: "Phishing dan Kasus Bank 2001", type: "kasus", q: "Pada tahun 2001, Indonesia sempat dihebohkan oleh kasus pemalsuan nama domain yang sangat mirip dengan alamat online banking sebuah bank besar sehingga nasabah memasukkan kredensial ke situs palsu. Peristiwa ini merupakan contoh...", options: ["Ransomware", "Spyware", "Botnet", "Phishing"], ans: 3, hint: "Menjebak korban lewat alamat mirip.", exp: "Pemalsuan domain mirip situs bank resmi untuk memancing nasabah memasukkan kredensial tergolong phishing." },
  { id: 2, pairId: 25, paket: "A", subbab: "A", subtopik: "Pharming dan Manipulasi DNS", type: "kasus", q: "Seorang pengguna mengetik alamat situs resmi bank di peramban tanpa mengeklik tautan dari surel mana pun, tetapi layar justru menampilkan situs palsu milik peretas. Mekanisme serangan yang mengarahkan peramban tersebut adalah...", options: ["Pharming", "Phishing", "Trojan horse", "Keylogger"], ans: 0, hint: "Mengubah arah DNS secara diam-diam.", exp: "Pharming memanipulasi tabel DNS atau berkas hosts sehingga alamat benar tetap dialihkan ke situs palsu tanpa perlu mengeklik tautan." },
  { id: 57, pairId: 25, paket: "B", subbab: "A", subtopik: "Pharming dan Manipulasi DNS", type: "ringkas", q: "Apa perbedaan utama antara teknik pharming dan phishing dalam menjebak pengguna ke situs web palsu?", options: ["Phishing hanya menyerang ponsel Android, pharming hanya menyerang iOS", "Pharming memanipulasi tabel DNS, sedangkan phishing menipu lewat surel/pesan/telepon", "Pharming memakai enkripsi ganda, phishing memakai disket fisik", "Tidak ada perbedaan sama sekali antara keduanya"], ans: 1, hint: "Beda antara membajak DNS vs membujuk manusia.", exp: "Phishing membujuk manusia lewat pesan palsu; pharming membajak resolusi DNS di tingkat jaringan/perangkat." },
  { id: 19, pairId: 26, paket: "A", subbab: "A", subtopik: "Spyware dan Kasus Cassidy Wolf", type: "kasus", revised: "Diubah v2.0 menjadi studi kasus setara No. 43 (tidak sekadar hafalan nama tokoh Miss Teen USA).", q: "Seorang pelajar mendapati foto pribadinya bocor ke internet padahal ia tidak pernah memotretnya dan lampu indikator webcam laptopnya tidak pernah menyala. Berdasarkan pembelajaran dari kasus Cassidy Wolf, mekanisme bahaya spyware tersebut adalah...", options: ["Membanjiri laptop dengan jutaan permintaan akses jaringan", "Mengubah ekstensi berkas menjadi file sistem terkunci", "Mengendalikan webcam secara diam-diam tanpa menyalakan lampu aktif", "Menghapus sistem operasi saat komputer baru dinyalakan"], ans: 2, hint: "Kamera aktif tanpa tanda lampu menyala.", exp: "Spyware canggih seperti pada kasus Cassidy Wolf (Miss Teen USA 2013) dapat mengaktifkan webcam secara diam-diam tanpa menyalakan lampu indikator." },
  { id: 43, pairId: 26, paket: "B", subbab: "A", subtopik: "Spyware dan Kasus Cassidy Wolf", type: "kasus", q: "Sebuah program terpasang diam-diam pada komputer warnet lalu merekam setiap ketikan papan ketik pengunjung, situs yang dibuka, hingga mengirimkan informasi nomor akun ke server jarak jauh. Program tersebut adalah...", options: ["Ransomware", "Firewall", "Cookie", "Spyware"], ans: 3, hint: "Memata-matai aktivitas secara diam-diam.", exp: "Spyware (termasuk keylogger) memata-matai aktivitas pengguna secara tersembunyi dan mengirim hasilnya ke pihak ketiga." },
  { id: 10, pairId: 27, paket: "A", subbab: "A", subtopik: "Ransomware dan Cadangan Data", type: "kasus", q: "Sebuah rumah sakit mengalami gangguan operasional karena seluruh data pasien di komputer terkunci oleh enkripsi dan muncul pesan yang menuntut pembayaran bitcoin agar kunci dekripsi diberikan. Jenis malware tersebut adalah...", options: ["Ransomware", "Spyware", "Adware", "Cookie"], ans: 0, hint: "'Ransom' berarti uang tebusan.", exp: "Ransomware mengenkripsi file korban sehingga tidak dapat diakses dan meminta tebusan untuk kunci dekripsi." },
  { id: 51, pairId: 27, paket: "B", subbab: "A", subtopik: "Ransomware dan Cadangan Data", type: "ringkas", q: "Langkah pencegahan apa yang membuat korban ransomware jauh lebih sulit terpaksa membayar tebusan kepada peretas?", options: ["Membagikan kata sandi kepada rekan kerja", "Memiliki cadangan data (backup) yang aman", "Mematikan seluruh fitur pembaruan sistem operasi", "Mengunduh aplikasi dari tautan pesan berantai"], ans: 1, hint: "Siapkan salinan data terpisah sebelumnya.", exp: "Cadangan data rutin (backup) yang tersimpan terpisah dan aman memungkinkan sistem dipulihkan tanpa membayar tebusan." },
  { id: 24, pairId: 28, paket: "A", subbab: "A", subtopik: "Backdoor", type: "kasus", q: "Seorang pemrogram dengan sengaja menanamkan pintu akses rahasia di dalam aplikasi agar ia dapat masuk kembali kapan saja untuk pemeliharaan tanpa melewati layar login normal. Komponen ini disebut...", options: ["Firewall", "Two-factor auth", "Backdoor", "Sertifikat digital"], ans: 2, hint: "Secara harfiah berarti 'pintu belakang'.", exp: "Backdoor melewati prosedur autentikasi normal untuk masuk ke dalam sistem." },
  { id: 35, pairId: 28, paket: "B", subbab: "A", subtopik: "Backdoor", type: "ringkas", q: "Seorang pengembang aplikasi sengaja menyisipkan jalur backdoor pada sistem buatannya selain untuk keperluan pemeliharaan. Tujuan lain yang dapat melatarbelakangi tindakan tersebut adalah...", options: ["Mempercepat proses pengisian daya ponsel", "Mengurangi konsumsi kuota internet bulanan", "Menghapus seluruh iklan di layar komputer", "Mengumpulkan profil pengguna dengan mudah"], ans: 3, hint: "Terkait pengumpulan data pengguna.", exp: "Selain alasan pemeliharaan teknis, backdoor berisiko disalahgunakan untuk memantau atau mengumpulkan profil pengguna." },
  { id: 6, pairId: 29, paket: "A", subbab: "A", subtopik: "Botnet dan Serangan DoS/DDoS", type: "kasus", q: "Sebuah situs layanan publik mendadak lumpuh karena dibanjiri jutaan permintaan akses palsu dari komputer-komputer yang pemiliknya tidak menyadari perangkat mereka sedang dikendalikan pihak lain. Serangan permintaan massal tersebut disebut...", options: ["Request flooding", "Pharming DNS", "Social engineering", "Password spraying"], ans: 0, hint: "'Flooding' berarti membanjiri server.", exp: "Dalam serangan DDoS berbasis botnet, banjir permintaan palsu secara serentak (request flooding) membuat server kewalahan." },
  { id: 48, pairId: 29, paket: "B", subbab: "A", subtopik: "Botnet dan Serangan DoS/DDoS", type: "kasus", q: "Dalam kasus penipuan internasional yang tercatat, botnet pernah mengirim 20 miliar pesan spam dalam dua minggu dari lebih dari 100.000 komputer. Apa alasan utama botnet sangat sulit dibasmi?", options: ["Karena hanya menempel pada kabel listrik di satu ruangan", "Karena berjalan di jutaan perangkat dan dapat menginfeksi ulang dengan cepat", "Karena selalu dimatikan secara otomatis saat malam hari", "Karena membutuhkan persetujuan resmi dari pemilik tiap bank"], ans: 1, hint: "Tersebar luas dan cepat pulih kembali.", exp: "Sifat botnet yang tersebar di sangat banyak perangkat memungkinkan ia bertahan dan segera menginfeksi ulang." },
  { id: 15, pairId: 30, paket: "A", subbab: "A", subtopik: "Kerawanan Dunia Digital dan Sistem Operasi", type: "ringkas", revised: "Diperbaiki v2.0: diselaraskan dari 'lima kriteria' menjadi 'empat kriteria' sesuai kunci jawaban.", q: "Pengembang sistem operasi seperti Windows, MacOS, dan Linux harus menyeimbangkan beberapa kriteria utama dalam rancangannya. Manakah kelompok empat kriteria utama yang saling diupayakan keseimbangannya?", options: ["Harga jual, warna ikon, ukuran layar, dan jumlah gim", "Kecepatan kamera, kapasitas baterai, speaker, dan modem", "Kelengkapan fitur, kemudahan penggunaan, kestabilan, dan keamanan", "Popularitas merek, iklan daring, desain dus, dan garansi"], ans: 2, hint: "Fokus pada kualitas teknis dan pengalaman pakai OS.", exp: "Keseimbangan kelengkapan fitur, kemudahan penggunaan, kestabilan, dan keamanan menentukan minimnya celah sistem operasi." },
  { id: 40, pairId: 30, paket: "B", subbab: "A", subtopik: "Kerawanan Dunia Digital dan Sistem Operasi", type: "ringkas", q: "Selain faktor sifat manusia dan kerawanan sistem operasi, dua hal besar lain yang menjadi kelompok sumber kerawanan di dunia digital dalam materi adalah...", options: ["Kerawanan buku cetak dan majalah dinding sekolah", "Kerawanan kalkulator saku dan jam dinding mekanik", "Kerawanan listrik tenaga surya dan lampu taman", "Kerawanan internet serta teknologi Internet of Things"], ans: 3, hint: "Terkait jaringan global dan perangkat pintar terhubung.", exp: "Buku Siswa hlm. 181\u2013183 merinci kerawanan pada perangkat lunak/OS, internet, sifat manusia, dan perangkat IoT." },
  // --- SUBBAB B & C: PASANGAN 31–40 (ID 61–80, EKSPANSI BARU v2.0) ---
  { id: 61, pairId: 31, paket: "A", subbab: "B", isNew: true, subtopik: "Konsep Dasar Enkripsi dan Dekripsi", type: "ringkas", q: "Dalam komunikasi data jaringan komputer, metode mengodekan teks asli (plaintext) menjadi sandi acak (ciphertext) agar tidak dapat dibaca pihak yang tidak berwenang disebut...", options: ["Enkripsi", "Dekripsi", "Backup", "Pharming"], ans: 0, hint: "Mengubah teks terbaca menjadi sandi.", exp: "Enkripsi menyandikan data sebelum dikirim/disimpan sehingga tidak dapat dibaca tanpa kunci dekripsi (hlm. 186)." },
  { id: 71, pairId: 31, paket: "B", subbab: "B", isNew: true, subtopik: "Konsep Dasar Enkripsi dan Dekripsi", type: "ringkas", q: "Penerima pesan menerima teks tersandi '@12d1324fafufdqwcfdsaa'. Agar pesan kembali menjadi kalimat yang bermakna dan dapat dibaca, proses beserta syarat utamanya adalah...", options: ["Kompresi file menggunakan aplikasi pemutar video", "Dekripsi menggunakan kunci (key) yang sesuai", "Pengiriman ulang melalui jaringan Wi-Fi terbuka", "Pencetakan langsung ke dokumen PDF baru"], ans: 1, hint: "Kebalikan dari enkripsi membutuhkan kunci.", exp: "Ciphertext hanya dapat dikembalikan ke bentuk aslinya (di-decrypt) oleh pihak yang memiliki kunci (key) sah." },
  { id: 62, pairId: 32, paket: "A", subbab: "B", isNew: true, subtopik: "Enkripsi TCP/IP dan Database Tanpa Enkripsi", type: "ringkas", q: "Mengapa protokol utama komunikasi internet awal (TCP/IP) dirancang tanpa enkripsi data secara bawaan?", options: ["Karena komputer masa lalu tidak mengenal huruf alfabet", "Karena semua pengguna internet waktu itu bersepakat membuka rahasia", "Karena komputasinya besar, mahal, serta distribusi kunci dekripsi sulit", "Karena enkripsi hanya bekerja pada jaringan listrik lokal"], ans: 2, hint: "Keterbatasan biaya komputasi dan kunci di era awal.", exp: "Buku Siswa hlm. 187 menjelaskan enkripsi awal dinilai mahal, berat secara komputasi, dan sulit dalam distribusi kunci." },
  { id: 72, pairId: 32, paket: "B", subbab: "B", isNew: true, subtopik: "Enkripsi TCP/IP dan Database Tanpa Enkripsi", type: "kasus", q: "Sebuah toko daring menyimpan basis data kata sandi dan nomor kartu pelanggan tanpa enkripsi. Apabila server toko berhasil dibobol peretas, risiko langsung yang terjadi adalah...", options: ["Data pelanggan berubah menjadi gambar animasi otomatis", "Server memblokir otomatis semua serangan malware selamanya", "Kata sandi hanya bisa dibuka oleh penyedia listrik setempat", "Data kredensial pelanggan langsung terbaca dalam bentuk teks asli"], ans: 3, hint: "Tidak ada lapisan sandi yang melindungi isi database.", exp: "Tanpa enkripsi pada data yang disimpan (data at rest), pencuri data langsung memperoleh kata sandi dan kartu dalam teks asli." },
  { id: 63, pairId: 33, paket: "A", subbab: "B", isNew: true, subtopik: "Kasus Pengabaian Enkripsi: Drone Militer & Ritel TJX", type: "kasus", q: "Pada kasus drone militer AS yang tidak mengenkripsi sistem feeder video, pihak musuh berhasil meretasnya memakai perangkat lunak seharga sekitar Rp500 ribu. Dampak langsung insiden tersebut adalah...", options: ["Drone menerima informasi salah sehingga operasi pengintaian tidak tepat sasaran", "Drone otomatis kehilangan koneksi baterai dan mendarat di laut", "Seluruh server bank dunia ikut terkunci oleh ransomware", "Jaringan telepon seluler nasional terputus selama 18 bulan"], ans: 0, hint: "Feeder video yang terbuka bisa disusupi data palsu.", exp: "Tanpa enkripsi feeder video (hlm. 187), musuh menyusupkan data palsu sehingga misi pengintaian drone gagal." },
  { id: 73, pairId: 33, paket: "B", subbab: "B", isNew: true, subtopik: "Kasus Pengabaian Enkripsi: Drone Militer & Ritel TJX", type: "kasus", q: "Pada insiden perusahaan ritel TJX, peretas memakai antena kekuatan tinggi untuk mencegat transmisi transaksi nirkabel dari kasir ke server selama 18 bulan dan mencuri jutaan nomor kartu. Celah utama kasus ini adalah...", options: ["Pemasangan antivirus terlalu banyak di komputer kasir", "Penggunaan sistem enkripsi yang sudah ketinggalan zaman pada transmisi nirkabel", "Ketidakhadiran kamera pengawas di area parkir toko", "Penggunaan layar monitor kasir berukuran terlalu kecil"], ans: 1, hint: "Standar penyandian nirkabel sudah usang.", exp: "Enkripsi lawas/tidak memadai membuat transaksi nirkabel TJX mudah dicegat (intercept) dan dipecahkan (hlm. 187)." },
  { id: 64, pairId: 34, paket: "A", subbab: "B", isNew: true, subtopik: "Ancaman dan Pencegahan Wi-Fi Publik Tidak Terenkripsi", type: "kasus", q: "Seseorang duduk santai di kafe kopi sambil memindai (scanning) lalu lintas jaringan Wi-Fi terbuka tanpa enkripsi. Mengapa teknik ini efektif mencuri kredensial pengunjung yang login?", options: ["Karena kamera laptop pengunjung aktif otomatis oleh Wi-Fi", "Karena mesin kasir kafe selalu mengirim daftar kontak pelanggan", "Karena paket login melintas terbuka dan dapat dibaca selama transmisi", "Karena peramban mematikan seluruh kata sandi secara bawaan"], ans: 2, hint: "Lalu lintas data tidak disandikan saat dikirim.", exp: "Pada Wi-Fi tidak terenkripsi, data login dikirim tanpa sandi sehingga mudah disadap pelaku di jaringan yang sama (hlm. 187\u2013188)." },
  { id: 74, pairId: 34, paket: "B", subbab: "B", isNew: true, subtopik: "Ancaman dan Pencegahan Wi-Fi Publik Tidak Terenkripsi", type: "kasus", q: "Saat sedang berada di tempat umum dan terhubung ke Wi-Fi publik gratis, langkah pencegahan paling bijak agar data akun penting tetap aman adalah...", options: ["Membagikan kode OTP ke grup obrolan untuk diverifikasi teman", "Menggunakan satu kata sandi pendek untuk seluruh akun", "Mematikan pengunci layar ponsel selama tersambung Wi-Fi", "Menghindari login akun sensitif atau transaksi perbankan tanpa perlindungan enkripsi"], ans: 3, hint: "Tunda transaksi sensitif di jaringan publik terbuka.", exp: "Hindari mengirim kredensial sensitif di Wi-Fi publik terbuka, atau gunakan jalur terenkripsi (seperti HTTPS/VPN)." },
  { id: 65, pairId: 35, paket: "A", subbab: "B", isNew: true, subtopik: "Fungsi, Pemindaian, dan Keterbatasan Antivirus", type: "ringkas", q: "Saat menjalankan perangkat lunak antivirus, kapan pengguna sebaiknya memilih fitur Full Scan dibandingkan Quick Scan?", options: ["Saat ingin memeriksa seluruh sistem secara menyeluruh untuk ancaman tersembunyi", "Saat hanya ingin menghapus foto buram di galeri ponsel", "Saat ingin mempercepat pengisian daya baterai laptop", "Saat ingin mengganti tampilan tema peramban web"], ans: 0, hint: "'Full' berarti menyeluruh ke semua folder sistem.", exp: "Full Scan memeriksa seluruh direktori dan file sistem secara menyeluruh, berbeda dari Quick Scan yang hanya mengecek area rawan/baru." },
  { id: 75, pairId: 35, paket: "B", subbab: "B", isNew: true, subtopik: "Fungsi, Pemindaian, dan Keterbatasan Antivirus", type: "ringkas", q: "Mengapa perusahaan atau perkantoran disarankan tidak hanya mengandalkan anti-malware gratis yang sangat terbatas?", options: ["Karena anti-malware gratis pasti menyebabkan layar komputer retak", "Karena cakupannya terbatas, mungkin tidak memindai otomatis, dan jarang memperbarui daftar malware", "Karena anti-malware gratis menghapus otomatis sistem operasi Windows", "Karena perangkat lunak gratis tidak bisa dipasang pada laptop"], ans: 1, hint: "Terkait otomatisasi pindai dan pembaruan database.", exp: "Buku Siswa hlm. 181 mencatat antivirus gratis sering tidak memindai otomatis dan jarang memperbarui basis data malware rutin." },
  { id: 66, pairId: 36, paket: "A", subbab: "B", isNew: true, subtopik: "Aplikasi Terpercaya (Trusted Application)", type: "ringkas", q: "Bagaimana sistem operasi seperti Microsoft, Apple, atau Google memastikan sebuah aplikasi tergolong aplikasi terpercaya (trusted application)?", options: ["Melalui ukuran file yang minimal di atas 100 MB", "Melalui banyaknya iklan pop-up di halaman utama aplikasi", "Melalui sertifikat digital resmi yang dimiliki pengembang bersertifikat", "Melalui warna ikon aplikasi yang serba hijau"], ans: 2, hint: "Verifikasi identitas resmi pengembang.", exp: "Pengembang mengajukan sertifikat digital kepada produsen OS; aplikasi bersertifikat dikenali sebagai trusted application." },
  { id: 76, pairId: 36, paket: "B", subbab: "B", isNew: true, subtopik: "Aplikasi Terpercaya (Trusted Application)", type: "kasus", q: "Untuk memasang gim gratis yang dibagikan teman lewat tautan tak dikenal, Raka mematikan (disable) fitur trusted application di ponselnya. Risiko utama dari keputusan tersebut adalah...", options: ["Ukuran layar ponsel akan otomatis menyusut menjadi setengahnya", "Nomor kartu SIM langsung terblokir secara fisik oleh operator", "Jaringan Wi-Fi rumah otomatis berubah menjadi tidak berpassword", "Aplikasi berbahaya tanpa sertifikat resmi dapat berjalan dan menyusupi data perangkat"], ans: 3, hint: "Penjaga gerbang aplikasi resmi jadi nonaktif.", exp: "Mematikan verifikasi trusted application membuka peluang program tak bersertifikat berisi malware dijalankan oleh sistem." },
  { id: 67, pairId: 37, paket: "A", subbab: "B", isNew: true, subtopik: "Konsep dan Faktor Otentikasi (Authentication)", type: "ringkas", q: "Dalam konteks keamanan informasi, apa tujuan utama penerapan alat otentikasi (authentication) pada situs web, surel, atau akun pengguna?", options: ["Memastikan dan mengonfirmasi bahwa suatu objek atau identitas benar-benar asli", "Memperbesar ukuran teks pada halaman web berita", "Menghapus seluruh riwayat penjelajahan peramban setiap jam", "Mengirim pesan promo massal ke daftar kontak secara otomatis"], ans: 0, hint: "Membuktikan keaslian identitas/objek.", exp: "Otentikasi memastikan keaslian suatu objek\u2014baik situs web, pengguna, surel, maupun dokumen." },
  { id: 77, pairId: 37, paket: "B", subbab: "B", isNew: true, subtopik: "Konsep dan Faktor Otentikasi (Authentication)", type: "kasus", q: "Manakah contoh metode otentikasi berikut yang berbasis 'sesuatu yang dimiliki' pengguna (possession factor)?", options: ["Kata sandi rahasia yang dihafal di luar kepala", "Kode OTP (One-Time Password) yang dikirim ke ponsel pribadi pengguna", "Sidik jari telunjuk kanan pemilik ponsel", "Tanggal lahir dan nama ibu kandung"], ans: 1, hint: "Terkirim ke gawai fisik milikmu.", exp: "OTP dikirim ke perangkat fisik milik pengguna (sesuatu yang dimiliki), berbeda dari password (diketahui) dan sidik jari (biometrik/melekat)." },
  { id: 68, pairId: 38, paket: "A", subbab: "B", isNew: true, subtopik: "Otentikasi Multifaktor (2FA/MFA) & Kebiasaan Kata Sandi", type: "ringkas", q: "Apa keunggulan utama mengaktifkan otentikasi multifaktor (2FA/MFA) dibanding hanya memakai username dan password?", options: ["Pengguna tidak perlu lagi memiliki alamat surel atau nomor ponsel", "Situs web akan bebas dari seluruh tampilan iklan daring", "Jika kata sandi bocor, penyerang tetap tidak bisa masuk tanpa faktor verifikasi kedua", "Kecepatan unduhan dokumen meningkat dua kali lipat"], ans: 2, hint: "Perlindungan berlapis saat password bocor.", exp: "MFA memadukan beberapa lapisan bukti identitas sehingga kebocoran satu kata sandi saja tidak cukup untuk membobol akun." },
  { id: 78, pairId: 38, paket: "B", subbab: "C", isNew: true, subtopik: "Otentikasi Multifaktor (2FA/MFA) & Kebiasaan Kata Sandi", type: "kasus", q: "Seorang siswa memakai kata sandi yang sama persis untuk akun media sosial, surel, dan gim daring agar mudah dihafal. Risiko keamanan terbesarnya adalah...", options: ["Perangkat lunak antivirus berhenti bekerja saat itu juga", "Kapasitas penyimpanan cloud langsung berkurang setengah", "Peramban tidak lagi mengenali simbol gembok HTTPS", "Jika satu akun berhasil diretas, semua akun lain ikut rentan dibobol"], ans: 3, hint: "Efek domino kebocoran satu akun.", exp: "Menggunakan satu kata sandi di banyak layanan memicu serangan berantai bila satu layanan mengalami kebocoran data." },
  { id: 69, pairId: 39, paket: "A", subbab: "C", isNew: true, subtopik: "Keamanan Peramban (HTTPS & URL) dan Windows Security", type: "kasus", q: "Saat akan login ke layanan perbankan dari peramban, dua pemeriksaan sederhana yang wajib dilakukan untuk menghindari jebakan alamat mirip seperti 'klikbca.com' vs 'klickbca.com' adalah...", options: ["Memeriksa ketepatan ejaan URL dan memastikan ikon gembok protokol HTTPS", "Mengaktifkan mode hemat baterai dan menurunkan kecerahan layar", "Memperbesar ukuran font halaman dan mengganti wallpaper", "Mengeklik tautan promosi terlebih dahulu sebelum mengetik alamat"], ans: 0, hint: "Cek bilah alamat peramban dengan teliti.", exp: "Selalu periksa ejaan domain huruf demi huruf dan pastikan jalur memakai HTTPS dengan simbol gembok pada bilah alamat." },
  { id: 79, pairId: 39, paket: "B", subbab: "C", isNew: true, subtopik: "Keamanan Peramban (HTTPS & URL) dan Windows Security", type: "ringkas", q: "Pada fitur keamanan sistem operasi Windows 10 (Windows Security), komponen mana yang khusus melindungi dari ancaman virus serta menyaring lalu lintas jaringan masuk/keluar?", options: ["Device performance & health serta Mode gelap", "Virus & threat protection serta Firewall & network protection", "Task Manager serta Clipboard riwayat salin", "Paint 3D serta Pengaturan ukuran ikon desktop"], ans: 1, hint: "Dua modul utama untuk ancaman & lalu lintas jaringan.", exp: "Enam pilar Windows Security mencakup Virus & threat protection, Account protection, Firewall & network protection, App & browser control, Device security, dan Device performance & health." },
  { id: 70, pairId: 40, paket: "A", subbab: "C", isNew: true, subtopik: "Pelacakan Peramban dan Cookie", type: "ringkas", q: "Kumpulan data kecil di peramban yang mencatat situs yang dikunjungi dan klik tautan untuk mempercepat akses sekaligus memetakan kebiasaan serta iklan tertarget disebut...", options: ["Trojan horse", "Ransomware", "Cookie", "Backdoor"], ans: 2, hint: "Namanya sama dengan camilan 'kue kering'.", exp: "Cookie adalah berkas data kecil pada peramban yang menyimpan aktivitas penjelajahan untuk kenyamanan akses dan pemetaan preferensi/iklan." },
  { id: 80, pairId: 40, paket: "B", subbab: "C", isNew: true, subtopik: "Pelacakan Peramban dan Cookie", type: "ringkas", q: "Pernyataan manakah yang paling tepat menggambarkan sifat keamanan cookie pada peramban web?", options: ["Selalu berupa virus berbahaya yang langsung menghapus seluruh dokumen laptop", "Hanya dapat diaktifkan jika komputer tersambung ke printer kabel", "Mengenkripsi otomatis seluruh jaringan Wi-Fi kafe publik", "Umumnya tidak berbahaya bagi malware, namun pengguna tetap dapat mengatur atau membatasi penyimpanannya"], ans: 3, hint: "Tidak selalu berbahaya, tapi bisa diatur privasinya.", exp: "Pada umumnya cookie tidak terlalu berbahaya atau disusupi malware, tetapi pengguna bebas mengatur/menolak pelacakan cookie lewat setelan peramban." }
];

// src/game/rules.ts
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function calcPureAccuracy(pureCorrect, pureTotal) {
  if (pureTotal <= 0) return 0;
  return Math.round(pureCorrect / pureTotal * 100);
}
function generateRoomCode(length = 4) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < length; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}
function calcLiveAnswerPoints(isCorrect, elapsedMs, limitSec) {
  if (!isCorrect) return 0;
  const maxMs = Math.max(limitSec * 1e3, 1e3);
  const ratio = Math.max(0, Math.min(1, 1 - elapsedMs / maxMs));
  return 100 + Math.round(ratio * 50);
}
function disambiguatePlayerName(desired, existingNames) {
  const base = desired.trim().slice(0, 24) || "Peserta";
  const taken = new Set(existingNames.map((n) => n.trim().toLowerCase()));
  if (!taken.has(base.toLowerCase())) return base;
  let i = 2;
  while (taken.has(`${base} (${i})`.toLowerCase())) i += 1;
  return `${base} (${i})`;
}

// src/game/multiplayerTypes.ts
function sanitizeQuestion(q, includeAnswer) {
  const base = {
    id: q.id,
    pairId: q.pairId,
    paket: q.paket,
    subbab: q.subbab,
    subtopik: q.subtopik,
    type: q.type,
    q: q.q,
    options: q.options
  };
  if (includeAnswer) {
    base.ans = q.ans;
    base.exp = q.exp;
  }
  return base;
}

// server.ts
var rooms = /* @__PURE__ */ new Map();
function validateCustomQuestions(raw) {
  if (!Array.isArray(raw)) return [];
  const valid = [];
  for (const item of raw.slice(0, 120)) {
    if (!item || typeof item !== "object") continue;
    const obj = item;
    if (typeof obj.q === "string" && Array.isArray(obj.options) && obj.options.length === 4 && obj.options.every((o) => typeof o === "string" && o.trim().length > 0) && typeof obj.ans === "number" && obj.ans >= 0 && obj.ans <= 3) {
      valid.push({
        id: Number(obj.id) || 2e3 + valid.length,
        pairId: Number(obj.pairId) || 200 + Math.floor(valid.length / 2),
        paket: obj.paket === "B" ? "B" : "A",
        subbab: obj.subbab === "B" || obj.subbab === "C" ? obj.subbab : "A",
        subtopik: String(obj.subtopik || "Soal Kustom").slice(0, 80),
        type: obj.type === "kasus" ? "kasus" : "ringkas",
        q: obj.q.slice(0, 400),
        options: [
          obj.options[0].slice(0, 180),
          obj.options[1].slice(0, 180),
          obj.options[2].slice(0, 180),
          obj.options[3].slice(0, 180)
        ],
        ans: obj.ans,
        hint: String(obj.hint || "Baca dengan cermat.").slice(0, 160),
        exp: String(obj.exp || `Jawaban benar: ${obj.options[obj.ans]}`).slice(0, 360),
        isNew: true
      });
    }
  }
  return valid;
}
function pickQuestions(config, sourcePool) {
  const basePool = sourcePool.length > 0 ? sourcePool : QUESTIONS;
  const filtered = basePool.filter((q) => {
    if (config.scope === "A" && q.subbab !== "A") return false;
    if (config.scope === "BC" && q.subbab === "A") return false;
    if (config.typeFilter !== "ALL" && q.type !== config.typeFilter) return false;
    return true;
  });
  const pool = filtered.length > 0 ? filtered : basePool;
  const count = Math.max(1, Math.min(config.roundCount || 8, pool.length));
  return shuffleArray(pool).slice(0, count);
}
function buildDistrictStandings(room) {
  const map = /* @__PURE__ */ new Map();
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
        answeredCount: 0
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
  return Array.from(map.entries()).map(([districtId, e]) => ({
    districtId,
    roundScores: e.roundScores,
    grandTotal: e.grandTotal,
    accuracy: calcPureAccuracy(e.correct, e.total),
    membersCount: e.membersCount,
    answeredCount: e.answeredCount
  })).sort((a, b) => {
    if (b.grandTotal !== a.grandTotal) return b.grandTotal - a.grandTotal;
    return b.accuracy - a.accuracy;
  });
}
function buildSnapshot(room) {
  const q = room.questions[room.roundIndex] ?? null;
  const dist = [0, 0, 0, 0];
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
    currentQuestion: room.phase === "lobby" || !q ? null : sanitizeQuestion(q, room.phase === "reveal" || room.phase === "finished"),
    players: Array.from(room.players.values()).map((p) => ({
      playerId: p.playerId,
      name: p.name,
      districtId: p.districtId,
      score: p.score,
      correct: p.correct,
      total: p.total,
      connected: p.connected,
      answeredCurrent: room.answersCurrentRound.has(p.playerId),
      lastCorrect: room.phase === "reveal" || room.phase === "finished" ? p.lastCorrect : null,
      lastPoints: room.phase === "reveal" || room.phase === "finished" ? p.lastPoints : 0
    })).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)),
    districtStandings: buildDistrictStandings(room),
    answerDistribution: room.phase === "reveal" || room.phase === "finished" ? dist : [0, 0, 0, 0],
    createdAt: room.createdAt
  };
}
function sendJson(ws, payload) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}
function broadcastRoom(room) {
  const snap = buildSnapshot(room);
  sendJson(room.hostSocket, { type: "room:state", state: snap });
  for (const p of room.players.values()) {
    sendJson(p.socket, { type: "room:state", state: snap });
  }
}
function clearRoomTimer(room) {
  if (room.timer) {
    clearInterval(room.timer);
    room.timer = null;
  }
}
function revealRound(room) {
  if (room.phase !== "question") return;
  clearRoomTimer(room);
  room.phase = "reveal";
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
function startQuestionTimer(room) {
  clearRoomTimer(room);
  room.questionStartedAt = Date.now();
  room.timeLeft = room.config.timerSec;
  room.timer = setInterval(() => {
    if (room.phase !== "question") {
      clearRoomTimer(room);
      return;
    }
    const elapsedSec = Math.floor((Date.now() - room.questionStartedAt) / 1e3);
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
function startRound(room, idx) {
  if (idx >= room.questions.length) {
    clearRoomTimer(room);
    room.phase = "finished";
    room.timeLeft = 0;
    broadcastRoom(room);
    return;
  }
  room.roundIndex = idx;
  room.phase = "question";
  room.answersCurrentRound.clear();
  for (const p of room.players.values()) {
    p.lastCorrect = null;
    p.lastPoints = 0;
  }
  startQuestionTimer(room);
  broadcastRoom(room);
}
function resetRoomForReplay(room) {
  clearRoomTimer(room);
  room.questions = pickQuestions(room.config, room.sourcePool);
  room.phase = "lobby";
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
function isAuthorizedHost(room, token, ws) {
  if (!token || token !== room.hostToken) return false;
  if (room.hostSocket !== ws) room.hostSocket = ws;
  return true;
}
setInterval(() => {
  const cutoff = Date.now() - 2 * 60 * 60 * 1e3;
  for (const [code, room] of rooms.entries()) {
    if (room.createdAt < cutoff) {
      clearRoomTimer(room);
      rooms.delete(code);
    }
  }
}, 10 * 60 * 1e3);
async function bootstrap() {
  const app = express();
  app.use(express.json());
  app.get("/api/rooms/:code", (req, res) => {
    const code = String(req.params.code || "").trim().toUpperCase();
    const room = rooms.get(code);
    if (!room) {
      res.status(404).json({ ok: false, message: "Kode ruang tidak ditemukan." });
      return;
    }
    res.json({
      ok: true,
      code: room.code,
      phase: room.phase,
      playerCount: room.players.size,
      hostName: room.hostName
    });
  });
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, activeRooms: rooms.size });
  });
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: "/ws", maxPayload: 256 * 1024 });
  wss.on("connection", (ws) => {
    let joinedCode = null;
    let joinedRole = null;
    let joinedPlayerId = null;
    ws.on("message", (raw) => {
      let msg;
      try {
        msg = JSON.parse(String(raw));
      } catch {
        sendJson(ws, { type: "room:error", message: "Format pesan tidak valid." });
        return;
      }
      if (msg.type === "room:create") {
        let code = generateRoomCode(4);
        while (rooms.has(code)) code = generateRoomCode(4);
        const safeConfig = {
          scope: msg.config?.scope === "A" || msg.config?.scope === "BC" ? msg.config.scope : "ALL",
          typeFilter: msg.config?.typeFilter === "ringkas" || msg.config?.typeFilter === "kasus" ? msg.config.typeFilter : "ALL",
          roundCount: Math.max(3, Math.min(20, Number(msg.config?.roundCount) || 8)),
          timerSec: Math.max(15, Math.min(60, Number(msg.config?.timerSec) || 30)),
          useCustomQuestions: Boolean(msg.config?.useCustomQuestions)
        };
        const customPool = safeConfig.useCustomQuestions ? validateCustomQuestions(msg.customQuestions) : [];
        const sourcePool = customPool.length > 0 ? [...QUESTIONS, ...customPool] : QUESTIONS;
        const selectedPool = safeConfig.useCustomQuestions && customPool.length > 0 ? customPool : sourcePool;
        const hostToken = crypto.randomBytes(12).toString("hex");
        const room = {
          code,
          hostName: String(msg.hostName || "Guru / Host").trim().slice(0, 32) || "Guru / Host",
          hostToken,
          phase: "lobby",
          config: safeConfig,
          sourcePool: selectedPool,
          questions: pickQuestions(safeConfig, selectedPool),
          roundIndex: 0,
          questionStartedAt: 0,
          timeLeft: safeConfig.timerSec,
          answersCurrentRound: /* @__PURE__ */ new Map(),
          players: /* @__PURE__ */ new Map(),
          hostSocket: ws,
          timer: null,
          createdAt: Date.now()
        };
        rooms.set(code, room);
        joinedCode = code;
        joinedRole = "host";
        joinedPlayerId = "host";
        sendJson(ws, {
          type: "room:joined",
          code,
          role: "host",
          playerId: "host",
          hostToken,
          state: buildSnapshot(room)
        });
        return;
      }
      if (msg.type === "room:rejoin_host") {
        const code = String(msg.code || "").trim().toUpperCase();
        const room = rooms.get(code);
        if (!room) {
          sendJson(ws, { type: "room:error", message: `Ruang "${code}" sudah berakhir atau tidak ditemukan.` });
          return;
        }
        if (!msg.hostToken || msg.hostToken !== room.hostToken) {
          sendJson(ws, { type: "room:error", message: "Token host tidak valid untuk ruang ini." });
          return;
        }
        room.hostSocket = ws;
        joinedCode = code;
        joinedRole = "host";
        joinedPlayerId = "host";
        sendJson(ws, {
          type: "room:joined",
          code,
          role: "host",
          playerId: "host",
          hostToken: room.hostToken,
          state: buildSnapshot(room)
        });
        return;
      }
      if (msg.type === "room:join") {
        const code = String(msg.code || "").trim().toUpperCase();
        const room = rooms.get(code);
        if (!room) {
          sendJson(ws, { type: "room:error", message: `Ruang "${code}" tidak ditemukan.` });
          return;
        }
        const rawName = String(msg.name || "").trim().slice(0, 24);
        if (!rawName) {
          sendJson(ws, { type: "room:error", message: "Masukkan nama siswa atau tim terlebih dahulu." });
          return;
        }
        const districtId = String(msg.districtId || "d1");
        const requestedId = msg.playerId && room.players.has(msg.playerId) ? msg.playerId : null;
        const playerId = requestedId ?? `p_${crypto.randomBytes(5).toString("hex")}`;
        let player = room.players.get(playerId);
        if (player) {
          player.connected = true;
          player.socket = ws;
          const otherNames = Array.from(room.players.values()).filter((p) => p.playerId !== playerId).map((p) => p.name);
          player.name = disambiguatePlayerName(rawName, otherNames);
          player.districtId = districtId;
        } else {
          if (room.players.size >= 80) {
            sendJson(ws, { type: "room:error", message: "Ruang sudah penuh (maksimal 80 peserta)." });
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
            socket: ws
          };
          room.players.set(playerId, player);
        }
        joinedCode = code;
        joinedRole = "player";
        joinedPlayerId = playerId;
        sendJson(ws, {
          type: "room:joined",
          code,
          role: "player",
          playerId,
          state: buildSnapshot(room)
        });
        broadcastRoom(room);
        return;
      }
      if (msg.type === "game:start") {
        const room = rooms.get(String(msg.code || "").toUpperCase());
        if (!room || !isAuthorizedHost(room, msg.hostToken, ws)) return;
        startRound(room, 0);
        return;
      }
      if (msg.type === "game:reveal") {
        const room = rooms.get(String(msg.code || "").toUpperCase());
        if (!room || !isAuthorizedHost(room, msg.hostToken, ws)) return;
        revealRound(room);
        return;
      }
      if (msg.type === "game:next") {
        const room = rooms.get(String(msg.code || "").toUpperCase());
        if (!room || !isAuthorizedHost(room, msg.hostToken, ws)) return;
        startRound(room, room.roundIndex + 1);
        return;
      }
      if (msg.type === "game:end") {
        const room = rooms.get(String(msg.code || "").toUpperCase());
        if (!room || !isAuthorizedHost(room, msg.hostToken, ws)) return;
        clearRoomTimer(room);
        room.phase = "finished";
        room.timeLeft = 0;
        broadcastRoom(room);
        return;
      }
      if (msg.type === "game:restart") {
        const room = rooms.get(String(msg.code || "").toUpperCase());
        if (!room || !isAuthorizedHost(room, msg.hostToken, ws)) return;
        resetRoomForReplay(room);
        return;
      }
      if (msg.type === "answer:submit") {
        const room = rooms.get(String(msg.code || "").toUpperCase());
        if (!room || room.phase !== "question") return;
        if (msg.roundIndex !== room.roundIndex) return;
        if (joinedRole !== "player" || !joinedPlayerId || msg.playerId !== joinedPlayerId) return;
        const player = room.players.get(joinedPlayerId);
        if (!player) return;
        if (room.answersCurrentRound.has(player.playerId)) {
          sendJson(ws, { type: "answer:ack", accepted: false, roundIndex: room.roundIndex, choice: msg.choice });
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
          points
        });
        sendJson(ws, { type: "answer:ack", accepted: true, roundIndex: room.roundIndex, choice: msg.choice });
        const activePlayers = Array.from(room.players.values()).filter((p) => p.connected);
        if (activePlayers.length > 0 && activePlayers.every((p) => room.answersCurrentRound.has(p.playerId))) {
          revealRound(room);
        } else {
          broadcastRoom(room);
        }
      }
    });
    ws.on("close", () => {
      if (!joinedCode) return;
      const room = rooms.get(joinedCode);
      if (!room) return;
      if (joinedRole === "host" && room.hostSocket === ws) {
        room.hostSocket = null;
      } else if (joinedRole === "player" && joinedPlayerId) {
        const p = room.players.get(joinedPlayerId);
        if (p && p.socket === ws) {
          p.connected = false;
          p.socket = null;
          broadcastRoom(room);
        }
      }
    });
  });
  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }
  const PORT = Number(process.env.PORT) || 3e3;
  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Academy of Champions server listening on http://localhost:${PORT}`);
  });
}
bootstrap().catch((err) => {
  console.error("Server boot error:", err);
  process.exit(1);
});

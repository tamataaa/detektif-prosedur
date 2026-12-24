# Detektif Prosedur 🔍

Web app media ajar interaktif (Bahasa Indonesia, Kelas VII - Teks Prosedur). Mobile-first, responsif HP/tablet/laptop.
Dikembangkan oleh: **Safia Askha** (NIM: 34102400008)

---

## Cara Menjalankan

1. Buka folder `detektif-prosedur` di Antigravity / VS Code / File Explorer.
2. Buka langsung file `index.html` di browser (Chrome, Edge, Safari, Firefox), atau jalankan server lokal:
   ```bash
   python -m http.server 8000
   ```
   Lalu buka `http://localhost:8000`
3. Membutuhkan koneksi internet untuk memuat font Google, Tailwind CDN, dan video studi kasus YouTube.

---

## Struktur Berkas Utama

- `index.html` — Kerangka antarmuka utama siswa (Landing, Registrasi/Login, Markas Utama, Petunjuk, Ruang Baca Materi, Ruang Latihan 3 Tahap, Kuis Evaluasi Akhir, dan Profil Lencana).
- `dashboard-penguji.html` — Halaman pusat kendali penguji/guru (Rekap Nilai, Analisis Butir Soal, Uji Coba/Bypass, Bank Soal, dan Pengaturan KKM/PIN).
- `css/style.css` — Sistem desain terpadu bertema Markas Detektif (warna, kedalaman taktil 3D, animasi, format sertifikat cetak).
- `js/data.js` — Seluruh bank konten: materi slide, soal tersurat, soal tersirat, 20 soal kuis evaluasi, kunci jawaban, penjelasan, dan kriteria gelar.
- `js/app.js` — Logika interaktif aplikasi siswa (audio synthesis, transisi layar, drag & drop susun struktur, validasi kuis, unduh/cetak sertifikat canvas, dan manajemen profil).
- `js/dashboard.js` — Logika sistem dashboard penguji/guru (analisis data, ekspor CSV Excel, cetak PDF, simulator penguji).
- `assets/infografis-ponsel.jpg` — Media infografis untuk latihan analisis tersurat Tahap 2.
- `assets/bgm-landing.mp3` — Musik latar beranda/landing.

---

## Riwayat Revisi

### Revisi 1–7
- Dropdown kelas VII A–F, profil detektif, lencana misi, bank soal dinamis di dashboard.
- Musik BGM landing dengan penanganan autoplay & pembatasan khusus halaman awal.
- Ekspor rekap nilai ke format spreadsheet (CSV Excel) dan PDF/Cetak.
- Unduh sertifikat berbasis render Canvas 2D beresolusi tinggi (bebas bug teks bergeser di perangkat seluler).

### Revisi 8
- Bank kuis 20 butir soal komprehensif (bobot 5 poin/soal, skor maksimal 100, KKM 70, 4 tingkatan gelar detektif).
- Cetak sertifikat 1 halaman format landscape A4 yang selaras dengan tampilan web.

### Revisi 9 & 10 (Pembaruan UI/UX Gamified)
- **Tema Visual Murni & Ramah Pelajar**: Menghilangkan tampilan template AI generik. Mengusung konsep *Markas Biro Investigasi & Papan Bukti Kasus (Detective Caseboard)*.
- **Tombol Taktil 3D (*Arcade Press Effect*)**: Tombol interaktif memiliki kedalaman fisik yang menekan ke bawah saat diklik/disentuh.
- **Kartu Berkas Kasus (*Classified Dossiers*)**: Menu, panduan, dan soal dibingkai dengan stempel kasus resmi (*case tags*) dan border tegas.
- **Pilihan Ganda Interaktif**: Tombol opsi dilengkapi emblem abjad lingkaran yang menyala dinamis saat di-hover dan dipilih, dengan animasi stempel saat benar/salah.
- **Aksen Binder Materi & Wadah Bukti**: Ruang baca materi menyerupai buku pedoman lapangan (*field binder*), dan Tahap 1 menyerupai baki penyusunan bukti (*evidence tray*).
- **Aksesibilitas Kontras Tinggi**: Semua kombinasi teks dan latar belakang telah divalidasi lulus standar **WCAG AA** untuk kenyamanan membaca siswa.
- **Anti-Cache Versioning**: Parameter versi dinaikkan ke `?v=10` agar browser langsung menampilkan pembaruan terkini.

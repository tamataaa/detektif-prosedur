# Panduan Setup Supabase & GitHub — Detektif Prosedur

Aplikasi ini mendukung **5 akun penguji (`username + PIN`)** dengan data terisolasi per sekolah (Bank Soal, Pengaturan/KKM/Gelar, Rekap Nilai, dan Hasil Latihan).

Selama `js/supabase-config.js` belum diisi, aplikasi otomatis berjalan di **Mode Lokal (`localStorage`)** agar tetap bisa diuji langsung.

---

## 1. Daftar 5 Akun Awal

| No | Username | Nama Sekolah | PIN Awal | Tampil di Dropdown Siswa? |
|---|---|---|---|---|
| 1 | `smp4sultanagung` | SMP 4 SULTAN AGUNG SEMARANG | `sultan4123` | Ya (aktif) |
| 2 | `smpn1paninggaran` | SMP N 1 PANINGGARAN | `paninggaran123` | Ya (aktif) |
| 3 | `smpsyubbanulwathon` | SMP SYUBBANUL WATHON TEGALREJO | `syubbanul123` | Ya (aktif) |
| 4 | `sekolah4` | Sekolah Cadangan 1 | `cadangan4123` | Tidak (cadangan) |
| 5 | `sekolah5` | Sekolah Cadangan 2 | `cadangan5123` | Tidak (cadangan) |

> **Catatan:** Setelah login pertama ke Dashboard Penguji, masing-masing penguji dapat mengganti **PIN**, mengubah **Nama Sekolah**, dan mencentang **Tampilkan sekolah ini di dropdown siswa** pada tab **Pengaturan** (terutama untuk mengaktifkan `sekolah4` dan `sekolah5` nanti).

Daftar kelas sama untuk semua sekolah: `VII A` – `VII F`.

---

## 2. Buat Project Baru di Supabase

1. Di Supabase Dashboard (`tamataaa's Org`), klik **+ New project**.
2. Isi nama project (misal: `detektif-prosedur`), buat password database yang kuat, pilih region terdekat (misal `ap-southeast-1` Singapore atau `ap-southeast-2` Sydney), lalu klik **Create new project**.
3. Setelah project selesai dibuat, buka menu **SQL Editor** → **New query**.
4. Salin seluruh isi file `supabase/schema.sql`, tempel ke SQL Editor, lalu klik **Run**.
5. Pastikan tidak ada error. Cek di **Table Editor**: akan muncul 4 tabel (`dp_tenants`, `dp_students`, `dp_scores`, `dp_latihan`) dengan 5 baris awal di `dp_tenants`.

> **Keamanan:** Semua tabel mengaktifkan RLS (Row Level Security). Browser hanya mengakses data lewat 10 fungsi RPC `SECURITY DEFINER`, sehingga `pin_hash` tidak pernah terekspos dan data antar sekolah tetap terpisah.

---

## 3. Hubungkan Aplikasi ke Supabase

1. Di Supabase Dashboard, buka **Project Settings** → **API** (atau **Data API / API Keys**).
2. Salin:
   - **Project URL** (contoh: `https://xxxxxxxxxxxx.supabase.co`)
   - **anon public key** atau **Publishable key** (`eyJ...` atau `sb_publishable_...`) — **JANGAN** gunakan `service_role` / `secret` key!
3. Buka file `js/supabase-config.js` dan isi:
   ```js
   const SUPABASE_CONFIG = {
     url: "https://xxxxxxxxxxxx.supabase.co",
     anonKey: "isi-publishable-atau-anon-key-di-sini"
   };
   ```
4. Simpan file, lalu buka aplikasi di browser dan lakukan hard refresh (`Ctrl+Shift+R`).
5. Di Dashboard Penguji, header atas akan menampilkan **`☁️ Supabase`** (artinya sudah terhubung ke database cloud).

---

## 4. Push ke GitHub & Deploy

1. Buat repository baru di GitHub (misal `detektif-prosedur`).
2. Jalankan perintah berikut di folder project:
   ```bash
   git init
   git add .
   git commit -m "Integrasi multi-tenant Supabase untuk 5 akun sekolah"
   git branch -M main
   git remote add origin https://github.com/<username-github>/detektif-prosedur.git
   git push -u origin main
   ```
3. Untuk deploy gratis:
   - **GitHub Pages:** Buka repo di GitHub → **Settings** → **Pages** → Source: **Deploy from a branch** → Branch `main` / `/ (root)` → **Save**.
   - **Vercel / Netlify:** Import repository GitHub `detektif-prosedur` → langsung **Deploy** (tanpa perlu build command).
4. Setelah online, setiap penguji bisa membagikan **Link Langsung Sekolah** (tersedia di tab **Uji Coba** pada Dashboard Penguji) agar nama sekolah otomatis terpilih saat siswa membuka link. Contoh:
   - `https://<domain>/index.html?sekolah=smp4sultanagung`
   - `https://<domain>/index.html?sekolah=smpn1paninggaran`
   - `https://<domain>/index.html?sekolah=smpsyubbanulwathon`

# Sistem Akun Google OAuth & Cloud Save — Grand Theft Sidoarjo

- **Status**: approved
- **Target**: Cloudflare Pages Functions + Cloudflare D1 (`env.DB`) + Frontend Vanilla JS (`js/akun.js`)

## 1. Tujuan & Kriteria Penerimaan
- **AC-001**: Pemain dapat tetap bermain sebagai Tamu (*Guest*) tanpa login, lalu kapan saja menekan tombol **Masuk Google** dari menu utama atau modal Pengaturan.
- **AC-002**: OAuth 2.0 Authorization Code Flow dengan proteksi CSRF `state` cookie `HttpOnly` dan penyimpanan sesi `gts_sid` ter-hash SHA-256 di D1 (`sesi_akun`, berlaku 30 hari).
- **AC-003**: Hanya 17 key progress & koleksi (`KUNCI_PROGRES`) yang disinkronkan ke cloud; pengaturan lokal perangkat (`gts.grafis`, `gts.kamera`, `gts.bgm`, `gts.bisu`, `gts.kontrol*`, `gts.diff`, `gts.waktu`, `gts.sesi`) tetap terpisah per perangkat.
- **AC-004**: Smart Merge (*monotonic max* untuk `terbuka`, `poin`, `bintang`, `rekor`) menjamin progress Tamu otomatis tergabung ke akun Google saat login pertama, dan progress tidak pernah mundur saat berpindah HP ↔ PC.
- **AC-005**: Jika server belum mengonfigurasi `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`/`DB` (misalnya di `localhost:8765`) atau pengguna sedang offline, game tetap berjalan normal tanpa error dan memberi pesan ramah.

## 2. Daftar File
- `lib/akun-server.js` — Skema D1, helper cookie/sesi/SHA-256, sanitasi & smart merge progress.
- `functions/api/auth/google.js` — `GET /api/auth/google` (redirect ke Google OAuth).
- `functions/api/auth/callback.js` — `GET /api/auth/callback` (tukar code, upsert akun, set cookie sesi).
- `functions/api/auth/me.js` — `GET /api/auth/me` (cek sesi + kembalikan profil & progress cloud).
- `functions/api/auth/logout.js` — `POST /api/auth/logout` (hapus sesi & cookie).
- `functions/api/progres.js` — `POST /api/progres` (merge & simpan progress ke D1).
- `alat/skema-analitik.sql` — Tambahkan DDL tabel `akun`, `sesi_akun`, `progres_akun`.
- `js/akun.js` — Client sinkronisasi, smart merge sisi klien, auto-sync debounced, dan controller UI.
- `js/stage.js`, `js/inti.js`, `js/tampil.js`, `index.html` — Hook `tulis()`, trigger sync saat finish/endless, dan UI strip akun + panel pengaturan.
- `alat/uji-akun.mjs` — Unit test otomatis untuk sanitasi, smart merge, dan auth helper.

# Buron Polisi Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Melanggar aturan di stage biasa membuat pemain dikejar polisi; lolos dapat bonus, tertangkap gagal.

**Architecture:** Aturan (pemicu, jarak, lolos, tertangkap, titik jaga) ada di `js/polisi.js` sebagai fungsi yang bisa diuji di Node. `js/inti.js` memanggilnya dari loop. Mobil, petugas, sirene, strobo, dan bar memakai yang sudah ada dari tol, dengan tulisan berbeda.

**Tech Stack:** JavaScript biasa tanpa build, Three.js r128.

**Spec:** `docs/design/kombo-dan-polisi-design.md` (bagian 4)

## Global Constraints

- Mulai 50; beda kecepatan x1,2/detik; boost +3/detik; nyelip +6; nabrak -12; 4 detik pertama tidak bisa tertangkap.
- Kecepatan polisi CUPU 84%, UMUME 92%, DARJO NYEL 100% dari kecepatan yang bisa dicapai pemain di titik itu tanpa boost.
- Lolos: bar penuh 3 detik, atau sampai di coffeeshop, atau pindah stage Endless. +150 poin (kali tingkat kesulitan) dan mood +10. Jeda 15 detik.
- Tidak berlaku di stage tol, dan kejaran tol tidak berubah.
- HUD tidak tumpang tindih di 390 x 844. Tidak commit, push, atau rilis tanpa izin user.

## Review Focus

- Menunggu palang kereta saat dikejar: jarak beku, tidak tertangkap.
- Mood habis karena nabrak saat dikejar: adegan tangkap diputar, bukan layar "Mood habis" langsung.
- Ditabrak kereta lalu menyeberang saat palang masih turun: hukuman lama saja, tidak dikejar.
- Teguran CUPU saat masih standing di depan polisi: tidak langsung disusul kejaran di frame berikutnya.
- Melanjutkan perjalanan tersimpan dan pindah stage Endless: tidak ada sirene atau bar yang tertinggal.

---

### Task 1: Aturan di `js/polisi.js`

**Files:** Create `js/polisi.js`; Test `alat/uji-polisi.mjs`

**Interfaces (Produces):** `POLISI`, `keadaanPolisi()`, `langgar(S, diff, tol)` -> `"kejar" | "tegur" | "lama" | "dikejar"`, `kecepatanPolisi(mp, diff, tanjakan, banjir)`, `majuKejar(S, dt, vPolisi, beku)` -> `"lolos" | "tangkap" | null`, `catatTabrak(S)` -> bool, `pilihTitikJaga(jarak, hindari, acak)` -> meter atau null.

- [x] Tulis uji untuk semua angka di Global Constraints dan Review Focus 1 dan 4; jalankan `node alat/uji-polisi.mjs`, harus gagal.
- [x] Tulis `js/polisi.js`, jalankan lagi, harus lolos.

### Task 2: Sambungkan ke permainan

**Files:** Modify `js/inti.js`, `js/dunia.js`, `js/tampil.js`

- [x] Pemicu: lampu merah, palang kereta, 3 nabrak dalam 15 detik, standing dan tanpa helm di dekat polisi jaga.
- [x] Kejaran kota terpisah dari kejaran tol; lolos, tertangkap, parkir, dan pindah stage Endless.
- [x] Polisi jaga ditaruh sebelum `kemas()`; peringatan 60 m sebelumnya.

### Task 3: Tampilan dan suara

**Files:** Modify `js/koridor2.js`, `js/tampil.js`, `js/ucapan.js`, `index.html`, `NASKAH-SUARA.md`, `README.md`

- [x] Mobil "SATLANTAS SIDOARJO", label bar dan teriakan "POLISI", disiapkan di `panaskan()`.
- [x] J02, J04, J06 diunduh juga di kota. Omongan baru J12-J16 masuk naskah, tampil sebagai teks dulu.

### Task 4: Uji menyeluruh

- [x] Tiap pemicu, lolos, tertangkap, dan semua Review Focus dicoba di game.
- [x] Bot 13 stage x 3 kesulitan tanpa error, dibanding v61.
- [x] Screenshot 390 x 844, HP mendatar, dan laptop. Shader tidak bertambah saat polisi muncul.

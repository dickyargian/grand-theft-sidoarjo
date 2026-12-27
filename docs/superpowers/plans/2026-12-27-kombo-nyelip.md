# Kombo Nyelip Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Nyelip beruntun jadi berharga, boost harus dicari, dan skor terbaik tersimpan.

**Architecture:** Aturan kombo, poin, dan rekor ada di file baru `js/kombo.js` sebagai fungsi kecil yang bisa diuji di Node. `js/inti.js` memanggilnya dari loop permainan, `js/tampil.js` hanya menampilkan.

**Tech Stack:** JavaScript biasa tanpa build, Three.js r128, `localStorage`.

**Spec:** `docs/design/kombo-dan-polisi-design.md` (bagian 3)

## Global Constraints

- Jendela kombo 4 detik, pengali maksimal x5, poin dasar 20, MEPET +10 (sela < 0,2 m), boost +10.
- Boost awal 50, tanpa isi otomatis; nyelip +25, es teh +20, standing +5 tiap 0,7 detik.
- Rekor per stage dan per tingkat kesulitan. Semua motor dan outfit tetap gratis.
- Kunci simpanan memakai awalan `gts.` supaya ikut Kode Save.
- HUD tidak tumpang tindih di 390 x 844.
- Tidak commit, push, atau rilis tanpa izin user.

## Review Focus

- Perjalanan tersimpan versi lama tanpa `poinNyelip`: poin lama tetap dihitung `nyelip * 20`.
- `gts.rekor` rusak atau kosong: game tetap jalan, rekor dianggap belum ada.
- Pindah stage di Endless: kombo, boost, dan poin tidak hilang.
- Keluar dari Endless lewat menu jeda: jarak dan poin tetap tercatat, tidak dobel.
- Menunggu lampu merah atau kereta: hitungan kombo tidak berjalan.

---

### Task 1: Aturan kombo, poin, dan rekor

**Files:** Create `js/kombo.js`, Test `alat/uji-kombo.mjs`

**Interfaces (Produces):**
- `KOMBO = { JENDELA:4, MAKS:5 }`
- `keadaanKombo() -> { kombo, komboT, komboMaks, komboPoin, komboMepet, komboHangus, poinNyelip }`
- `tambahKombo(S, sela) -> number` poin nyelip ini
- `hangusKombo(S)`, `majuKombo(S, dt, beku)`
- `poinAksi(S) -> number` = poinNyelip + wheeliePoin + bonusKhas
- `bacaRekor() -> object`, `rekorStage(diff, lv)`, `rekorEndless(diff)`
- `catatRekorStage(diff, lv, poin, kombo, motor) -> boolean`, `catatRekorEndless(diff, m) -> boolean`

- [x] Tulis uji: x1 sampai x5 lalu tertahan, bonus MEPET dan boost, waktu habis, beku, hangus, rekor naik/tidak turun, kombo terpanjang disimpan terpisah dari poin terbaik, simpanan rusak.
- [x] Jalankan `node alat/uji-kombo.mjs`, harus gagal karena file belum ada.
- [x] Tulis `js/kombo.js`, jalankan lagi, harus lolos.

### Task 2: Sambungkan ke permainan

**Files:** Modify `js/inti.js`, `js/tampil.js`, `index.html`

- [x] `baru()`: boost 50 dan `...keadaanKombo()`.
- [x] `maju()`: hapus isi boost otomatis, panggil `majuKombo` dengan `beku = tungguLampuAtauKereta()`.
- [x] Nyelip memanggil `tambahKombo`; semua tabrakan kendaraan, terop, pisang, dan kereta memanggil `hangusKombo`.
- [x] Simpan dan muat `poinNyelip`, `komboMaks`.
- [x] Endless: bawa kombo dan boost saat pindah stage; `tutupEndless()` mencatat jarak dan poin sekali saja, dipanggil dari `selesai` dan dari keluar lewat menu jeda.

### Task 3: Tampilan

**Files:** Modify `index.html`, `js/tampil.js`, `js/inti.js`

- [x] `#komboBox` di HUD: pengali, poin terakhir, sisa waktu; muncul mulai x2; merah "HANGUS" sebentar saat nabrak.
- [x] Menu: baris rekor sesuai stage, kesulitan, dan mode Endless.
- [x] Finish: `#stRekor` berisi poin, "REKOR BARU!" atau rekor lama, dan kombo terpanjang.

### Task 4: Penamaan stage

**Files:** Modify `js/stage.js`, `js/inti.js`, `js/tampil.js`

- [x] `JUMLAH_STAGE` = stage tanpa `special` (12). "COMING SOON" (dulu "TAMAT 12 STAGE") hanya setelah stage 12, tombol lanjutnya menuju Stage Spesial. Stage tol ditulis "Stage Spesial" di HUD, menu, dan poster.

### Task 5: Uji di browser

- [x] Bot 13 stage x 3 kesulitan tanpa error; peluang tamat stage tol dibanding v60.
- [x] Tiap butir Review Focus dicoba di game.
- [x] Screenshot 390 x 844 dan laptop: HUD saat kombo, menu, finish.

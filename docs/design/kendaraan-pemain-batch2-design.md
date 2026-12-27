# Grand Theft Sidoarjo — Desain 9 Kendaraan Pemain Baru (Batch Sidoarjo & Meme)

Status: approved
Date: 2026-12-27
Workspace: D:\Game Sidoarjo

## 1. Tujuan & Kriteria Penerimaan (AC)
- **AC-001 (Tambahan Non-Destruktif):** Seluruh 9 kendaraan baru ditambahkan ke `MOTOR_PEMAIN` (`js/inti.js`), `DAFTAR_MOTOR_PEMAIN` (`js/glb.js`), `POSE_MOTOR` (`js/karakter.js`), dan `PROFIL_SUARA`/`SERAK` (`js/suara.js`) tanpa menghapus atau merusak 14 kendaraan pemain yang sudah ada (total menjadi **23 pilihan kendaraan**).
- **AC-002 (Akurasi Visual Berbasis Referensi Nyata + Sketchfab):** Setiap model `.glb` menggunakan base mesh 3D realistis dari Sketchfab (atau kitbash dari base mesh Sketchfab asli + part mekanis presisi di Blender), diedit mengikuti papan foto referensi asli Sidoarjo, menghadap `-Z` Three.js, roda/kuku menapak tanah `Y = 0`, dan mendukung ganti cat `cat_` di showroom *Gayane*.
- **AC-003 (Bobot Ringan untuk WebGL HP):** Semua file `.glb` dioptimasi lewat pipeline Blender (`WELD` + `DECIMATE`, tekstur ≤ 1024 px JPEG) dan `alat/ringan.mjs` dengan target **~0,8–2,5 MB** per kendaraan, dimuat *lazy on-demand* oleh `muatSatuMotorPemain()`.
- **AC-004 (Gate Approval Render 4 Sudut + Grid 0,1 m):** Sebelum integrasi ke kode game, setiap model dirender 4 sudut (depan, samping, belakang, 3/4) + overlay grid 0,1 m (`blender/measure_player_bikes.py`) untuk persetujuan visual user dan pembacaan koordinat `POSE_MOTOR` (`seatY`, `seatZ`, `grip`, `foot`, `footIdle`, `leanIdle`, `leanRide`).
- **AC-005 (Animasi Kaki Lari Real-Time `CB Celeng`):** Ke-4 kaki babi hutan pada `cb_celeng.glb` dipisahkan sebagai sub-mesh berpivot di sendi bahu/pinggul (`celeng_leg_fl`, `celeng_leg_fr`, `celeng_leg_rl`, `celeng_leg_rr`), dikecualikan dari static merge `satukan()` di `js/glb.js`, dan dianimasikan dengan siklus lari *gallop* + pantulan badan sinkron kecepatan `v` di `js/karakter.js`.
- **AC-006 (Audio Realistis & Sesuai Karakter):**
  - Kendaraan **standar** (`beat`, `vario150`, `c70`) bersuara knalpot **halus / sopan** (`backfire: 0`).
  - Kendaraan **modif** (`herex`, `vario_mod`, `aerox_mod`) bersuara **ngebrong / racing** dengan letupan *backfire*/*pop-bang* sesuai karakter masing-masing.
  - **Sepeda Listrik (`selis`)** bersuara motor listrik hening (*nginggg*) + file audio klakson elektronik `klakson_selis.mp3`.
  - **Viar Karya (`viar`)** bersuara mesin niaga 150cc OHV 5-gigi berat bertenaga.
  - **CB Celeng (`cb_celeng`)** memakai file audio lokal ringan (< 40 KB) `celeng_derap.mp3` (derap kaki babi hutan lari, `playbackRate` dinamis ikut kecepatan `v`) dan `celeng_oink.mp3` (suara babi hutan saat klakson & geber/boost), dengan fallback Web Audio API aman bila gagal muat.
- **AC-007 (Kompatibilitas Penuh & Cache Busting):** Kompatibel dengan Pemuda & Pemudi, seluruh 64 outfit 3D modular, showroom 360° **Gayane**, **Mode Foto** (9 pose berdiri di samping kendaraan), mode POV, serta menaikkan query `?v=` di `index.html` dan `CACHE_NAME` di `sw.js`.
- **AC-008 (Verifikasi Empiris):** Lolos `node --check` pada seluruh modul JS, 0 console error di browser (`http://localhost:8765/`), dan lolos verifikasi screenshot visual showroom + Mode Foto + gameplay.

---

## 2. Katalog 9 Kendaraan Baru, Statistik & Audio

| ID | Nama di Game | Base 3D & Modif Blender | Statistik (`topSpeed / aksel / rem / handling / tanjak`) | Profil Audio & Klakson |
|---|---|---|---|---|
| `herex` | **Honda CB/GL Herex** | Base CB/motor klasik Sketchfab → tangki *candy* `cat_`, jok papan rata, lampu bulat Daymaker LED, shock tabung emas, knalpot Herex chrome miring, pelat `W` | `18.8 / 10.2 / 22 / 4.6 / 14` (kencang brutal, tarikan jambak) | `herex_blayer` 5-gigi *mbrebet* padat + `backfire: 0.78` |
| `beat` | **Honda BeAT eSP** | `beat honda motor` (`@mawasetiawan1`) → hapus balok kayu scan, rapikan roda & bodi doff `cat_`, optimasi ~30k tris | `14.8 / 7.8 / 30 / 6.0 / 21` (paling gesit selap-selip) | `matic_beat` 110cc eSP super halus, `backfire: 0.0` |
| `vario150` | **Honda Vario 150** | `Honda Vario 150 0` (`@idnafaakn`) → cat standar elegan `cat_`, optimasi ~32k tris | `15.8 / 8.0 / 29 / 5.5 / 19` (seimbang & halus harian) | `matic_std` 150cc eSP bulat halus, `backfire: 0.0` |
| `vario_mod` | **Vario 150 Proper** | `Honda Vario Modification` (`@idnafaakn`) → velg jari-jari cacing krom, ban tipis, lampu Biled alis menyala, shock tabung kuning, leher knalpot titanium, pelat `W` | `17.6 / 9.2 / 26 / 5.1 / 16` (kencang & lincah gaya proper) | `matic_race` knalpot bobokan *mberr* ngebass + `backfire: 0.45` |
| `aerox_mod` | **Aerox 155 Hedon** | `eroxxxaerox.glb` (sudah ada di `Downloads`!) → velg emas, shock USD depan + tabung belakang emas, lampu Biled Devil Eye, knalpot racing, pelat `W` | `18.0 / 9.4 / 26 / 5.0 / 15` (sport matic agresif) | `matic_vva_brong` VVA brong garang + `backfire: 0.58` |
| `c70` | **Honda C70 Pitung** | `Honda Super Cub C70 Custom` (`@drcrazzie`) → cat hijau botol/toska `cat_` + sayap putih, jok hitam, pelat `W` | `13.8 / 6.6 / 26 / 5.7 / 23` (retro santai & lincah) | `bebek_c70` 70cc 3-gigi *put-put* retro halus, `backfire: 0.0` |
| `selis` | **Sepeda Listrik Selis** | `Electric Scooter` (`@rzyas`) → cat pastel/krem `cat_`, **keranjang besi depan isi belanjaan & es kopi**, sandaran jok belakang, pedal kayuh, panjang 1,52 m | `12.2 / 8.4 / 31 / 6.3 / 24` (akselerasi instan, top speed santai, lincah) | Transmisi `listrik` (dengung halus *nginggg*) + `klakson_selis.mp3` (*tiit-tiit*) |
| `viar` | **Viar Karya 150** | Kitbash realistis depan motor batangan Sketchfab + sasis gardan 2 roda belakang asli + per daun + **bak besi terbuka merah logo `VIAR`** + **galon air biru & tabung gas LPG 3 kg melon**, panjang ~2,75 m | `13.4 / 6.4 / 24 / 4.2 / 18` (lebar & stabil, tantang selap-selip!) | `niaga_ohv` 150cc OHV 5-gigi berat rendah (*bluk-bluk*), `backfire: 0.08` |
| `cb_celeng` | **CB Celeng** | Kitbash base **babi hutan (*wild boar*)** Sketchfab (4 kaki terpisah berpivot di sendi bahu/pinggul) + **tangki CB `cat_`, jok papan hitam, stang + spido + headlamp bulat, lampu belakang merah + spakbor + pelat `W`** di punggung | `18.6 / 10.2 / 22 / 4.5 / 13` (**liar & kencang**, seruduk macet!) | Transmisi `celeng`: `celeng_derap.mp3` (gallop dinamis ikut `v`) + `celeng_oink.mp3` (klakson & geber babi!) |

---

## 3. Antisipasi Edge Cases (>= 4 Failure Modes)
1. **Static Merge (`satukan`) Mengunci Kaki `CB Celeng`:** Di `js/glb.js`, fungsi `muatSatuMotorPemain` wajib mengenali flag `cfg.animasiKaki` dan menjaga node/mesh `celeng_leg_fl/fr/rl/rr` (serta `celeng_head` opsional) tetap menjadi child terpisah pada pivot aslinya, bukan digabung ke satu BufferGeometry statis.
2. **Hitbox Lebar `Viar Karya 150`:** Lebar bak Viar (~1,28 m) lebih lebar dari motor biasa (~0,72 m); cek batas geser jalur (`x`) & jarak tabrakan di `js/inti.js` agar tetap adil dan bisa melewati celah antar-mobil tanpa false-hit berlebihan, sekaligus terasa lebih menantang.
3. **Autoplay Policy Browser HP untuk File Audio (`celeng_derap.mp3`, `celeng_oink.mp3`, `klakson_selis.mp3`):** Semua file audio dimuat lewat `AudioContext.decodeAudioData()` (Web Audio API yang sudah ter-unlock saat tombol `GAS!` ditekan) dengan cache buffer & fallback sintetis sehingga tetap jalan mulus di Safari iOS maupun Android Chrome.
4. **Orientasi & Posisi Berdiri Mode Foto:** Untuk kendaraan panjang (`viar`) dan mungil (`selis`) serta `cb_celeng`, posisi berdiri karakter di samping kendaraan pada **Mode Foto** (`js/tampil.js`) dicek agar tidak menembus bak Viar atau moncong celeng.
5. **Poligon Tinggi Model Sketchfab (hingga 1,29M faces pada Vario Modif):** Wajib `JOIN` + `WELD` (`0.0005`) sebelum `DECIMATE` agar permukaan fairing tidak robek/berlubang, lalu verifikasi visual di render 4 sudut sebelum diekspor final.

---

## 4. Rencana Eksekusi Bertahap (Setelah Spec Disetujui)
1. **Tahap A — Pengumpulan Aset Base & Audio:**
   - User mengunduh base `.glb` gratis pilihan dari Sketchfab ke `C:\Users\dicky\Downloads` (`eroxxxaerox.glb` & `yamaha_rx-king.glb` sudah ada di sana!).
   - Agent menyiapkan file audio ringan (`celeng_oink.mp3`, `celeng_derap.mp3`, `klakson_selis.mp3`) di `aset/suara/` + update `aset/suara/CREDITS.md`.
2. **Tahap B — Modif, Kitbash & Optimasi di Blender + Gate ACC 4 Sudut:**
   - Proses per-batch di Blender, hasilkan `.glb` ringan di `aset/model/sketchfab/` + render 4 sudut + grid 0,1 m.
   - Tunjukkan lembar render 4 sudut ke user → revisi bila ada yang kurang mirip sebelum masuk kode game.
3. **Tahap C — Integrasi Game (`glb.js`, `karakter.js`, `suara.js`, `inti.js`, `tampil.js`, `index.html`, `sw.js`):**
   - Pasang 9 kendaraan baru, kalibrasi `POSE_MOTOR`, animasi 4 kaki `CB Celeng`, audio knalpot/listrik/babi, dan bump versi cache.
4. **Tahap D — Verifikasi Live WebGL & Commit/Push:**
   - `node --check`, uji langsung di `http://localhost:8765/` (showroom 360° **Gayane**, **Mode Foto**, gameplay), tunjukkan screenshot, lalu commit & push ke GitHub/Cloudflare Pages.

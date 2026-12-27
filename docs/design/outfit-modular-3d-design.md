# Grand Theft Sidoarjo — Desain Sistem Outfit 3D Modular (Kalcer & Wibu Cosplayer)

Status: approved
Date: 2026-12-27
Workspace: D:\Game Sidoarjo

## 1. Tujuan & Kriteria Penerimaan (AC)
- **AC-001**: Seluruh aset outfit 3D modular (Atasan/Outer, Celana/Bawahan, Tas/Prop Punggung, Helm & Topi) dibuat melalui skrip Blender headless (`blender/build_outfits.py`) dan diekspor ke `aset/model/outfit/*.glb` + `aset/model/outfit/manifest_outfit.json`.
- **AC-002**: Setiap `.glb` ringan untuk WebGL mobile (< 120 KB per item, target rata-rata 10–60 KB, ~150–1.800 tris), berorientasi glTF Y-up (`Blender +Y = -Z Three.js` depan, `Blender -Y = +Z Three.js` belakang/punggung, `Blender +Z = +Y Three.js` atas).
- **AC-003**: Semua item dimuat secara *lazy on-demand* di `js/glb.js` agar loading awal game tidak melambat, lalu menempel presisi pada tulang rig IK `js/karakter.js` (`torso`, `pinggul`, `muka`, dan segmen kaki/lengan IK).
- **AC-004**: Kompatibel dengan Pemuda & Pemudi, semua 14 kendaraan (termasuk sepeda gowes dan mode lari/lari ninja), pose foto finish, pose ditangkap polisi, dan mode POV tanpa clipping parah atau error konsol.
- **AC-005**: Semua item gratis & langsung terbuka di modal Garasi (`index.html`, `js/inti.js`, `js/tampil.js`) dengan 4 slot mix-and-match + tombol Preset Set cepat, tersimpan di `localStorage`.
- **AC-006**: Verifikasi visual dilakukan melalui contact-sheet render Blender dan pratinjau langsung di browser (`http://localhost:8765/`) dengan `0` JS errors.

## 2. Katalog Modular (46+ Item)
- **Atasan / Outer (13)**: `default` (Kalcer Windbreaker), `coach_skena`, `varsity_retro`, `work_denim`, `gorp_vest`, `tracktop_90`, `hoodie_boxy`, `haori_slayer`, `haori_api`, `jubah_shinobi`, `jubah_scout`, `seragam_jp`, `techwear_wibu`.
- **Celana / Bawahan (10)**: `default` (Kargo Pendek), `baggy_jeans`, `cargo_panjang`, `parachute`, `work_chino`, `trackpants`, `hakama`, `rok_plisket`, `tech_jogger`, `celana_shinobi`.
- **Tas & Prop Punggung (11)**: `default` (Sling Kalcer), `kosong` (Tanpa Tas), `totebag_skena`, `messenger_boxy`, `daypack_gorp`, `skate_back`, `itabag_wibu`, `katana_single`, `katana_dual`, `randoseru`, `syal_hero`.
- **Helm & Topi (14)**:
  - Helm (7): `bogo`, `halfface`, `fullface`, `cakil_retro`, `aero`, `helm_neko`, `helm_oni`.
  - Topi / Headgear (7): `cap_kalcer`, `bucket_hat`, `beanie_skena`, `topi_jerami`, `headband_shinobi`, `bando_neko`, `headset_cyber`.

## 3. Antisipasi Edge Cases
1. **Perbedaan proporsi Pemuda (`s = 1.06`) vs Pemudi (`s = 0.93`)**: Outer & tas diskalakan di sumbu X mengikuti `s` agar pas di bahu tanpa melayang atau menembus badan.
2. **Race condition saat ganti outfit sebelum `.glb` selesai diunduh**: `muatOutfitGLB(slot, id)` mengembalikan Promise yang di-cache; begitu selesai, `gantiPemain()` dipanggil ulang secara aman hanya jika item tersebut masih aktif dipilih.
3. **Mode POV (First-Person) & Outline (`beriOutline`)**: `muka` & `torso` tetap mengikuti mekanisme `beriOutline` serta shader rim-light `gaya()` secara opt-in atau preserving material PBR glTF agar warna & detail emblem/pin/visor tetap tajam.
4. **Celana panjang vs pendek saat gowes / lari ninja**: Bagian betis & paha di `karakter.js` dikendalikan oleh IK `arahkan()` yang sama, sedangkan komponen `.glb` pinggul (`pinggul`) mengikuti rotasi/posisi `pinggul` tanpa menghalangi tekukan lutut.

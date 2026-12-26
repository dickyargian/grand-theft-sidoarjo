# Grand Theft Sidoarjo — Aturan Proyek

## Standar Wajib Menambah Motor Pemain Baru
Setiap kali menambahkan atau mengganti model 3D motor pemain (`.glb` di `aset/model/sketchfab/`):
1. **Verifikasi Orientasi & Optimasi di Blender**: Pastikan motor menghadap depan (`-Z` di Three.js), bodi solid (gunakan `WELD` sebelum `DECIMATE` jika poligon tinggi), dan ukuran file ringan (< 6 MB).
2. **Pengukuran Grid 0,1 m di Blender**: Render tampak samping dan belakang dengan grid (`blender/measure_player_bikes.py`) untuk membaca koordinat akurat jok, grip stang kiri/kanan, dan footpeg/dek.
3. **Kalibrasi Rig IK Per-Motor (`js/karakter.js`)**: Tambahkan entri khusus di `POSE_MOTOR` (`seatY`, `seatZ`, `handL`, `handR`, `foot`, `footIdle`, `leanIdle`, `leanRide`) agar pengendara duduk rata di jok, kedua tangan memegang grip stang dengan natural, dan kaki pas di pijakan/aspal (dilarang memakai satu posisi pukul rata).
4. **Profil Suara Knalpot Per-Motor (`js/suara.js`)**: Tambahkan entri khusus di `PROFIL_SUARA` (karakter transmisi CVT vs gigi manual, formant knalpot, overdrive/bass, dan letupan *backfire* jika knalpot racing).
5. **Verifikasi Visual di Browser**: Cek tampilan menu dan saat melaju di `http://localhost:8765/` sebelum selesai.

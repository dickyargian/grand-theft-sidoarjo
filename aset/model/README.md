# Folder Model 3D (`.glb` / `.gltf`) — Grand Theft Sidoarjo

Taruh file `.glb` kendaraan di folder ini lalu daftarkan di `manifest.json`.
Kalau file belum ada atau `manifest.json` kosong (`{}`), game otomatis memakai model bawaan dari `js/model.js` tanpa error.

## Contoh `manifest.json`
```json
{
  "motor": { "file": "aerox.glb", "panjang": 1.9, "putarY": 180, "pelat": true, "pelatY": 0.48, "pelatZ": 0.04, "pelatW": 0.26 },
  "mobil": { "file": "avanza.glb", "panjang": 4.2, "putarY": 180, "pelat": true, "pelatY": 0.72, "pelatZ": 0.05 },
  "bus": { "file": "trans_jatim.glb", "panjang": 8.8, "putarY": 180, "pelatKuning": true, "pelatY": 0.84, "pelatZ": 0.05 },
  "truk": { "file": "canter.glb", "panjang": 5.9, "putarY": 180, "pelatKuning": true, "pelatY": 0.52 },
  "pickup": { "file": "granmax.glb", "panjang": 4.2, "putarY": 180, "pelatY": 0.62 },
  "angkot": { "file": "angkot.glb", "panjang": 3.95, "putarY": 180, "pelatKuning": true, "pelatY": 0.48 },
  "ontel": { "file": "ontel.glb", "panjang": 1.8, "putarY": 180, "pelat": false }
}
```

## Ketentuan Cepat
- **Format**: `.glb` (disarankan di bawah **2–5 MB** per model, `< 15k tris` untuk NPC agar lancar di HP).
- **Arah depan**: game menganggap arah maju adalah `-Z`. Jika model menghadap `+Z`, isi `"putarY": 180`.
- **Sumber gratis & legal**: Sketchfab (filter *Downloadable + Free*), Poly Pizza, Kenney, Quaternius.
- **Kata kunci pencarian bagus di Sketchfab**:
  - Motor matic / drag: `yamaha aerox`, `honda vario`, `indonesian scooter`
  - Mobil MPV: `toyota avanza`, `daihatsu xenia`, `indonesia mpv`
  - Bus: `bus indonesia`, `trans jatim`, `jetbus low poly`
  - Truk: `mitsubishi canter`, `truk oleng`, `indonesian truck`
  - Pickup: `suzuki carry pickup`, `daihatsu gran max`
  - Angkot: `angkot indonesia`, `microbus`
  - Ontel: `vintage bicycle`, `sepeda ontel`

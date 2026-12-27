# Grand Theft Sidoarjo 🏍️☕

**Live Demo (Cloudflare Pages — Unlimited Bandwidth & CDN Indonesia):** [https://grand-theft-sidoarjo.pages.dev/](https://grand-theft-sidoarjo.pages.dev/)

---

## 🎮 Ini Game Apa?

**Grand Theft Sidoarjo** adalah game web **3D third-person riding & arcade adventure** berbasis **Three.js (r128)** tanpa build step (pure HTML/CSS/JS) yang bisa langsung dimainkan di **browser Laptop maupun HP**.

Pemain berangkat dari rumah di **Kahuripan, Sidoarjo** menuju deretan **coffeeshop lokal Sidoarjo** melewati 12 stage rute yang terinspirasi peta dan jalanan asli Sidoarjo. Gaya visualnya memadukan estetika low-poly cerah (*Warung Life Simulator vibe*) dengan model 3D kendaraan Indonesia yang realistis dari Sketchfab.

### Mekanik Inti
- **Nyelip & Bertahan**: Hindari kemacetan, angkot, truk, lubang berpisang, terop hajatan di tengah jalan, perlintasan kereta api aktif, hingga **Pajero/Fortuner Ugal ("Cumi Darat")** yang menyalip dari belakang sambil ngedim lampu jauh dan bunyikan klakson strobo.
- **Jaga 3 Bar**: **MOOD** (jangan sampai kesal/nabrak), **OUTFIT** (jangan sampai kotor kecipratan banjir/genangan), dan **BOOST** (terisi saat nyelip mulus & ambil item).
- **Cuaca & Waktu Dinamis**: Cuaca berubah otomatis tiap 800 m (Terang, Gerimis, Hujan Banjir, hingga Salju anomali) lintas waktu Pagi, Siang, Sore, dan Malam.
- **Finish ala Strava Story**: Saat sampai coffeeshop, karakter turun berdiri berfoto di samping motornya dengan latar coffeeshop, lengkap dengan statistik rute, elevasi, dan tombol unduh poster **9:16 PNG**.

---

## ✅ Progress yang Sudah Dikerjakan

### 1. Dunia 3D, Rute & 12 Stage Sidoarjo
- **12 Stage Berurutan** (`js/stage.js`) dari Kahuripan hingga berbagai coffeeshop & kawasan ikonik Sidoarjo dengan kontur jalan berbelok, tanjakan/turunan, lampu merah, dan gedung/lingkungan padat.
- **Landmark & Rintangan Khas Sidoarjo** (`js/landmark.js`, `js/prop.js`, `js/koridor.js`, `js/koridor2.js`):
  - GOR Delta, Pabrik Gula, Intako Tanggulangin, Pesawat Juanda, ruko & warung khas pinggir jalan.
  - **Perlintasan Kereta Api Realistis** dengan palang buka-tutup, koridor rel 24 m bebas bangunan, dan kereta KAI CC206 melintas.
  - **Terop Hajatan** di tengah jalan, **Lubang Pohon Pisang**, **Pak Ogah**, **Gerobak Bakso**, serta item pickup (Es Teh, Kopi, dll.) yang menghilang dengan efek **3D sparkle burst** saat diambil.
- **Cuaca & Tantangan Lingkungan** (`js/dunia.js`, `js/alam.js`):
  - Pagi, Siang, Sore, Malam (lampu kendaraan & jalan menyala saat malam).
  - **Hujan Banjir**: Genangan penuh aspal, cipratan kanan-kiri jika terlalu ngebut, pelambatan motor, serta jebakan banjir dalam yang bikin motor mogok + animasi & celetukan *"cok cok banjir teross"*.
  - **Anomali Salju**: Gundukan salju tebal yang bikin mogok + celetukan *"loh cok kok mudun salju??!"*.

### 2. Kendaraan Pemain, Pose IK & NPC
- **Koleksi Kendaraan Pemain** (`js/inti.js`, `js/model.js`, `aset/model/sketchfab/`):
  - **Lari Kaki**: tanpa kendaraan. Saat BOOST berubah jadi lari ninja (tangan lurus ke belakang, kaki berapi); tombol STAND menjadi LOMPAT.
  - Motor matic & sport standar/modif (Vario, Aerox 155 Standar & Sport, NMAX 155, PCX 160, Supra, RX-King, Vario Drag Modif, F1Z-R 2-Tak, Vespa 2-Tak, Vespa Sprint Standar & Modif).
  - **5 Sepeda Roadbike Gowes** (Trek Madone, Canyon Ultimate, Vintage Bike, Cannondale SuperSix, S-Works Venge) dan **MTB Mongoose Tyax**, lengkap dengan **animasi mengayuh (gowes)**.
  - Setiap kendaraan punya **4 bar spesifikasi** (*Top Speed*, *Akselerasi*, *Pengereman*, *Handling*) dan **kalibrasi pose IK per kendaraan** (`POSE_MOTOR` di `js/karakter.js`) agar posisi duduk jok, tangan di grip stang, dan kaki pas.
  - Kustomisasi **Garasi**: Nama tokoh, Pemuda/Pemudi, Outfit Jaket, 4 Helm Kalcer, dan 6 Warna Cat.
- **Kendaraan NPC Indonesia**: Innova Reborn, Alphard 2025, Honda HR-V, Honda CR-V, Truk Brimob Water Cannon, Toyota Dyna, Hino 300, Angkot, dan lainnya.
- **Mobil Ugal-Ugalan (Pajero & Fortuner "Cumi Darat")**:
  - Menyalip dari belakang dengan AI anti-tembus kendaraan NPC lain.
  - Asap knalpot hitam pekat khas diesel + sorot lampu dim lurus rata aspal (`SOROT_DIM_WRAP`) yang berkedip makin cepat saat mendekat + spion peringatan.

### 3. Audio Mesin & Efek Realistis (`js/suara.js`)
- Sintesis knalpot **4-state Fourier `PeriodicWave`** (idle, gas panjang, tutup gas, dan **Geber/Blayer** berulang dengan tombol `G` / `🔥 GEBER`) untuk profil CVT matic, 2-tak, knalpot racing, serta suara sepeda gowes yang halus tanpa looping mengganggu.
- Suara **Doppler Turbo-Diesel** saat mobil ugal melintas + **klakson strobo/patwal asli** (`aset/suara/klakson_ugal.mp3`).

### 4. Gameplay, UI/UX Desktop & Mobile, Save System & Deploy
- **3 Tingkat Kesulitan**: `CUPU`, `UMUME` (sudah di-rebalance agar nyaman), dan `DARJO NYEL`, plus **Mode Endless** & pilihan **Grafis Normal / Ringan**.
- **Kombo Nyelip & Rekor** (`js/kombo.js`): nyelip lagi dalam 4 detik menaikkan pengali poin sampai x5, nabrak menghanguskan. Rekor tersimpan per stage & tingkat kesulitan (`gts.rekor`). Uji aturan: `node alat/uji-kombo.mjs`.
- **Buron Polisi** (`js/polisi.js`): nerobos lampu merah atau palang kereta, nabrak terus, standing atau tidak pakai helm di depan polisi jaga membuatmu dikejar. Lolos dapat +150 poin, tertangkap gagal. Uji aturan: `node alat/uji-polisi.mjs`.
- **Gaya Boost** (`js/gayaboost.js`): pose saat boost, dipilih di Gayane. 8 untuk motor (Superman, Surfing, Aura Farming, ...), 6 untuk gowes, 7 untuk lari, plus Normal dan Acak. Hanya tampilan. Uji daftar dan pilihan: `node alat/uji-gaya.mjs`.
- **Boost & Freestyle**: boost tidak terisi sendiri, isinya dari nyelip, standing, dan es teh. `↑ / W` atau tombol `⚡ BOOST` (+38% kecepatan) dengan efek api & asap knalpot (motor) atau percikan api ban belakang (sepeda); `Shift` / `🏍️ STAND` untuk Wheelie.
- **Menu Utama Ringkas + Pop-up Modal Terpadu**: Tab *Garasi*, *Pengaturan*, dan *Kontrol*.
- **HUD Mobile Portrait Rapi (0 Overlap)**:
  - Baris 1: Bar status kiri & timer/pause kanan.
  - Baris 2: Route Tracker penuh + nama wilayah.
  - Baris 3: Mini-map HP (motor) / **Garmin Cyclocomp** (sepeda gowes) **tembus pandang**.
  - **Kontrol HP 3 Zona Sentuh**: Tahan kiri layar (belok kiri), **tengah layar (REM)**, kanan layar (belok kanan), ditambah 4 tombol rapi di bawah (`⚡ BOOST`, `🔥 GEBER`, `🏍️ STAND`, `📣 TIN!`).
- **Auto-Save & Kode Save**: Progres stage, bintang, poin, dan sesi terakhir otomatis tersimpan di `localStorage` (`gts.sesi`, `gts.bintang`), plus fitur **Salin / Muat Kode Save** untuk pindah perangkat.
- **Deploy Otomatis di Cloudflare Pages**: Bundel sudah dirampingkan (< 100 MB) dengan lazy-loading GLB dan konfigurasi cache `_headers`.

---

## 💻 Petunjuk Lanjut Mengerjakan di Mac

### 1. Prasyarat di Mac
Pastikan tool berikut sudah terpasang di Terminal Mac:
- **Git** (`git --version`)
- **Python 3** (`python3 --version`) — untuk menjalankan local web server cepat.
- **Node.js** (`node --version`) — untuk cek sintaks JS (`node --check`) sebelum push.
- *(Opsional)* **Blender** — hanya jika ingin menambah/optimasi file 3D `.glb` baru (lihat aturan di [`GEMINI.md`](./GEMINI.md)).

### 2. Clone Repository
Buka Terminal di Mac, lalu jalankan:
```bash
git clone https://github.com/dickyargian/grand-theft-sidoarjo.git
cd grand-theft-sidoarjo
```

### 3. Atur Git Author
Agar semua commit tercatat atas nama yang sama di setiap laptop, jalankan perintah ini **sekali saja** di dalam folder proyek di Mac:
```bash
git config user.name "dickyargian"
git config user.email "dickyargian8@gmail.com"
```

### 4. Menjalankan Game Secara Lokal di Mac
Game ini tidak perlu `npm install` atau build tools. Cukup jalankan server statis:
```bash
python3 -m http.server 8765
```
Lalu buka browser (Chrome / Safari) di:
```text
http://localhost:8765/
```
> **Tips uji tampilan HP di Mac:** Buka Chrome DevTools (`Cmd + Option + I`) → aktifkan Device Toolbar (`Cmd + Shift + M`) → pilih **iPhone 14 Pro (`390×844`)**.

### 5. Alur Edit, Cek Error, dan Deploy ke Cloudflare Pages
Setiap kali selesai mengedit kode di Mac:
1. **Cek sintaks seluruh file JS** agar tidak ada error saat live:
   ```bash
   for f in js/*.js; do node --check "$f" || exit 1; done && echo "ALL JS OK"
   ```
2. **Naikkan versi cache-busting** (`?v=37` → `?v=38`, dst.) di bagian bawah `index.html` supaya browser HP/Safari langsung mengambil file JS terbaru.
3. **Commit & Push ke `main`**:
   ```bash
   git add -A
   git commit -m "feat: deskripsi perubahan singkat"
   git push origin main
   ```
4. Tunggu sekitar **15–25 detik**, Cloudflare Pages akan otomatis memperbarui [https://grand-theft-sidoarjo.pages.dev/](https://grand-theft-sidoarjo.pages.dev/).

---

## 🗂️ Struktur Folder & File Penting

```text
grand-theft-sidoarjo/
├── index.html          # UI utama, CSS desktop & mobile HUD, modal Garasi/Pengaturan/Kontrol
├── vercel.json         # Konfigurasi routing & header cache Vercel
├── GEMINI.md           # Standar wajib penambahan motor 3D baru (Blender, Rig IK, Suara)
├── aset/
│   ├── model/sketchfab/# Model 3D .glb kendaraan pemain & NPC (sudah dioptimasi)
│   └── suara/          # Efek suara eksternal (klakson_ugal.mp3, dll.)
└── js/
    ├── stage.js        # Definisi 12 stage rute Sidoarjo & balancing tingkat kesulitan (DIFF_LIST)
    ├── inti.js         # State utama, spesifikasi motor, fisika gerak, input keyboard & 3-zona HP
    ├── tampil.js       # Loop render utama, HUD, mini-map, sorot lampu dim, modal & Strava finish
    ├── dunia.js        # Manajemen scene Three.js, pencahayaan waktu, cuaca & langit
    ├── jalan.js        # Generasi kurva jalan, elevasi, marka, trotoar, dan banjir/salju
    ├── karakter.js     # Rig karakter Pemuda/Pemudi, kalibrasi pose IK (POSE_MOTOR), animasi gowes
    ├── model.js        # Builder kendaraan, pickup item + sparkle, dan efek boost/asap diesel
    ├── glb.js          # Loader & cache lazy-loading model 3D .glb
    ├── suara.js        # Engine audio Web Audio API 4-state knalpot, gowes, Doppler diesel, klakson
    ├── landmark.js     # Landmark khas Sidoarjo (GOR Delta, Intako, Pabrik Gula, Juanda, KA CC206)
    ├── koridor.js      # Bangunan, ruko, dan properti tepi jalan (bagian 1)
    ├── koridor2.js     # Bangunan, warung, dan keramaian tepi jalan (bagian 2)
    ├── prop.js         # Rintangan (terop hajatan, lubang pisang, palang KA, pak ogah, bakso)
    ├── rambu.js        # Rambu lalu lintas, penunjuk arah tol/kota, dan lampu merah
    ├── alam.js         # Pohon, tanaman, partikel hujan/salju/cipratan
    ├── horizon.js      # Latar belakang cakrawala & siluet kota
    └── mesin.js        # Utilitas helper & penyimpanan progres (localStorage / Kode Save)
```

> **Catatan Folder yang Di-ignore Git (`.gitignore`):** Folder kerja mentah lokal seperti `blender/`, `audio_ref/`, dan `cadangan-*/` tidak ikut di-upload ke GitHub agar repo tetap ringan dan siap deploy di Cloudflare Pages.

---

## 🚀 Ide Pengembangan Lanjutan di Mac
- Tambah variasi NPC motor lokal & ojol di jalanan Sidoarjo.
- Tambah leaderboard skor / waktu tercepat per stage (misal pakai Supabase atau Vercel KV).
- Tambah musik latar santai / toggle BGM saat riding.
- Tambah efek hujan di kaca kamera / mode kamera POV stang (First-Person).

# Grand Theft Sidoarjo — Rancangan Kombo Nyelip & Buron Polisi

Status: disetujui 2026-12-27. Paket 1 dirilis (v61); paket 2 dirilis (v62).
Tanggal: 2026-12-27
Dasar: v60 (commit 9dc3db3)

Tanda **[usulan]** berarti angka atau keputusan dari Claude, belum diminta khusus oleh user.

## 1. Tujuan

Pemain belum punya alasan untuk mengambil risiko atau mengulang stage. Dua hal ditambahkan:

1. **Kombo nyelip + rekor**: nyelip beruntun makin berharga, dan skor terbaik tersimpan.
2. **Buron polisi di semua stage**: melanggar membuat pemain dikejar seperti di stage tol. Lolos dapat bonus, tertangkap berarti gagal.

### Bukan bagian dari pekerjaan ini
- Titipan/misi per stage, tantangan harian, papan skor online, main bareng.
- Mengunci motor atau outfit. Semua tetap gratis.
- Mengubah stage tol. Kejarannya tetap seperti sekarang, kecuali aturan boost dan kombo yang berlaku umum.

### Yang harus dihindari
- Tertangkap karena hal di luar kendali pemain, misalnya palang kereta turun.
- Layar HP jadi penuh sesak.
- Patah-patah saat polisi muncul.

## 2. Pilihan cara membangun

| Pilihan | Untung | Rugi |
|---|---|---|
| **A. Pakai ulang kejaran tol, aturan baru di file `js/polisi.js`** (dipilih, **[usulan]**) | Mobil, petugas, sirene, strobo, bar, dan adegan tangkap sudah ada. Risiko bentrok dengan laptop satunya kecil | Perlu memisahkan bagian yang khusus tol |
| B. Tulis semuanya di `js/inti.js` | Tanpa file baru | File itu sudah hampir 1.100 baris dan sering diubah dari dua laptop |
| C. Polisi sebagai kendaraan yang benar-benar menyetir di jalan | Lebih nyata | Jauh lebih besar, dan perlu AI supaya tidak menembus kendaraan lain |

## 3. Paket 1: Kombo, boost, rekor

### Kombo
- Nyelip mulus memakai syarat yang sudah ada: lewat dengan sela di bawah 0,5 m dan cukup kencang.
- Nyelip berikutnya dalam **4 detik** menaikkan pengali: x1, x2, x3, x4, sampai **x5**.
- Poin satu nyelip = (20 + bonus) x pengali. Bonus +10 kalau sela di bawah 0,2 m ("MEPET!") dan +10 kalau sedang boost. **[usulan]**
- Nabrak kendaraan, terop, pohon pisang, atau kereta: kombo hangus. Lubang dan genangan tidak menghanguskan. **[usulan]**
- Hitungan 4 detik **berhenti** saat pemain menunggu lampu merah atau palang kereta.
- Waktu habis: kombo kembali ke nol, poin yang sudah didapat tetap aman.
- Kombo mulai dari nol saat melanjutkan perjalanan yang tersimpan. Poinnya ikut tersimpan.

### Boost
- Tidak lagi terisi sendiri. Awal perjalanan: 50%. **[usulan]**
- Terisi dari nyelip (+25, seperti sekarang), es teh (+20, seperti sekarang), dan standing (+5 tiap 0,7 detik). **[usulan]**
- Berlaku untuk semua kendaraan, termasuk sepeda dan lari kaki.

### Rekor
- Disimpan per stage dan per tingkat kesulitan: poin terbaik, kombo terpanjang, dan kendaraan yang dipakai.
- Endless menyimpan jarak terjauh per tingkat kesulitan. Poin nyelip, standing, dan bonus selama Endless juga masuk ke total poin (sekarang hilang).
- Ikut terbawa di Kode Save.

### Tampilan
```
HUD (hanya muncul kalau kombo >= x2)       Menu, kotak pilih rute
┌──────────────┐                           Pilih rute           1.250 Poin
│  x3  +60     │                           ‹  Kopi Delta  ›
│  ▓▓▓▓▓░░░    │ <- sisa 4 detik           Rekor 1.840 · Kombo x5 · Vario
└──────────────┘
Finish: baris "REKOR BARU!" atau "Rekor: 1.840", plus kombo terpanjang
```
Kotak kombo tidak boleh menutupi bar, pelacak rute, atau tombol di HP tegak (390 x 844).

### Bug yang ikut dibereskan
- Setelah **stage 12** tampil "COMING SOON" (permintaan user, menggantikan "TAMAT 12 STAGE"), bukan setelah stage tol.
- Stage tol disebut "Stage Spesial", bukan "Stage 13/12".
- Stage tol tetap terbuka sejak awal.

## 4. Paket 2: Buron polisi

### Pemicu
| Pelanggaran | Syarat |
|---|---|
| Nerobos lampu merah | Melewati garis henti saat merah |
| Nerobos palang kereta | Berhasil menyeberang saat palang turun. Kalau tertabrak kereta, hukumannya tetap seperti sekarang |
| Ugal-ugalan | 3 kali nabrak kendaraan dalam 15 detik. Ditabrak mobil ugal tidak dihitung **[usulan]** |
| Standing dekat polisi | Standing dalam jarak 12 m dari polisi yang berjaga |
| Tidak pakai helm | Naik motor memakai topi, lewat dekat polisi yang berjaga. Sepeda dan lari kaki tidak kena **[usulan]** |

- Tiap stage biasa punya **satu polisi berjaga** di pinggir jalan, posisinya acak di 30–70% rute, jauh dari lampu merah, palang, terop, dan flyover. Ada peringatan 60 m sebelumnya. **[usulan]**
- Lewat **pelan (di bawah 25 km/jam)** membuat polisi itu tidak curiga. Jadi pemain bertopi tetap punya jalan keluar. **[usulan]**
- Mode CUPU: pelanggaran pertama di tiap perjalanan hanya peringatan.
- Setelah lolos ada jeda 15 detik. Pelanggaran di masa jeda memakai hukuman lama (mood turun).
- Kalau pelanggaran memicu kejaran, mood tidak ikut dipotong. Kejaran itu hukumannya.
- Tidak berlaku di stage tol.

### Kejaran
- Memakai bar jarak yang sama dengan tol. Mulai dari 50.
- Kecepatan polisi mengikuti kemampuan kendaraan pemain di titik itu. Jadi tanjakan, banjir, sepeda, dan lari kaki tetap adil.
- Rumus tol tidak dipakai mentah karena kejarannya selesai dalam 3–5 detik. Angka awal: **[usulan]**

| Aturan | Nilai |
|---|---|
| Beda kecepatan | x1,2 per detik |
| Boost | +3 per detik |
| Nyelip | +6 |
| Nabrak | −12 |
| 4 detik pertama | Tidak bisa tertangkap |
| Kecepatan polisi | CUPU 84%, UMUME 92%, DARJO NYEL 100% dari top speed pemain |

- **Lolos**: bar penuh dan bertahan 3 detik, atau sampai di coffeeshop. Bonus **+150 poin** (dikali tingkat kesulitan) dan mood +10.
- **Tertangkap**: bar habis, atau mood habis saat dikejar. Adegan tangkap diputar, lalu stage gagal. Di Endless, perjalanan selesai dan rekornya disimpan.
- Kombo tetap berjalan selama dikejar.
- Saat dikejar, lampu merah boleh diterobos tanpa hukuman.
- Saat palang kereta turun, polisi ikut berhenti.
- Mobil ugal tidak muncul selama kejaran, sama seperti di tol.
- Melanjutkan perjalanan yang tersimpan: kejaran tidak ikut dilanjutkan.
- Pindah stage di Endless saat dikejar dihitung lolos.

### Tampilan dan suara
- Mobil dan petugas memakai model yang ada, dengan tulisan "SATLANTAS SIDOARJO" sebagai ganti "PJR TOL JUANDA". Label bar menjadi "POLISI".
- Omongan yang bisa dipakai di kota: "MAS BERHENTI MAS!!", "CONGOK WONG IKI!!", "MINGGIR MAS! KENA TILANG KON!!".
- Omongan baru **[usulan]**: "HEH! LAMPU ABANG KOK DITEROBOS!!", "PALANG MUDUN KOK DITEROBOS!!", "HELME ENDI, MAS?!", "STANDING NANG NGAREPKU, WANI KON!!", "NABRAK TERUS KON, MANDEK!!".
- Omongan baru tampil sebagai teks dulu. Naskahnya ditambahkan ke `NASKAH-SUARA.md` untuk direkam menyusul.
- Model polisi disiapkan sebelum berangkat, supaya tidak patah-patah saat muncul.

## 5. Dasar angka

Diukur dengan bot di v60 pada tingkat UMUME, motor Vario. Mood bot dijaga supaya perjalanan selesai. Bot lebih sering nabrak dari manusia, jadi angka ini titik awal yang perlu dirasakan langsung.

- Jeda antar-nyelip: median 2,2–3 detik, jadi batas 4 detik masuk akal.
- x5 dengan batas 4 detik: 2–7% dari semua nyelip. Langka, tapi bisa dicapai.
- Boost tanpa isi otomatis: menyala sekitar 15–17% perjalanan (sebelumnya sekitar 40–50% di stage 1).
- Kejaran dengan angka di atas: bot lolos 78% (kecepatan polisi 84%), 59% (92%), dan 49% (100%). Lama kejaran sampai lolos: median 12–13 detik.
- Hasil di game setelah dibuat (60 kejaran per tingkat, mulai dari nerobos lampu, mood 80): lolos 98% CUPU, 92% UMUME, 22% DARJO NYEL, median 15–19 detik. Kejaran karena 3 kali nabrak jauh lebih sering gagal. Peluang tamat keseluruhan mirip v61.

## 6. Kriteria selesai

- Bot menjalankan 13 stage di 3 tingkat kesulitan tanpa error.
- Peluang tamat bot di stage tol tidak turun jauh akibat perubahan boost. Hasil (CUPU, 100 perjalanan): v60 74%, boost awal 50 57%, boost awal penuh 66%. Karena itu stage tol mulai dengan boost penuh.
- Tiap pemicu, lolos, dan tertangkap dicoba satu per satu, termasuk saat palang kereta turun dan saat banjir.
- Menunggu palang kereta saat dikejar tidak pernah membuat pemain tertangkap.
- Rekor, Kode Save, dan perjalanan tersimpan versi lama tetap terbaca.
- HUD dicek di 390 x 844 dan di laptop, tanpa tumpang tindih.
- Tidak ada shader baru saat polisi pertama kali muncul.

## 7. Urutan pengerjaan

1. **Paket 1** selesai dan dicoba user, baru dirilis.
2. **Paket 2** menyusul sebagai rilis terpisah.

Setiap rilis menunggu izin user, karena push ke `main` langsung tayang di situs.

## 8. Diserahkan ke pembuat

- Letak dan animasi persis kotak kombo, selama memenuhi batas di bagian 3.
- Susunan fungsi di `js/polisi.js`.
- Penyetelan angka **[usulan]** setelah diuji, selama perubahannya dilaporkan ke user.

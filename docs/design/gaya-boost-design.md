# Gaya Boost

Status: disetujui 27 Desember 2026 ("Buat semuanya"), dirilis (v62).

## Tujuan

Saat boost, pemain bisa bergaya. Gayanya dipilih di tab **Gaya Boost** di Gayane, terpisah untuk motor, gowes, dan lari.

## Aturan

- Hanya tampilan: kecepatan, poin, dan tabrakan tidak berubah. Semua gaya gratis.
- Gaya keluar saat boost, lalu kembali normal saat boost habis, nabrak, standing, kecebur, parkir, atau ditangkap.
- Kamera POV tidak berubah.
- Pilihan disimpan per jenis kendaraan: `gts.gayaMotor`, `gts.gayaGowes`, `gts.gayaLari`. Bawaan: Normal, Normal, Ninja.
- **Acak** mengganti gaya tiap boost dan tidak mengulang gaya yang barusan keluar.
- Di tab Gaya Boost, tokoh langsung memperagakan gaya yang dipilih.

## Daftar gaya

- Motor: Superman, Surfing, Aura Farming, Rebahan, Dadah, Titanic, Semedi, Emak-emak.
- Gowes: Superman, Super Tuck, Kaki Mekar, Sedekap, Ngontel Edan, Kepak Burung.
- Lari: Ninja (sudah ada), Phoebe, Pesawat, Panik, Jaranan, Robot, Moonwalk.

## Cara membuatnya

- **Dipilih:** satu berkas `js/gayaboost.js`. Tiap gaya hanya mengisi posisi pinggul, badan, kepala, tangan, dan kaki. Satu fungsi mencampurnya dengan pose biasa lalu menghitung ulang siku dan lutut, jadi pas di semua kendaraan dan perpindahannya halus.
- Ditolak: menambah cabang `if` di `animasi()` seperti pose foto (tidak ada perpindahan halus, berkasnya makin panjang), dan animasi dari Blender (menambah unduhan, dan harus dibuat ulang untuk tiap motor).

## Langkah

- [x] `alat/uji-gaya.mjs` dan `js/gayaboost.js`: daftar, pilihan tersimpan, Acak.
- [x] Gerakan motor, gowes, dan lari.
- [x] Sambungan di `js/karakter.js` dan `js/tampil.js`, tab di `index.html`.
- [x] Cek semua gaya di 13 kendaraan: tidak ada angka rusak, kaki tidak menembus aspal, tangan sampai di setang.
- [x] Screenshot tiap gaya, HP tegak, HP mendatar, dan laptop. Shader tidak bertambah.

## Catatan

- Kaki Mekar: pedal tidak ikut berputar karena model sepedanya satu potong.
- Diukur di 13 kendaraan x 2 tokoh (210 kombinasi): telapak tidak menembus aspal dan tangan tetap sampai di setang.

# Status Rekaman Suara Omongan — Grand Theft Sidoarjo

- **Model**: `gemini-3.8-flash-tts`
- **Format**: MP3 mono 24 kHz, trim hening awal/akhir (~0,05 dtk), normalisasi rata-rata ~-18 dBFS, puncak ≤ -1 dBFS, suara bersih (tanpa musik/gema/efek megafon)
- **Progres**: **112 / 174 berkas selesai** (27 Des 2026, v65). Sisa **62 berkas** = 8 permintaan Gemini (kuota Free Tier `10 request/hari`).
- **Catatan**: `P50` / `P50c` memang tidak ada di naskah.

> **Sebelum merekam**: `git pull` dulu dan minta izin pemilik proyek, karena kuotanya dipakai bersama proyek lain.
> Lihat sisanya tanpa memakai kuota: `python3 alat/rekam.py --rencana`. Yang sudah ada di `daftar.json` tidak direkam ulang.
> Setelah merekam: naikkan `?v=` untuk `js/ucapan.js` di `index.html`, lalu perbarui berkas ini.

## Sudah Direkam (112 berkas)

| Tokoh | Suara | Jumlah | ID |
| :--- | :--- | ---: | :--- |
| Pengendara cowok | `Puck` | 58 | `P01`–`P49`, `P51`–`P59` (lengkap) |
| Polisi (PJR dan kota) | `Orus` | 16 | `J01`–`J16` (lengkap) |
| Narator | `Charon` | 29 | `N01`, `N03`, `N04`, `N02-01`–`N02-13`, `N05-01`–`N05-13` (lengkap) |
| Emak-emak | `Gacrux` | 2 | `U01`, `U02` |
| Tukang bakso | `Achird` | 2 | `U03`, `U04` |
| Sopir angkot | `Algenib` | 2 | `U05`, `U06` |
| Tamu manten | `Sadachbia` | 2 | `U07`, `U08` |
| Pak Ogah | `Zubenelgenubi` | 1 | `W01` (lengkap) |

> **Catatan re-take opsional** (semuanya sudah disetujui, rekam ulang hanya kalau diminta):
> - `J03`: kata *mandeko* sedikit terdengar seperti *"mandek to"* (bisa di-retake dengan ejaan `mandek-o!`).
> - `U02`: kata *dideleh* sedikit cepat/selip (*"lideleh"*).

## Belum Direkam (62 berkas)

| Tokoh | Suara | Jumlah | ID yang Belum |
| :--- | :--- | ---: | :--- |
| Pengendara cewek | `Leda` | 58 | `P01c`–`P49c`, `P51c`–`P59c` |
| Penjaga palang | `Alnilam` | 1 | `U09` |
| Mbah ontel | `Enceladus` | 1 | `U10` |
| Bocah-bocah | `Zephyr` | 1 | `U11` |
| Sopir truk | `Fenrir` | 1 | `U12` |
| **Total Belum** | | **62** | |

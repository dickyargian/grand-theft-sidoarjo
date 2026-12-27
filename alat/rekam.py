#!/usr/bin/env python3
"""Rekam omongan game dengan Gemini TTS.

  python3 alat/rekam.py --contoh        3 rekaman contoh: pengendara, polisi PJR, emak-emak
  python3 alat/rekam.py                 semua yang belum direkam (berhenti sendiri kalau jatah harian habis)
  python3 alat/rekam.py --ulang J03     rekam ulang satu omongan (boleh beberapa id)
  python3 alat/rekam.py --rencana       lihat pembagian rekaman tanpa memanggil API
  --tokoh PJR,Narator                   hanya tokoh ini, dengan urutan ini
  --maks 5                              paling banyak 5 permintaan ke Gemini

Naskah dibaca dari js/ucapan.js. Kunci diambil dari GEMINI_API_KEY. Butuh `lame`.
Rekaman mentah disimpan di audio_ref/omongan/ (tidak ikut repo).
"""
import array, base64, io, json, math, os, pathlib, re, subprocess, sys, time, urllib.error, urllib.request, wave

AKAR = pathlib.Path(__file__).resolve().parent.parent
HASIL, MENTAH = AKAR / "aset/suara/omongan", AKAR / "audio_ref/omongan"
DAFTAR = HASIL / "daftar.json"
MODEL, URL = "gemini-3.8-flash-tts", "https://generativelanguage.googleapis.com/v1beta/interactions"
HZ, PER_REKAMAN, JEDA_API = 24000, 15, 21          # jatah gratis: 3 permintaan per menit

GAYA_P = "spontaneous and expressive street reaction in a thick Surabaya Javanese accent, loud and comedic"
SUARA = {   # tokoh: (suara, gaya)
    "Pengendara":      ("Puck", GAYA_P),
    "Pengendara cewek":("Leda", GAYA_P),
    "PJR":             ("Orus", "shouting angrily through a megaphone during a chase, thick Surabaya Javanese accent"),
    "Pak Ogah":        ("Zubenelgenubi", "cheerful street parking helper calling out, Surabaya Javanese accent"),
    "Narator":         ("Charon", "dry deadpan comedic narrator, Indonesian"),
    "Emak-emak":       ("Gacrux", "scolding loudly and indignantly, Surabaya Javanese accent"),
    "Tukang bakso":    ("Achird", "street food seller calling out loudly, Surabaya Javanese accent"),
    "Sopir angkot":    ("Algenib", "gruff minibus driver yelling, Surabaya Javanese accent"),
    "Tamu manten":     ("Sadachbia", "lively wedding guest calling out, Surabaya Javanese accent"),
    "Penjaga palang":  ("Alnilam", "shouting an urgent warning, Surabaya Javanese accent"),
    "Mbah ontel":      ("Enceladus", "slow, calm and wise, Javanese accent"),
    "Bocah-bocah":     ("Zephyr", "excited and shouting with joy, high energy, Javanese accent"),
    "Sopir truk":      ("Fenrir", "gruff truck driver yelling, Surabaya Javanese accent"),
}

def naskah():
    isi = [json.loads(b.strip().rstrip(",")) for b in (AKAR / "js/ucapan.js").read_text("utf-8").splitlines() if b.startswith('  ["')]
    isi += [[i + "c", "Pengendara cewek", t] for i, k, t in isi if k == "Pengendara"]
    return isi

def ucapkan(t):
    """Teks layar -> teks yang enak dibaca mesin suara."""
    for a, b in (("Rp3.000", "tiga ribu"), ("PJR", "pe-je-er"), ("Palang KA", "Palang kereta"), ("&", "dan"), ("??!", "?!"), ("GTS", "")):
        t = t.replace(a, b)
    t = re.sub(r"\b[A-Z]{2,}\b", lambda m: m[0].lower(), t)
    return re.sub(r"(^|[.!?] +)([a-z])", lambda m: m[1] + m[2].upper(), t)

def minta(suara, gaya, teks):
    kunci = os.environ.get("GEMINI_API_KEY")
    if not kunci: sys.exit("GEMINI_API_KEY belum ada di laptop ini.")
    badan = {"model": MODEL, "response_format": {"type": "audio"}, "generation_config": {"speech_config": [{"voice": suara}]},
             "input": [{"type": "user_input", "content": [{"type": "text", "text": teks, "annotations": [{"type": "speech_metadata", "style": gaya}]}]}]}
    req = urllib.request.Request(URL, json.dumps(badan).encode(), {"x-goog-api-key": kunci, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=180) as r: j = json.load(r)
    except urllib.error.HTTPError as e:
        pesan = e.read().decode("utf-8", "replace")[:400]
        if e.code == 429: sys.exit("Jatah Gemini habis untuk sekarang. Jalankan lagi nanti, yang sudah jadi tidak diulang.\n" + pesan)
        sys.exit(f"Gemini menolak ({e.code}): {pesan}")
    audio = [c for s in j.get("steps", []) if s.get("type") == "model_output" for c in s.get("content", []) if c.get("type") == "audio"]
    if not audio: sys.exit("Tidak ada audio di jawaban Gemini: " + json.dumps(j)[:400])
    return base64.b64decode(audio[-1]["data"])

def baca_wav(isi):
    with wave.open(io.BytesIO(isi)) as w:
        if (w.getframerate(), w.getnchannels(), w.getsampwidth()) != (HZ, 1, 2): sys.exit("Format audio di luar dugaan.")
        return array.array("h", w.readframes(w.getnframes()))

def potong(pcm, teks):
    """Belah rekaman jadi satu potongan per teks. Hasil: (daftar potongan, yakin?).

    Jeda di dalam kalimat bisa lebih panjang daripada jeda antar omongan, jadi selain hening
    yang panjang, durasi tiap potongan juga harus sebanding dengan panjang teksnya.
    """
    B, n = HZ // 100, len(teks)                              # bingkai 10 ms
    keras = [math.sqrt(sum(x * x for x in pcm[i:i + B]) / B) for i in range(0, len(pcm) - B, B)]
    ambang = max(60, max(keras) * .02)
    bagian = []                                              # rentang bersuara [awal, akhir]
    for i, k in enumerate(keras):
        if k <= ambang: continue
        if bagian and i - bagian[-1][1] <= 8: bagian[-1][1] = i
        else: bagian.append([i, i])
    bagian = [x for x in bagian if x[1] - x[0] >= 4]         # buang bunyi klik
    m = len(bagian)
    if m < n: return [], False
    huruf = [len(re.sub(r"[^a-z0-9]", "", t.lower())) + 4 for t in teks]
    laju = sum(x[1] - x[0] for x in bagian) / sum(huruf)
    def nilai(i, a, b):                                      # teks ke-i memakai bagian a..b
        v = -1.5 * math.log((bagian[b][1] - bagian[a][0]) / (laju * huruf[i])) ** 2
        return v + (1.5 * math.log(bagian[a][0] - bagian[a - 1][1]) if a else 0)
    # dua susunan terbaik untuk tiap (jumlah teks, bagian terakhir)
    papan = {(0, -1): [(0, ())]}
    for i in range(n):
        for b in range(i, m - (n - 1 - i)):
            calon = [(v + nilai(i, a, b), w + (a,)) for a in range(i, b + 1) for v, w in papan.get((i, a - 1), []) if i or a == 0]
            if calon: papan[(i + 1, b)] = sorted(calon, reverse=True)[:2]
    juara = papan[(n, m - 1)]
    mulai = juara[0][1]; akhir = [a - 1 for a in mulai[1:]] + [m - 1]
    yakin = len(juara) < 2 or juara[0][0] - juara[1][0] > .35
    return [pcm[max(0, bagian[a][0] - 3) * B:(bagian[b][1] + 8) * B] for a, b in zip(mulai, akhir)], yakin

def ratakan(p):
    """Samakan kerasnya (-18 dBFS, puncak maks -1 dBFS), haluskan ujung."""
    rms, puncak = math.sqrt(sum(x * x for x in p) / len(p)), max(abs(x) for x in p)
    g = min(4125 / max(1, rms), 29200 / max(1, puncak)); r = HZ // 200
    return array.array("h", (int(x * g * min(1, i / r, (len(p) - 1 - i) / (r * 4))) for i, x in enumerate(p)))

def simpan(i, p):
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(HZ); w.writeframes(ratakan(p).tobytes())
    HASIL.mkdir(parents=True, exist_ok=True)
    subprocess.run(["lame", "--quiet", "-m", "m", "-b", "48", "-", str(HASIL / f"{i}.mp3")], input=buf.getvalue(), check=True)
    d = json.loads(DAFTAR.read_text()) if DAFTAR.exists() else {}
    d[i] = round(len(p) / HZ, 2)
    DAFTAR.write_text(json.dumps(dict(sorted(d.items())), indent=0) + "\n")

def rencana(isi):
    per = {}
    for i, k, t in isi: per.setdefault(k, []).append((i, t))
    return [(k, b[a:a + PER_REKAMAN]) for k, b in per.items() for a in range(0, len(b), PER_REKAMAN)]

def rekam(tokoh, baris):
    suara, gaya = SUARA[tokoh]
    wav = minta(suara, gaya, "\n\n<long pause>\n\n".join(ucapkan(t) for _, t in baris))
    MENTAH.mkdir(parents=True, exist_ok=True)
    (MENTAH / f"{baris[0][0]}-{baris[-1][0]}-{int(time.time())}.wav").write_bytes(wav)
    bagian, yakin = potong(baca_wav(wav), [t for _, t in baris])
    if not bagian: return "gagal"
    for (i, _), p in zip(baris, bagian): simpan(i, p)
    return "jadi" if yakin else "jadi, tapi batasnya ragu (dengarkan dulu)"

def main():
    arg, isi = sys.argv[1:], naskah()
    ada = json.loads(DAFTAR.read_text()) if DAFTAR.exists() else {}
    if "--ulang" in arg: isi = [b for b in isi if b[0] in arg]
    else: isi = [b for b in isi if b[0] not in ada]
    if "--contoh" in arg: isi = [b for b in isi if b[0] in "P01 P02 P03 P09 P11 P20 J01 J03 J04 J05 U01 U02".split()]
    ambil = lambda nama: arg[arg.index(nama) + 1] if nama in arg else None
    daftar = rencana(isi)
    if ambil("--tokoh"):
        urut = ambil("--tokoh").split(",")
        if salah := [u for u in urut if u not in SUARA]: sys.exit(f"Tokoh tidak dikenal: {salah}")
        daftar = sorted((d for d in daftar if d[0] in urut), key=lambda d: urut.index(d[0]))
    if ambil("--maks"): daftar = daftar[:int(ambil("--maks"))]
    print(f"{sum(len(b) for _, b in daftar)} omongan, {len(daftar)} rekaman")
    if "--rencana" in arg:
        for k, b in daftar: print(f"  {k}: {b[0][0]}..{b[-1][0]} ({len(b)})")
        return
    n = 0
    while daftar:
        if n: time.sleep(JEDA_API)
        tokoh, baris = daftar.pop(0); n += 1
        # satu kelompok = satu permintaan; yang ragu tidak direkam ulang otomatis supaya jatah tidak terbuang
        print(rekam(tokoh, baris) + ":", tokoh, ", ".join(i for i, _ in baris), flush=True)

if __name__ == "__main__": main()

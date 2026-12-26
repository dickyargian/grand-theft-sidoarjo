#!/usr/bin/env python3
"""Penggambar logo, layar muat, dan ikon aplikasi Grand Theft Sidoarjo.

Semua gambar dibuat dari kode (tanpa pustaka luar), jadi mudah diubah:
    python3 alat/logo.py
Hasilnya di aset/logo/ dan aset/ikon/.
"""
import math, os, struct, sys, zlib

AKAR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
def hx(s): return tuple(int(s[i:i+2], 16) for i in (1, 3, 5)) + (255,)
TINTA, KREM, KUNING = hx("#141a26"), hx("#fffaf0"), hx("#ffc83d")
# Senja di tambak Sidoarjo, dari langit atas ke cakrawala
SENJA = [hx(c) for c in ("#2a1f5e", "#5b2a86", "#a3327f", "#dd4668", "#f5743f", "#ffa640", "#ffd668")]
SILUET, SILUET2 = hx("#1b1436"), hx("#4a1f63")
BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]

class Kanvas:
    def __init__(s, w, h, isi=None): s.w, s.h = w, h; s.p = [[isi]*w for _ in range(h)]
    def titik(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h: s.p[y][x] = c
    def ambil(s, x, y): return s.p[y][x] if 0 <= x < s.w and 0 <= y < s.h else None
    def kotak(s, x, y, w, h, c):
        for j in range(y, y+h):
            for i in range(x, x+w): s.titik(i, j, c)
    def bulat(s, cx, cy, r, c):
        for j in range(int(cy-r)-1, int(cy+r)+2):
            for i in range(int(cx-r)-1, int(cx+r)+2):
                if (i-cx)**2 + (j-cy)**2 <= r*r: s.titik(i, j, c)
    def garis(s, x0, y0, x1, y1, c, t=1):
        n = max(abs(x1-x0), abs(y1-y0), 1)
        for k in range(int(n)+1):
            s.kotak(round(x0+(x1-x0)*k/n), round(y0+(y1-y0)*k/n), t, t, c)
    def poli(s, P, c):
        for j in range(int(min(y for _, y in P)), int(max(y for _, y in P))+1):
            X = []
            for (x0, y0), (x1, y1) in zip(P, P[1:]+P[:1]):
                if (y0 <= j+.5) != (y1 <= j+.5): X.append(x0+(j+.5-y0)*(x1-x0)/(y1-y0))
            X.sort()
            for a, b in zip(X[::2], X[1::2]):
                for i in range(round(a), round(b)): s.titik(i, j, c)
    def tempel(s, k, x, y):
        for j in range(k.h):
            for i in range(k.w):
                if k.p[j][i]: s.titik(x+i, y+j, k.p[j][i])
    def garis_tepi(s, c, tebal=1, bawah=0):
        """Garis tepi luar (kotak, sudut tumpul) + ketebalan ke bawah."""
        isi = [(i, j) for j in range(s.h) for i in range(s.w) if s.p[j][i]]
        for i, j in isi:
            for dy in range(-tebal, tebal+bawah+1):
                for dx in range(-tebal, tebal+1):
                    if abs(dx) == tebal and (dy == -tebal or dy == tebal+bawah): continue
                    if 0 <= i+dx < s.w and 0 <= j+dy < s.h and not s.p[j+dy][i+dx]: s.p[j+dy][i+dx] = c
    def tutup_celah(s, c, maks):
        """Isi celah mendatar sempit di antara huruf supaya tulisan depan jadi satu blok."""
        for b in s.p:
            X = [i for i, v in enumerate(b) if v]
            for a, z in zip(X, X[1:]):
                if 1 < z-a <= maks: b[a+1:z] = [c]*(z-a-1)
    def besar(s, n):
        k = Kanvas(s.w*n, s.h*n)
        for j in range(k.h): k.p[j] = [c for c in s.p[j//n] for _ in range(n)]
        return k
    def simpan(s, nama):
        data = b"".join(b"\0"+b"".join(bytes(c) if c else b"\0\0\0\0" for c in b) for b in s.p)
        def ch(t, d): return struct.pack(">I", len(d))+t+d+struct.pack(">I", zlib.crc32(t+d))
        jalan = os.path.join(AKAR, nama); os.makedirs(os.path.dirname(jalan), exist_ok=True)
        with open(jalan, "wb") as f:
            f.write(b"\x89PNG\r\n\x1a\n"+ch(b"IHDR", struct.pack(">IIBBBBB", s.w, s.h, 8, 6, 0, 0, 0))+ch(b"IDAT", zlib.compress(data, 9))+ch(b"IEND", b""))
        print(nama, f"{s.w}x{s.h}", os.path.getsize(jalan), "B")

def dither(warna, t, x, y):
    """t 0..1 -> warna dari daftar, peralihan berpola titik (bukan gradasi halus)."""
    v = max(0, min(.9999, t))*(len(warna)-1); i = int(v)
    f = max(0, min(1, (v-i-.5)*2.2+.5))
    return warna[i+1] if f*16 > BAYER[y%4][x%4]+.5 else warna[i]

# ---------- huruf sendiri: balok tebal berlubang celah ----------
def huruf(ch, w, h, k):
    """Kembalikan himpunan pixel huruf ch pada kotak w x h; k = lebar celah."""
    A = {(i, j) for i in range(w) for j in range(h)}
    def potong(x, y, a, b): A.difference_update({(i, j) for i in range(round(x), round(x+a)) for j in range(round(y), round(y+b))})
    def sudut(c, *mana):
        for i in range(c):
            for j in range(c-i):
                if "ka" in mana: A.discard((i, j))
                if "kn" in mana: A.discard((w-1-i, j))
                if "kb" in mana: A.discard((i, h-1-j))
                if "nb" in mana: A.discard((w-1-i, h-1-j))
    s = (w-k)/2; t = max(3, h*.21); c = max(1, round(w*.17)); C = max(2, round(w*.3)); m = h*.5
    if ch == "S":
        potong(w*.36, h*.27, w, k); potong(-1, h*.73-k, w*.64+1, k)
        sudut(c, "ka", "kn", "kb", "nb")
    elif ch == "I": pass
    elif ch == "D": potong(s, t, k, h-2*t); sudut(C, "kn", "nb")
    elif ch == "O": potong(s, t, k, h-2*t); sudut(c, "ka", "kn", "kb", "nb")
    elif ch == "A": potong(s, t, k, h*.26); potong(s, h*.68, k, h); sudut(C, "ka", "kn")
    elif ch == "R": potong(s, t, k, h*.2); potong(s, h*.66, k, h); potong(w-2, h*.5, 2, max(1, k*.7)); sudut(c, "kn")
    elif ch == "J": potong(-1, -1, s+1, h*.55); potong(s, h*.5, k, h*.5-t); potong(s, -1, k*.0, 1); sudut(c, "kb", "nb")
    elif ch == "G": potong(s, t, k, h-2*t); potong(s+k-1, h*.33, w, max(2, k)); sudut(c, "ka", "kn", "kb", "nb")
    elif ch == "N":
        b = round(w*.34); n = w-2*b                                     # dua tiang + pita miring
        for i in range(b, w-b):
            y = h*.26+(i-b+.5)/n*h*.48
            for j in range(h):
                if abs(j+.5-y) > h*.24: A.discard((i, j))
    elif ch == "T": potong(-1, h*.28, w*.27+1, h); potong(w-w*.27, h*.28, w, h)
    elif ch == "H": potong(s, -1, k, h*.38+1); potong(s, h*.64, k, h)
    elif ch == "E": potong(w*.5, h*.24, w, k); potong(w*.5, h*.76-k, w, k)
    elif ch == "F": potong(w*.5, h*.24, w, k); potong(w*.56, h*.62, w, h)
    return A
LEBAR = {"I": .5, "T": .92, "E": .88, "F": .86}
def tulis(teks, w, h, k, jarak, warna, spasi=None, jatuh={}):
    """Satu baris tulisan; jatuh = {indeks: pixel tambahan ke bawah}."""
    U = [(c, round(w*LEBAR.get(c, 1))) for c in teks]
    total = sum((spasi or w//2) if c == " " else l for c, l in U)+jarak*(len(U)-1)
    kv = Kanvas(total, h+max([0, *jatuh.values()])); x = 0
    for n, (c, l) in enumerate(U):
        if c == " ": x += (spasi or w//2)+jarak; continue
        for i, j in huruf(c, l, h+jatuh.get(n, 0), k): kv.titik(x+i, j, warna(x+i, j) if callable(warna) else warna)
        x += l+jarak
    return kv

# ---------- siluet khas ----------
TAJUK = """
.........XXX.......XXX.........
.....XXXXX.XXX...XXX.XXXXX.....
...XXX.X.XXXXXX.XXXXXX.X.XXX...
..XX.X.X..XXXXXXXXXXX..X.X.XX..
.XX.X...XXXXXXXXXXXXXXX...X.XX.
.X.X..XXXX.XXXXXXXXX.XXXX..X.X.
X....XXX.X..XXXXXXX..X.XXX....X
....XX.X....XXXXXXX....X.XX....
...XX.X....XXX.X.XXX....X.XX...
...X.X....XX.X...X.XX....X.X...
..XX......X.X.....X.X......XX..
..X......XX.........XX......X..
.........X...........X.........
.........X...........X........."""
TAJUK_KECIL = """
.....XX...XX.....
..XXX.XX.XX.XXX..
.XX.X.XXXXX.X.XX.
XX.X.XXXXXXX.X.XX
X..XXX.XXX.XXX..X
..XX.X.XXX.X.XX..
..X...XX.XX...X..
.XX...X...X...XX.
......X...X......"""
def kelapa(k, x, y, t, c, miring=0, kecil=False):
    """Pohon kelapa: pangkal (x,y), tinggi t; batang melengkung."""
    px = x
    for n in range(t):
        px = x+miring*(n/t)**1.6; k.kotak(round(px), y-n, 3 if n < t*.3 else 2, 1, c)
    g = TAJUK_KECIL if kecil else TAJUK
    cap(k, g, round(px)-(7 if kecil else 14), y-t-(3 if kecil else 6), c)
def sutet(k, x, y, t, c, kabel=True):
    l = t*.17
    k.garis(x-l, y, x-1, y-t, c); k.garis(x+l, y, x+1, y-t, c)
    for a in (.0, .25, .5, .72):
        b = a+.24; k.garis(x-l*(1-a), y-t*a, x+l*(1-b), y-t*b, c); k.garis(x+l*(1-a), y-t*a, x-l*(1-b), y-t*b, c)
    for a, p in ((.62, .3), (.78, .26), (.92, .18)):
        k.garis(x-t*p, y-t*a, x+t*p, y-t*a, c); k.garis(x-t*p, y-t*a, x, y-t*a-2, c); k.garis(x+t*p, y-t*a, x, y-t*a-2, c)
def gunung(k, x0, x1, y, puncak, c):
    for x in range(x0, x1):
        t = 0
        for px, tinggi, lebar in puncak: t = max(t, tinggi*(1-min(1, abs(x-px)/lebar))**.86)
        k.kotak(x, round(y-t), 1, round(t)+1, c)
BANDENG = """
..........................XX
.........XX..............XXX
.......XXXXX...........XXXX.
...XXXXXXXXXXXXX......XXXX..
.XXXXXXXXXXXXXXXXXXXXXXXX...
XX.XXXXXXXXXXXXXXXXXXXXX....
XXXXXXXXXXXXXXXXXXXXXXXXX...
..XXXXXXXXXXXXXXXX....XXXX..
.....XXXXXXXXX.........XXXX.
.......XX...XX..........XXX
..........................XX"""
UDANG = """
XX..............X........
..XXX.........XX.........
.....XXX....XX...........
........XXXXX............
......XXXXXXXXXXX........
....XX.XXXXXXXXXXXXX.....
...X.XXXXXXXXXXXXXXXXX...
..X.....X.XXXXXXXXXXXXX..
.........X.X.XXXXXXXXXXX.
..........X.X.X.XXXXXXXX.
...............X.XXXXXXXX
................X.XXXXXXX
.................X.XXXXXX
...................XXXXX.
..................XXXXX..
................XXXXXX...
..............XXXXX......
............XX.XXX.......
...........X..XX........."""
def cap(k, gambar, x, y, c, balik=False):
    B = gambar.strip("\n").split("\n"); L = max(map(len, B))
    for j, b in enumerate(B):
        for i, h in enumerate(b):
            if h == "X": k.titik(x+(L-1-i if balik else i), y+j, c)

def senja(w, h, cakrawala, mx, my, r):
    """Langit senja + matahari bergaris + pantulan di air tambak."""
    k = Kanvas(w, h)
    for y in range(h):
        for x in range(w):
            if y < cakrawala: k.p[y][x] = dither(SENJA, y/cakrawala, x, y)
            else:
                d = (y-cakrawala)/max(1, h-cakrawala); k.p[y][x] = dither([SENJA[4], SENJA[2], SENJA[1], SENJA[0]], d, x, y)
    for y in range(int(my-r), min(cakrawala, int(my+r)+1)):
        for x in range(int(mx-r), int(mx+r)+1):
            if (x-mx)**2+(y-my)**2 <= r*r and not (y > my and (y-int(my))%5 == 4): k.titik(x, y, hx("#fff3b8") if y < my+r*.1 else hx("#ffe27a"))
    return k

def pemandangan(w, h, tengah=95):
    """Isi huruf SDA: kelapa, udang & bandeng (lambang Sidoarjo), Arjuno, dan SUTET di atas tambak."""
    c = round(h*.6); P = senja(w, h, c, tengah, c-21, 22.5)
    gunung(P, w*2//3, w, c-1, [(w-34, 27, 38), (w-20, 21, 26), (w-54, 14, 22)], SILUET2)
    gunung(P, 0, w//3, c-1, [(30, 12, 44)], SILUET2)
    sutet(P, w-17, c, 48, SILUET)
    kelapa(P, 14, c, 41, SILUET, 5); kelapa(P, 44, c, 19, SILUET, -4, True)
    cap(P, UDANG, tengah-30, c-42, SILUET); cap(P, BANDENG, tengah+3, c-26, SILUET, True)
    P.kotak(0, c-1, w, 2, SILUET)
    for n, l in enumerate((19, 15, 17, 11, 13, 8)):                     # pantulan matahari
        P.kotak(tengah-l, c+3+n*4, 2*l, 1, hx("#ffd668")); P.kotak(tengah-l+5, c+4+n*4, 2*l-9, 1, hx("#ffa640"))
    return P

def logo():
    W, H = 222, 141; k = Kanvas(W, H)
    # 1. SDA besar berisi pemandangan
    w, h, jarak = 60, 92, 7; lebar = 3*w+2*jarak
    P = pemandangan(lebar, h, 97)
    S = tulis("SDA", w, h, 6, jarak, lambda x, y: P.p[y][x])
    B = Kanvas(W, H); B.tempel(S, (W-lebar)//2, 4); B.garis_tepi(TINTA, 3, 2); k.tempel(B, 0, 0)
    # 2. Tulisan depan
    def baris(teks, y, warna, tebal, bawah, celah, kotak, **o):
        T = tulis(teks, warna=warna, **o); L = Kanvas(W, H); L.tempel(T, (W-T.w)//2, y); L.garis_tepi(TINTA, tebal, bawah); L.tutup_celah(TINTA, celah)
        if kotak: k.kotak((W-T.w)//2-3, y-2, T.w+6, T.h+5, TINTA)
        k.tempel(L, 0, 0)
    baris("GRAND THEFT", 78, KREM, 3, 1, 12, True, w=13, h=15, k=2, jarak=2, spasi=6)
    baris("SIDOARJO", 98, KREM, 3, 4, 14, False, w=26, h=30, k=4, jarak=2, jatuh={6: 5})
    return k

def logo_panjang():
    """Versi satu baris untuk tempat sempit (kartu menu di HP)."""
    k = Kanvas(233, 37)
    for teks, x, y, o in (("GRAND", 3, 3, {}), ("THEFT", 3, 18, {}), ("SIDOARJO", 66, 3, {})):
        T = tulis(teks, 20, 26, 3, 2, KREM, jatuh={6: 3}) if teks == "SIDOARJO" else tulis(teks, 11 if teks == "GRAND" else 12, 11, 2, 1, KREM)
        k.tempel(T, x, y)
    k.garis_tepi(TINTA, 3, 2); k.tutup_celah(TINTA, 14)
    return k

# ---------- layar muat ----------
def langit_muat():
    k = Kanvas(16, 120); W = [TINTA, TINTA, hx("#1d1a45"), SENJA[0], SENJA[1], SENJA[2], SENJA[3], SENJA[4], SENJA[5]]
    for y in range(k.h):
        for x in range(k.w): k.p[y][x] = dither(W, (y/k.h)**1.25, x, y)
    return k
def matahari_muat():
    k = Kanvas(70, 35)
    for y in range(35):
        for x in range(70):
            if (x-34.5)**2+(y-34.5)**2 <= 34.5**2 and not (y > 12 and y%6 >= 6-(y//10)): k.titik(x, y, hx("#ffe27a") if y > 16 else hx("#fff3b8"))
    return k
def ulang(k, gambar, x):
    """Tempel berulang supaya sambungan kiri-kanan tidak terputus."""
    for d in (-k.w, 0, k.w): gambar(x+d)
def jauh_muat():
    k = Kanvas(320, 58); y = 57
    puncak = [(60, 34, 60), (88, 26, 44), (30, 20, 40), (235, 24, 46), (262, 17, 40)]           # Arjuno-Welirang & Penanggungan
    gunung(k, 0, 320, y, [(a+d, b, c) for a, b, c in puncak for d in (-320, 0, 320)], hx("#6d2a78"))
    for x, t in ((140, 44), (196, 50), (300, 44)): sutet(k, x, y, t, hx("#51226b"))
    for a, ya, b, yb in ((140, 44, 196, 50), (196, 50, 300, 44), (300, 44, 460, 44)):            # kabel melendut
        for q in range(b-a):
            u = q/(b-a)
            for f in (.78, .92): k.titik((a+q)%320, round(y-(ya*f*(1-u)+yb*f*u)+math.sin(math.pi*u)*7), hx("#51226b"))
    return k
def dekat_muat():
    k = Kanvas(384, 56); y = 55; c = SILUET; nyala = hx("#ffb347")
    def rumah(x, w, t, atap):
        k.kotak(x, y-t, w, t+1, c); k.poli([(x-3, y-t), (x+w/2, y-t-atap), (x+w+3, y-t)], c)
        for i in range(x+4, x+w-4, 8): k.kotak(i, y-t+4, 3, 4, nyala)
    rumah(6, 34, 14, 9); rumah(44, 26, 18, 8)
    k.kotak(76, y-26, 24, 27, c)                                                                # ruko
    for j in (22, 14):
        for i in (80, 86, 92): k.kotak(i, y-j, 3, 4, nyala)
    k.kotak(82, y-34, 10, 8, c); k.kotak(83, y-37, 8, 3, c)                                     # toren air
    kelapa(k, 110, y, 34, c, 5); kelapa(k, 128, y, 20, c, -4, True)
    k.kotak(150, y-16, 34, 17, c); k.bulat(167, y-18, 11, c); k.kotak(166, y-36, 2, 8, c)       # masjid
    k.kotak(188, y-38, 5, 39, c); k.poli([(187, y-38), (190.5, y-47), (194, y-38)], c)
    for i in (156, 165, 174): k.kotak(i, y-10, 4, 7, nyala)
    rumah(204, 30, 13, 8)
    k.kotak(242, y-12, 40, 13, c); k.poli([(238, y-12), (243, y-19), (281, y-19), (286, y-12)], c)  # warung kopi
    k.kotak(247, y-8, 30, 5, nyala); k.kotak(256, y-8, 2, 5, c); k.kotak(267, y-8, 2, 5, c)
    kelapa(k, 296, y, 28, c, -5)
    rumah(318, 28, 16, 9); kelapa(k, 358, y, 38, c, -6); kelapa(k, 368, y, 18, c, 3, True)
    k.kotak(0, y-2, 384, 3, c)
    for x in (20, 116, 212, 308):                                                              # tiang listrik + kabel
        k.kotak(x+80, y-44, 2, 45, c); k.kotak(x+74, y-42, 14, 1, c)
    for x in range(384):
        u = ((x-101)%96)/96; k.titik(x, round(y-42+math.sin(math.pi*u)*5), c)
    return k
def jalan_muat():
    k = Kanvas(48, 26)
    k.kotak(0, 0, 48, 26, hx("#333947")); k.kotak(0, 0, 48, 1, TINTA); k.kotak(0, 5, 48, 1, TINTA)
    for x in range(48):
        for y in range(1, 5): k.p[y][x] = KREM if (x+y)//12%2 else hx("#262c3a")               # trotoar hitam-putih
    k.kotak(6, 17, 24, 2, hx("#f3e7c8"))
    for x, y in ((3,9),(17,11),(30,8),(41,13),(36,22),(9,23),(22,21),(45,20)): k.titik(x, y, hx("#454c5c")); k.titik(x+1, y, hx("#262c3a"))
    return k
def motor_muat(f):
    """Anak kalcer naik matic, menghadap kanan. f = bingkai 0..3."""
    k = Kanvas(58, 46); n = 1 if f in (1, 2) else 0                                             # n = badan turun 1 pixel
    HITAM, ABU, ABU2, TERANG = hx("#1f2430"), hx("#59616f"), hx("#3c4350"), hx("#9aa3b0")
    J, J2, KULIT, HELM = hx("#8fcf72"), hx("#5b9c4c"), hx("#e2a37c"), hx("#fbf6ea")
    for cx in (17, 45):                                                                         # roda
        k.bulat(cx, 36, 7.3, HITAM); k.bulat(cx, 36, 4.4, TERANG); k.bulat(cx, 36, 3.3, ABU2)
        a = f*22.5
        for q in range(4):
            r = math.radians(a+q*90); k.garis(cx, 36, cx+math.cos(r)*3.6, 36+math.sin(r)*3.6, TERANG)
        k.titik(cx, 36, HELM)
    y = n
    k.garis(45, 34, 41, 18+y, TERANG, 2)                                                        # garpu
    k.poli([(8, 24+y), (28, 23+y), (30, 31+y), (24, 34+y), (12, 31+y)], ABU)                    # badan belakang
    k.poli([(8, 24+y), (28, 23+y), (28, 25+y), (9, 27+y)], TERANG)
    k.kotak(7, 24+y, 3, 4, hx("#dc4a3c"))                                                       # lampu rem
    k.poli([(26, 32+y), (39, 32+y), (41, 35+y), (26, 36+y)], ABU2)                              # dek
    k.poli([(37, 17+y), (42, 15+y), (46, 24+y), (42, 33+y), (37, 33+y)], ABU)                   # tameng
    k.poli([(42, 15+y), (46, 24+y), (44, 29+y), (41, 20+y)], hx("#dc4a3c"))
    k.poli([(39, 11+y), (45, 13+y), (46, 17+y), (38, 17+y)], ABU2); k.kotak(45, 14+y, 2, 3, hx("#ffe27a"))
    k.garis(37, 10+y, 40, 12+y, HITAM, 2); k.garis(40, 11+y, 41, 6+y, HITAM); k.kotak(40, 4+y, 3, 3, TERANG)   # setang, spion
    k.poli([(9, 21+y), (28, 21+y), (28, 24+y), (10, 24+y)], HITAM)                              # jok
    k.poli([(8, 33+y), (24, 34+y), (24, 37+y), (7, 36+y)], TERANG)                              # knalpot
    # tokoh
    k.poli([(18, 17+y), (32, 18+y), (34, 22+y), (30, 24+y), (18, 23+y)], hx("#35589c"))         # celana
    k.poli([(30, 20+y), (34, 20+y), (35, 30+y), (32, 30+y)], KULIT)
    k.kotak(32, 27+y, 4, 2, HELM); k.poli([(31, 29+y), (36, 29+y), (39, 32+y), (31, 32+y)], HELM)
    k.poli([(17, 8+y), (26, 6+y), (29, 10+y), (27, 19+y), (16, 20+y)], J)                       # jaket
    k.poli([(17, 8+y), (20, 7+y), (19, 20+y), (16, 20+y)], J2)
    k.garis(25, 7+y, 17, 16+y, hx("#4a2f22"), 2); k.kotak(14, 14+y, 6, 5, hx("#5e3a2a"))        # tas selempang
    k.poli([(24, 8+y), (28, 9+y), (36, 13+y), (35, 16+y), (25, 13+y)], J); k.garis(26, 13+y, 34, 16+y, J2)
    k.kotak(36, 12+y, 3, 3, KULIT)
    k.kotak(22, 2+y, 8, 6, KULIT); k.kotak(20, 2+y, 3, 5, hx("#2a211f"))                        # kepala + rambut
    k2 = Kanvas(58, 56); k2.tempel(k, 0, 8)
    k2.bulat(25, 6+y+1, 6.2, HELM); k2.kotak(18, 9+y, 15, 9, None)
    for j in range(9+y, 18+y):                                                                  # wajah di bawah helm
        for i in range(18, 33):
            v = k.ambil(i, j-8)
            if v: k2.titik(i, j, v)
    k2.kotak(18, 8+y, 16, 2, HELM); k2.kotak(18, 8+y, 14, 1, hx("#f07a2c")); k2.kotak(33, 9+y, 2, 1, HELM)
    k2.kotak(28, 11+y, 3, 2, TINTA)                                                             # kacamata
    k2.garis_tepi(TINTA, 1)
    for a, b, r in {0: ((4, 45, 1.5),), 1: ((3, 44, 2),), 2: ((2, 43, 1.5),), 3: ()}[f]: k2.bulat(a, b, r, hx("#cfc7d6"))   # asap knalpot
    return k2
def motor_lembar():
    k = Kanvas(58*4, 56)
    for f in range(4): k.tempel(motor_muat(f), 58*f, 0)
    return k

def ikon(n, aman=0):
    """Ikon aplikasi n x n: pemandangan penuh + SDA. aman = tepi yang boleh terpotong (maskable)."""
    P = senja(n, n, round(n*.66), n/2, round(n*.42), n*.27); c = round(n*.66)
    gunung(P, 0, n, c-1, [(n*.86, n*.24, n*.4), (n*.6, n*.12, n*.3)], SILUET2)
    kelapa(P, round(n*.14)+aman//2, c, round(n*.4), SILUET, 3); P.kotak(0, c-1, n, 1, SILUET)
    w = round((n-2*aman-12)/3); T = tulis("SDA", w, round(n*.36), max(2, round(n*.05)), 1, KREM); L = Kanvas(n, n)
    L.tempel(T, (n-T.w)//2, n-aman-5-T.h); L.garis_tepi(TINTA, 2, 1); L.tutup_celah(TINTA, 8); P.tempel(L, 0, 0)
    return P

if __name__ == "__main__":
    logo().simpan("aset/logo/logo.png"); logo_panjang().simpan("aset/logo/logo-panjang.png")
    langit_muat().simpan("aset/logo/langit.png"); matahari_muat().simpan("aset/logo/matahari.png")
    jauh_muat().simpan("aset/logo/jauh.png"); dekat_muat().simpan("aset/logo/dekat.png")
    jalan_muat().simpan("aset/logo/jalan.png"); motor_lembar().simpan("aset/logo/motor.png")
    ikon(64).besar(3).simpan("aset/ikon/logo-192.png"); ikon(64).besar(8).simpan("aset/ikon/logo-512.png")
    ikon(64, 8).besar(8).simpan("aset/ikon/logo-maskable-512.png"); ikon(60).besar(3).simpan("aset/ikon/logo-apple-180.png")
    if len(sys.argv) > 1:                                              # lembar contoh untuk diperiksa
        k = Kanvas(400, 370, hx("#8a8f99")); y = 2
        for g in (logo(), logo_panjang(), jauh_muat(), dekat_muat(), motor_lembar()): k.tempel(g, 2, y); y += g.h+3
        for x, g in ((232, ikon(64)), (300, ikon(64, 8))): k.tempel(g, x, 4)
        k.tempel(jalan_muat(), 240, 80); k.tempel(matahari_muat(), 300, 80)
        k.besar(4).simpan(os.path.relpath(sys.argv[1], AKAR))

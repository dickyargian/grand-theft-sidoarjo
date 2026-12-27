// Suara omongan: pengendara, warga, polisi PJR, dan narator.
// Tiap baris NASKAH: [id, tokoh, teks]. Baris ini juga dibaca alat/rekam.py, jadi satu baris = satu omongan (format JSON).
// Berkas suaranya di aset/suara/omongan/, daftarnya di daftar.json. Omongan yang belum direkam hanya tampil sebagai teks.
const NASKAH = [
  ["P01", "Pengendara", "Aduh!"],
  ["P02", "Pengendara", "Matamu!"],
  ["P03", "Pengendara", "Loh loh loh!"],
  ["P04", "Pengendara", "Sabar, Rek!"],
  ["P05", "Pengendara", "Waduh kepeleset standing!"],
  ["P06", "Pengendara", "Waduh kesandung pas lompat!"],
  ["P07", "Pengendara", "Aduh! Kesenggol mobil ugal!"],
  ["P08", "Pengendara", "Aduh! Ketabrak lawan arah!"],
  ["P09", "Pengendara", "Gronjal!"],
  ["P10", "Pengendara", "Outfit-ku!"],
  ["P11", "Pengendara", "Cok cok banjir teross!"],
  ["P12", "Pengendara", "Cok cok banjir teross! Cipratan!"],
  ["P13", "Pengendara", "BYUR!! Cok cok mogok kecebur!"],
  ["P14", "Pengendara", "BYUR!! Cok cok kelelep!"],
  ["P15", "Pengendara", "BRUK!! Cok mogok nyungsep salju!"],
  ["P16", "Pengendara", "BRUK!! Cok nyungsep salju!"],
  ["P17", "Pengendara", "Hampir mogok! Untung mode CUPU!"],
  ["P18", "Pengendara", "Hampir kelelep! Untung mode CUPU!"],
  ["P19", "Pengendara", "Kesandung salju! Untung mode CUPU!"],
  ["P20", "Pengendara", "Waduh cok, nabrak terop manten! Melu mangan rawon!"],
  ["P21", "Pengendara", "Waduh! Nabrak wit gedang tengah dalan!"],
  ["P22", "Pengendara", "Uhuk! Cumi darat, Rek!"],
  ["P23", "Pengendara", "Awas! Sein kiri belok kanan!"],
  ["P24", "Pengendara", "Woi!! Motor lawan arah!"],
  ["P25", "Pengendara", "Awas terop manten! Minggir ke lajur KANAN!"],
  ["P26", "Pengendara", "Awas terop manten! Minggir ke lajur KIRI!"],
  ["P27", "Pengendara", "TENG-TENG-TENG! Palang KA turun, REM sek Rek!"],
  ["P28", "Pengendara", "Awas sepur, Rek! Ojo nerobos palang!"],
  ["P29", "Pengendara", "Sepur lewat sek, sabar Rek!"],
  ["P30", "Pengendara", "Sepur wis lewat, gas terus Rek!"],
  ["P31", "Pengendara", "Nerobos lampu merah!"],
  ["P32", "Pengendara", "Tertib lampu merah!"],
  ["P33", "Pengendara", "Wis terang maneh, Rek! Gas!"],
  ["P34", "Pengendara", "Waduh mulai gerimis tipis-tipis..."],
  ["P35", "Pengendara", "Hujan deres! Cok siap-siap banjir!"],
  ["P36", "Pengendara", "Loh cok kok ujug-ujug mudun salju??!"],
  ["P37", "Pengendara", "Loh cok kok mudun salju??!"],
  ["P38", "Pengendara", "Wih Alun-Alun! Bau kupang lontong!"],
  ["P39", "Pengendara", "Nanjak Flyover Buduran, gas!"],
  ["P40", "Pengendara", "Segmen Strava: Flyover Buduran!"],
  ["P41", "Pengendara", "Bau belerang Tanggul Lapindo, Rek!"],
  ["P42", "Pengendara", "Naik Tol Layang Tambak Sumur! Gas pol!"],
  ["P43", "Pengendara", "Turunan Exit Pondok Candra di depan!"],
  ["P44", "Pengendara", "Budal, Rek!"],
  ["P45", "Pengendara", "BREEEM!! Blayer tipis, Rek!"],
  ["P46", "Pengendara", "Kring-kring!! Gowes terus!"],
  ["P47", "Pengendara", "Pemanasan dulu, Rek! Hap hap hap!"],
  ["P48", "Pengendara", "PRIIIT! Misi, Rek, orang lari!"],
  ["P49", "Pengendara", "Selamat mantenan, Rek! Numpang lewat!"],
  ["P51", "Pengendara", "STANDING REK!!"],
  ["P52", "Pengendara", "LOMPAT-LOMPAT REK!!"],
  ["P53", "Pengendara", "PAMER STANDING!!"],
  ["P54", "Pengendara", "LOMPAT PAMER!!"],
  ["P55", "Pengendara", "Nyelip mulus!"],
  ["P56", "Pengendara", "Es Teh Jumbo Rp3.000! Segerrr"],
  ["P57", "Pengendara", "Kanebo & Jas Hujan! Outfit kering"],
  ["P58", "Pengendara", "BRAK!! BABLAS GARDU TOL JUANDA!!"],
  ["P59", "Pengendara", "FUHH!! LOLOS TEKO PJR, REK! LANGSUNG NGOPI!"],
  ["J01", "PJR", "WOY PALANG TOL DITABRAK! MAS BERHENTI MAS!!"],
  ["J02", "PJR", "MAS BERHENTI MAS!!"],
  ["J03", "PJR", "COK MANDEKO IKI TOL!!"],
  ["J04", "PJR", "CONGOK WONG IKI!!"],
  ["J05", "PJR", "HEH MOTOR GAK OLEH MLEBU TOL!!"],
  ["J06", "PJR", "MINGGIR MAS! KENA TILANG KON!!"],
  ["J07", "PJR", "STOP MAS!! RODA EMPAT TOK IKI!!"],
  ["J08", "PJR", "WADUH NEKAT BABLAS TOL JUANDA!!"],
  ["J09", "PJR", "BERHENTI!! TURUN MAS, KENA TILANG PJR!!"],
  ["J10", "PJR", "Cok, jalan tol khusus roda 4 mas... motoran kok nekat bablas!"],
  ["J11", "PJR", "Cok, lari mlebu jalan tol... khusus roda 4 mas!"],
  ["J12", "PJR", "HEH! LAMPU ABANG KOK DITEROBOS!!"],
  ["J13", "PJR", "PALANG MUDUN KOK DITEROBOS!!"],
  ["J14", "PJR", "HELME ENDI, MAS?!"],
  ["J15", "PJR", "STANDING NANG NGAREPKU, WANI KON!!"],
  ["J16", "PJR", "NABRAK TERUS KON, MANDEK!!"],
  ["W01", "Pak Ogah", "Terus Mas, losss!"],
  ["N01", "Narator", "Mood habis. Pulang saja, ngopi sachet."],
  ["N02-01", "Narator", "Kopi Delta keburu tutup."],
  ["N02-02", "Narator", "Teras Sawah keburu tutup."],
  ["N02-03", "Narator", "Kopi Meva Sawah keburu tutup."],
  ["N02-04", "Narator", "mBlara Taman keburu tutup."],
  ["N02-05", "Narator", "Senja Tambak keburu tutup."],
  ["N02-06", "Narator", "Kopi Indische Waru keburu tutup."],
  ["N02-07", "Narator", "Lantai Dua Aloha keburu tutup."],
  ["N02-08", "Narator", "Ruangtuju Kota keburu tutup."],
  ["N02-09", "Narator", "Kopi Lingkar keburu tutup."],
  ["N02-10", "Narator", "Ndalem Porong keburu tutup."],
  ["N02-11", "Narator", "Rel Sebelah keburu tutup."],
  ["N02-12", "Narator", "Kopi Begadang keburu tutup."],
  ["N02-13", "Narator", "Titik Koma Pondok Candra keburu tutup."],
  ["N03", "Narator", "KETANGKAP PJR TOL JUANDA!!"],
  ["N04", "Narator", "Gagal ngopi"],
  ["N05-01", "Narator", "Sampai di Kopi Delta! Parkir dulu..."],
  ["N05-02", "Narator", "Sampai di Teras Sawah! Parkir dulu..."],
  ["N05-03", "Narator", "Sampai di Kopi Meva Sawah! Parkir dulu..."],
  ["N05-04", "Narator", "Sampai di mBlara Taman! Parkir dulu..."],
  ["N05-05", "Narator", "Sampai di Senja Tambak! Parkir dulu..."],
  ["N05-06", "Narator", "Sampai di Kopi Indische Waru! Parkir dulu..."],
  ["N05-07", "Narator", "Sampai di Lantai Dua Aloha! Parkir dulu..."],
  ["N05-08", "Narator", "Sampai di Ruangtuju Kota! Parkir dulu..."],
  ["N05-09", "Narator", "Sampai di Kopi Lingkar! Parkir dulu..."],
  ["N05-10", "Narator", "Sampai di Ndalem Porong! Parkir dulu..."],
  ["N05-11", "Narator", "Sampai di Rel Sebelah! Parkir dulu..."],
  ["N05-12", "Narator", "Sampai di Kopi Begadang! Parkir dulu..."],
  ["N05-13", "Narator", "Sampai di Titik Koma Pondok Candra! Parkir dulu..."],
  ["U01", "Emak-emak", "Lho Mas, aku lho wis sein!"],
  ["U02", "Emak-emak", "Matane dideleh endi, Mas?!"],
  ["U03", "Tukang bakso", "Bakso, Rek! Sek anget!"],
  ["U04", "Tukang bakso", "Heh! Baksoku tumpah kabeh!"],
  ["U05", "Sopir angkot", "Alun-alun, alun-alun! Kosong, kosong!"],
  ["U06", "Sopir angkot", "Woy, alon-alon talah!"],
  ["U07", "Tamu manten", "Monggo pinarak, Mas!"],
  ["U08", "Tamu manten", "Heh! Teropku ambruk, Cok!"],
  ["U09", "Penjaga palang", "Mandek, Mas! Sepure teko!"],
  ["U10", "Mbah ontel", "Alon-alon wae, Le."],
  ["U11", "Bocah-bocah", "Om, telolet Om!"],
  ["U12", "Sopir truk", "Ojo mepet-mepet, Cok!"]
];

const UCAPAN = {
  daftar: null, data: {}, saluran: {}, terakhir: {}, memuat: false,
  // Omongan yang sering terpicu diberi jeda lebih panjang (detik) supaya tidak cerewet
  JEDA: { P55:14, P09:6, P10:8, P51:8, P52:8, P53:6, P54:6, P01:0, P02:0, P03:0, P04:0 },
  VOLUME: { Pengendara:.95, PJR:.42, Narator:.9 },
  indeks: null,
  kunci: t => t.toLowerCase().split(" +")[0].replace(/^(pak ogah|bocah-bocah): /, "").replace(/[^a-z0-9]/g, ""),
  cari(teks){
    if (!this.indeks) this.indeks = new Map(NASKAH.map(n => [this.kunci(n[2]), n[0]]));
    return /^budal, /i.test(teks) ? "P44" : this.indeks.get(this.kunci(teks));
  },
  isi: id => NASKAH.find(n => n[0] === id),
  berkas(id){                                              // pengendara cewek punya rekaman sendiri: P01c
    const nama = id[0] === "P" && TOKOH[pilihan].cewek ? id + "c" : id;
    return this.daftar && this.daftar[nama] ? nama : null;
  },
  muatDaftar(){
    return this.janji || (this.janji = fetch("aset/suara/omongan/daftar.json", { cache:"no-cache" }).then(r => r.json()).then(d => { this.daftar = d; }).catch(() => { this.janji = null; }));
  },
  async siapkan(){                                         // diunduh pelan-pelan saat main; isi mp3 disimpan mentah supaya hemat memori
    if (this.memuat) return;
    this.memuat = true;
    try {
      await this.muatDaftar();
      for (const [id] of NASKAH){
        const f = this.perlu(id) && this.berkas(id);
        if (f && !this.data[f]) await this.ambil(f);
      }
    } catch(e){}
    this.memuat = false;
  },
  // Hanya yang dipakai di stage ini; sisanya (mis. pindah stage di Endless) diambil saat pertama kali dibutuhkan
  perlu(id){
    if (["J02","J04","J06","J12","J13","J14","J15","J16"].includes(id)) return !L.tol || +id.slice(1) < 12;   // polisi kota
    if (id[0] === "J" || id === "N03") return !!L.tol;
    return !id.includes("-") || +id.split("-")[1] === level + 1;
  },
  ambil(f){
    return fetch(`aset/suara/omongan/${f}.mp3`, { priority:"low" }).then(r => r.ok ? r.arrayBuffer() : null).then(b => { if (b) this.data[f] = b; return b; }).catch(() => null);
  },
  // Satu suara per saluran: omongan baru memotong yang lama. Hasilnya selesai saat suaranya habis.
  async putar(id, arah = 0, keras = 1){
    if (id && !this.daftar) await this.muatDaftar();
    const f = id && this.berkas(id);
    if (!f || typeof SUARA === "undefined" || !SUARA.aktif()) return false;
    const kini = performance.now() / 1000, jeda = this.JEDA[id] === undefined ? 4 : this.JEDA[id];
    if (this.terakhir[id] && kini - this.terakhir[id] < jeda) return false;
    this.terakhir[id] = kini;
    const tokoh = this.isi(id)[1], sal = tokoh === "Pengendara" || tokoh === "Narator" ? "dekat" : "warga";
    const giliran = (this.saluran[sal] && this.saluran[sal].giliran || 0) + 1;
    this.henti(sal);
    const ini = this.saluran[sal] = { giliran };
    const mentah = this.data[f] || await this.ambil(f);
    if (!mentah || this.saluran[sal] !== ini) return false;
    const buf = await ac.decodeAudioData(mentah.slice(0)).catch(() => null);
    if (!buf || this.saluran[sal] !== ini || SUARA.bisu) return false;
    const src = ac.createBufferSource(), g = ac.createGain();
    src.buffer = buf; g.gain.value = (this.VOLUME[tokoh] || .9) * keras;
    let ujung = src;
    const sambung = n => { ujung.connect(n); ujung = n; };
    if (tokoh === "PJR") this.megafon().forEach(sambung);
    sambung(g);
    if (arah && ac.createStereoPanner){ const p = ac.createStereoPanner(); p.pan.value = Math.max(-.8, Math.min(.8, arah)); sambung(p); }
    ujung.connect(keluaran());
    ini.src = src; ini.g = g;
    // teksnya bertahan sampai suaranya habis, kecuali sudah diganti pesan lain
    if (S.pesanId === id) S.pesanSisa = Math.max(S.pesanSisa, buf.duration + .2);
    if (tokoh === "PJR" && this.cari(S.teriakPolisi || "") === id) S.teriakSisa = Math.max(S.teriakSisa, buf.duration + .2);
    return new Promise(r => { src.onended = () => { if (this.saluran[sal] === ini) this.saluran[sal] = null; r(true); }; src.start(); });
  },
  megafon(){
    const hp = ac.createBiquadFilter(), ws = ac.createWaveShaper(), lp = ac.createBiquadFilter();
    hp.type = "highpass"; hp.frequency.value = 520; lp.type = "lowpass"; lp.frequency.value = 3200;
    if (!this.kurva) this.kurva = Float32Array.from({ length:256 }, (_, i) => Math.tanh((i / 127.5 - 1) * 3));
    ws.curve = this.kurva;
    return [hp, ws, lp];
  },
  henti(sal){
    const s = this.saluran[sal]; this.saluran[sal] = null;
    if (s && s.src) try { s.g.gain.setTargetAtTime(.0001, ac.currentTime, .02); s.src.stop(ac.currentTime + .1); } catch(e){}
  },
  hentiSemua(){ Object.keys(this.saluran).forEach(s => this.henti(s)); },
  bicara(sal){ return !!(this.saluran[sal] && this.saluran[sal].src); },
  teks(t){ const id = this.cari(t); if (id && id !== "N03") this.putar(id); return id; },
  async kalah(alasan){                                     // layar kalah: "Gagal ngopi" / "Ketangkap", lalu alasannya
    const id = alasan.split("\n").map(b => this.cari(b)).filter(i => i && /^[NJ]/.test(i));
    if (!id.length) id.push("N04"); else if (id[0][0] === "N" && id[0] !== "N03") id.unshift("N04");
    this.hentiSemua();
    for (const i of id){ if (S.jalan) return; await this.putar(i); }
  }
};

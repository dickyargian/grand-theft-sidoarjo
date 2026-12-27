"use strict";
// Gaya Boost: pose yang keluar saat BOOST, dipilih di Gayane. Hanya tampilan, tidak mengubah kecepatan atau poin.
const GAYA_BOOST = {
  motor: [
    { id:"normal",   nama:"Normal",       ket:"Duduk biasa, tanpa gaya." },
    { id:"superman", nama:"Superman",     ket:"Tengkurap di jok, kaki lurus ke belakang." },
    { id:"surfing",  nama:"Surfing",      ket:"Berdiri menyamping di jok, serasa di atas ombak." },
    { id:"aura",     nama:"Aura Farming", ket:"Berdiri di jok sambil memutar tangan, ala Pacu Jalur." },
    { id:"rebahan",  nama:"Rebahan",      ket:"Rebah santai, kaki naik ke setang." },
    { id:"dadah",    nama:"Dadah",        ket:"Duduk terbalik, melambai ke yang di belakang." },
    { id:"titanic",  nama:"Titanic",      ket:"Berdiri dengan tangan terentang." },
    { id:"semedi",   nama:"Semedi",       ket:"Bersila sampai melayang di atas jok." },
    { id:"emak",     nama:"Emak-emak",    ket:"Duduk menyamping sambil teleponan." },
    { id:"acak",     nama:"Acak",         ket:"Ganti gaya tiap kali boost." }
  ],
  gowes: [
    { id:"normal",    nama:"Normal",       ket:"Gowes biasa, tanpa gaya." },
    { id:"superman",  nama:"Superman",     ket:"Perut di sadel, kaki lurus ke belakang." },
    { id:"supertuck", nama:"Super Tuck",   ket:"Meringkuk di batang sepeda, ala pembalap di turunan." },
    { id:"kakimekar", nama:"Kaki Mekar",   ket:"Kaki lepas dari pedal dan terbuka lebar." },
    { id:"sedekap",   nama:"Sedekap",      ket:"Lepas setang, tangan dilipat, tetap mengayuh." },
    { id:"ngontel",   nama:"Ngontel Edan", ket:"Berdiri mengayuh, sepeda goyang kiri-kanan." },
    { id:"kepak",     nama:"Kepak Burung", ket:"Lepas setang, tangan mengepak." },
    { id:"acak",      nama:"Acak",         ket:"Ganti gaya tiap kali boost." }
  ],
  lari: [
    { id:"normal",   nama:"Normal",    ket:"Lari biasa, cuma lebih kencang." },
    { id:"ninja",    nama:"Ninja",     ket:"Badan condong, tangan lurus ke belakang." },
    { id:"phoebe",   nama:"Phoebe",    ket:"Tangan dan kaki ke mana-mana." },
    { id:"pesawat",  nama:"Pesawat",   ket:"Tangan terentang, miring saat belok." },
    { id:"panik",    nama:"Panik",     ket:"Dua tangan di atas, seperti dikejar anjing." },
    { id:"jaranan",  nama:"Jaranan",   ket:"Lompat-lompat naik kuda lumping." },
    { id:"robot",    nama:"Robot",     ket:"Badan kaku, gerak patah-patah." },
    { id:"moonwalk", nama:"Moonwalk",  ket:"Lari mundur sambil pegang topi." },
    { id:"acak",     nama:"Acak",      ket:"Ganti gaya tiap kali boost." }
  ]
};
const SIMPAN_GAYA = { motor:["gts.gayaMotor", "normal"], gowes:["gts.gayaGowes", "normal"], lari:["gts.gayaLari", "ninja"] };
const gayaPilihan = {};
for (const k in SIMPAN_GAYA){
  const [kunci, bawaan] = SIMPAN_GAYA[k], id = baca(kunci, bawaan);
  gayaPilihan[k] = GAYA_BOOST[k].some(g => g.id === id) ? id : bawaan;
}
const kelasGaya = mp => mp.lari ? "lari" : mp.gowes ? "gowes" : "motor";
function pilihGayaBoost(kelas, id){
  if (!GAYA_BOOST[kelas].some(g => g.id === id)) return;
  gayaPilihan[kelas] = id; tulis(SIMPAN_GAYA[kelas][0], id);
}
const _acakGaya = { kelas:"", id:null, nyala:false };
// id gaya yang harus tampil, atau null untuk pose biasa. pamer = jam (ms) saat diperagakan di Gayane.
function gayaBoostKini(kelas, boost, pamer = 0){
  const id = gayaPilihan[kelas], mulai = boost && (!_acakGaya.nyala || _acakGaya.kelas !== kelas);
  _acakGaya.nyala = boost;
  if (id === "normal") return null;
  if (id !== "acak") return id;
  const isi = GAYA_BOOST[kelas].filter(g => g.id !== "normal" && g.id !== "acak");
  if (pamer) return isi[Math.floor(pamer/2600) % isi.length].id;
  if (mulai || _acakGaya.kelas !== kelas){
    const sisa = isi.filter(g => g.id !== _acakGaya.id);
    _acakGaya.kelas = kelas; _acakGaya.id = sisa[Math.floor(Math.random()*sisa.length)].id;
  }
  return _acakGaya.id;
}

// ---------- gerakan ----------
// Tiap gaya mengisi G: pinggul, badan, kepala, tangan, dan kaki. Yang tidak diisi tetap memakai pose biasa.
// Arah: depan = -z, kanan = +x. G.yaw/roll memutar tubuh terhadap titik (0, py, pz), jadi angka di dalamnya tetap ditulis seolah menghadap depan.
// c: p pose kendaraan, t detik, alas tinggi permukaan jok, b belok yang dihaluskan, putar sudut langkah lari
const { sin, cos, abs, max, PI } = Math, SAMPING = PI/2;
function tengkurap(G, c, rapat){                                 // tangan tetap di setang, badan mendatar di atas jok
  const { p, t } = c, th = 1.44, hy = p.seatY + rapat, dx = p.handR[0] - .188, dy = p.handR[1] - (hy + .02 + .43*cos(th));
  const jauh = Math.sqrt(max(.05, .46*.46 - dx*dx - dy*dy)), hz = p.handR[2] + jauh + .43*sin(th);
  G.pinggul.set(0, hy, hz); G.badan.set(-th, 0, sin(t*5)*.03); G.kepala.set(.12, G.kepala.y, 0); G.panggul = -1.25;
  G.roll = -c.b*.2; G.py = p.seatY; G.pz = p.seatZ;
  G.tiap((s, kaki) => {
    kaki.U.set(s*.1, hy + .05 + sin(t*9 + s*1.6)*.035, hz + .845); kaki.K.set(s*.1, -1, 0); kaki.jinjit = -2.35;
  });
}
function berdiri(G, c, tekukan, lebar){                          // telapak di jok, satu di depan satu di belakang
  const { alas, p } = c;
  G.py = alas; G.pz = p.seatZ;
  G.pinggul.set(0, alas + .89 - tekukan, p.seatZ + .03); G.panggul = 0;
  G.tiap((s, kaki) => { kaki.U.set(s*.075, alas + .085, p.seatZ + s*lebar); kaki.K.set(s*.35, .1, -1); kaki.jinjit = 0; });
}
const GERAK_GAYA = {
  superman(G, c){ tengkurap(G, c, .05); },
  surfing(G, c){
    const { t, alas, p } = c, ombak = sin(t*2.8), hy = alas + .66 + sin(t*5.6)*.025;
    G.yaw = SAMPING; G.roll = -c.b*.3 + ombak*.08; G.py = alas; G.pz = p.seatZ;
    G.pinggul.set(-.03, hy, p.seatZ + .1); G.badan.set(-.3, .12, .1 - ombak*.12); G.kepala.set(-.04, -1.25, 0); G.panggul = 0;
    G.tiap((s, kaki, tangan) => {
      kaki.U.set(s*.25, alas + .085, p.seatZ - .01); kaki.K.set(s*.75, .1, -1); kaki.jinjit = 0;
      tangan.lepas(s*(s > 0 ? .66 : .6), hy + (s > 0 ? .4 : .56) + sin(t*4.4 + s)*.06, p.seatZ - .06, 0, -1, .25);
    });
  },
  aura(G, c){
    const { t, p } = c, ayun = sin(t*3.6);
    berdiri(G, c, .07, .13); G.roll = -c.b*.12;
    G.pinggul.x = ayun*.06; G.badan.set(-.04, ayun*.22, -ayun*.12); G.kepala.set(.08, -ayun*.15, ayun*.1);
    const y = G.pinggul.y + .44, z = p.seatZ;
    G.tiap((s, kaki, tangan) => {                                // dua tangan berputar bergantian di samping bahu
      const u = t*7.2 + (s > 0 ? 0 : PI*.8);
      tangan.lepas(s*(.44 + .13*cos(u)), y + .02 + .22*sin(u), z - .16, s*.7, -.8, .3);
    });
  },
  rebahan(G, c){
    const { t, p } = c, hy = p.seatY + .02, hz = p.seatZ - .04, g = p.grip;
    G.roll = -c.b*.1; G.py = p.seatY; G.pz = p.seatZ;
    G.pinggul.set(0, hy, hz); G.badan.set(1.0, 0, sin(t*2)*.03); G.kepala.set(-.02, G.kepala.y + sin(t*1.7)*.12, 0); G.panggul = .5;
    G.tiap((s, kaki, tangan) => {                                // tumit di setang, tangan jadi bantal
      kaki.U.set(s*.15, g.a[1] + .13, g.a[2] + .02); kaki.K.set(s*.35, 1, .1); kaki.jinjit = .95 + sin(t*6 + s)*.14;
      tangan.lepas(s*.12, hy + .4, hz + .57, s, -.1, .25);
    });
  },
  dadah(G, c){
    const { t, p } = c, hy = p.seatY, hz = p.seatZ + .06;
    G.yaw = PI; G.roll = -c.b*.12; G.py = p.seatY; G.pz = p.seatZ;
    G.pinggul.set(0, hy, hz); G.badan.set(-.04, sin(t*4.5)*.08, sin(t*4.5)*.07); G.kepala.set(.02, sin(t*2.2)*.2, sin(t*4.5)*.1); G.panggul = 0;
    G.tiap((s, kaki, tangan) => {
      kaki.U.set(s*.27, max(.16, hy - .5), p.seatZ - .14); kaki.K.set(s*.7, .1, -1); kaki.jinjit = -.2;
      if (s > 0) tangan.lepas(.4 + sin(t*10)*.14, hy + .84, hz - .06, .9, -.3, .1);
      else       tangan.lepas(-.24, hy - .02, hz + .16, -.8, 0, .7);
    });
  },
  titanic(G, c){
    const { t, p } = c, a = sin(t*2.4)*.05;
    berdiri(G, c, .03, .11); G.roll = -c.b*.2 + a*.6;
    G.badan.set(.07, 0, 0); G.kepala.set(.2, 0, 0);
    const y = G.pinggul.y + .47;
    G.tiap((s, kaki, tangan) => tangan.lepas(s*.77, y + s*a + .04, p.seatZ + .02, 0, -1, .3));
  },
  semedi(G, c){
    const { t, p } = c, hy = p.seatY + .22 + sin(t*2.4)*.05, hz = p.seatZ;
    G.yaw = sin(t*1.1)*.35; G.roll = -c.b*.1; G.py = p.seatY; G.pz = hz;
    G.pinggul.set(0, hy, hz); G.badan.set(0, 0, 0); G.kepala.set(-.12, 0, 0); G.panggul = 0;
    G.tiap((s, kaki, tangan) => {
      kaki.U.set(-s*.15, hy - .05 + (s > 0 ? .05 : 0), hz - .25); kaki.K.set(s, .06, -.3); kaki.jinjit = 0;
      tangan.lepas(s*.38, hy + .09, hz - .2, s*.8, -.5, .5);
    });
  },
  emak(G, c){
    const { t, p } = c, hy = p.seatY, hz = p.seatZ;
    G.yaw = SAMPING; G.roll = -c.b*.12; G.py = p.seatY; G.pz = hz;
    G.pinggul.set(-.02, hy, hz); G.badan.set(0, -.3, sin(t*2.2)*.03); G.kepala.set(-.02, -1.1 + sin(t*2.7)*.12, .1 + sin(t*5.4)*.05); G.panggul = 0;
    G.tiap((s, kaki, tangan) => {
      kaki.U.set(s*.06, max(.17, hy - .56), hz - .34 - (s > 0 ? .05 : 0)); kaki.K.set(s*.1, .4, -1); kaki.jinjit = sin(t*3 + s)*.12;
      if (s > 0) tangan.lepas(hz - p.handR[2] - .06, p.handR[1] + .03, hz + .18, .5, -.7, .5);   // satu tangan tetap menyetir
      else       tangan.lepas(-.2, hy + .62, hz - .05, -.9, -.6, -.1);                            // satu lagi memegang telepon
    });
  },
  supertuck(G, c){
    const { p } = c, hy = p.seatY - .15, hz = p.seatZ - .24, [cx, cy, cz, cr] = p.crank;
    G.roll = -c.b*.12; G.pinggul.set(0, hy, hz); G.badan.set(-1.3, 0, 0); G.kepala.set(.06, G.kepala.y, 0); G.panggul = -.9;
    G.tiap((s, kaki, tangan) => { kaki.U.set(s*cx, cy, cz - s*cr); kaki.K.set(s*.4, .3, -1); kaki.jinjit = 0; tangan.K.set(s*.35, -.5, .8); });
  },
  kakimekar(G, c){
    const { t, p } = c, hz = p.seatZ;
    G.badan.x += .06; G.badan.z += sin(t*5)*.05; G.kepala.set(.1, G.kepala.y, sin(t*5)*.08);
    G.tiap((s, kaki) => {
      kaki.U.set(s*(.68 + sin(t*8)*.04), p.seatY - .24 + sin(t*8 + s*.8)*.06, hz - .42); kaki.K.set(s*.2, 1, .2); kaki.jinjit = .5;
    });
  },
  sedekap(G, c){
    const { t, p } = c, hz = p.seatZ;
    G.badan.set(.02, sin(t*2)*.08, G.badan.z*.5); G.kepala.set(.12, G.kepala.y + sin(t*2)*.18, 0); G.panggul = 0;
    const y = G.pinggul.y + .3;
    G.tiap((s, kaki, tangan) => tangan.lepas(-s*.13, y + (s > 0 ? .04 : -.02), hz - .17, s, -.6, .25));
  },
  ngontel(G, c){
    const { t, p } = c, ayun = sin(t*9);
    G.goyang = ayun*.34; G.roll = -ayun*.13; G.py = 0; G.pz = p.seatZ;
    G.pinggul.set(-ayun*.05, p.seatY + .03 + abs(ayun)*.03, p.seatZ - .2); G.badan.set(-.72, ayun*.1, -ayun*.12); G.kepala.set(-.02, G.kepala.y, ayun*.14);
  },
  kepak(G, c){
    const { t, p } = c, f = sin(t*7.5);
    G.badan.set(-.22, 0, G.badan.z*.5); G.kepala.set(.14, G.kepala.y, 0); G.pinggul.y -= f*.012;
    const y = G.pinggul.y + .43;
    G.tiap((s, kaki, tangan) => tangan.lepas(s*(.72 - abs(f)*.1), y + f*.36, p.seatZ - .1, 0, -1 - f*.4, .5));
  },
  phoebe(G, c){
    const { putar } = c, u = putar*.75;
    G.pinggul.y += .03; G.badan.set(-.12, sin(putar)*.3, sin(putar + 1)*.16); G.kepala.set(.06, sin(u)*.3, sin(putar)*.24);
    G.tiap((s, kaki, tangan) => {
      const th = putar + (s > 0 ? 0 : PI), naik = max(0, -cos(th + .6)), w = u*2 + (s > 0 ? 0 : PI*.8);
      kaki.U.set(s*(.13 + .34*naik), .085 + .36*naik, .36*sin(th)); kaki.K.set(s*(.2 + naik), .1, -1); kaki.jinjit = -.5*naik;
      tangan.lepas(s*(.45 + .16*sin(w)), G.pinggul.y + .46 + .42*cos(w), -.1 + .3*sin(w), s*.6, -.6, .5);
    });
  },
  pesawat(G, c){
    const { t } = c, a = sin(t*2.6)*.16;
    G.roll = -c.b*.34 + a; G.badan.set(-.36, 0, 0); G.kepala.set(.06, G.kepala.y, 0);
    G.tiap((s, kaki, tangan) => tangan.lepas(s*.76, G.pinggul.y + .43, -.12, 0, -1, .4));
  },
  panik(G, c){
    const { t, putar } = c;
    G.badan.set(.04, sin(t*7)*.14, sin(t*14)*.06); G.kepala.set(.08, sin(t*11)*.5, sin(t*14)*.1);
    G.tiap((s, kaki, tangan) => {
      kaki.U.y += .1*max(0, -cos(putar + (s > 0 ? 0 : PI) + .6));
      tangan.lepas(s*(.3 + sin(t*17 + s)*.12), G.pinggul.y + .92 + cos(t*15 + s)*.07, -.06, s*.9, -.4, .3);
    });
  },
  jaranan(G, c){
    const { putar } = c, u = putar*.62, hop = abs(sin(u)), hy = .8 + hop*.17;
    G.pinggul.set(0, hy, 0); G.badan.set(-.1 + cos(u*2)*.1, sin(u)*.08, 0); G.kepala.set(.04 - cos(u*2)*.12, sin(u)*.3, sin(u)*.12); G.panggul = 0;
    G.jaran = true; G.jaranSudut = cos(u*2)*.16; G.yaw = sin(u)*.2;
    G.tiap((s, kaki, tangan) => {                                // satu kaki selalu di depan, seperti kuda berlari
      kaki.U.set(s*.15, .085 + hop*.2, -s*.2 + cos(u*2)*.12); kaki.K.set(s*.45, .1, -1); kaki.jinjit = -.35*hop;
      tangan.lepas(s*.09, hy + .24 + hop*.03, -.36, s*.9, -.6, .3);
    });
  },
  robot(G, c){
    const patah = x => { const l = PI/2, n = Math.floor(x/l), f = (x/l - n); return (n + Math.min(1, f*3))*l; };   // bergerak cepat lalu berhenti
    const u = patah(c.putar*.8);
    G.pinggul.set(0, .87, 0); G.badan.set(0, sin(u)*.2, 0); G.kepala.set(0, -sin(u)*.5, 0); G.panggul = 0;
    G.tiap((s, kaki, tangan) => {
      const v = u + (s > 0 ? 0 : PI), a = sin(v), naik = .5 - .5*a;                       // lengan lurus: 0 di samping badan, 1 terangkat di depan
      kaki.U.set(s*.1, .085 + .1*max(0, -cos(v)), .3*a); kaki.K.set(0, .1, -1); kaki.jinjit = 0;
      tangan.lepas(s*.22, G.pinggul.y + .45 - .6*cos(naik*2.5), -.6*sin(naik*2.5), s*.2, -.3, 1);
    });
  },
  moonwalk(G, c){
    const { putar, t } = c, u = putar*.5;
    G.yaw = PI; G.pz = 0; G.py = 0; G.pinggul.set(sin(u)*.03, .84, .02); G.badan.set(-.12, sin(u)*.1, 0); G.kepala.set(-.16, sin(t*1.6)*.15, 0); G.panggul = 0;
    G.tiap((s, kaki, tangan) => {
      const v = u + (s > 0 ? 0 : PI), jinjit = max(0, cos(v));                            // satu telapak meluncur, satu lagi berjinjit
      kaki.U.set(s*.1, .085 + jinjit*.09, .27*sin(v)); kaki.K.set(s*.15, .1, -1); kaki.jinjit = -jinjit*.75;
      if (s > 0) tangan.lepas(.16, G.pinggul.y + .74, -.24, .95, -.4, 0);
      else       tangan.lepas(-.32, G.pinggul.y - .02, -.05 + sin(v)*.2, -.6, -.2, .8);
    });
  }
};

// Kuda lumping dibuat sekali per tokoh saat pertama dipakai
function kudaLumping(r){
  if (r.jaran) return r.jaran;
  const g = r.jaran = new THREE.Group(), anyam = gaya(0xe9dcc0, .9), merah = gaya(0xb3261e, .8), hitam = gaya(0x231f1e, .8);
  panel(g, anyam, [[-.44,.06,.05],[.24,.07,.06],[.4,.4,.05],[.47,.5,.02],[.53,.42,.03],[.74,.27,.04],[.71,.17,.03],[.53,.22,.04],[.44,-.08,.08],[.28,-.16,.05],[-.34,-.16,.06],[-.48,-.06,.04]], .034, {halus:.008});
  panel(g, merah, [[.16,.08,.02],[.33,.44,.03],[.42,.48,.02],[.27,.07,.02]], .044, {halus:.008});
  panel(g, hitam, [[-.42,.05,.03],[-.56,.02,.04],[-.62,-.3,.03],[-.52,-.26,.03],[-.44,-.05,.03]], .03, {halus:.008});
  kotak(g, merah, 0,-.02,.0, .042,.16,.07); kotak(g, merah, 0,-.02,-.3, .042,.16,.05);
  for (const s of [-1,1]) bola(g, hitam, s*.018,.34,-.56, .01,.02,.02);
  g.userData.sembunyi = true; g.visible = false; r.orang.add(g);
  return g;
}

// Campur pose biasa dengan gaya, lalu hitung ulang siku dan lutut. Dipanggil di akhir animasi().
let _gg = null;
function wadahGaya(){
  const v = () => new THREE.Vector3();
  const kaki = () => ({ U:v(), K:v(), jinjit:0 });
  const tangan = () => { const o = { U:v(), K:v(), bebas:false, lepas(x, y, z, kx, ky, kz){ o.bebas = true; o.U.set(x, y, z); o.K.set(kx, ky, kz); } }; return o; };
  const G = { pinggul:v(), badan:v(), kepala:v(), kaki:[kaki(), kaki()], tangan:[tangan(), tangan()], pivot:v(), h:v(), v:v(), w:v(),
    tiap(f){ f(-1, G.kaki[0], G.tangan[0]); f(1, G.kaki[1], G.tangan[1]); } };
  return G;
}
function terapkanGaya(r, a, p){
  const k = r.keadaan, minta = a.gaya && GERAK_GAYA[a.gaya] ? a.gaya : null;
  k.goyang = 0;
  if (a.pov){ k.nGaya = 0; return; }
  if (minta && minta !== k.gaya){ k.gaya = minta; k.nGaya = Math.min(k.nGaya || 0, .12); }
  k.nGaya = (k.nGaya || 0) + ((minta ? 1 : 0) - (k.nGaya || 0))*(a.t ? .17 : 1);
  k.bGaya = (k.bGaya || 0) + (a.belok - (k.bGaya || 0))*.12;
  const n = k.nGaya; if (n < .005){ if (!minta) k.nGaya = 0; return; }
  const G = _gg || (_gg = wadahGaya()), campur = (x, y) => x + (y - x)*n;

  // mulai dari pose biasa
  const T = r.torso, geser = G.w.copy(r.pinggul.position).sub(T.position); geser.y += .02;
  G.pinggul.copy(T.position); G.pinggul.y -= .02; G.h.copy(G.pinggul);
  G.badan.set(T.rotation.x, T.rotation.y, T.rotation.z); G.kepala.set(r.muka.rotation.x, r.muka.rotation.y, r.muka.rotation.z);
  G.panggul = r.pinggul.rotation.x; G.yaw = G.roll = G.goyang = 0; G.py = p.seatY; G.pz = p.lari ? 0 : p.seatZ; G.jaran = false;
  r.sisi.forEach(({s, kaki, lengan}, i) => {
    const gk = G.kaki[i], gt = G.tangan[i];
    gk.U.copy(kaki.U); gk.K.set(s*.2, .25, -1); gk.jinjit = kaki.sepatu.rotation.x;
    gt.bebas = !!p.lari; gt.U.copy(lengan.U); gt.K.set(s*(p.lari ? .4 : .9), -.55, p.lari ? 1 : .35);
  });
  GERAK_GAYA[k.gaya](G, { p, t:a.t, alas:p.seatY - .09, b:k.bGaya, putar:a.jarak*PI*2/LANGKAH_LARI });
  k.goyang = G.goyang*n;

  // tubuh berputar terhadap jok
  const o = r.orang; o.rotation.order = "ZYX"; o.rotation.set(0, G.yaw*n, G.roll*n);
  G.pivot.set(0, G.py, G.pz); o.position.copy(G.pivot).sub(G.v.copy(G.pivot).applyEuler(o.rotation));

  G.pinggul.lerpVectors(G.h, G.pinggul, n);
  r.pinggul.position.copy(G.pinggul).addScaledVector(geser, 1 - n); r.pinggul.rotation.x = campur(r.pinggul.rotation.x, G.panggul); r.pinggul.rotation.y *= 1 - n;
  T.position.copy(G.pinggul); T.position.y += .02;
  T.rotation.set(campur(T.rotation.x, G.badan.x), campur(T.rotation.y, G.badan.y), campur(T.rotation.z, G.badan.z)); T.updateMatrix();
  tengkuk.set(0, .515, 0).applyMatrix4(T.matrix);
  G.v.copy(tengkuk).sub(T.position).normalize(); G.v.y += 1; G.v.normalize().multiplyScalar(.14);              // kepala mengikuti separuh condong badan
  r.muka.position.set(tengkuk.x + G.v.x*n, tengkuk.y + campur(.135, G.v.y), tengkuk.z + campur(-.025, G.v.z));
  r.muka.rotation.set(campur(r.muka.rotation.x, G.kepala.x), campur(r.muka.rotation.y, G.kepala.y), campur(r.muka.rotation.z, G.kepala.z));
  _a.copy(tengkuk); _a.y -= .02; _b.copy(r.muka.position); _b.y -= .06; arahkan(r.leher, _a, _b);

  const jangkau = (pangkal, ujung, maks) => { G.v.subVectors(ujung, pangkal); const d = G.v.length(); if (d > maks) ujung.copy(pangkal).addScaledVector(G.v, maks/d); };
  r.sisi.forEach(({s, kaki, lengan}, i) => {
    const gk = G.kaki[i], gt = G.tangan[i];
    kaki.L.set(G.pinggul.x + s*.095, G.pinggul.y - .025, G.pinggul.z - .02*(1 - n));
    kaki.U.lerp(gk.U, n); jangkau(kaki.L, kaki.U, .858);
    tekuk(kaki.L, kaki.U, .43, .43, kutubKaki.set(s*.2, .25, -1).lerp(gk.K, n), kaki.P);
    pasangKakiAksen(kaki, s);
    const j = campur(kaki.sepatu.rotation.x, gk.jinjit), cj = cos(j), sj = sin(j);
    kaki.sepatu.position.set(kaki.U.x, kaki.U.y - .035*cj + .03*sj, kaki.U.z - .035*sj - .03*cj); kaki.sepatu.rotation.set(j, kaki.sepatu.rotation.y*(1 - n), 0);

    lengan.L.set(s*(r.buntut ? .165 : .188), .43, 0).applyMatrix4(T.matrix);
    if (gt.bebas){ lengan.U.lerp(gt.U, n); jangkau(lengan.L, lengan.U, .603); }
    else tanganDiStang(lengan, s, p);
    tekuk(lengan.L, lengan.U, .305, .3, kutubTangan.set(s*(p.lari ? .4 : .9), -.55, p.lari ? 1 : .35).lerp(gt.K, n), lengan.S);
    pasangLenganAksen(lengan);
    if (gt.bebas) tanganBebas(lengan);
  });
  if (G.jaran){
    const kuda = kudaLumping(r); kuda.visible = n > .4;
    kuda.position.set(0, G.pinggul.y - .02, G.pinggul.z - .04); kuda.rotation.set(G.jaranSudut, 0, 0);
  }
}

// Buron polisi di stage kota: aturan pelanggaran, kejaran, dan polisi jaga. Kejaran tol punya aturan sendiri di inti.js.
// Fungsi aturan (atas) diuji dengan: node alat/uji-polisi.mjs
const POLISI = { MULAI:50, LAJU:1.2, BOOST:3, NYELIP:6, NABRAK:12, AMAN:4, LOLOS:3, JEDA:15, BONUS:150, MOOD:10,
  FAKTOR:{ cupu:.84, umume:.92, darjo:1 }, PELAN:25/3.6, DEKAT:12, PERINGATAN:60, NABRAK_KALI:3, NABRAK_DETIK:15 };
const keadaanPolisi = () => ({ polisiT:0, polisiPenuh:0, polisiJeda:0, polisiTegur:false, polisiSebab:"", tabrakan:[] });
// "kejar": jadi buron; "tegur": peringatan pertama di CUPU; "lama": pakai hukuman biasa; "dikejar": sudah buron, tidak dihukum lagi
function langgar(S, diff, tol){
  if (tol) return "lama";
  if (S.kejarPolisi) return "dikejar";
  if (S.polisiJeda > 0) return "lama";
  if (diff === "cupu" && !S.polisiTegur){ S.polisiTegur = true; S.polisiJeda = POLISI.JEDA; return "tegur"; }
  S.kejarPolisi = true; S.jarakPolisi = POLISI.MULAI; S.polisiT = S.polisiPenuh = 0; S.tabrakan = [];
  return "kejar";
}
// Secepat yang bisa dicapai pemain di titik ini tanpa boost, jadi tanjakan, banjir, sepeda, dan lari tetap adil
function kecepatanPolisi(mp, diff, tanjakan, banjir){
  const v = Math.max(8, Math.min(mp.topSpeed + 2.5, mp.topSpeed - tanjakan * mp.tanjak));
  return (banjir ? Math.min(v, 8.4) : v) * (POLISI.FAKTOR[diff] || POLISI.FAKTOR.umume);
}
// beku: menunggu palang kereta, polisi ikut berhenti
function majuKejar(S, dt, vPolisi, beku){
  if (!S.kejarPolisi){ if (S.polisiJeda > 0) S.polisiJeda -= dt; return null; }
  S.polisiT += dt;
  if (!beku) S.jarakPolisi += ((S.v - vPolisi) * POLISI.LAJU + (S.boosting ? POLISI.BOOST : 0)) * dt;
  S.jarakPolisi = Math.max(beku || S.polisiT < POLISI.AMAN ? 1 : 0, Math.min(100, S.jarakPolisi));
  S.polisiPenuh = S.jarakPolisi >= 100 ? S.polisiPenuh + dt : 0;
  const hasil = S.jarakPolisi <= 0 || S.mood <= 0 ? "tangkap" : S.polisiPenuh >= POLISI.LOLOS ? "lolos" : null;
  if (hasil){ S.kejarPolisi = false; S.polisiJeda = POLISI.JEDA; }
  return hasil;
}
function catatTabrak(S){
  S.tabrakan = S.tabrakan.filter(t => S.t - t < POLISI.NABRAK_DETIK); S.tabrakan.push(S.t);
  return S.tabrakan.length >= POLISI.NABRAK_KALI;
}
function pilihTitikJaga(jarak, hindari, acak){
  const bisa = [];
  for (let m = Math.ceil(jarak*.3); m <= jarak*.7; m += 5) if (hindari.every(([p, r]) => Math.abs(p - m) >= r)) bisa.push(m);
  return bisa.length ? bisa[Math.floor(acak() * bisa.length)] : null;
}

// ---------- sambungan ke permainan ----------
const SEBAB_POLISI = {
  lampu:   ["HEH! LAMPU ABANG KOK DITEROBOS!!", "Kena tilang: nerobos lampu merah."],
  palang:  ["PALANG MUDUN KOK DITEROBOS!!", "Kena tilang: nerobos palang kereta."],
  nabrak:  ["NABRAK TERUS KON, MANDEK!!", "Kena tilang: ugal-ugalan, nabrak terus."],
  standing:["STANDING NANG NGAREPKU, WANI KON!!", "Kena tilang: standing di depan polisi."],
  helm:    ["HELME ENDI, MAS?!", "Kena tilang: naik motor tidak pakai helm."]
};
const TERIAKAN_POLISI = ["MAS BERHENTI MAS!!", "CONGOK WONG IKI!!", "MINGGIR MAS! KENA TILANG KON!!"];
let JAGA = null;                                                  // polisi yang berjaga di pinggir jalan
const tanpaHelm = () => { const mp = motorAktif(), h = HELM_LIST.find(x => x.id === helmAktif); return !mp.gowes && !mp.lari && !!h && h.grup === "topi"; };
function teriakPolisi(teks){ S.teriakPolisi = teks; S.teriakSisa = 2.7; UCAPAN.teks(teks); if (SUARA.megafon) SUARA.megafon(); }
// Hasil "lama" berarti hukuman biasa yang berlaku; selain itu sudah diurus polisi, mood tidak dipotong
function langgarPolisi(sebab){
  const h = langgar(S, diffAktif().id, !!L.tol);
  if (h === "kejar"){ S.polisiSebab = sebab; S.teriakT = 3.6; teriakPolisi(SEBAB_POLISI[sebab][0]); }
  if (h === "tegur"){ teriakPolisi(SEBAB_POLISI[sebab][0]); pesan("Untung cuma ditegur! Ojo diulangi, Rek!", "waspada"); }
  return h;
}
function lolosPolisi(){
  S.kejarPolisi = false; S.polisiJeda = POLISI.JEDA; S.teriakPolisi = ""; S.teriakSisa = 0;
  S.bonusKhas += POLISI.BONUS; S.mood = Math.min(100, S.mood + POLISI.MOOD);
  if (SUARA.stopSirine) SUARA.stopSirine();
  pesan(`LOLOS TEKO POLISI, REK! +${Math.round(POLISI.BONUS * diffAktif().poin)}`);
}
function tangkapPolisi(){
  S.ditangkap = true; S.boosting = false; S.ditangkapT = 0; S.kejarPolisi = false; S.wheelie = 0; lepasSemua();
  teriakPolisi(TERIAKAN_POLISI[2]); pesan("KETANGKAP POLISI!!", "waspada");
  if (SUARA.stopSirine) SUARA.stopSirine();
  if (SUARA.ditangkapPolisi) SUARA.ditangkapPolisi();
}
// Dipanggil tiap frame di stage kota; true berarti baru saja tertangkap
function majuPolisi(dt, sebelum){
  const mp = motorAktif(), dekatKA = KERETA.find(ka => ka.aktif);
  if (JAGA && !S.kejarPolisi){
    const d = JAGA.m - S.m, cepat = S.v >= POLISI.PELAN;
    if (!JAGA.sapa && d > 0 && d < POLISI.PERINGATAN){
      JAGA.sapa = true; pesan(tanpaHelm() ? "Ada polisi! Gak helman, alon-alon Rek!" : "Ada polisi jaga di depan, Rek!", "waspada");
    }
    if (Math.abs(d) < POLISI.DEKAT && cepat && S.wheelie > .35 && !mp.lari) langgarPolisi("standing");
    else if (sebelum < JAGA.m && S.m >= JAGA.m && tanpaHelm()){ if (cepat) langgarPolisi("helm"); else pesan("Aman, polisine gak curiga!"); }
  }
  const banjir = BANJIR.some(b => S.m >= b.dari && S.m <= b.sampai);
  // Palang turun: polisi berhenti juga. Kalau pemain sudah di seberang, polisi tertahan di belakang palang.
  const vPolisi = dekatKA && dekatKA.m <= S.m ? 0 : kecepatanPolisi(mp, diffAktif().id, miring(S.m), banjir);
  const hasil = majuKejar(S, dt, vPolisi, !!dekatKA && dekatKA.m > S.m);
  if (hasil === "lolos") lolosPolisi();
  if (hasil === "tangkap"){ tangkapPolisi(); return true; }
  if (S.kejarPolisi && (S.teriakT -= dt) <= 0){
    teriakPolisi(TERIAKAN_POLISI[S.teriakIdx++ % TERIAKAN_POLISI.length]);
    S.teriakT = (S.jarakPolisi < 38 ? 3.1 : 4.4) + Math.random() * 1.1;
  }
  return false;
}
function taruhPolisiJaga(L){
  JAGA = null;
  if (L.tol) return;
  const hindari = [...LAMPU.map(l => [l.m, 40]), ...KERETA.map(k => [k.m, 90]), ...TEROP.map(t => [t.m, 40])];
  for (let m = 0; m < L.jarak; m += 5) if (tinggi(m) > .4) hindari.push([m, 25]);
  const m = pilihTitikJaga(L.jarak, hindari, Math.random);
  if (m === null) return;
  const g = new THREE.Group(), mobil = mobilPolisiPJR(true), petugas = petugasPJR();
  mobil.position.set(-1.3, 0, -3); petugas.position.set(.25, 0, 1); petugas.rotation.y = Math.PI; g.add(mobil, petugas);
  taruh(g, -4.75, m); JAGA = { m, sapa:false };
}

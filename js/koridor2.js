"use strict";
// Koridor Stage 2–6 berbasis referensi nyata Kabupaten Sidoarjo:
// Stage 2: Sukodono → Wonoayu (Jl. Raya Bangsri, sawah, pohon rindang)
// Stage 3: Betro → Kalanganyar (tambak, kincir air, mangrove, pesawat landing Juanda)
// Stage 4: Trosobo → Krian (Flyover Trosobo, rel kereta, gudang, Flyover JPL 64 Krian)
// Stage 5: Larangan → Gedangan → Aloha (Pasar Larangan, Patung Gedangan, Flyover Aloha bermural)
// Stage 6: Lingkar Timur → Tanggul Lapindo (lubang dalam + danau lumpur + 3 gunung horizon)

const PESAWAT_AKTIF = [];
const KINCIR_AKTIF = [];

function spandukWarga(barisTeks, dasar="#f2c224", tinta="#a81d18"){
  const g = new THREE.Group();
  [-1.9, 1.9].forEach(x => batang(g, BATANGKAYU, [x,0,0], [x,2.9,0], .055));
  papan(g, barisTeks, 0, 2.35, .04, 3.7, .9, dasar, tinta, 0);
  papan(g, barisTeks, 0, 2.35, -.04, 3.7, .9, dasar, tinta, Math.PI);
  return g;
}

function kincirTambak(){
  const g = new THREE.Group(), baling = new THREE.Group();
  kotak(g, W(0xe8e6df,.5), 0,.28,0, 1.5,.18,.18);
  [-.55,.55].forEach(x => kotak(g, W(0x2d8fd5,.4), x,.18,0, .28,.22,.9));
  baling.position.set(0, .38, 0);
  for (let i=0;i<6;i++){
    const d = kotak(baling, W(0x24262a,.6), 0,0,0, .14,.06,.75);
    d.rotation.x = i * Math.PI / 3;
  }
  baling.name = "kincirBaling";
  g.add(baling);
  return g;
}

function pesawatJuanda(){
  const g = new THREE.Group(), putih = W(0xf4f5f7,.25,.25), biru = W(0x1b5fa8,.3,.3), merah = W(0xc8322b,.3,.2);
  pasang(g, SILINDER, putih, 0,0,0, .62,6.2,.62).rotation.x = Math.PI/2;
  bola(g, putih, 0,0,3.1, .62,.6,.9);
  kotak(g, putih, 0,.05,-.2, 7.6,.12,1.35);                                        // sayap utama
  [-1.8,1.8].forEach(x => pasang(g, SILINDER, biru, x,-.35,.35, .28,1.1,.28).rotation.x = Math.PI/2);
  kotak(g, putih, 0,.15,-2.9, 2.6,.09,.7);                                         // ekor horizontal
  kotak(g, biru, 0,.95,-2.8, .12,1.5,.95);                                         // ekor vertikal
  kotak(g, merah, 0,1.1,-2.85, .14,.26,.92);
  [-1,1].forEach(s => bola(g, s < 0 ? W(0xff2a1a,.2,0,{emissive:0xff1500}) : W(0x2dff74,.2,0,{emissive:0x10d850}), s*3.85,.08,-.2, .12));
  return g;
}

function silangRelKA(){
  const g = new THREE.Group();
  batang(g, W(0xd8d8d2,.5,.3), [0,0,0], [0,3.8,0], .08);
  [-1,1].forEach(s => {
    const b = kotak(g, W(0xf5f5f0), 0,3.05,.1, 1.35,.2,.06); b.rotation.z = s * .72;
    const m = kotak(g, W(0xc8322b), 0,3.05,.115, .42,.2,.06); m.rotation.z = s * .72;
  });
  [-.35,.35].forEach(x => bola(g, W(0xff2a1a,.2,0,{emissive:0xff1500}), x,2.1,.14, .11));
  return g;
}

function palangKA(){
  const g = new THREE.Group();
  kotak(g, W(0x2b2e33,.5), -4.6,.6,0, .45,1.2,.45);
  for (let i=0;i<8;i++) kotak(g, i%2 ? W(0xc8322b) : W(0xf4f4f0), -4.0 + i*1.1, 1.15, 0, 1.08,.11,.08);
  return g;
}

function patungGedangan(){                                // Monumen Perjuangan '45 di pulau segitiga
  const g = new THREE.Group();
  pasang(g, SILINDER, W(0x706c62,.9), 0,.2,0, 3.4,.4,3.4);
  kotak(g, W(0xd8d2c4,.8), 0,1.25,0, 1.5,1.8,1.5);
  kotak(g, W(0x8a3b2a,.8), 0,1.25,.78, 1.2,.65,.04);
  // siluet pejuang
  const p = W(0x2b3036,.5,.4);
  batang(g, p, [-.22,2.15,0], [-.25,3.05,0], .14); batang(g, p, [.22,2.15,0], [.2,3.05,0], .14);
  kotak(g, p, 0,3.55,0, .62,.95,.36);
  bola(g, p, 0,4.28,0, .23);
  batang(g, p, [.28,3.8,0], [.85,4.45,.2], .09);
  batang(g, W(0x5a3b28), [.55,4.0,.15], [1.15,4.9,.25], .04);
  return g;
}

function pilarMuralAloha(muralBiru, tinggiPilar=5.2){
  const h = Math.max(1.8, tinggiPilar);
  const g = new THREE.Group(), beton = W(0xbcc0c4,.82);
  kotak(g, beton, 0, h/2, 0, 1.55, h, 1.55);
  const warna = muralBiru ? "#1f6aa5" : "#e06a28";
  const label = muralBiru ? ["UDANG & BANDENG","SIDOARJO"] : ["PENARI","BANJAR KEMUNING"];
  const hPapan = Math.min(3.2, Math.max(1.4, h - 0.9));
  papan(g, label, 0, h/2, .8, 1.48, hPapan, warna, "#fff5e4", 0);
  papan(g, label, 0, h/2, -.8, 1.48, hPapan, warna, "#fff5e4", Math.PI);
  return g;
}

function pasarLarangan(){
  const g = new THREE.Group(), krem = W(0xefe4ce,.85), atap = W(0x6b747d,.65,.3);
  kotak(g, krem, 0,2.4,0, 7,4.8,22);
  atapPelana(g, atap, 7.6, 22, 4.8, 1.9);
  papan(g, ["PASAR LARANGAN · 24 JAM"], 3.6,4.0,0, 12,1.15, "#1f6f54", "#fff5e0");
  [-7,-2,3,8].forEach(z => {
    const t = new THREE.Mesh(new THREE.BoxGeometry(2.6,.12,3.4), W(z%2 ? 0xc84b31 : 0x1d5fa8, .75));
    t.position.set(4.6, 2.25, z); t.rotation.z = -.18; g.add(t);
  });
  return g;
}

function gunungHorizon(x, z, r, h, warna){
  const g = new THREE.Group();
  const c = pasang(g, new THREE.ConeGeometry(r, h, 7), W(warna,.95), 0, h/2 - 1, 0);
  c.castShadow = false; c.receiveShadow = false;
  g.position.set(x, 0, z);
  return g;
}

function tandaBahayaLubang(){
  const g = new THREE.Group();
  pasang(g, new THREE.TorusGeometry(.36, .12, 8, 14), M.ban, 0, .28, 0).rotation.x = .3;
  batang(g, W(0x4f8a3a,.9), [0,0,0], [0,1.45,0], .06);
  [-1,1].forEach(s => { const d = kotak(g, W(0x63a644,.9), s*.45,1.45,0, .85,.05,.24); d.rotation.z = s * -.25; });
  return g;
}

function bangunKoridorTambahan(L){
  PESAWAT_AKTIF.length = 0; KINCIR_AKTIF.length = 0;
  const s = SUASANA[L.suasana];
  if (L.khusus === "stage2"){
    // Sukodono → Wonoayu (sawah, pohon rindang, spanduk lubang warga)
    baris(-18, L.jarak + 120, 10, (m, i) => {
      if (i % 4 === 0) BARAT(rukoAcak(i, false), -10.5, m);
      else { BARAT(petak("sawah"), -7.5, m); if (i % 3 === 1) BARAT(pohon(), -7.8, m + 4); }
      if (i % 2 === 0) TIMUR(pohon(), 11.8 + (i%3), m + 3);
      else TIMUR(petak("sawah"), 16, m);
      if (i % 3 === 0) BARAT(tiang(s.lampu), -5.6, m + 2);
      if (i % 2 === 0) TENGAH(semak(DAUN_SEDANG, .38), m + 5);
    });
    BARAT(spandukWarga(["JL. RAYA BANGSRI","AWAS LUBANG DALAM"]), -6.2, 290);
    BARAT(rambuKuning(["JALAN","BERLUBANG"]), -5.4, 240);
    BARAT(rambuKuning(["HATI-HATI","SEKOLAH"]), -5.4, 880);
    taruh(rppj(["↑ Wonoayu","Sidoarjo Kota"], ["← Krian","← Sukodono"]), 0, 120);
  } else if (L.khusus === "stage3"){
    // Betro → Kalanganyar (tambak, kincir air, mangrove, pesawat Juanda)
    baris(-18, L.jarak + 120, 12, (m, i) => {
      BARAT(petak("tambak"), -7.5, m);
      TIMUR(petak("tambak"), 16, m);
      if (i % 3 === 0){ const k = kincirTambak(); k.userData = {sendiri:true}; taruh(k, -9.5, m + 4); KINCIR_AKTIF.push(k); }
      if (i % 4 === 1) BARAT(kelapa(), -6.4, m + 2);
      if (i % 3 === 2) TIMUR(kelapa(), 12.2, m + 2);
      if (i % 5 === 0) BARAT(warung("BANDENG ASAP", 0x1f6f54), -12, m);
    });
    for (let i=0;i<2;i++){
      const p = pesawatJuanda();
      p.userData = {sendiri:true, m0: 260 + i*680, x0: -28 + i*18, tinggi: 22 + i*4};
      p.position.set(p.userData.x0, p.userData.tinggi, -p.userData.m0);
      p.rotation.set(0.06, Math.PI * 0.12, -0.08);
      dunia.add(p); pemandangan.push({obj:p, m:p.userData.m0, panjang:200}); PESAWAT_AKTIF.push(p);
    }
    taruh(rppj(["↑ Kalanganyar","Wisata Tlocor"], ["← Bandara Juanda","✈ Terminal 1"]), 0, 140);
    BARAT(rambuKuning(["RAWAN","BANJIR ROB"]), -5.4, 720);
  } else if (L.khusus === "stage4"){
    // Trosobo → Krian / Arteri Porong (Flyover, gudang industri, rel KA)
    const flies = L.elevasi || [];
    baris(-18, L.jarak + 120, 12, (m, i) => {
      const atas = flies.some(e => m > e.dari && m < e.sampai);
      if (!atas){
        if (i % 2 === 0) BARAT(gudang(), -10.5, m);
        else BARAT(rukoAcak(i, true), -12.5, m);
        if (i % 2 === 1) TIMUR(gudang(), 16, m);
        else TIMUR(pohon(), 12.2, m + 3);
      }
    });
    flies.forEach(e => {
      baris(e.dari + 3, e.sampai - 3, 6, (m, i) => {
        const obj = gabung(ruasFlyover(11.1, i % 5 === 2));
        obj.position.set(belokJalan(m), tinggi(m), -m);
        obj.rotation.set(Math.atan(miring(m)), -sudutJalan(m), 0, "YXZ");
        dunia.add(obj); pemandangan.push({obj, m});
      });
      baris(e.dari + 48, e.sampai - 48, 32, m => {
        const h = tinggi(m) - .8;
        if (h >= 1.8) taruh(pilarFlyover(h, 16), 0, m);
      });
    });
    // Perlintasan sebidang rel kereta aktif
    [760].forEach(m => {
      const rl = relKereta(28); rl.rotation.y = Math.PI/2; taruh(rl, 0, m);
      BARAT(silangRelKA(), -5.0, m - 4);
      taruh(palangKA(), 0, m - 5);
      BARAT(rambuKuning(["PERLINTASAN","KERETA API"]), -5.4, m - 36);
    });
    taruh(rppj(["↑ Krian · Mojokerto","Flyover JPL 64"], ["← Trosobo","← Balongbendo"]), 0, 130);
  } else if (L.khusus === "stage5"){
    // Waru → Bungurasih → Flyover Aloha → Gedangan (pasar, patung, flyover bermural udang/bandeng)
    const fly = (L.elevasi || [])[0];
    baris(-18, L.jarak + 120, 10, (m, i) => {
      const atas = fly && m > fly.dari && m < fly.sampai;
      if (!atas){
        if (i % 3 === 0) BARAT(rukoAcak(i, true), -12.6, m);
        else BARAT(warung(["WARUNG KOPI","SOTO","ES DEGAN","PENYETAN"][i%4], 0xc84b31), -10.8, m);
        if (i % 2 === 0) TIMUR(rukoAcak(i+2, false), 15.5, m);
        if (i % 3 === 0) BARAT(tiang(true), -5.6, m + 2);
      }
    });
    if (fly){
      // Ruas dek & pagar flyover tiap 6 m mengikuti belokJalan(m) dan -sudutJalan(m) agar tidak memotong jalan!
      baris(fly.dari + 3, fly.sampai - 3, 6, (m, i) => {
        const obj = gabung(ruasFlyover(11.1, i % 5 === 2));
        obj.position.set(belokJalan(m), tinggi(m), -m);
        obj.rotation.set(Math.atan(miring(m)), -sudutJalan(m), 0, "YXZ");
        dunia.add(obj); pemandangan.push({obj, m});
      });
      // Pilar mural hanya di bawah bentang yang cukup tinggi & tingginya dipotong rapi di bawah dek flyover!
      baris(fly.dari + 72, fly.sampai - 72, 28, (m, i) => {
        const h = tinggi(m) - .85;
        if (h < 2.2) return;
        taruh(pilarMuralAloha(i % 2 === 0, h), -5.2, m);
        taruh(pilarMuralAloha(i % 2 === 1, h), 9.6, m);
      });
    }
    BARAT(pasarLarangan(), -12.2, 260);
    TENGAH(patungGedangan(), fly ? fly.sampai + 50 : 980, 0);
    taruh(rppj(["↑ Surabaya · Waru","Terminal Purabaya"], ["→ Bandara Juanda ✈","→ Sedati"]), 0, fly ? fly.dari - 30 : 1200);
    BARAT(rambuKuning(["HATI-HATI","PASAR TUMPAH"]), -5.4, 210);
  } else if (L.khusus === "stage6"){
    // Boss: Lingkar Timur (malam hujan, lubang ban/pisang) → Tanggul Lapindo (lumpur + 3 gunung)
    baris(-18, L.jarak + 120, 12, (m, i) => {
      if (m < L.jarak * 0.62){
        if (i % 2 === 0) BARAT(gudang(), -10.5, m);
        else BARAT(pohon(), -8.5, m + 4);
        if (i % 2 === 1) TIMUR(gudang(), 15.5, m);
        if (i % 3 === 0) BARAT(tiang(true), -5.6, m + 2);
        if (i % 6 === 2) BARAT(tandaBahayaLubang(), -3.6, m + 2);
      } else {
        // Danau lumpur abu gelap di kanan & tanggul tanah pasir di kiri
        const danau = new THREE.Group();
        kotak(danau, W(0x52575e,.85), 14,-.18,0, 26,.1,12).castShadow = false;
        kotak(danau, W(0x9a8468,.95), -8,.4,0, 8,1.2,12);
        taruh(danau, 0, m);
        if (i % 4 === 0) BARAT(tiang(true), -5.6, m + 2);
      }
    });
    // 3 siluet gunung ikonik di horizon selatan-timur (Arjuno, Welirang, Penanggungan)
    [[-55, -L.jarak - 160, 72, 68, 0x2a3548], [18, -L.jarak - 190, 62, 58, 0x232d3f], [92, -L.jarak - 140, 56, 48, 0x2d384c]]
      .forEach(([x,z,r,h,w]) => { const gn = gunungHorizon(x,z,r,h,w); dunia.add(gn); pemandangan.push({obj:gn, m:L.jarak, panjang:400}); });
    BARAT(spandukWarga(["LINGKAR TIMUR","AWAS LUBANG DALAM!"]), -6.0, 220);
    taruh(rppj(["↑ Porong · Lapindo","Pasuruan"], ["← Tanggulangin","← Klurak"]), 0, 120);
  }
}

function gerakKoridorDinamis(t){
  for (const k of KINCIR_AKTIF){
    const b = k.getObjectByName("kincirBaling");
    if (b) b.rotation.x = t * 2.2;
  }
  for (const p of PESAWAT_AKTIF){
    const fase = ((t * 14) % 90) - 45;
    p.position.x = p.userData.x0 + fase * 0.9;
    p.position.y = p.userData.tinggi + Math.sin(t * 0.6) * 0.8;
  }
}

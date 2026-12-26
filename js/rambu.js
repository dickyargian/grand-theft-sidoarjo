"use strict";
// Rambu, marka, dan lampu merah (APILL)
function lembar(w, h, pw, ph, gambar, tembus){
  const map = tekstur(pw, ph, gambar);
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map, transparent:!!tembus, color:0xdddddd}));
}
function papanTulis(dasar, baris){
  return (x,w,h) => {
    x.fillStyle = dasar; x.fillRect(0,0,w,h); x.strokeStyle = "#fff"; x.lineWidth = 7; x.strokeRect(9,9,w-18,h-18);
    x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `bold ${Math.min(54, (h-30)/baris.length*.72)}px sans-serif`;
    baris.forEach((t,i) => x.fillText(t, w/2, 18 + (h-36)/baris.length*(i+.5), w-44));
  };
}
function rppj(kiri, kanan){                 // gantry hijau di atas jalan
  const g = new THREE.Group();
  [-5.7,4.4].forEach(x => batang(g, TIANG, [x,0,0], [x,6,0], .14));
  batang(g, TIANG, [-5.7,6,0], [4.4,6,0], .1);
  [[kiri,-2.6],[kanan,1.9]].forEach(([baris,x]) => { const p = lembar(4, 1.7, 512, 218, papanTulis("#0f6b3a", baris)); p.position.set(x, 5.35, .14); g.add(p); });
  return g;
}
function papanPinggir(dasar, baris){
  const g = new THREE.Group();
  [-1,1].forEach(x => batang(g, TIANG, [x,0,0], [x,2.4,0], .06));
  const p = lembar(2.8, 1.1, 448, 176, papanTulis(dasar, baris)); p.position.set(0, 2.5, .08); g.add(p);
  return g;
}
function rambuBulat(huruf){                  // larangan: lingkaran putih, tepi dan coretan merah
  const g = new THREE.Group(); batang(g, TIANG, [0,0,0], [0,2.3,0], .05);
  const p = lembar(.95, .95, 128, 128, x => {
    x.fillStyle = "#c8201c"; x.beginPath(); x.arc(64,64,62,0,7); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(64,64,48,0,7); x.fill();
    x.fillStyle = "#111"; x.font = "bold 64px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(huruf,64,68);
    x.strokeStyle = "#c8201c"; x.lineWidth = 11; x.beginPath(); x.moveTo(29,29); x.lineTo(99,99); x.stroke();
  }, true);
  p.position.set(0,2.55,.06); g.add(p); return g;
}
function rambuKuning(teks){                  // peringatan: belah ketupat kuning
  const g = new THREE.Group(); batang(g, TIANG, [0,0,0], [0,2.2,0], .05);
  const p = lembar(1.3, 1.3, 256, 256, x => {
    x.translate(128,128); x.rotate(Math.PI/4); x.fillStyle = "#111"; x.fillRect(-88,-88,176,176); x.fillStyle = "#f4c430"; x.fillRect(-80,-80,160,160); x.rotate(-Math.PI/4);
    x.fillStyle = "#111"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "bold 34px sans-serif";
    teks.forEach((t,i) => x.fillText(t, 0, (i - (teks.length-1)/2)*38, 150));
  }, true);
  p.position.set(0,2.6,.06); g.add(p); return g;
}
function marka(panjang, gambar){             // marka di atas aspal
  const m = lembar(8, panjang, 512, Math.round(panjang*64), gambar, true);
  m.rotation.x = -Math.PI/2; m.position.y = .025; const g = new THREE.Group(); g.add(m); return g;
}
const zebra = () => marka(3, (x,w,h) => { x.fillStyle = "rgba(240,238,228,.92)"; for (let i=20;i<w-10;i+=56) x.fillRect(i,8,30,h-16); });
const garisHenti = () => marka(.5, (x,w,h) => { x.fillStyle = "#f0eee4"; x.fillRect(0,0,w,h); });
const kotakKuning = () => marka(7, (x,w,h) => {
  x.strokeStyle = "#f4c430"; x.lineWidth = 12; x.strokeRect(14,14,w-28,h-28); x.lineWidth = 6;
  x.save(); x.beginPath(); x.rect(14,14,w-28,h-28); x.clip();
  for (let i=-h;i<w;i+=90){ x.beginPath(); x.moveTo(i,0); x.lineTo(i+h,h); x.moveTo(i+h,0); x.lineTo(i,h); x.stroke(); }
  x.restore();
});
const penggaduh = () => marka(3, (x,w) => { x.fillStyle = "#e9e7dc"; for (let i=10;i<190;i+=36) x.fillRect(0,i,w,12); });

// ---------- APILL dengan hitung mundur ----------
const FASE = [{nama:"hijau", lama:9}, {nama:"kuning", lama:2}, {nama:"merah", lama:6}];
const SIKLUS = 17;
// lampu yang menyala tidak ikut tone mapping dan diberi pendar, supaya jelas walau siang terik
const nyala = warna => { const m = new THREE.MeshBasicMaterial({color:warna, toneMapped:false, fog:false}); m.color.convertSRGBToLinear(); return m; };
const matLampu = {
  merah: [bahan(0x3a0806,.5), nyala(0xff0800)],
  kuning:[bahan(0x3a2c04,.5), nyala(0xffd21a)],
  hijau: [bahan(0x06300f,.5), nyala(0x2dff6a)]
};
const WARNA_PENDAR = {merah:0xd80a00, kuning:0xffc414, hijau:0x2dff74};
const texPendar = tekstur(64, 64, x => { const g = x.createRadialGradient(32,32,2,32,32,31); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.35,'rgba(255,255,255,.45)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0,0,64,64); });
const matPendar = {};
for (const w in WARNA_PENDAR) matPendar[w] = new THREE.SpriteMaterial({map:texPendar, color:WARNA_PENDAR[w], transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false});
function apill(){
  const g = new THREE.Group(), lensa = {}, pendar = [];
  // Tiang kiri-kanan + lengan cantilever melintang di atas lajur khas perempatan Sidoarjo
  [-4.6, 4.3].forEach(px => {
    batang(g, TIANG, [px,0,0], [px,5.5,0], .11);
    kotak(g, M.hitam, px,4.1,.12, .52,1.34,.28);
    ["merah","kuning","hijau"].forEach((w,i) => {
      const l = bola(g, matLampu[w][0], px, 4.5-i*.4, .29, .18,.18,.08); l.name = "lensa";
      (lensa[w] = lensa[w] || []).push(l);
    });
    const p = new THREE.Sprite(matPendar.merah); p.scale.set(1.35,1.35,1); p.position.set(px, 4.5, .44); p.visible = false; g.add(p); pendar.push(p);
  });
  // Lengan gantung atas dengan kotak lampu merah-kuning-hijau di tengah lajur (jelas terlihat dari jauh!)
  batang(g, TIANG, [-4.6,5.4,0], [1.2,5.4,0], .085);
  kotak(g, M.hitam, -0.6,5.2,.14, 1.45,.52,.28);
  ["merah","kuning","hijau"].forEach((w,i) => {
    const l = bola(g, matLampu[w][0], -1.04 + i*.44, 5.2, .30, .18,.18,.08); l.name = "lensa";
    (lensa[w] = lensa[w] || []).push(l);
  });
  const pAtas = new THREE.Sprite(matPendar.merah); pAtas.scale.set(1.4,1.4,1); pAtas.position.set(-1.04, 5.2, .45); pAtas.visible = false; pAtas.userData.atas = true; g.add(pAtas); pendar.push(pAtas);
  const kv = document.createElement("canvas"); kv.width = 128; kv.height = 96;
  const tex = new THREE.CanvasTexture(kv); tex.encoding = THREE.sRGBEncoding;
  const angka = new THREE.Mesh(new THREE.PlaneGeometry(.95,.7), new THREE.MeshBasicMaterial({map:tex})); angka.position.set(0.65, 5.2, .18); g.add(angka);
  g.userData = {lensa, pendar, kv, tex, tampil:"", sendiri:true};
  return g;
}
function statusLampu(t, geser){
  let s = (t + geser) % SIKLUS;
  for (const f of FASE){ if (s < f.lama) return {nama:f.nama, sisa:f.lama - s}; s -= f.lama; }
  return {nama:"merah", sisa:1};
}
function lukisLampu(obj, st){
  const u = obj.userData, kunci = st.nama + Math.ceil(st.sisa);
  if (u.tampil === kunci) return;
  u.tampil = kunci;
  for (const w in u.lensa) u.lensa[w].forEach(o => o.material = matLampu[w][w === st.nama ? 1 : 0]);
  const idx = ["merah","kuning","hijau"].indexOf(st.nama);
  u.pendar.forEach(p => {
    p.visible = true; p.material = matPendar[st.nama];
    if (p.userData.atas) p.position.x = -1.04 + idx * .44;
    else p.position.y = 4.5 - idx * .4;
  });
  const x = u.kv.getContext("2d");
  x.fillStyle = "#08090b"; x.fillRect(0,0,128,96);
  x.fillStyle = st.nama === "hijau" ? "#35ff70" : st.nama === "kuning" ? "#ffd020" : "#ff3a28";
  x.font = "bold 70px monospace"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(Math.ceil(st.sisa), 64, 52);
  u.tex.needsUpdate = true;
}

// ---------- Rintangan & Kejadian Khas Sidoarjo (Terop Hajatan, Lubang Pohon Pisang, Palang KA, Pak Ogah, Gerobak Bakso, Pickup) ----------
function teropHajatan(sisi = -1){
  // Terop tenda hajatan manten menutup 2 lajur (sisi=-1 tutup kiri+tengah, sisi=1 tutup kanan+tengah), sisakan 1 lajur sempit!
  const g = new THREE.Group();
  const cx = sisi < 0 ? -1.4 : 1.4; // pusat tenda (lebar 5.2m menutup ~2 lajur!)
  const merah = bahan(0xc8232c, .75), putih = bahan(0xf8f5ee, .8), emas = bahan(0xe8b838, .4, .5);
  const besi = bahan(0x9ca3af, .4, .7), kursiMat = bahan(0xd93829, .65), speakerMat = bahan(0x1b1d22, .7);
  // 6 tiang besi tenda (panjang 11m sepanjang jalan)
  [-2.5, 2.5].forEach(dx => [-5.2, 0, 5.2].forEach(dz => batang(g, besi, [cx+dx, 0, dz], [cx+dx, 3.2, dz], .07)));
  // Atap tenda melengkung dua-warna merah-putih + rumbai emas
  kotak(g, putih, cx, 3.35, 0, 5.4, .22, 11.2);
  kotak(g, merah, cx, 3.55, 0, 4.4, .26, 11.0);
  kotak(g, emas, cx, 3.12, 5.55, 5.4, .28, .08);
  kotak(g, merah, cx, 2.86, 5.55, 5.4, .24, .08);
  // Janur kuning melengkung di pintu masuk (+Z menghadap pemain)
  const jx = cx + (sisi < 0 ? 2.65 : -2.65);
  batang(g, bahan(0x6b8e23,.85), [jx, 0, 5.6], [jx, 3.4, 5.6], .06);
  batang(g, bahan(0xe6c832,.75), [jx, 3.4, 5.6], [jx - sisi*1.5, 4.1, 5.6], .08);
  for (let i=0;i<5;i++) kotak(g, bahan(0xf2d94e,.7), jx - sisi*(.3 + i*.28), 3.6 + Math.sin(i*.6)*.35, 5.6, .14, .48, .04);
  // Papan ucapan "HAPPY WEDDING" menghadap pemain
  const pWed = lembar(3.6, .95, 512, 140, papanTulis("#b81d2a", ["HAPPY WEDDING", "SEPURANE NUTUP DALAN"]));
  pWed.position.set(cx, 3.95, 5.65); g.add(pWed);
  // Tumpukan Speaker Sound Horeg di pojok terop
  const sx = cx + (sisi < 0 ? -2.1 : 2.1);
  [0, 1.05, 2.05].forEach(sy => {
    kotak(g, speakerMat, sx, .55 + sy, 4.2, 1.0, .95, .85);
    pasang(g, SILINDER, bahan(0x3a3f4a,.5,.4), sx, .55 + sy, 4.65, .32, .06, .32).rotation.x = Math.PI/2;
  });
  // Deretan kursi plastik merah & meja prasmanan di bawah tenda
  for (let z=-3.8; z<=2.8; z+=1.6){
    [-1.1, .9].forEach(dx => kotak(g, kursiMat, cx+dx, .45, z, .48, .9, .48));
  }
  kotak(g, putih, cx, .82, -1.2, 1.6, .84, 5.5);
  kotak(g, emas, cx, 1.26, -1.2, 1.66, .08, 5.56);
  // Anak Karang Taruna / Pak Parkir rompi oranye di tepi lajur terbuka melambai
  const px = cx + (sisi < 0 ? 3.0 : -3.0);
  const kt = new THREE.Group();
  batang(kt, bahan(0x283040,.85), [-.1,0,0], [-.1,.85,0], .09);
  batang(kt, bahan(0x283040,.85), [.1,0,0], [.1,.85,0], .09);
  kotak(kt, bahan(0xf97316,.65), 0, 1.22, 0, .42, .62, .24); // rompi oranye
  bola(kt, M.kulit, 0, 1.68, 0, .15);
  const lengan = batang(kt, bahan(0xf97316,.65), [.22,1.42,0], [.55,1.88,0], .06);
  lengan.userData.lambai = true;
  kt.position.set(px, 0, 5.9); g.add(kt);
  g.userData.sendiri = true; g.userData.jadi = true;
  return g;
}

function lubangPisang(){
  // Protes warga Sidoarjo (Lingkar Timur & Masangan Wetan): lubang aspal tergenang ditanami pohon pisang!
  const g = new THREE.Group();
  const air = bahan(0x3f3728, .12, .65, {transparent:true, opacity:.92});
  const tepi = bahan(0x22201d, .95);
  const btg = bahan(0x7ca644, .82), daun = bahan(0x2e8532, .75);
  pasang(g, SILINDER, tepi, 0, .03, 0, 1.25, .05, 1.45).castShadow = false;
  pasang(g, SILINDER, air,  0, .055, 0, 1.08, .05, 1.25).castShadow = false;
  // Batang pohon pisang + 6 pelepah daun lebar melengkung
  batang(g, btg, [0, .06, 0], [.05, 1.65, 0], .12);
  for (let i=0;i<6;i++){
    const a = i * (Math.PI / 3);
    const d = kotak(g, daun, Math.cos(a)*.68, 1.75 + (i%2)*.14, Math.sin(a)*.68, 1.25, .06, .34);
    d.rotation.set(0, -a, -.28, "YXZ");
  }
  // Kardus protes "AWAS LUBANG!"
  const k = lembar(1.05, .48, 256, 112, papanTulis("#b47b38", ["JALAN RUSAK!"]));
  k.position.set(.58, .72, .42); g.add(k);
  batang(g, bahan(0x785028,.9), [.58, 0, .42], [.58, .65, .42], .03);
  g.userData.sendiri = true;
  return g;
}

let _matKoralCache = null;
function ambilMatKoral(){
  if (_matKoralCache) return _matKoralCache;
  const koralTex = tekstur(256, 128, (x,w,h) => {
    x.fillStyle = "#6c6860"; x.fillRect(0,0,w,h);
    bintik(x,w,h,2600,["rgba(35,32,28,.45)","rgba(180,174,162,.4)","rgba(115,108,98,.5)"]);
  });
  koralTex.wrapS = koralTex.wrapT = THREE.RepeatWrapping; koralTex.repeat.set(16, 2);
  _matKoralCache = bahan(0xffffff, .96, 0, {map:koralTex});
  return _matKoralCache;
}

function palangKereta(){
  // Perlintasan KA nyata (JPL KAI): koridor ballast batu koral ±65m, pelat beton rata aspal, Pos PJL, pagar rel, dual palang otomatis, & Kereta CC206 + Gerbong KAI!
  const g = new THREE.Group();
  const relMat = bahan(0x525866, .32, .88), bantalan = bahan(0x8a867c, .92), alur = bahan(0x16181c, .95);
  const merah = bahan(0xdc2626, .45), putih = bahan(0xf5f5f5, .5), kuning = bahan(0xf5b81a, .55), hitam = bahan(0x1e2228, .75);
  const matKoral = ambilMatKoral();

  // 1. Hamparan ballast batu koral kiri (-66..-4.4) & kanan (+4.4..+66) di luar jalan
  [-35.2, 35.2].forEach(cx => {
    const k = kotak(g, matKoral, cx, .06, 0, 61.6, .12, 4.4); k.castShadow = false;
  });
  // Bantalan beton di kiri & kanan jalan
  for (let x = -64; x <= 64; x += 1.05){
    if (Math.abs(x) < 4.5) continue;
    kotak(g, bantalan, x, .11, 0, .28, .08, 2.35).castShadow = false;
  }
  // 2. Pelat beton perlintasan rata aspal di tengah jalan (-4.4..+4.4) + celah alur rel (flangeway)
  kotak(g, bahan(0x888a8c, .9), 0, .035, 0, 8.8, .07, 2.75).castShadow = false;
  [-.72, .72].forEach(z => {
    kotak(g, alur, 0, .065, z, 8.8, .03, .16).castShadow = false;
    kotak(g, relMat, 0, .072, z, 8.8, .025, .07).castShadow = false;
    // Rel baja menerus di atas ballast kiri & kanan
    kotak(g, relMat, -35.2, .18, z, 61.6, .09, .08);
    kotak(g, relMat,  35.2, .18, z, 61.6, .09, .08);
  });
  // Marka kuning-hitam peringatan & tulisan "KA" di aspal sebelum perlintasan
  const mKA = marka(2.6, (x,w,h) => {
    x.fillStyle = "rgba(244,196,48,.92)"; x.fillRect(14, 14, w-28, 18);
    x.fillStyle = "#f4f4ee"; x.font = "bold 92px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText("X   KA   X", w/2, h*.62);
  });
  mKA.position.set(0, .01, 4.6); g.add(mKA);

  // 3. Pagar pembatas rel KAI (putih-kuning) di kiri-kanan koridor supaya jelas memisahkan rel dari bangunan warga
  [-2.6, 2.6].forEach(z => {
    [-1, 1].forEach(sx => {
      for (let x = 5.4; x <= 56; x += 4.2){
        batang(g, putih, [sx*x, 0, z], [sx*x, 1.15, z], .055);
      }
      kotak(g, kuning, sx*30.5, .95, z, 51, .09, .06);
      kotak(g, putih,  sx*30.5, .52, z, 51, .08, .05);
    });
  });

  // 4. Pos PJL (Penjaga Jalan Lintasan KAI) di sisi kiri depan (-7.6, z=4.6)
  const pos = new THREE.Group();
  const biruKAI = bahan(0x1d4ed8, .55), orenKAI = bahan(0xf97316, .5);
  kotak(pos, putih, 0, 1.4, 0, 2.8, 2.8, 2.6);
  kotak(pos, biruKAI, 0, .42, 0, 2.88, .84, 2.68);
  kotak(pos, orenKAI, 0, .92, 0, 2.9, .18, 2.7);
  kotak(pos, bahan(0x1e293b, .15, .75), 1.42, 1.75, 0, .06, 1.1, 1.8); // jendela pengawas menghadap jalan
  kotak(pos, bahan(0x1e293b, .15, .75), 0, 1.75, 1.32, 1.8, 1.1, .06);
  limas(pos, orenKAI, 0, 3.35, 0, 3.5, 1.1, 3.3);
  const pPJL = lembar(2.4, .56, 320, 80, papanTulis("#1d4ed8", ["POS PJL KAI"]));
  pPJL.position.set(0, 2.55, 1.36); pos.add(pPJL);
  pos.position.set(-7.4, 0, 4.6); g.add(pos);

  // 5. Tiang Sinyal St. Andrew & Dual Palang Pintu (Kiri & Kanan)
  batang(g, TIANG, [-4.8, 0, 2.6], [-4.8, 3.9, 2.6], .095);
  kotak(g, kuning, -4.8, .55, 2.6, .48, 1.1, .48);
  kotak(g, hitam,  -4.8, .55, 2.85, .42, .3, .04);
  [-1,1].forEach(s => {
    const b = kotak(g, putih, -4.8, 3.35, 2.72, 1.4, .22, .05); b.rotation.z = s * .65;
    const m = kotak(g, merah, -4.8, 3.35, 2.74, .46, .22, .05); m.rotation.z = s * .65;
  });
  const lKiri  = bola(g, matLampu.merah[1], -5.22, 2.6, 2.76, .19); lKiri.userData.lampuKA = 1;
  const lKanan = bola(g, matLampu.merah[0], -4.38, 2.6, 2.76, .19); lKanan.userData.lampuKA = 2;
  // Tiang lampu & papan peringatan di sisi kanan (+4.8)
  batang(g, TIANG, [4.8, 0, 2.6], [4.8, 3.4, 2.6], .08);
  const pWarn = lembar(1.5, .7, 256, 120, papanTulis("#f4c430", ["AWAS KA", "TENGOK KI-KA"]));
  pWarn.position.set(4.8, 2.65, 2.72); g.add(pWarn);

  // Lengan palang pintu merah-putih berporos di (-4.8, 1.05, 2.6)
  const pivot = new THREE.Group();
  pivot.position.set(-4.8, 1.05, 2.6);
  for (let i=0; i<10; i++) kotak(pivot, i%2 ? putih : merah, .45 + i*.92, 0, 0, .91, .12, .08);
  kotak(pivot, hitam, -.45, 0, 0, .7, .22, .16); // pemberat belakang palang
  g.add(pivot);

  // 6. Kereta Api 3D KAI Detail (Lokomotif CC206 + 4 Gerbong Eksekutif dengan bogie roda, AC atap, lampu sorot, & gangway!)
  const ka = new THREE.Group();
  const bodiKA = bahan(0xf4f6f9, .4, .22), atapKA = bahan(0xcbd5e1, .55, .25), bawahKA = bahan(0x272c34, .8, .35);
  const kacaKA = bahan(0x132030, .1, .8), sorotKA = bahan(0xfff6c2, .1, 0, {emissive:0xffeb85, emissiveIntensity:1.8});
  // Lokomotif CC206 di ujung depan (x = 0)
  const loko = new THREE.Group();
  kotak(loko, bawahKA, 0, .58, 0, 12.2, .52, 2.75);
  kotak(loko, bodiKA,  0, 1.98, 0, 11.4, 2.35, 2.72);
  kotak(loko, atapKA,  0, 3.24, 0, 10.6, .28, 2.45);
  kotak(loko, orenKAI, 0, 1.25, 0, 11.48, .55, 2.78);
  kotak(loko, biruKAI, 0, .86,  0, 11.48, .28, 2.78);
  // Hidung miring depan CC206 (+X arah jalan kereta) + kaca kabin + 2 lampu sorot terang!
  kotak(loko, orenKAI, 6.0, 1.55, 0, 1.1, 1.45, 2.62).rotation.z = -.18;
  kotak(loko, kacaKA,  5.65, 2.42, 0, .85, .75, 2.45).rotation.z = -.24;
  bola(loko, sorotKA,  6.52, 1.45, -.72, .2);
  bola(loko, sorotKA,  6.52, 1.45,  .72, .2);
  bola(loko, sorotKA,  5.85, 2.95,  0,   .18);
  // Roda bogie baja
  [-3.8, -2.5, 2.5, 3.8].forEach(rx => [-1.1, 1.1].forEach(rz => pasang(loko, SILINDER, relMat, rx, .42, rz, .4, .18, .4).rotation.x = Math.PI/2));
  ka.add(loko);

  // 4 Gerbong Penumpang KAI di belakang lokomotif (-X)
  for (let i=1; i<=4; i++){
    const gx = -i * 12.6;
    kotak(ka, bawahKA, gx, .55, 0, 11.8, .48, 2.72);
    kotak(ka, bodiKA,  gx, 1.95, 0, 11.8, 2.35, 2.72);
    kotak(ka, atapKA,  gx, 3.22, 0, 11.4, .26, 2.45);
    // 2 unit AC di atap gerbong
    [-3.2, 3.2].forEach(ax => kotak(ka, bahan(0x94a3b8,.6), gx+ax, 3.44, 0, 2.1, .24, 1.5));
    // Strip biru & oranye KAI di kedua sisi
    kotak(ka, biruKAI, gx, 1.18, 0, 11.86, .48, 2.78);
    kotak(ka, orenKAI, gx, .84,  0, 11.86, .22, 2.78);
    // Jendela penumpang di sisi +Z & -Z
    for (let j=-4.4; j<=4.4; j+=1.45){
      kotak(ka, kacaKA, gx + j, 2.18,  1.38, 1.05, .88, .05);
      kotak(ka, kacaKA, gx + j, 2.18, -1.38, 1.05, .88, .05);
    }
    // Sambungan karet hitam antar gerbong (gangway)
    kotak(ka, hitam, gx + 6.3, 1.85, 0, .9, 2.1, 2.0);
    // Bogie roda baja
    [-3.8, -2.6, 2.6, 3.8].forEach(rx => [-1.1, 1.1].forEach(rz => pasang(ka, SILINDER, relMat, gx+rx, .42, rz, .4, .18, .4).rotation.x = Math.PI/2));
  }
  ka.position.set(-55, .16, 0);
  ka.visible = false;
  g.add(ka);

  g.userData = { sendiri:true, jadi:true, pivot, ka, lKiri, lKanan };
  return g;
}

function pakOgah(){
  // Pak Ogah / Supeltas rompi oranye di tengah putaran balik
  const g = new THREE.Group();
  batang(g, bahan(0x27303f,.85), [-.12,0,0], [-.12,.88,0], .09);
  batang(g, bahan(0x27303f,.85), [.12,0,0], [.12,.88,0], .09);
  kotak(g, bahan(0xf97316,.6), 0, 1.26, 0, .44, .66, .26);
  kotak(g, bahan(0xeef538,.3), 0, 1.28, .14, .44, .12, .02); // strip reflektif neon
  bola(g, M.kulit, 0, 1.72, 0, .15);
  kotak(g, bahan(0x1e293b,.8), 0, 1.86, .04, .32, .1, .36); // topi
  const tangan = new THREE.Group(); tangan.position.set(.26, 1.45, 0);
  batang(tangan, bahan(0xf97316,.6), [0,0,0], [.36,.36,.1], .055);
  batang(tangan, bahan(0xff2e2e,.3,0,{emissive:0xff2e2e,emissiveIntensity:.8}), [.36,.36,.1], [.52,.66,.12], .032); // tongkat lalin
  g.add(tangan);
  g.userData = { sendiri:true, jadi:true, tangan };
  return g;
}

function gerobakBakso(){
  // Gerobak Bakso / Pentol keliling warna biru kayu di lajur kiri
  const g = new THREE.Group();
  const biru = bahan(0x1d6fb8, .75), kayu = bahan(0x8a5a32, .85), kaca = bahan(0xdbeafe, .15, .4, {transparent:true, opacity:.65});
  kotak(g, biru, 0, .82, 0, 1.02, .95, 1.65);
  kotak(g, kaca, 0, 1.52, -.25, .96, .52, 1.05);
  kotak(g, kayu, 0, 1.82, 0, 1.12, .08, 1.75);
  pasang(g, SILINDER, M.krom, 0, 1.38, .48, .28, .32, .28); // dandang bakso
  [-.54, .54].forEach(x => pasang(g, SILINDER, M.hitam, x, .36, 0, .34, .08, .34).rotation.z = Math.PI/2);
  const pb = lembar(1.0, .38, 256, 96, papanTulis("#1d6fb8", ["BAKSO CAK DARJO"]));
  pb.position.set(0, 1.52, .85); g.add(pb);
  // Penjual di belakang gerobak (+Z)
  batang(g, bahan(0x334155,.85), [-.1,0,1.15], [-.1,.82,1.15], .08);
  batang(g, bahan(0x334155,.85), [.1,0,1.15], [.1,.82,1.15], .08);
  kotak(g, bahan(0xf59e0b,.8), 0, 1.18, 1.15, .38, .58, .22);
  bola(g, M.kulit, 0, 1.62, 1.15, .14);
  return g;
}

function pickupItem(jenis){
  // Item melayang & berputar di jalan: "esteh" (Es Teh Jumbo) atau "kanebo" (Lap Kanebo / Jas Hujan)
  const g = new THREE.Group();
  if (jenis === "esteh"){
    // Gelas Es Teh Jumbo warna teh manis + tutup kuning + sedotan merah + cincin aura
    pasang(g, SILINDER, bahan(0x9a4a12, .25, .15), 0, .85, 0, .28, .62, .28);
    pasang(g, SILINDER, bahan(0xfacc15, .4), 0, 1.18, 0, .31, .08, .31);
    batang(g, bahan(0xef4444, .4), [.08, 1.18, 0], [.18, 1.52, 0], .03);
    pasang(g, new THREE.TorusGeometry(.52, .045, 6, 20), bahan(0xfbbf24, .2, 0, {emissive:0xf59e0b, emissiveIntensity:.9}), 0, .85, 0).rotation.x = Math.PI/2;
  } else {
    // Lap Kanebo Kuning / Jas Hujan Biru Toska pemulih Outfit!
    kotak(g, bahan(0x38bdf8, .4, .1), 0, .88, 0, .58, .46, .26);
    kotak(g, bahan(0xfde047, .5), 0, .88, .15, .42, .32, .04);
    pasang(g, new THREE.TorusGeometry(.52, .045, 6, 20), bahan(0x38bdf8, .2, 0, {emissive:0x0ea5e9, emissiveIntensity:.9}), 0, .88, 0).rotation.x = Math.PI/2;
  }
  g.userData.sendiri = true;
  return g;
}

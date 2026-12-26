"use strict";
// Prop dan gedung modular bergaya cozy low-poly. Semua bangunan menghadap +x (ke arah jalan);
// untuk sisi timur diputar 180 derajat.
const wCache = {};
const W = (warna, kasar=.85, logam=0) => wCache[warna+"/"+kasar+"/"+logam] || (wCache[warna+"/"+kasar+"/"+logam] = bahan(warna, kasar, logam));
const hex = c => "#" + c.toString(16).padStart(6, "0");

// ---------- papan nama (tekstur dibuat sekali per isi) ----------
const papanCache = {};
function papan(induk, baris, x, y, z, w, h, dasar="#1f6f54", tinta="#ffffff", putar=Math.PI/2){
  const k = [baris.join("|"), w, h, dasar, tinta].join(";");
  const mat = papanCache[k] || (papanCache[k] = new THREE.MeshBasicMaterial({color:0xe4e4e4, map:tekstur(Math.min(512, Math.round(w*96)), Math.max(48, Math.round(Math.min(512, w*96)*h/w)), (c,pw,ph) => {
    c.fillStyle = dasar; c.fillRect(0,0,pw,ph); c.strokeStyle = tinta; c.lineWidth = Math.max(2, ph*.035); c.strokeRect(ph*.07, ph*.07, pw-ph*.14, ph-ph*.14);
    c.fillStyle = tinta; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `bold ${Math.floor(ph/baris.length*.56)}px sans-serif`;
    baris.forEach((t,i) => c.fillText(t, pw/2, ph*(i+.5)/baris.length + 1, pw*.9));
  })}));
  const m = new THREE.Mesh(GEO_BIDANG, mat); m.position.set(x,y,z); m.rotation.y = putar; m.scale.set(w,h,1); m.userData.tetap = true; induk.add(m); return m;
}

const GEO_LIMAS = new THREE.ConeGeometry(1, 1, 4); GEO_LIMAS.rotateY(Math.PI/4);
const limas = (g, mat, x, y, z, lx, t, lz) => pasang(g, GEO_LIMAS, mat, x, y, z, lx*.707, t, lz*.707);
const GEO_KERUCUT = new THREE.ConeGeometry(1, 1, 9);
const GEO_BATU = new THREE.IcosahedronGeometry(1, 0);
const KACA = () => W(0x35566b, .12, .75);

// ---------- bagian fasad 3D ----------
const kanopiCache = {};
function matKanopi(warna){                              // kain bergaris warna dan putih
  return kanopiCache[warna] || (kanopiCache[warna] = bahan(0xffffff, .8, 0, {map:tekstur(128, 32, (x,w,h) => { for (let i=0;i<8;i++){ x.fillStyle = i%2 ? "#fbf3e2" : hex(warna); x.fillRect(i*16,0,16,h); } })}));
}
function kanopi(g, x, y, l, warna){                    // tenda miring bergaris dengan lidah bergerigi
  const m = matKanopi(warna);
  kotak(g, m, x+.55, y, 0, 1.15, .09, l).rotation.z = -.3;
  const n = Math.round(l/.42);
  for (let i=0;i<n;i++) kotak(g, i%2 ? W(0xfbf3e2) : W(warna), x+1.1, y-.3 - (i%2)*.03, -l/2 + (i+.5)*l/n, .05, .22, l/n*.94);
  [-l/2+.1, l/2-.1].forEach(z => batang(g, M.krom, [x, y-.55, z], [x+1.0, y-.2, z], .025));
}
function kusen(g, x, y, z, t, lb, mat, tebal=.11){      // bingkai menonjol: atas, bawah, kiri, kanan
  kotak(g, mat, x, y+t/2, z, .2, tebal, lb+tebal*2); kotak(g, mat, x, y-t/2, z, .2, tebal, lb+tebal*2);
  [-1,1].forEach(s => kotak(g, mat, x, y, z + s*(lb/2+tebal/2), .2, t, tebal));
}
function jendela3D(g, x, y, z, lb, t, daun){
  kotak(g, KACA(), x+.02, y, z, .04, t, lb);
  kusen(g, x+.09, y, z, t, lb, W(0xfbf6ea,.6));
  kotak(g, W(0xfbf6ea,.6), x+.08, y, z, .08, t, .05); kotak(g, W(0xfbf6ea,.6), x+.08, y+t*.18, z, .08, .05, lb);
  kotak(g, W(0xd9cdb4), x+.16, y-t/2-.12, z, .34, .09, lb+.34);                        // ambang menonjol
  [-1,1].forEach(s => { kotak(g, W(daun,.7), x+.07, y, z + s*(lb/2+.3), .09, t, .3); for (let k=-2;k<=2;k++) kotak(g, W(0xfbf6ea,.6), x+.125, y+k*t*.17, z + s*(lb/2+.3), .02, .04, .24); });   // daun jendela krepyak
}
function fasad3D(g, muka, l, n, tl, o){
  const kayu = W(0x7a4a28), gelap = W(0x2e2620);
  kotak(g, gelap, muka+.01, 1.15, 0, .03, 2.2, l*.86);
  [-l/2+.14, l/2-.14].forEach(z => kotak(g, W(0xfbf6ea,.7), muka+.14, 1.25, z, .34, 2.5, .26));       // pilaster
  kotak(g, o.aksen, muka+.14, 2.55, 0, .34, .16, l);
  // pintu berkusen di satu sisi, etalase atau rolling door di sisi lain
  const zp = -l*.27;
  kotak(g, W(0x9a6a3c), muka+.05, 1.02, zp, .06, 2.0, l*.2); kusen(g, muka+.12, 1.06, zp, 2.04, l*.2, kayu, .12);
  kotak(g, KACA(), muka+.09, 1.45, zp, .04, .8, l*.12); bola(g, M.krom, muka+.14, 1.0, zp+l*.07, .045);
  kotak(g, W(0xb9b3a6), muka+.3, .08, zp, .55, .16, l*.26);                                            // undakan
  if (o.kaca !== false){
    kotak(g, kayu, muka+.22, .38, l*.14, .42, .76, l*.46);
    kotak(g, W(0xa9d4de,.12,.55), muka+.2, 1.3, l*.14, .34, 1.05, l*.46); kusen(g, muka+.4, 1.3, l*.14, 1.05, l*.44, kayu, .08);
    for (let i=0;i<14;i++) kotak(g, W(WARNA_SACHET[i%6]), muka+.4, 1.02 + (i%3)*.3, l*.14 - l*.19 + (i%5)*l*.095, .05, .2, .17);
    kotak(g, W(0xfbf6ea), muka+.24, 1.88, l*.14, .48, .08, l*.5);
  } else {
    for (let y=.2; y<2.05; y+=.2) kotak(g, W(0x9aa0a4,.45,.5), muka+.09, y, l*.14, .06, .14, l*.46);
    kusen(g, muka+.13, 1.1, l*.14, 2.05, l*.46, o.aksen, .1); kotak(g, o.aksen, muka+.2, 2.2, l*.14, .3, .18, l*.52);
  }
  for (let j=1;j<n;j++){
    const y = j*tl + 1.25, jml = Math.max(2, Math.round(l/2.5));
    for (let i=0;i<jml;i++){
      const z = -l/2 + (i+.5)*l/jml;
      jendela3D(g, muka, y, z, Math.min(.95, l/jml*.45), 1.15, o.warna);
      if (i%2 === 0){ pasang(g, SILINDER, W(0xa84a32), muka+.24, y-.58, z-.2, .1,.16,.1); pasang(g, GEO_GUMPAL[0], DAUN_SEDANG, muka+.24, y-.42, z-.2, .16,.14,.16); }
    }
  }
  kanopi(g, muka, 2.45, l*.94, o.warna);
  if (o.nama){ const y = n > 1 ? 2.98 : 2.98; kotak(g, kayu, muka+.14, y, 0, .12, .72, l*.9); papan(g, [o.nama], muka+.22, y, 0, l*.84, .6, o.papan, o.tinta); }
  if (o.toko){                                          // isi trotoar depan toko
    const k = kursiMeja(); k.position.set(muka+1.55, 0, l*.16); g.add(k);
    const gl = galon(); gl.position.set(muka+.6, 0, l*.44); g.add(gl);
    const sp = spanduk(o.nama, hex(o.warna), true); sp.position.set(muka+1.5, 0, -l*.46); sp.rotation.y = Math.PI/2; g.add(sp);
    const pot = potTanaman(); pot.position.set(muka+.45, 0, -l*.06); pot.scale.setScalar(.75); g.add(pot);
  }
}

// ---------- gedung modular ----------
// o: {l:lebar, d:dalam, lantai, dinding, aksen, atap:"genteng"|"datar", nama, papan, kaca:bool, kanopi}
function ruko(o){
  const g = new THREE.Group(), l = o.l || 6, d = o.d || 4.4, n = o.lantai || 2, tl = 2.5, t = n*tl + .3, muka = d/2;
  const dinding = W(o.dinding ?? 0xefe4ce), aksen = W(o.aksen ?? 0x1f6f54, .6), kusen = W(0x5a4434), putih = W(0xf3efe4, .7);
  // halaman parkir conblock di depan ruko
  if (typeof MAT_CONBLOCK !== "undefined") kotak(g, MAT_CONBLOCK, muka + 1.5, .02, 0, 3.6, .04, l + 1.2).castShadow = false;
  kotak(g, dinding, 0, t/2, 0, d, t, l);
  // plint batu bawah + lis profil atap + pilar sudut + jendela samping (+Z & -Z) agar tidak kotak polos
  kotak(g, W(0x827b70,.92), 0, .24, 0, d+.14, .48, l+.14);
  [-1,1].forEach(sx => [-1,1].forEach(sz => kotak(g, W(0xe8e2d5,.8), sx*(d/2+.02), t/2, sz*(l/2+.02), .22, t+.08, .22)));
  if (n >= 2){
    // balkon lantai 2 + pagar besi tipis khas ruko Indonesia
    kotak(g, W(0xc8c1b4,.85), muka+.38, tl+.1, 0, .72, .14, l*.9);
    kotak(g, W(0x2d3136,.5,.6), muka+.72, tl+.85, 0, .06, .08, l*.88);
    for (let z=-l*.42; z<=l*.43; z+=.45) batang(g, W(0x2d3136,.5,.6), [muka+.72, tl+.16, z], [muka+.72, tl+.85, z], .022);
  }
  [-1,1].forEach(sz => {
    const zS = sz * (l/2 + .04);
    for (let j=0;j<n;j++){
      const y = j*tl + 1.45;
      kotak(g, KACA(), 0, y, zS, d*.42, 1.05, .06);
      kotak(g, kusen, 0, y+.56, zS, d*.46, .1, .14);
      kotak(g, W(0xd9cdb4), 0, y-.56, zS + sz*.06, d*.48, .09, .22);
    }
  });
  kotak(g, W(0xb9b3a6), muka+.02, .1, 0, .3, .2, l+.1);
  fasad3D(g, muka, l, n, tl, {aksen, kaca:o.kaca, nama:o.nama, papan:o.papan || hex(o.aksen ?? 0x1f6f54), tinta:o.tinta, warna:o.aksen ?? 0x1f6f54, toko:o.toko});
  if (o.atap === "datar"){
    kotak(g, aksen, 0, t+.12, 0, d+.18, .26, l+.18);
    // toren air oranye/biru khas rumah & ruko Indonesia di atap!
    pasang(g, SILINDER, W((l*10|0)%2 ? 0xd97524 : 0x2a6fb3, .45), -.6, t+.72, -l*.24, .52, .92, .52);
    pasang(g, SILINDER, W(0x2b2e33, .6), -.6, t+1.22, -l*.24, .22, .12, .22);
  }
  else {
    const at = (typeof matGenteng !== "undefined") ? matGenteng[0] : W(0xa84a32), s = d/2 + .35, ta = 1.15, miring = Math.atan2(ta, s);
    [-1,1].forEach(a => kotak(g, at, a*s/2, t+ta/2, 0, Math.hypot(s,ta), .12, l+.3).rotation.z = -a*miring);
    batang(g, W(0x7d3322), [0,t+ta+.05,-(l+.3)/2], [0,t+ta+.05,(l+.3)/2], .1);
    const sg = new THREE.Shape(); sg.moveTo(-d/2,0); sg.lineTo(d/2,0); sg.lineTo(0,ta*.92); sg.closePath();
    const geo = new THREE.ExtrudeGeometry(sg, {depth:.1, bevelEnabled:false});
    [-1,1].forEach(a => pasang(g, geo, dinding, 0, t, a*(l/2-.05)-.05));
  }
  kotak(g, W(0xf3efe4), muka+.2, 2*tl*.82, -l*.4, .26, .36, .6);                       // unit AC
  batang(g, M.krom, [muka+.04, t, l/2-.14], [muka+.04, .2, l/2-.14], .035);
  bayang(g, .3, 0, d+1.6, l*1.22, .022);
  return g;
}

// ---------- prop warung dan pinggir jalan ----------
const WARNA_SACHET = [0xd9342b,0xf2b31c,0x2e8b57,0x2471a3,0x8e44ad,0xf2efe6];
function etalase(){
  const g = new THREE.Group();
  kotak(g, W(0xa9cfd8,.12,.6), 0,.75,0, .55,.75,1.5); kotak(g, W(0x8a5a34), 0,.2,0, .6,.4,1.55); kotak(g, M.krom, 0,1.14,0, .6,.05,1.55);
  for (let i=0;i<10;i++) kotak(g, W(WARNA_SACHET[i%6]), .29, .58 + (i%2)*.3, -.6 + Math.floor(i/2)*.3, .04,.2,.22);
  [-.3,.05,.4].forEach((z,i) => pasang(g, SILINDER, W([0xe9a23b,0xb8d86b,0xe9e4d4][i]), 0,1.33,z, .12,.32,.12));
  return g;
}
function renteng(){                                  // sachet bergantung
  const g = new THREE.Group();
  batang(g, W(0x5a4434), [0,2.15,-.9], [0,2.15,.9], .025);
  for (let i=0;i<9;i++){ const z = -.8 + i*.2; for (let j=0;j<5;j++) kotak(g, W(WARNA_SACHET[(i+j*(i%2))%6], .5), 0, 2.0-j*.17, z, .03,.15,.14); }
  return g;
}
function galon(){
  const g = new THREE.Group(), biru = W(0x7fb8e0,.2,.3);
  [[0,0],[0,.36],[.34,.18]].forEach(([x,z]) => { pasang(g, SILINDER, biru, x,.26,z, .16,.46,.16); pasang(g, SILINDER, biru, x,.53,z, .06,.1,.06); pasang(g, SILINDER, W(0x2f6fb0), x,.6,z, .07,.05,.07); });
  return g;
}
function kursiMeja(){
  const g = new THREE.Group(), merah = W(0xc7372f,.5), biru = W(0x2766a8,.5);
  kotak(g, biru, 0,.62,0, .8,.05,.8); [-.32,.32].forEach(x => [-.32,.32].forEach(z => batang(g, biru, [x,0,z], [x,.6,z], .025)));
  [[-.75,merah],[.75,merah]].forEach(([z,m]) => {
    kotak(g, m, 0,.4,z, .42,.05,.42); kotak(g, m, 0,.66,z + Math.sign(z)*.2, .42,.45,.04);
    [-.17,.17].forEach(x => [-.17,.17].forEach(dz => batang(g, m, [x,0,z+dz], [x,.4,z+dz], .022)));
  });
  return g;
}
function payungPKL(warna=0xc84b31){
  const g = new THREE.Group();
  batang(g, M.krom, [0,0,0], [0,2.35,0], .035);
  pasang(g, GEO_KERUCUT, W(warna,.7), 0,2.45,0, 1.3,.5,1.3);
  kotak(g, W(0x8a5a34), 0,.45,0, .9,.8,1.3); kotak(g, KACA(), 0,1.1,0, .85,.45,1.2); kotak(g, W(warna), 0,1.38,0, .95,.08,1.35);
  [-.6,.6].forEach(z => pasang(g, SILINDER, M.ban, .42,.28,z, .28,.08,.28).rotation.z = Math.PI/2);
  bayang(g, 0,0, 2.2, 2.2);
  return g;
}
function spanduk(teks, warna="#c84b31", tegak=false){
  const g = new THREE.Group();
  if (tegak){ batang(g, M.krom, [0,0,0], [0,2.7,0], .035); papan(g, teks.split(" "), 0,1.75,.34, .65,1.7, warna, "#fff", Math.PI/2); }
  else { [-1.2,1.2].forEach(z => batang(g, W(0x8a6a44), [0,0,z], [0,1.75,z], .045)); papan(g, [teks], .03,1.35,0, 2.35,.68, warna); }
  return g;
}
function potTanaman(){
  const g = new THREE.Group();
  [-.45,0,.45].forEach((z,i) => { pasang(g, SILINDER, W(0xa84a32), 0,.18,z, .16,.34,.16); pasang(g, GEO_GUMPAL[i], [DAUN_SEDANG,DAUN_TERANG,DAUN_GELAP][i], 0,.55,z, .24,.28,.24); });
  return g;
}
const PROP_WARUNG = [etalase, renteng, galon, kursiMeja, () => payungPKL([0xc84b31,0x1f6f54,0xe6a82e][Math.random()*3|0]), potTanaman,
  () => spanduk(["KUPANG LONTONG","ES DEGAN","TAMBAL BAN","WARUNG BU SRI","PULSA & KUOTA"][Math.random()*5|0], ["#c84b31","#1f6f54","#b7791f"][Math.random()*3|0])];
function warung(nama, warna=0x1f6f54){                // warung lengkap dengan propnya
  const g = ruko({l:5.6, d:3.2, lantai:1, dinding:0xe7c8ba, aksen:warna, nama, kaca:false, toko:true});
  const e = etalase(); e.position.set(2.45,0,1.0); g.add(e);
  const r = renteng(); r.position.set(2.15,0,.5); g.add(r);
  
  return g;
}
function payungHias(){ return payungPKL(); }

// ---------- vegetasi, median, pagar ----------
function palem(t=3.6){
  const g = new THREE.Group();
  batang(g, BATANGKAYU, [0,0,0], [0,t,0], .13);
  pasang(g, SILINDER, W(0x4b7430,.85), 0, t-.15, 0, .16, .45, .16);
  // pelepah palem melengkung 2 segmen yang lembut ala Warung Life Simulator
  for (let i=0;i<8;i++){
    const a = i*.785, mat = i%2 ? DAUN_SEDANG : DAUN_TERANG;
    const d1 = pasang(g, GEO_GUMPAL[0], mat, Math.cos(a)*.55, t+.16, Math.sin(a)*.55, .68,.09,.24);
    d1.rotation.set(0, -a, .22, "YXZ");
    const d2 = pasang(g, GEO_GUMPAL[1], DAUN_TERANG, Math.cos(a)*1.18, t-.08, Math.sin(a)*1.18, .58,.07,.19);
    d2.rotation.set(0, -a, -.48, "YXZ");
  }
  bayang(g, 0, 0, 2.4, 2.4, .022);
  return g;
}
function semak(mat=DAUN_SEDANG, r=.34){ const g = new THREE.Group(); [[0,0,1],[.3,.25,.75],[-.28,-.2,.8]].forEach(([x,z,s],i) => pasang(g, GEO_GUMPAL[i], mat, x*r*2, r*s*.8, z*r*2, r*s, r*s, r*s)); return g; }
function bambu(){
  const g = new THREE.Group(), hijau = W(0x7a9a3c,.6);
  for (let i=0;i<7;i++){ const x = Math.random()*.9-.45, z = Math.random()*1.2-.6, t = 3+Math.random()*2; batang(g, hijau, [x,0,z], [x*2,t,z*1.6], .045); pasang(g, GEO_GUMPAL[i%3], i%2 ? DAUN_TERANG : DAUN_SEDANG, x*2,t,z*1.6, .55,.4,.55); }
  return g;
}
function cemara(){
  const g = new THREE.Group();
  batang(g, BATANGKAYU, [0,0,0], [0,1.2,0], .17);
  for (let i=0;i<6;i++) pasang(g, GEO_KERUCUT, i%2 ? W(0x2f5c33) : W(0x3b6c3a), 0, 1.5+i*.85, 0, 1.45-i*.19, 1.5, 1.45-i*.19);
  bayang(g,0,0,3,3);
  return g;
}
function pisang(){
  const g = new THREE.Group();
  batang(g, W(0x7d9152), [0,0,0], [0,1.6,0], .1);
  for (let i=0;i<6;i++){ const a = i*1.05, d = pasang(g, GEO_GUMPAL[i%3], DAUN_TERANG, Math.cos(a)*.6, 1.8, Math.sin(a)*.6, .85,.05,.28); d.rotation.set(0,-a,.45,"YXZ"); }
  return g;
}
function lampuGanda(warna=0x7f968c){
  const g = new THREE.Group(), m = W(warna,.45,.6);
  batang(g, m, [0,0,0], [0,5.4,0], .09);
  [-1,1].forEach(s => { batang(g, m, [0,5.2,0], [s*.6,5.9,0], .045); batang(g, m, [s*.6,5.9,0], [s*1.15,5.95,0], .045); bola(g, W(0xfff3cf,.3), s*1.2,5.9,0, .22,.1,.14); });
  return g;
}
const batikMat = new THREE.MeshStandardMaterial({roughness:.6, map:tekstur(128,128,(x,w,h) => {
  x.fillStyle = "#f4f1e8"; x.fillRect(0,0,w,h); x.fillStyle = "#4a5258";
  for (const [cx,cy] of [[32,32],[96,32],[32,96],[96,96],[64,64]]) for (let i=0;i<4;i++){ x.save(); x.translate(cx,cy); x.rotate(i*Math.PI/2 + .78); x.beginPath(); x.ellipse(11,0,9,4,0,0,7); x.fill(); x.restore(); }
  x.strokeStyle = "#c9c4b6"; x.lineWidth = 6; x.strokeRect(3,3,w-6,h-6);
})});
function kubusBatik(){
  const g = new THREE.Group();
  kotak(g, W(0x4a4c50), 0,.16,0, .6,.32,.6);
  kotak(g, batikMat, 0,.85,0, .72,.72,.72).rotation.set(.62,.5,.62);
  return g;
}
function bronjong(){
  const g = new THREE.Group(), batu = [W(0x9a948a), W(0xb5ae9f), W(0x857f75)];
  for (let i=0;i<22;i++) pasang(g, GEO_BATU, batu[i%3], Math.random()*.5-.25, .1+Math.random()*.55, Math.random()*1.0-.5, .15,.13,.15);
  [-.34,.34].forEach(x => [-.62,0,.62].forEach(z => batang(g, M.krom, [x,0,z], [x,.72,z], .012)));
  [-.34,.34].forEach(x => [.36,.72].forEach(y => batang(g, M.krom, [x,y,-.62], [x,y,.62], .012)));
  return g;
}
const GEO_DAUNLOGAM = (() => { const s = new THREE.Shape(); s.moveTo(0,0); s.quadraticCurveTo(-.55,.55,0,1.45); s.quadraticCurveTo(.55,.55,0,0); return new THREE.ExtrudeGeometry(s, {depth:.05, bevelEnabled:false}); })();
function patungDaun(){
  const g = new THREE.Group(), h = W(0x2f8f5b,.35,.7);
  [[0,-.04,1],[-.25,.5,.78],[.25,-.55,.68]].forEach(([z,r,s]) => { const d = pasang(g, GEO_DAUNLOGAM, h, 0,.2,z, s,s,1); d.rotation.set(0, Math.PI/2, r, "YXZ"); });
  kotak(g, W(0x55575c), 0,.1,0, .5,.2,1);
  return g;
}
// pagar putih potong laser bermotif bunga
const matLaser = new THREE.MeshStandardMaterial({roughness:.5, side:THREE.DoubleSide, alphaTest:.5, map:tekstur(256,128,(x,w,h) => {
  x.strokeStyle = "#f2f2ee"; x.lineWidth = 12; x.strokeRect(5,5,w-10,h-10); x.lineWidth = 6;
  for (let i=0;i<4;i++){ const cx = 32+i*64; for (let k=0;k<6;k++){ x.save(); x.translate(cx,64); x.rotate(k*1.047); x.beginPath(); x.ellipse(22,0,21,9,0,0,7); x.stroke(); x.restore(); } x.beginPath(); x.moveTo(cx-32,0); x.lineTo(cx-32,h); x.stroke(); }
})});
function pagarLaser(p=6){
  const g = new THREE.Group(), m = new THREE.Mesh(GEO_BIDANG, matLaser); m.scale.set(p, 1.1, 1); m.rotation.y = Math.PI/2; m.position.y = .65; m.userData.tetap = true; g.add(m);
  batang(g, W(0xf2f2ee), [0,1.22,-p/2], [0,1.22,p/2], .04);
  return g;
}
function pagarBesi(warna, p=6, t=1.5){
  const g = new THREE.Group(), m = W(warna,.5,.5);
  for (let z=-p/2; z<=p/2; z+=.28) batang(g, m, [0,0,z], [0,t,z], .018);
  [.25,t-.18].forEach(y => batang(g, m, [0,y,-p/2], [0,y,p/2], .03));
  return g;
}
function tembok(warna, atas, p=6, t=1.6){ const g = new THREE.Group(); kotak(g, W(warna), 0,t/2,0, .3,t,p); kotak(g, W(atas), 0,t+.06,0, .42,.14,p); kotak(g, W(atas), 0,t/2+.1,p/2-.2, .46,t+.2,.4); return g; }

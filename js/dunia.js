"use strict";
// ---------- pemandangan ----------
const DAUN = [bahan(0x2f6b30,.9), bahan(0x3d7d36,.9), bahan(0x27592c,.9)];
const BATANGKAYU = bahan(0x6a4a2f,.95);
const geoDaun = new THREE.IcosahedronGeometry(1, 1);
function pohon(){
  const g = new THREE.Group(), t = 2.2 + Math.random();
  batang(g, BATANGKAYU, [0,0,0], [0,t,0], .14);
  [[0,.6,0,1.35],[.8,.2,.2,.95],[-.75,.15,-.2,1],[.1,1.4,-.1,.95]].forEach(([x,y,z,r]) => pasang(g, geoDaun, acak(DAUN), x, t+y, z, r, r*.85, r));
  return g;
}
function kelapa(){
  const g = new THREE.Group(); let p = [0,0,0];
  for (let i=1;i<=4;i++){ const q = [i*i*.05, i*1.35, 0]; batang(g, BATANGKAYU, p, q, .15-i*.015); p = q; }
  for (let i=0;i<8;i++){ const a = i*.785, d = pasang(g, BOLA, DAUN[i%3], p[0]+Math.cos(a)*1.1, p[1]-.15, p[2]+Math.sin(a)*1.1, 1.3, .06, .25);
    d.rotation.set(0, -a, -.28, "YXZ"); }
  return g;
}
const ATAP = [bahan(0xa24a32,.85), bahan(0x7c4634,.85), bahan(0x59636d,.7,.3)];
const geoAtap = new THREE.ConeGeometry(1, 1, 4); geoAtap.rotateY(Math.PI/4);
function rumah(){
  const g = new THREE.Group(), t = 3 + Math.random()*1.6, lebar = 4.4 + Math.random()*1.6;
  const dinding = bahan(0xcfc8ba,.9), muka = bahan(0xffffff,.85,0,{map:acak(FASAD)});
  pasang(g, KOTAK, [muka,muka,dinding,dinding,dinding,dinding], 0, t/2, 0, 4, t, lebar);
  pasang(g, geoAtap, acak(ATAP), 0, t+.65, 0, 3.1, 1.3, lebar*.74);
  kotak(g, acak([cat(0xb8392b),cat(0x1f7a68),cat(0x2a5d9c),cat(0xe0a51d)]), 2.35, 2.15, 0, .9,.08,lebar*.92);
  return g;
}
function gudang(){
  const g = new THREE.Group(), seng = bahan(0xffffff,.6,.45,{map:texSeng});
  kotak(g, seng, -2, 2.6, 0, 8, 5.2, 9);
  pasang(g, geoAtap, ATAP[2], -2, 5.9, 0, 5.8, 1.4, 6.6);
  kotak(g, M.hitam, 2.05, 1.5, 1.5, .1, 3, 2.6);
  batang(g, bahan(0x9a9a9a,.6,.4), [-4,5,-3], [-4,10,-3], .42);
  return g;
}
function lapak(){
  const g = new THREE.Group(), tenda = acak([tekstil(0x1d5fa8), tekstil(0xd9531e), tekstil(0x2b8a4b)]);
  [-1.1,1.1].forEach(x => [-.9,.9].forEach(z => batang(g, BATANGKAYU, [x,0,z], [x,2.1,z], .04)));
  kotak(g, tenda, 0,2.18,0, 2.6,.09,2.2).rotation.z = -.14;
  kotak(g, BATANGKAYU, 0,.55,0, 1.9,1.1,1.6);
  for (let i=0;i<14;i++) bola(g, acak([cat(0xd9381e),cat(0xf0a81c),cat(0x3f9a3a)]), Math.random()*1.6-.8, 1.2, Math.random()*1.3-.65, .13);
  const orang = new THREE.Group(), baju = tekstil(acak([0x8a2f4f,0x2f5d8a,0x66705a]));
  batang(orang, tekstil(0x2e3038), [0,0,0], [0,.8,0], .13); batang(orang, baju, [0,.85,0], [0,1.4,0], .2); bola(orang, M.kulit, 0,1.68,0, .15);
  orang.position.set(1.4,0,.6); g.add(orang);
  return g;
}
const TIANG = bahan(0x8a8d90,.8,.2), LAMPUMAT = bahan(0xfff0c0,.4,0,{emissive:0xffd27a});
function tiang(nyala){
  const g = new THREE.Group();
  batang(g, TIANG, [0,0,0], [0,7,0], .09);
  batang(g, TIANG, [0,6.7,0], [1.3,6.9,0], .04);
  bola(g, nyala ? LAMPUMAT : M.krom, 1.35,6.84,0, .2,.11,.14);
  kotak(g, M.hitam, 0,5.9,0, 1.1,.09,.09);
  [-.45,0,.45].forEach(x => batang(g, M.hitam, [x,5.95,0], [x,5.95,-18], .008));
  return g;
}
const texAir = bahan(0x3f6d78,.05,.85), PADI = [bahan(0x86ad3c,.95), bahan(0xa9b83f,.95)];
const texPadi = tekstur(128, 128, (x,w,h) => {
  x.fillStyle = "#769c32"; x.fillRect(0,0,w,h);
  for (let y=0;y<h;y+=8){
    x.fillStyle = y%16 ? "#8cb43e" : "#678c2a"; x.fillRect(0,y,w,5);
    for (let px=0;px<w;px+=10){ x.fillStyle = (px+y)%20 ? "#a9c848" : "#5d8225"; x.fillRect(px,y,4,4); }
  }
});
texPadi.wrapS = texPadi.wrapT = THREE.RepeatWrapping; texPadi.repeat.set(3,3);
const matPadiHamparan = bahan(0xffffff, .94, 0, {map:texPadi});
const matPematang = bahan(0x7c6b4e, .98);
const geoRumpun = new THREE.ConeGeometry(.38, .48, 4);
function buatPetak(jenis){
  const g = new THREE.Group();
  if (jenis === "tambak"){
    const a = kotak(g, texAir, -5,.0,0, 12,.02,11); a.castShadow = false;
    kotak(g, matPematang, -5,.08,6, 12.4,.2,.7).castShadow = false;
    kotak(g, M.putih, -3,.35,0, 1.4,.1,.1).castShadow = false;
    for (let i=0;i<4;i++) kotak(g, M.hitam, -3+(i-1.5)*.4,.25,0, .08,.6,.6).castShadow = false;
  } else {
    // Hamparan sawah ringan (< 200 vertex/petak, hemat 500x VRAM di Safari HP!) + pematang + rumpun padi
    kotak(g, matPadiHamparan, -5, .03, 0, 11.4, .06, 10.6).castShadow = false;
    kotak(g, matPematang, -5, .11, 5.45, 11.8, .22, .55).castShadow = false;
    kotak(g, matPematang, .75, .11, 0, .55, .22, 11.2).castShadow = false;
    for (let i=0;i<10;i++){
      const rx = -9.2 + (i % 5) * 2.1 + ((i*7)%3)*0.2, rz = -3.2 + Math.floor(i / 5) * 5.8 + ((i*3)%3)*0.3;
      const r = pasang(g, geoRumpun, PADI[i & 1], rx, .26, rz, 1.1, .9, 1.1); r.castShadow = false;
    }
  }
  return g;
}
function petak(jenis){
  return dariCetakan("petak_" + jenis, () => buatPetak(jenis));
}
function monumen(){                                   // tugu bandeng Alun-alun, versi sederhana
  const g = new THREE.Group(), batu = bahan(0xe5e1d6,.8), emas = bahan(0xcfa23a,.35,.9), ikan = bahan(0xaebfca,.3,.85);
  pasang(g, SILINDER, batu, 0,.4,0, 3.4,.8,3.4); pasang(g, SILINDER, batu, 0,1.2,0, 2.2,.8,2.2);
  pasang(g, SILINDER, batu, 0,5.5,0, .6,8,.6); pasang(g, SILINDER, emas, 0,9.7,0, 1.1,.4,1.1); bola(g, emas, 0,10.3,0, .55);
  for (let i=0;i<9;i++){
    const a = i*.698, f = new THREE.Group(); f.position.set(Math.cos(a)*1.5, 2.2+(i%3)*.9, Math.sin(a)*1.5); f.rotation.set(0, -a, 1.1, "YXZ");
    bola(f, ikan, 0,0,0, .7,.22,.12); kotak(f, ikan, -.75,0,0, .18,.45,.05); bola(f, M.hitam, .5,.06,.1, .045); g.add(f);
  }
  return g;
}
function kedai(nama){
  // Coffeeshop cozy samping jalan ala Warung Life Simulator: halaman parkir conblock, dek kayu, lampu string hangat, meja kursi ngopi!
  const g = new THREE.Group(), bata = bahan(0x9a5036,.9), krem = bahan(0xf0e2c8,.85), kayu = bahan(0x734928,.8), atap = bahan(0x3a4a42,.75);
  const hangat = bahan(0xffe09e,.25,0,{emissive:0xffbe55, emissiveIntensity:.85});
  // Halaman parkir conblock menyambung ke tepi jalan (+x = arah jalan)
  kotak(g, (typeof MAT_CONBLOCK !== "undefined") ? MAT_CONBLOCK : bahan(0xb5aea2,.95), 2.3, .03, 0, 6.2, .06, 13.5).castShadow = false;
  // Dek kayu outdoor coffeeshop
  kotak(g, kayu, .9, .12, 0, 2.6, .18, 10.2);
  // Bangunan utama coffeeshop: 2 tone krem + bata ekspos + atap miring modern
  kotak(g, krem, -2.1, 2.35, 0, 4.4, 4.7, 10.6);
  kotak(g, bata, -2.1, .65, 0, 4.52, 1.3, 10.72);
  kotak(g, atap, -1.9, 4.95, 0, 5.4, .32, 11.4).rotation.z = -.12;
  // Jendela kaca besar hangat bercahaya + kusen kayu
  kotak(g, hangat, .14, 1.8, -1.9, .12, 2.4, 4.4);
  kotak(g, hangat, .14, 1.65, 2.9, .12, 2.7, 2.2);
  for (let z=-4.1; z<=.4; z+=1.45) kotak(g, M.hitam, .22, 1.8, z, .07, 2.5, .09);
  // Kanopi kayu + lampu gantung string hangat sepanjang teras
  kotak(g, kayu, 1.1, 3.25, 0, 2.4, .14, 10.8);
  [-4.8, 0, 4.8].forEach(z => batang(g, M.hitam, [2.15, .18, z], [2.15, 3.25, z], .065));
  for (let z=-4.4; z<=4.4; z+=1.1) bola(g, hangat, 2.1, 3.06, z, .09);
  // Meja bundar + kursi kayu + cangkir kopi di teras outdoor
  [-3.0, -.4, 2.2].forEach(z => {
    pasang(g, SILINDER, kayu, 1.35, .78, z, .48, .07, .48);
    batang(g, M.hitam, [1.35, .18, z], [1.35, .78, z], .045);
    pasang(g, SILINDER, M.putih, 1.25, .88, z-.1, .06, .1, .06);
    [-.68, .68].forEach(dz => { kotak(g, kayu, 1.35, .48, z+dz, .36, .06, .36); batang(g, M.hitam, [1.35,.18,z+dz], [1.35,.48,z+dz], .03); });
  });
  // Pot tanaman hias di ujung dek
  [-5.1, 5.1].forEach(z => { pasang(g, SILINDER, bata, 2.2, .35, z, .28, .55, .28); bola(g, bahan(0x4b8233,.9), 2.2, .85, z, .42, .45, .42); });
  // Papan nama besar menghadap jalan (+X) dan menghadap pengendara yang datang (+Z)
  const map = teksPapan(nama.toUpperCase(), "#1e3d32");
  const p = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.55), new THREE.MeshBasicMaterial({map})); p.position.set(.24, 4.15, 0); p.rotation.y = Math.PI/2; g.add(p);
  const q = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 1.2), new THREE.MeshBasicMaterial({map})); q.position.set(1.2, 4.45, 5.8); g.add(q);
  batang(g, M.hitam, [-.9,0,5.8], [-.9,4.1,5.8], .08); batang(g, M.hitam, [3.3,0,5.8], [3.3,4.1,5.8], .08);
  // Papan kecil "PARKIR NGOPI" di tepi halaman
  const pk = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .65), new THREE.MeshBasicMaterial({map:teksPapan("PARKIR NGOPI", "#c84b31", 256, 96)}));
  pk.position.set(3.8, 1.25, 5.4); g.add(pk); batang(g, M.hitam, [3.8,0,5.4], [3.8,1.25,5.4], .04);
  return g;
}
function gerbang(teks){
  const g = new THREE.Group();
  [-5.6,4.4].forEach(x => batang(g, TIANG, [x,0,0], [x,5.6,0], .14));
  kotak(g, TIANG, -.6,5.6,0, 10.2,.18,.18);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(4.6,1.15), new THREE.MeshBasicMaterial({map:teksPapan(teks.toUpperCase(),"#155c38")}));
  p.position.set(-.6,4.9,.12); g.add(p);
  return g;
}

// Warna polos dipindah ke warna titik supaya satu potongan jalan cukup dua material (kusam dan logam).
const POLOS = [bahan(0xffffff, .85, 0, {vertexColors:true}), bahan(0xffffff, .3, .75, {vertexColors:true})];
const geoBerwarna = new Map();
function warnaiTitik(grup){
  grup.traverse(o => {
    const m = o.isMesh && !o.name && o.material;
    if (!m || Array.isArray(m) || !m.isMeshStandardMaterial || m.vertexColors || m.map || m.normalMap || m.bumpMap || m.transparent || m.alphaTest || m.side !== THREE.FrontSide
        || m.emissive.getHex() || m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) return;
    const kunci = o.geometry.uuid + m.color.getHexString();
    let g = geoBerwarna.get(kunci);
    if (!g){
      g = o.geometry.clone();
      const n = g.attributes.position.count, w = new Float32Array(n*3);
      for (let i=0;i<n;i++) m.color.toArray(w, i*3);
      g.setAttribute("color", new THREE.BufferAttribute(w, 3)); geoBerwarna.set(kunci, g);
    }
    o.geometry = g; o.material = POLOS[m.metalness > .4 ? 1 : 0];
  });
}

// gabungkan pemandangan diam per 40 m supaya jumlah gambar sedikit walau prop padat
function kemas(){
  const potong = new Map(), sisa = [];
  for (const p of pemandangan){
    if (p.obj.userData.sendiri){ sisa.push(p); continue; }
    const k = Math.floor(p.m/40); if (!potong.has(k)) potong.set(k, new THREE.Group()); potong.get(k).add(p.obj);
  }
  potong.forEach((g, k) => { warnaiTitik(g); const h = gabung(g, true); h.traverse(o => { if (o.isMesh && o.userData.tetap) o.userData.gumpal = true; }); h.userData.potongan = true; dunia.add(h); sisa.push({obj:h, m:k*40, panjang:40}); });
  pemandangan = sisa;
  geoBerwarna.forEach(g => g.dispose()); geoBerwarna.clear();   // sudah disalin ke hasil gabungan
}

// ---------- lapisan kampung & perumahan padat di belakang bangunan samping jalan ----------
const WARNA_LATAR = [0xecdbc0, 0xd4e0ce, 0xe7c1aa, 0xd9d4c7, 0xf1e3bc, 0xcbd8e2];
const ATAP_LATAR = [0xb55136, 0x924732, 0x5c6975, 0xc26e38];
const JENDELA_MALAM = bahan(0xffdf96, .2, 0, {emissive:0xffbe4d, emissiveIntensity:.9});
function rumahLatar(i, malam){
  const g = new THREE.Group();
  const tingkat = (i % 3) === 0, t = tingkat ? 5.6 : 3.2, lx = 4.6 + (i%3)*.8, lz = 5.4 + (i%4)*.9;
  const dMat = bahan(WARNA_LATAR[i % WARNA_LATAR.length], .92);
  const aMat = bahan(ATAP_LATAR[i % ATAP_LATAR.length], .85);
  kotak(g, dMat, 0, t/2, 0, lx, t, lz);
  kotak(g, bahan(0x7c766c,.95), 0, .25, 0, lx+.1, .5, lz+.1);
  // jendela di sisi menghadap jalan (+X/-X) & sisi selatan (+Z)
  const jMat = malam ? JENDELA_MALAM : bahan(0x314c60, .2, .5);
  [-1,1].forEach(s => {
    kotak(g, jMat, s*(lx/2+.03), 1.6, -lz*.22, .06, .95, 1.0);
    kotak(g, jMat, s*(lx/2+.03), 1.6,  lz*.22, .06, .95, 1.0);
    if (tingkat) kotak(g, jMat, s*(lx/2+.03), 4.1, 0, .06, .95, 2.2);
  });
  kotak(g, jMat, 0, 1.6, lz/2+.03, 1.2, .95, .06);
  if (tingkat) kotak(g, jMat, 0, 4.1, lz/2+.03, 1.8, .95, .06);
  // atap limas terakota/seng + toren air khas kampung Indonesia
  pasang(g, geoAtap, aMat, 0, t + 1.05, 0, lx*.82, 2.1, lz*.82);
  if (i % 2 === 0) pasang(g, SILINDER, bahan(i%4===0 ? 0xd97624 : 0x2c74b8, .5), lx*.25, t+.55, -lz*.25, .42, .75, .42);
  // Rumah latar jauh tidak perlu menghitung shadow map tiap frame (hemat GPU besar!)
  g.traverse(o => { if (o.isMesh) o.castShadow = false; });
  return g;
}
function zonaRelKA(L, m, margin = 12){
  return (L.kereta || []).some(km => Math.abs(m - km) < margin);
}
function isiLatarPadat(L, malam){
  // Isi baris padat kampung & pepohonan di belakang gedung pinggir jalan (hemat memori di layar HP)
  const isHP = matchMedia("(pointer: coarse)").matches || innerWidth < 760;
  const langkah = isHP ? 20 : 13;
  for (let m = -20, i = 0; m < L.jarak + 95; m += langkah, i++){
    if (zonaRelKA(L, m, 14)) continue; // kosongkan koridor rel kereta kiri-kanan agar kereta tidak menembus rumah!
    const zonaAlun = L.khusus === "stage1" && m > 455 && m < 745;
    const zonaMuseum = L.khusus === "stage1" && m > 1335 && m < 1465;
    // Sisi BARAT belakang (-24 .. -42 m)
    if (!zonaAlun && !zonaMuseum){
      const k1 = "rl_" + (i%8) + (malam ? "m" : "s");
      taruh(dariCetakan(k1, () => rumahLatar(i, malam)), -23.5 - (i%3)*2.5, m + (i%2)*3, ((i%3)-1)*.08);
      if (i % 2 === 0){ const p = pohon(); p.scale.setScalar(1.25 + (i%3)*.2); taruh(p, -19.5 - (i%2)*2, m + 6.5); }
      const k2 = "rl_" + ((i+3)%8) + (malam ? "m" : "s");
      taruh(dariCetakan(k2, () => rumahLatar(i+3, malam)), -35 - (i%4)*2.5, m + 5, ((i%2)-.5)*.12);
    }
    // Sisi TIMUR belakang (+24 .. +44 m + geser median)
    const gx = geser(m);
    const k3 = "rl_" + ((i+5)%8) + (malam ? "m" : "s");
    taruh(dariCetakan(k3, () => rumahLatar(i+5, malam)), 25 + gx + (i%3)*2.6, m + 2, Math.PI + ((i%3)-1)*.08);
    if (i % 2 === 1){ const p2 = pohon(); p2.scale.setScalar(1.2 + (i%3)*.22); taruh(p2, 21 + gx, m + 7); }
    const k4 = "rl_" + ((i+1)%8) + (malam ? "m" : "s");
    taruh(dariCetakan(k4, () => rumahLatar(i+1, malam)), 36 + gx + (i%3)*2.8, m + 7, Math.PI);
  }
}

// ---------- susun dunia per level ----------
let dunia = new THREE.Group(); scene.add(dunia);
let pemandangan = [], hujan = null, salju = null, lampuDepan = null, LAMPU = [], BANJIR = [], BAHAYA_CUACA = [];
let TEROP = [], KERETA = [], PISANG = [], PAK_OGAH = [], PICKUP_JALAN = [], GARDU_TOL = [], PESAWAT_OBJ = null;
function taruh(obj, x, m, putar=0){
  // Lindungi koridor perlintasan kereta api dari bangunan/lapak/pohon yang ditaruh oleh koridor khusus
  if (!obj.userData.sendiri && typeof L !== "undefined" && L && zonaRelKA(L, m, 11.5) && Math.abs(x) >= 3.5) return obj;
  if (!obj.userData.jadi) obj = gabung(obj);
  // Objek di luar koridor jalan (|x| > 10.5 m) tidak perlu masuk pass shadow map tiap frame (pangkas ratusan shadow caster!)
  if (Math.abs(x) > 10.5) obj.traverse(o => { if (o.isMesh) o.castShadow = false; });
  const bx = typeof belokJalan === "function" ? belokJalan(m) : 0;
  const sd = typeof sudutJalan === "function" ? sudutJalan(m) : 0;
  obj.position.set(x + bx, tinggi(m, true), -m);
  obj.rotation.y = putar - sd;
  dunia.add(obj); pemandangan.push({obj, m}); return obj;
}
const GEO_SHARED = new Set([KOTAK, SILINDER, BOLA, BOLA_UJUNG, geoDaun, geoAtap, geoRumpun]);
function bersihkan(grup){
  grup.traverse(o => {
    if (!o.isMesh) return;
    if (o.userData.gumpal || (!o.userData.tetap && o.geometry && !GEO_SHARED.has(o.geometry))) o.geometry.dispose();
    if (!o.userData.tetap && o.material && !Array.isArray(o.material) && o.material.map && o.material.isMeshBasicMaterial){
      o.material.map.dispose(); o.material.dispose();
    }
  });
  grup.parent && grup.parent.remove(grup);
}
function waktuEfektif(L){
  const wPil = (typeof waktuPilihan !== "undefined" && waktuPilihan && waktuPilihan !== "auto") ? waktuPilihan : null;
  return wPil || (L && (L.waktuStage || L.suasana)) || "siang";
}
function suasanaCuaca(cId, wId){
  const baseS = SUASANA[wId] || SUASANA.siang;
  const isHujan = cId === "hujan", isGerimis = cId === "gerimis", isSalju = cId === "salju", isMalam = wId === "malam";
  const s = { ...baseS };
  if (isHujan){
    s.atas = isMalam ? 0x050914 : 0x424d5c; s.bawah = isMalam ? 0x162036 : 0x8f9aa6;
    s.kuat = baseS.kuat * .52; s.kabut = [32, 138];
  } else if (isGerimis){
    s.bawah = isMalam ? 0x18233a : 0xbec7d0; s.kuat = baseS.kuat * .78; s.kabut = [45, 175];
  } else if (isSalju){
    s.atas = isMalam ? 0x101c34 : 0x8db2d6; s.bawah = isMalam ? 0x2a3b58 : 0xe4eef7;
    s.sinar = isMalam ? 0xa8c4f0 : 0xf4f8ff; s.rumput = isMalam ? 0x4e6078 : 0xdbe6ef; s.kabut = [38, 160];
  }
  return s;
}
const latarGradasi = s => tekstur(4, 256, (x,w,h) => {
  const gr = x.createLinearGradient(0,0,0,h), hex = c => "#" + c.toString(16).padStart(6,"0");
  gr.addColorStop(0, hex(s.atas)); gr.addColorStop(.48, hex(s.bawah)); gr.addColorStop(1, hex(s.bawah)); x.fillStyle = gr; x.fillRect(0,0,w,h);
});
function siapkanPantulanCuaca(L){                             // cuaca lain di stage ini disiapkan sebelum main
  const wId = waktuEfektif(L);
  (L.cuacaPool || []).forEach(c => { if (c === "hujan" || c === "salju" || wId === "malam"){ const g = latarGradasi(suasanaCuaca(c, wId)); pantulan(g, wId + c); g.dispose(); } });
}
function buatCuacaVisual(cId, wId, L, dariM, sampaiM){
  const isHujan = cId === "hujan", isGerimis = cId === "gerimis", isSalju = cId === "salju", isMalam = wId === "malam";
  const s = suasanaCuaca(cId, wId);
  scene.fog = new THREE.Fog(new THREE.Color(s.bawah).convertSRGBToLinear(), s.kabut ? s.kabut[0] : 55, s.kabut ? s.kabut[1] : 215);
  if (scene.userData.bgGradasi){ scene.userData.bgGradasi.dispose(); scene.userData.bgGradasi = null; }
  scene.userData.kabut = [scene.fog.near, scene.fog.far];
  const bgBaru = latarGradasi(s);
  scene.userData.bgGradasi = bgBaru;
  scene.background = bgBaru;
  hemi.intensity = s.hemi * .8; matahari.color.setHex(s.sinar).convertSRGBToLinear(); matahari.intensity = s.kuat * 1.45;
  aspal.material.roughness = isHujan ? .28 : isGerimis ? .55 : isSalju ? .72 : 1;
  aspal.material.metalness = isHujan ? .52 : isGerimis ? .25 : 0;
  const warnaRumput = isSalju ? s.rumput : (L.latar === "pabrik" ? 0x77705c : L.latar === "tambak" ? 0x6f7048 : s.rumput || 0x5b8234);
  tanah.material.color.setHex(warnaRumput).convertSRGBToLinear();
  if (typeof rumputMedian !== "undefined") rumputMedian.material.color.setHex(warnaRumput).convertSRGBToLinear();
  renderer.toneMappingExposure = s.paparan || (isMalam ? 1.12 : 1.05);

  if (isHujan || isSalju || isMalam){
    scene.environment = pantulan(scene.background, wId + cId).texture;
    warnaiHorizon(isSalju ? "salju" : isHujan ? "hujan" : "malam");
    if (typeof langitSiap === "function") langitSiap();
  } else {
    pasangLangit(wId === "pagi" ? "siang" : wId, scene.background, wId + cId);
    warnaiHorizon(wId);
  }
  if (hujan){ hujan.geometry.dispose(); hujan.material.dispose(); scene.remove(hujan); hujan = null; }
  if (salju){ salju.geometry.dispose(); salju.material.dispose(); scene.remove(salju); salju = null; }
  if (isHujan || isGerimis){
    const p = [], jml = isHujan ? 1400 : 480;
    for (let i=0;i<jml;i++){ const x = Math.random()*38-19, y = Math.random()*14, z = Math.random()*54-42; p.push(x,y,z, x+.04,y-(isHujan?.68:.38),z); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(p,3));
    hujan = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({color:0xd8e8fa, transparent:true, opacity:isHujan ? .45 : .28}));
    hujan.frustumCulled = false; scene.add(hujan);
  }
  if (isSalju){
    const p = [];
    for (let i=0;i<1100;i++) p.push(Math.random()*40-20, Math.random()*15, Math.random()*56-44);
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(p,3));
    salju = new THREE.Points(geo, new THREE.PointsMaterial({color:0xffffff, size:.18, transparent:true, opacity:.88}));
    salju.frustumCulled = false; scene.add(salju);
  }
  if (lampuDepan){ scene.remove(lampuDepan, lampuDepan.target); lampuDepan = null; }
  if (isMalam){
    lampuDepan = new THREE.SpotLight(0xfff1d0, 2.6, 52, .54, .5, 1);
    scene.add(lampuDepan, lampuDepan.target);
  }
  // Spawn obstacle cuaca dinamis di depan pemain pada rentang [dariM .. sampaiM]
  if (isHujan){
    const matBanjir = bahan(0x5c503d, .1, .58, {transparent:true, opacity:.82});
    const matDalam = bahan(0x2b241a, .08, .72, {transparent:true, opacity:.92});
    const matRiak = bahan(0xd8e6ee, .3, 0, {transparent:true, opacity:.65});
    for (let m = Math.max(95, dariM); m < Math.min(L.jarak - 80, sampaiM); m += 190){
      if (tinggi(m) > 0.4 || BANJIR.some(b => Math.abs((b.dari+b.sampai)/2 - m) < 60)) continue;
      const pjg = 28 + (m % 14);
      const b = new THREE.Group();
      const air = kotak(b, matBanjir, 0, .065, 0, 8.2, .09, pjg); air.castShadow = false;
      b.userData.sendiri = true; taruh(b, 0, m);
      BANJIR.push({ dari: m - pjg/2, sampai: m + pjg/2, kena: false });
      const bx = [-2.2, 0, 2.2][(m/190|0) % 3], bm = m + 3;
      const bd = new THREE.Group();
      pasang(bd, SILINDER, matDalam, 0, .08, 0, 1.35, .06, 2.1).castShadow = false;
      pasang(bd, new THREE.TorusGeometry(1.15, .045, 5, 18), matRiak, 0, .12, 0).rotation.x = Math.PI/2;
      pasang(bd, new THREE.TorusGeometry(.65, .035, 5, 16), matRiak, 0, .13, 0).rotation.x = Math.PI/2;
      const cn = pasang(bd, GEO_KERUCUT, bahan(0xf0651a,.5), 1.15, .36, .6, .24, .58, .24); cn.rotation.z = -.35;
      bd.userData.sendiri = true; taruh(bd, bx, bm);
      BAHAYA_CUACA.push({ jenis:"banjir", x:bx, m:bm, w:2.3, p:3.4 });
    }
  }
  if (isSalju){
    const matSalju = bahan(0xf4f8fc, .72), matSaljuBiru = bahan(0xcfe0f0, .78);
    for (let m = Math.max(115, dariM); m < Math.min(L.jarak - 70, sampaiM); m += 135){
      if (BAHAYA_CUACA.some(h => Math.abs(h.m - m) < 55)) continue;
      const sx = [-2.2, 0.2, 2.2][(m/135|0) % 3];
      const g = new THREE.Group();
      bola(g, matSaljuBiru, 0, .35, 0, 1.45, .65, 1.65);
      bola(g, matSalju, -.4, .65, .2, 1.05, .82, 1.15);
      bola(g, matSalju, .5, .58, -.3, .95, .74, 1.05);
      bola(g, matSalju, .05, .98, -.05, .78, .68, .85);
      g.userData.sendiri = true; taruh(g, sx, m);
      BAHAYA_CUACA.push({ jenis:"salju", x:sx, m, w:2.4, p:2.6 });
    }
  }
}
function terapkanCuacaDinamis(cId, mulaiM){
  cuacaAktif = cId;
  buatCuacaVisual(cId, waktuEfektif(L), L, mulaiM, mulaiM + 860);
}
function susun(L){
  bersihkan(dunia); dunia = new THREE.Group(); scene.add(dunia); pemandangan = []; BANJIR = []; BAHAYA_CUACA = [];
  TEROP = []; KERETA = []; PISANG = []; PAK_OGAH = []; PICKUP_JALAN = []; GARDU_TOL = []; PESAWAT_OBJ = null;
  const wId = waktuEfektif(L);
  const pool = L.cuacaPool || ["terang"];
  const cId = pool[0];
  if (typeof cuacaAktif !== "undefined") cuacaAktif = cId;
  const isMalam = wId === "malam";
  LAMPU = [];

  if (L.khusus === "stage1") bangunStage1(L);
  else if (L.khusus && typeof bangunKoridorTambahan === "function") bangunKoridorTambahan(L);
  else for (let i=-2, m=-18; m < L.jarak + 130; i++, m += 9){
    if (zonaRelKA(L, m, 13)) continue; // koridor rel kereta bebas bangunan, lapak, & pohon!
    const pasar = m > L.jarak*.4 && m < L.jarak*.62, ujung = m > L.jarak - 45 && m < L.jarak + 30;
    const acakKe = Math.random();
    if (pasar){ taruh(lapak(), -7.4, m); taruh(lapak(), -7.6, m+4.5); taruh(rumah(), -12, m); }
    else if (ujung){ taruh(pohon(), -12, m); }
    else if (L.latar === "sawah" || L.latar === "tambak"){
      if (acakKe < .25) taruh(rumah(), -9, m);
      else { taruh(petak(L.latar), -7, m); if (acakKe > .6) taruh(kelapa(), -6.4, m+4); }
    }
    else if (L.latar === "pabrik" && acakKe < .45) taruh(gudang(), -9.5, m);
    else if (acakKe < .75) taruh(rumah(), -8.3, m);
    else taruh(pohon(), -8.6, m+5);
    if (acakKe > .5) taruh(rumah(), 14, m+3, Math.PI);
    else if (L.latar === "tambak") taruh(kelapa(), 11.5, m+3);
    else taruh(pohon(), 11.5 + Math.random()*3, m+3);
    if (i % 3 === 0 && m < L.jarak - 22) taruh(tiang(isMalam), -5.5, m+2);
    if (i % 2 === 0){ const p = pohon(); p.scale.setScalar(.45); taruh(p, 4.25, m+6); }
  }
  isiLatarPadat(L, isMalam);

  if (!L.khusus) [.02,.2,.4,.63,.81].forEach((f,i) => taruh(gerbang(L.zona[i]), 0, L.jarak*f + 14));
  (L.lampu || []).forEach((m, i) => {
    const obj = taruh(apill(), 0, m + 4);
    taruh(zebra(), 0, m - .5); taruh(garisHenti(), 0, m - 2.6); taruh(kotakKuning(), 0, m + 8);
    LAMPU.push({m, obj, geser:i*7 + 2});
  });

  // Rintangan & Landmark Khas Sidoarjo per Stage
  (L.terop || []).forEach(tp => {
    const obj = taruh(teropHajatan(tp.sisi), 0, tp.m);
    TEROP.push({ m:tp.m, sisi:tp.sisi, obj, kena:false, sapa:false, horeg:false });
  });
  (L.kereta || []).forEach((km, i) => {
    const obj = taruh(palangKereta(), 0, km);
    KERETA.push({ m:km, obj, fase:0, aktif:false, lewat:false, bonus:false, bunyi:false, geser:i*5 });
  });
  (L.pisang || []).forEach((pm, i) => {
    const px = [-2.2, 0, 2.2][i % 3];
    const obj = taruh(lubangPisang(), px, pm);
    PISANG.push({ m:pm, x:px, obj, kena:false });
  });
  (L.pakOgah || []).forEach(om => {
    const obj = taruh(pakOgah(), 3.6, om);
    PAK_OGAH.push({ m:om, obj, sapa:false });
  });
  (L.landmarkBaru || []).forEach(lm => {
    if (lm.jenis === "gorDelta" && typeof gorDelta === "function") taruh(gorDelta(), -15, lm.m);
    else if (lm.jenis === "pgCandi" && typeof pabrikGula === "function") taruh(pabrikGula("PABRIK GULA CANDI"), -13, lm.m);
    else if (lm.jenis === "pgTulangan" && typeof pabrikGula === "function") taruh(pabrikGula("PABRIK GULA TULANGAN"), -13, lm.m);
    else if (lm.jenis === "intako" && typeof intako === "function") taruh(intako(), -11, lm.m);
  });
  if (L.pesawat && typeof pesawatJuanda === "function"){
    PESAWAT_OBJ = pesawatJuanda();
    dunia.add(PESAWAT_OBJ);
  }
  // Spawn Pickup Es Teh Jumbo (Mood +15) & Kanebo/Jas Hujan (Outfit +20) sepanjang stage
  for (let pm = 320, pi = 0; pm < L.jarak - 180; pm += 460, pi++){
    if (tinggi(pm) > 0.5) continue;
    const jenis = pi % 2 === 0 ? "esteh" : "kanebo";
    const px = [-2.2, 0, 2.2][(pi * 2 + level) % 3];
    const obj = taruh(pickupItem(jenis), px, pm);
    PICKUP_JALAN.push({ m:pm, x:px, jenis, obj, ambil:false });
  }

  taruhPolisiJaga(L);
  taruh(kedai(L.kedai), -8.6, L.jarak + 4);
  kemas();
  buatCuacaVisual(cId, wId, L, 95, 920);
}

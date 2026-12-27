"use strict";
// ---------- alat bentuk ----------
// Semua mesh diam dalam satu objek digabung per bahan, supaya ringan di HP.
// ringkas: normal dan warna titik disimpan 8/16 bit serta uv dibuang bila tak bertekstur (memori & kiriman ke GPU jauh lebih kecil)
function gabung(grup, ringkas=false){
  grup.updateMatrixWorld(true);
  const balik = grup.matrixWorld.clone().invert(), perBahan = new Map(), biar = [], lepas = [];
  grup.traverse(o => { if (o !== grup && o.userData.lepas) lepas.push(o); });
  lepas.forEach(o => { o.userData.asal = o.matrixWorld.clone().premultiply(balik); o.parent.remove(o); });
  grup.traverse(o => {
    if (o.isSprite) return biar.push(o);
    if (!o.isMesh) return;
    if (o.name || Array.isArray(o.material)) return biar.push(o);
    const kunci = o.material.uuid + o.castShadow;             // yang tidak berbayang dipisah, supaya tidak ikut digambar di peta bayangan
    let a = perBahan.get(kunci);
    if (!a) perBahan.set(kunci, a = {mat:o.material, isi:[], n:0, ni:0, bayang:o.castShadow});
    const nv = o.geometry.attributes.position.count;
    a.isi.push(o); a.n += nv; a.ni += o.geometry.index ? o.geometry.index.count : nv;
  });
  const hasil = new THREE.Group(); hasil.userData = grup.userData;
  biar.forEach(o => hasil.attach(o));
  lepas.forEach(o => {
    const asal = o.userData.asal; o.userData.lepas = false; o.position.set(0,0,0); o.rotation.set(0,0,0);
    const isi = gabung(o); isi.userData = {roda:o.userData.roda};
    asal.decompose(isi.position, isi.quaternion, isi.scale); hasil.add(isi);
  });
  perBahan.forEach(a => {
    const mat = a.mat, idx = a.n > 65535 ? new Uint32Array(a.ni) : new Uint16Array(a.ni); let ki = 0;
    const pos = new Float32Array(a.n*3), nor = new Float32Array(a.n*3), uv = new Float32Array(a.n*2), war = mat.vertexColors ? new Float32Array(a.n*3) : null; let k = 0;
    for (const o of a.isi){
      const s = o.geometry.clone(), ix = s.index, jml = ix ? ix.count : s.attributes.position.count;
      for (let i = 0; i < jml; i++) idx[ki++] = k + (ix ? ix.getX(i) : i);
      s.applyMatrix4(balik.clone().multiply(o.matrixWorld));
      pos.set(s.attributes.position.array, k*3); nor.set(s.attributes.normal.array, k*3);
      if (s.attributes.uv) uv.set(s.attributes.uv.array, k*2);
      if (war && s.attributes.color) war.set(s.attributes.color.array, k*3);
      k += s.attributes.position.count; s.dispose();
    }
    const g = new THREE.BufferGeometry(); g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    if (ringkas){
      const n8 = new Int8Array(a.n*4), polos = !mat.map && !mat.normalMap && !mat.bumpMap && !mat.roughnessMap && !mat.metalnessMap && !mat.emissiveMap && !mat.aoMap && !mat.alphaMap;
      for (let i = 0; i < a.n; i++) for (let t = 0; t < 3; t++) n8[i*4+t] = Math.round(Math.max(-1, Math.min(1, nor[i*3+t]))*127);
      g.setAttribute("normal", new THREE.BufferAttribute(n8, 4, true));
      if (!polos) g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      if (war){
        const w16 = new Uint16Array(a.n*4).fill(65535);
        for (let i = 0; i < a.n; i++) for (let t = 0; t < 3; t++) w16[i*4+t] = Math.round(Math.max(0, Math.min(1, war[i*3+t]))*65535);
        g.setAttribute("color", new THREE.BufferAttribute(w16, 4, true));
      }
    } else {
      g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      if (war) g.setAttribute("color", new THREE.BufferAttribute(war, 3));
    }
    const m = new THREE.Mesh(g, mat); m.castShadow = a.bayang && !mat.transparent; m.receiveShadow = true; m.userData.tetap = true; hasil.add(m);
  });
  hasil.position.copy(grup.position); hasil.quaternion.copy(grup.quaternion); hasil.scale.copy(grup.scale);   // ukuran objek dipertahankan
  return hasil;
}
// bentuk dibuat sekali lalu digandakan
const cetakan = {};
function dariCetakan(kunci, buat){ const c = (cetakan[kunci] || (cetakan[kunci] = gabung(buat()))).clone(); c.userData = {jadi:true}; return c; }

// profil samping bersudut bulat. titik: [maju, tinggi, radius]; lengkung: kolong roda di sisi bawah
function bentukBulat(titik, lengkung){
  const s = new THREE.Shape(), n = titik.length;
  const dekat = (a, b, r) => { const dx=b[0]-a[0], dy=b[1]-a[1], d=Math.hypot(dx,dy)||1, t=Math.min(r/d,.5); return [a[0]+dx*t, a[1]+dy*t]; };
  for (let i=0;i<n;i++){
    const p = titik[i], r = p[2] ?? .08, masuk = dekat(p, titik[(i+n-1)%n], r), keluar = dekat(p, titik[(i+1)%n], r);
    if (i === 0) s.moveTo(...masuk); else s.lineTo(...masuk);
    s.quadraticCurveTo(p[0], p[1], ...keluar);
  }
  if (lengkung) lengkung.pusat.forEach(c => { s.lineTo(c + lengkung.r, lengkung.y); s.absarc(c, lengkung.y, lengkung.r, 0, Math.PI, false); });
  s.closePath(); return s;
}
// ramping: makin tinggi makin sempit, seperti kabin mobil
function panel(induk, mat, titik, lebar, {lengkung, halus=.06, ramping=0, dariY=0, x=0}={}){
  const geo = new THREE.ExtrudeGeometry(bentukBulat(titik, lengkung), {depth:lebar-halus*2, bevelEnabled:true, bevelSize:halus, bevelThickness:halus, bevelSegments:2, curveSegments:4});
  geo.translate(0,0,-(lebar-halus*2)/2); geo.rotateY(Math.PI/2);
  if (ramping){ const p = geo.attributes.position; for (let i=0;i<p.count;i++) p.setX(i, p.getX(i) * (1 - ramping*Math.max(0, p.getY(i)-dariY))); }
  return pasang(induk, geo, mat, x, 0, 0);
}
const GEO_BAN = {};
let RODA_LEPAS = false;
function ban(induk, x, z, r, lebar, jari=5){
  const g = new THREE.Group(); g.position.set(x, r, z); induk.add(g);
  if (RODA_LEPAS) g.userData = {lepas:true, roda:true};
  else bayang(induk, x, z, lebar*2.1, r*1.9);
  const tebal = r*.27, kunci = r.toFixed(2);
  const geo = GEO_BAN[kunci] || (GEO_BAN[kunci] = new THREE.TorusGeometry(r - tebal, tebal, 8, 20));
  pasang(g, geo, M.ban, 0,0,0, 1,1,Math.max(1, lebar/(tebal*2))).rotation.y = Math.PI/2;
  pasang(g, SILINDER, M.hitam, 0,0,0, r*.56, lebar*.55, r*.56).rotation.z = Math.PI/2;
  for (let i=0;i<jari;i++){ const s = kotak(g, M.velg, 0,0,0, lebar*.7, r*1.08, r*.11); s.rotation.x = i*Math.PI/jari; }
  [-1,1].forEach(s => pasang(g, SILINDER, M.krom, s*lebar*.38,0,0, r*.17, .03, r*.17).rotation.z = Math.PI/2);
}
function bayang(induk, x, z, w, d, y=.018){
  const m = new THREE.Mesh(GEO_BIDANG, M.kontak); m.rotation.x = -Math.PI/2; m.position.set(x,y,z); m.scale.set(w,d,1); m.renderOrder = 1; m.userData.tetap = true;   // geometri dan tekstur bayangan dipakai semua kendaraan, jangan ikut dibuang
  induk.add(m); return m;
}
const GEO_BIDANG = new THREE.PlaneGeometry(1,1);
const platCache = {};
// 48 pelat berbeda, dibagikan bergiliran supaya kendaraan yang berdekatan tidak kembar
const PLAT_ACAK = [];
let platKe = 0;
function platBerikut(){
  if (!PLAT_ACAK.length){
    const huruf = () => "ABCDFGHJKNPQRSTUVWXZ"[Math.random()*20|0], ada = new Set();
    while (ada.size < 24) ada.add(`${["W","W","W","W","L","L","S","N","AG"][Math.random()*9|0]} ${1000 + (Math.random()*8999|0)} ${huruf()}${huruf()}`);
    PLAT_ACAK.push(...ada);
  }
  return PLAT_ACAK[platKe++ % PLAT_ACAK.length];
}
function semuaPlat(induk){ platBerikut(); PLAT_ACAK.forEach(t => { plat(induk, t, 0,0,0); plat(induk, t, 0,0,0, .42, true); }); }
function plat(induk, teks, x, y, z, w=.34, kuning=false){
  const kunci = teks + (kuning ? "k" : ""), latar = kuning ? "#f2c21a" : "#111", tinta = kuning ? "#111" : "#f4f4f4";
  const map = platCache[kunci] || (platCache[kunci] = new THREE.MeshBasicMaterial({map:tekstur(256, 80, (c) => {
    c.fillStyle=latar; c.fillRect(0,0,256,80); c.strokeStyle=tinta; c.lineWidth=4; c.strokeRect(5,5,246,70);
    c.fillStyle=tinta; c.font="bold 44px sans-serif"; c.textAlign="center"; c.textBaseline="middle"; c.fillText(teks,128,43,230);
  }), color:0xd8d8d8}));
  const m = new THREE.Mesh(GEO_BIDANG, map); m.position.set(x,y,z); m.scale.set(w, w*.31, 1); m.userData.tetap = true; induk.add(m);
}
function lampu(induk, x, y, z, w, h){ const m = panel(induk, M.rem, [[-.03,y-h/2,.02],[.03,y-h/2,.02],[.03,y+h/2,.02],[-.03,y+h/2,.02]], w, {halus:.02, x}); m.position.z = z; m.name = "lampu"; return m; }

// ---------- pengendara ----------
const GEO_BADAN = new THREE.LatheGeometry([[0,0],[.135,.01],[.15,.12],[.148,.22],[.185,.36],[.19,.44],[.14,.52],[.06,.56],[0,.57]].map(p => new THREE.Vector2(...p)), 12);
const GEO_KACAHELM = new THREE.SphereGeometry(1, 14, 6, Math.PI+.35, Math.PI-.7, 1.12, .66);
const GEO_HELM = new THREE.SphereGeometry(1, 14, 10, 0, Math.PI*2, 0, Math.PI*.8);
const GEO_CINCIN = new THREE.TorusGeometry(1, .09, 5, 18);
function pengendara(baju, celana, helm, cewek, tas){
  const g = new THREE.Group(), B = tekstil(baju), C = tekstil(celana), H = cat(helm), sarung = tekstil(0x1e1f24), sol = tekstil(0xe8e4da);
  [-1,1].forEach(s => {
    batang(g, C, [s*.11,.93,.12], [s*.19,.86,-.27], .092);
    batang(g, C, [s*.19,.86,-.27], [s*.175,.45,-.4], .068);
    bola(g, tekstil(0x26272c), s*.175,.36,-.46, .075,.065,.15); kotak(g, sol, s*.175,.305,-.46, .14,.035,.3);
    bola(g, B, s*.2,1.37,-.09, .082);
    batang(g, B, [s*.215,1.36,-.1], [s*.31,1.17,-.22], .062);
    batang(g, B, [s*.31,1.17,-.22], [s*.3,1.08,-.45], .045);
    bola(g, sarung, s*.3,1.075,-.51, .05,.045,.07);
  });
  bola(g, C, 0,.91,.13, .165,.12,.15);
  const badan = pasang(g, GEO_BADAN, B, 0,.92,.13, 1.06,1,.72);
  badan.rotation.x = -.33;
  bola(g, B, 0,1.38,-.03, .235,.085,.12);
  batang(g, M.kulit, [0,1.44,-.06], [0,1.54,-.09], .055);
  const k = [0,1.67,-.1];
  pasang(g, GEO_HELM, H, ...k, .168,.17,.188);
  pasang(g, GEO_KACAHELM, M.kaca, ...k, .173,.175,.194);
  pasang(g, GEO_CINCIN, M.putih, k[0],k[1]+.01,k[2], .034,.17,.19).rotation.y = Math.PI/2;
  pasang(g, GEO_CINCIN, M.hitam, k[0],k[1]-.135,k[2], .11,.125,.06).rotation.x = Math.PI/2;
  if (cewek){
    const R = tekstil(0x2a1a12);
    bola(g, R, 0,1.53,.035, .13,.11,.085); batang(g, R, [0,1.52,.07], [0,1.3,.14], .062); bola(g, R, 0,1.26,.15, .05,.07,.04);
  }
  if (tas){
    const T = tekstil(tas), t = new THREE.Group(); g.add(t);
    if (cewek){
      panel(t, T, [[-.08,.95,.05],[.08,.95,.05],[.06,1.2,.04],[-.06,1.2,.04]], .26, {halus:.035, x:.29}); t.position.z = .1;
      batang(g, T, [.27,1.2,.1], [.1,1.45,-.04], .014);
    } else {                                   // ransel dengan saku depan
      panel(t, T, [[-.11,1.02,.09],[.07,1.02,.07],[.07,1.38,.11],[-.11,1.38,.11]], .31, {halus:.045});
      panel(t, T, [[-.15,1.05,.05],[-.09,1.05,.02],[-.09,1.2,.02],[-.15,1.2,.05]], .22, {halus:.025});
      t.position.z = .09; t.rotation.x = -.08;
      [-1,1].forEach(s => batang(g, T, [s*.11,1.38,.12], [s*.14,1.45,-.06], .022));
    }
  }
  return g;
}

// ---------- motor matic ----------
function motor(warna, orang, nomor="W 4021 NG"){
  const g = new THREE.Group(), C = cat(warna), K = M.hitam;
  ban(g, 0, .64, .29, .13); ban(g, 0, -.68, .29, .1);
  panel(g, C, [[-.98,.7,.05],[-.93,.83,.08],[-.55,.86,.1],[-.1,.8,.1],[.04,.55,.12],[-.02,.4,.06],[-.34,.4,.08],[-.56,.66,.12]], .4, {halus:.075});
  panel(g, K, [[-.12,.3,.04],[.42,.3,.04],[.46,.4,.03],[-.12,.42,.03]], .34, {halus:.04});
  panel(g, C, [[.34,.34,.08],[.52,.34,.06],[.64,.62,.12],[.58,1.0,.1],[.46,1.04,.06],[.4,.74,.15]], .44, {halus:.07, ramping:.35, dariY:.5});
  panel(g, K, [[-.76,.85,.04],[-.66,.93,.05],[-.3,.91,.1],[-.14,.95,.04],[.04,.82,.05],[-.6,.82,.03]], .27, {halus:.05});
  panel(g, C, [[.45,.57,.03],[.62,.62,.12],[.86,.55,.03],[.82,.5,.02],[.66,.55,.08],[.46,.5,.02]], .17, {halus:.025});          // spakbor depan
  panel(g, K, [[-1.02,.56,.02],[-.9,.68,.06],[-.66,.64,.04],[-.7,.58,.03],[-.92,.54,.02]], .2, {halus:.025});                     // spakbor belakang
  [-1,1].forEach(s => { batang(g, M.krom, [s*.075,.29,-.68], [s*.075,.95,-.53], .022); batang(g, M.krom, [s*.14,.33,.62], [s*.15,.74,.5], .022); batang(g, K, [s*.14,.55,.56], [s*.147,.7,.515], .034); });
  batang(g, K, [-.16,.34,.64], [-.16,.4,-.02], .085);                                   // tutup CVT
  batang(g, K, [.17,.34,.2], [.21,.4,.46], .034);
  batang(g, M.krom, [.21,.4,.44], [.23,.47,.93], .065); batang(g, K, [.229,.466,.9], [.231,.475,.97], .045);
  batang(g, K, [-.3,1.08,-.5], [.3,1.08,-.5], .022);
  [-1,1].forEach(s => {
    batang(g, K, [s*.26,1.08,-.5], [s*.37,1.075,-.49], .032);
    batang(g, K, [s*.22,1.08,-.51], [s*.34,1.27,-.5], .01);
    bola(g, K, s*.355,1.29,-.5, .075,.052,.028); bola(g, M.kaca, s*.355,1.29,-.474, .062,.042,.012);
    bola(g, M.sein, s*.15,.76,.99, .045,.035,.03);
  });
  bola(g, C, 0,1.05,-.54, .15,.11,.13); bola(g, M.putih, 0,1.05,-.65, .085,.06,.045);
  batang(g, K, [-.16,.9,.82], [.16,.9,.82], .012); [-1,1].forEach(s => batang(g, K, [s*.16,.9,.82], [s*.14,.86,.5], .012));   // behel
  if (!RODA_LEPAS) bayang(g, 0, 0, .8, 2.1);
  const l = lampu(g, 0,.76,.99, .17,.085);
  batang(g, K, [0,.62,.96], [0,.48,1.035], .016);                                     // dudukan pelat di bawah spakbor
  kotak(g, K, 0,.47,1.04, .27,.098,.016); if (nomor) plat(g, nomor, 0,.47,1.052, .26);
  if (orang) g.add(orang);
  g.userData.utama = l;
  return g;
}

// ---------- mobil, angkot, truk (bagian belakang di z=0, maju ke -z) ----------
function spion(g, x, y, z, C){ [-1,1].forEach(s => { batang(g, M.hitam, [s*x,y,z], [s*(x+.14),y+.04,z], .018); bola(g, C, s*(x+.18),y+.05,z, .07,.085,.06); }); }
function mobil(warna, nomor){
  const g = new THREE.Group(), C = cat(warna), K = M.hitam;
  panel(g, C, [[0,.46,.1],[.02,1.0,.14],[.5,1.06,.1],[2.85,1.05,.2],[3.82,.86,.22],[3.92,.62,.12],[3.86,.36,.1],[.08,.36,.14]], 1.74,
    {halus:.1, lengkung:{pusat:[3.14,.74], y:.36, r:.42}});
  panel(g, M.kaca, [[.14,1.04,.05],[.42,1.6,.2],[2.25,1.64,.25],[3.02,1.04,.08]], 1.6, {halus:.05, ramping:.16, dariY:1.05});
  panel(g, C, [[.4,1.56,.04],[.52,1.69,.1],[2.14,1.71,.14],[2.34,1.6,.04]], 1.48, {halus:.06});
  [-1,1].forEach(s => {
    batang(g, C, [s*.78,1.04,-.18], [s*.7,1.6,-.47], .045);
    batang(g, C, [s*.79,1.05,-1.5], [s*.72,1.62,-1.5], .03);
    batang(g, C, [s*.79,1.05,-3.0], [s*.71,1.6,-2.28], .035);
    kotak(g, K, s*.872,.86,-1.25, .012,.035,.16); kotak(g, K, s*.872,.86,-2.15, .012,.035,.16);
  });
  spion(g, .82, 1.08, -2.95, C);
  panel(g, K, [[-.1,.36,.05],[.14,.36,.02],[.14,.6,.03],[-.1,.56,.06]], 1.72, {halus:.05});
  panel(g, K, [[3.82,.36,.03],[3.98,.38,.06],[3.97,.55,.05],[3.82,.56,.02]], 1.68, {halus:.05});
  [-.77,.77].forEach(x => { ban(g, x, -.74, .34, .23, 6); ban(g, x, -3.14, .34, .23, 6); });
  [-1,1].forEach(s => { kotak(g, K, s*.64,.83,.096, .31,.29,.014); lampu(g, s*.64,.86,.115, .25,.2); bola(g, M.sein, s*.64,.72,.125, .11,.035,.03); bola(g, M.putih, s*.58,.72,-3.9, .19,.075,.07); });
  bayang(g, 0, -1.9, 2.3, 4.6);
  batang(g, M.krom, [-.3,.9,.11], [.3,.9,.11], .012); batang(g, K, [-.28,1.14,-.24], [.12,1.19,-.26], .012);
  kotak(g, K, 0,1.66,-.55, .5,.04,.1);
  batang(g, M.krom, [-.55,.34,.02], [-.55,.34,-.25], .04);
  return g;
}
function angkot(){
  const g = new THREE.Group(), C = cat(0xf2c224), H = cat(0x1f7a4a), K = M.hitam;
  panel(g, C, [[0,.46,.1],[0,1.88,.18],[.22,2.04,.2],[2.7,2.04,.3],[3.3,1.42,.12],[3.9,1.14,.3],[3.96,.5,.12],[3.8,.36,.06],[.06,.36,.1]], 1.78,
    {halus:.1, lengkung:{pusat:[3.15,.72], y:.36, r:.42}});
  kotak(g, K, 0,1.5,.098, 1.44,.68,.016); kotak(g, M.kaca, 0,1.5,.11, 1.33,.57,.014);                     // kaca belakang berbingkai
  batang(g, K, [-.22,1.25,.128], [.3,1.34,.128], .009);                                                     // wiper
  [-.79,.79].forEach(x => kotak(g, K, x,1.18,.1, .012,1.3,.012));                                            // garis pintu belakang
  kotak(g, K, 0,.66,.1, 1.6,.012,.012); kotak(g, M.krom, .46,1.02,.125, .15,.04,.03);                        // gagang
  [-1,1].forEach(s => {
    [[-.75,.62],[-1.55,.82],[-2.45,.78]].forEach(([z,p]) => { kotak(g, K, s*.892,1.52,z, .012,.6,p+.06); kotak(g, M.kaca, s*.9,1.52,z, .012,.52,p); });
    kotak(g, H, s*.9,1.02,-1.7, .02,.16,3.1);
  });
  panel(g, M.kaca, [[2.82,1.97,.03],[3.3,1.47,.03],[3.24,1.4,.02],[2.76,1.9,.02]], 1.5, {halus:.015});
  kotak(g, H, 0,1.02,.1, 1.66,.14,.014);
  [-1,1].forEach(s => batang(g, M.krom, [s*.62,2.14,-.3], [s*.62,2.14,-2.5], .02));
  [-.4,-1.4,-2.4].forEach(z => batang(g, M.krom, [-.62,2.14,z], [.62,2.14,z], .016));
  spion(g, .86, 1.4, -3.3, K);
  panel(g, K, [[-.16,.36,.04],[.12,.36,.02],[.12,.58,.02],[-.16,.56,.04]], 1.74, {halus:.045});              // bumper
  kotak(g, M.krom, 0,.6,.17, 1.5,.022,.05); [-.8,.8].forEach(x => kotak(g, M.krom, x,.47,.2, .07,.17,.04));
  batang(g, M.krom, [-.56,.33,-.2], [-.56,.33,.19], .035); bayang(g, 0, -1.95, 2.3, 4.6);
  [-.79,.79].forEach(x => { ban(g, x, -.72, .34, .22); ban(g, x, -3.15, .34, .22); });
  [-1,1].forEach(s => { kotak(g, K, s*.73,.93,.098, .23,.5,.016); lampu(g, s*.73,.99,.12, .17,.3); bola(g, M.sein, s*.73,.77,.125, .085,.045,.03); bola(g, M.putih, s*.73,.7,.12, .06,.025,.02); });
  const t = lembar(1.15, .25, 512, 112, papanTulis("#1f7a4a", ["LARANGAN - PORONG"])); t.position.set(0,1.98,.125); g.add(t);
  const st = lembar(1.0, .2, 512, 100, papanTulis("#c8322b", ["OJO KESUSU, REK"])); st.position.set(0,.8,.13); g.add(st);
  [-.5,-.25,0,.25,.5].forEach(x => batang(g, M.krom, [x,1.23,.135], [x,1.77,.135], .008));      // teralis kaca belakang
  return g;
}
// ---------- Bus Trans Jatim Koridor 1 (bagian belakang di z=0) ----------
const tulisan = (g, teks, w, h, x, y, z, latar, putar=0) => { const t = lembar(w, h, 512, Math.round(512*h/w), papanTulis(latar, teks)); t.position.set(x,y,z); t.rotation.y = putar; g.add(t); };
function bus(){
  const g = new THREE.Group(), H = cat(0x1e8e4e), E = cat(0xf2b705), P = cat(0xeeeee8), K = M.hitam;
  panel(g, H, [[0,.62,.12],[0,2.92,.22],[8.5,2.92,.4],[8.8,2.2,.2],[8.8,.62,.12]], 2.35, {halus:.08, lengkung:{pusat:[1.9,7.2], y:.62, r:.55}});
  panel(g, P, [[.15,2.92,.05],[.35,3.08,.12],[8.1,3.08,.2],[8.4,2.94,.05]], 2.2, {halus:.05});
  kotak(g, P, 0,3.22,-4.3, 1.5,.24,2.4); kotak(g, K, 0,3.35,-4.3, 1.1,.03,1.7);                    // unit AC
  [-1,1].forEach(s => {
    for (let z=-1.1; z>-7.8; z-=1.12) kotak(g, M.kaca, s*1.183,2.25,z, .02,.82,1.0);
    kotak(g, E, s*1.187,1.6,-4.2, .02,.14,8.2); kotak(g, E, s*1.187,1.3,-2.2, .02,.1,4.0).rotation.x = s*0 + .09;
    tulisan(g, ["TRANS JATIM · RADEN WIJAYA"], 4.6,.42, s*1.196,1.06,-4.4, "#1e8e4e", s*Math.PI/2);
  });
  panel(g, M.kaca, [[8.55,2.75,.03],[8.86,2.2,.03],[8.82,1.55,.02],[8.5,1.6,.02]], 2.1, {halus:.015});
  // belakang: kaca besar, lampu LED ganda, tulisan, stiker, bemper
  kotak(g, K, 0,2.28,.082, 1.98,.82,.015); kotak(g, M.kaca, 0,2.28,.095, 1.86,.7,.012);
  tulisan(g, ["RADEN WIJAYA"], 1.55,.26, 0,2.78,.1, "#f2b705");
  tulisan(g, ["TRANS JATIM"], 1.5,.34, 0,1.62,.1, "#14683a");
  tulisan(g, ["Jatim CETTAR!"], .95,.2, -.42,1.24,.1, "#c8322b");
  tulisan(g, ["JTM-" + (101 + (Math.random()*35|0))], .55,.2, .66,1.24,.1, "#24303a");
  kotak(g, E, 0,1.42,.09, 2.2,.08,.012);
  [-1,1].forEach(s => { kotak(g, K, s*.98,.98,.085, .3,.6,.012); lampu(g, s*.98,1.08,.11, .2,.3); bola(g, M.sein, s*.98,.8,.11, .11,.055,.03); });
  kotak(g, K, 0,.66,.11, 2.36,.22,.12); kotak(g, E, 0,.66,.18, 1.9,.06,.02);
  spion(g, 1.16, 2.4, -8.6, K);
  [-1.0,1.0].forEach(x => { ban(g, x, -1.9, .48, .32, 6); ban(g, x, -7.2, .48, .32, 6); });
  bayang(g, 0, -4.4, 3.0, 9.6);
  return g;
}
// ---------- Truk Canter Kepala Kuning ----------
const GEO_TERPAL = new THREE.CylinderGeometry(1, 1, 1, 18); GEO_TERPAL.rotateX(Math.PI/2);
function truk(i=0){
  const g = new THREE.Group(), KU = cat(0xf0b418), KAYU = bahan(0x6e492a, .85), KAYU2 = bahan(0x8a6038, .85), TP = bahan([0x1f5fa6,0xd96b27,0x36393f][i%3], .85), TALI = bahan(0xe8dcb8, .9), K = M.hitam;
  kotak(g, KAYU, 0,1.5,-1.95, 2.1,1.1,3.9);
  [1.12,1.42,1.72].forEach(y => { kotak(g, KAYU2, 0,y,.02, 2.14,.2,.05); [-1,1].forEach(s => kotak(g, KAYU2, s*1.07,y,-1.95, .05,.2,3.92)); });
  [-1.07,-.36,.36,1.07].forEach(x => kotak(g, K, x,1.5,.055, .06,1.2,.04));
  [-.1,-1.3,-2.6,-3.8].forEach(z => [-1,1].forEach(s => kotak(g, K, s*1.11,1.5,z, .05,1.2,.08)));
  pasang(g, GEO_TERPAL, TP, 0,2.04,-1.95, 1.09,.78,3.86);                               // terpal mumbul
  [-.5,-1.95,-3.4].forEach(z => pasang(g, GEO_TERPAL, TP, 0,2.08,z, 1.0,.88,.9));
  // tali tambang silang di atas terpal dan di ujung belakang
  const atas = (x, z, naik=.86) => [x, 2.05 + naik*Math.sqrt(Math.max(0, 1 - (x/1.1)**2)), z];
  [-.1,-1.2,-2.4].forEach(z => [1,-1].forEach(a => { let lalu = null; for (let k=0;k<=8;k++){ const t = k/8, p = atas(a*(-1.09 + 2.18*t), z - 1.25*t); if (lalu) batang(g, TALI, lalu, p, .016); lalu = p; } }));
  [1,-1].forEach(a => batang(g, TALI, [a*-1.0,2.08,.04], [a*.55,2.72,.02], .018));
  // rangka bawah, mudflap berumbai, lampu, stiker reflektif
  kotak(g, K, 0,.82,-2.6, 1.3,.24,5.0); kotak(g, K, 0,.66,.02, 2.1,.18,.1);
  for (let k=0;k<10;k++) kotak(g, k%2 ? cat(0xd9342b) : cat(0xf2c21a), -.945+k*.21, .9, .09, .21,.09,.02);
  [-.78,.78].forEach(x => { kotak(g, K, x,.35,.05, .5,.42,.03); for (let k=-3;k<=3;k++) kotak(g, K, x+k*.07,.09,.05, .035,.14,.02); });
  [-1,1].forEach(s => { kotak(g, K, s*.84,.66,.08, .36,.2,.02); lampu(g, s*.86,.66,.1, .22,.13); bola(g, M.sein, s*.62,.66,.1, .07,.06,.03); });
  tulisan(g, [["PUTRA SIDOARJO","KALAH CEPET MENANG NYAMAN","BAPAK CARI UANG"][i%3]], 1.7,.3, 0,1.42,.085, "#8a2c1c");
  // kabin kuning
  panel(g, KU, [[4.15,.75,.08],[4.15,2.55,.22],[5.2,2.6,.3],[5.65,1.9,.14],[5.75,1.2,.2],[5.7,.66,.1]], 2.15, {halus:.09, lengkung:{pusat:[5.05], y:.66, r:.54}});
  [-1,1].forEach(s => kotak(g, M.kaca, s*1.085,2.05,-4.85, .012,.6,.85));
  panel(g, M.kaca, [[5.32,2.55,.03],[5.7,1.98,.03],[5.66,1.92,.02],[5.28,2.48,.02]], 1.92, {halus:.015});
  kotak(g, K, 0,2.66,-5.25, 2.05,.1,.5); kotak(g, M.krom, 0,.72,-5.86, 2.0,.16,.14);             // sunvisor, bemper
  spion(g, 1.08, 1.9, -5.5, K);
  [-.9,.9].forEach(x => { ban(g, x, -.95, .46, .4, 6); ban(g, x, -5.05, .46, .28, 6); });
  bayang(g, 0, -2.9, 2.8, 6.6);
  return g;
}
// ---------- Pickup bermuatan ----------
function pickup(i=0){
  const g = new THREE.Group(), C = cat([0xefece4,0xbfc4ca,0x26292e,0x23466e][i%4]), K = M.hitam;
  panel(g, C, [[2.55,.55,.08],[2.55,1.85,.18],[3.55,1.88,.26],[4.05,1.25,.12],[4.18,.9,.14],[4.14,.45,.08]], 1.7, {halus:.08, lengkung:{pusat:[3.45], y:.45, r:.42}});
  [-1,1].forEach(s => kotak(g, M.kaca, s*.856,1.5,-3.05, .012,.45,.7));
  panel(g, M.kaca, [[2.6,1.75,.03],[2.6,1.3,.03],[2.64,1.3,.02],[2.64,1.75,.02]], 1.4, {halus:.012});
  panel(g, M.kaca, [[3.66,1.82,.03],[4.06,1.3,.03],[4.02,1.26,.02],[3.62,1.76,.02]], 1.5, {halus:.012});
  kotak(g, K, 0,.6,-1.3, 1.5,.22,2.6); kotak(g, C, 0,.76,-1.25, 1.7,.1,2.5);
  [-1,1].forEach(s => { kotak(g, C, s*.82,1.0,-1.25, .08,.42,2.5); [-.1,-1.25,-2.4].forEach(z => batang(g, M.krom, [s*.82,1.2,z], [s*.82,1.62,z], .022)); batang(g, M.krom, [s*.82,1.62,-.1], [s*.82,1.62,-2.4], .022); });
  kotak(g, C, 0,1.0,-.03, 1.7,.42,.08);
  tulisan(g, [i%2 ? "DERMAX" : "KARRY"], .85,.2, 0,1.02,.02, "#3a3f48");
  [-1,1].forEach(s => { kotak(g, K, s*.73,.99,.02, .17,.4,.014); lampu(g, s*.73,1.03,.04, .12,.26); bola(g, M.sein, s*.73,.84,.045, .06,.035,.02); });
  kotak(g, K, 0,.62,.02, 1.72,.14,.12);
  const muatan = i%4, biru = bahan(0x2d8fd5, .25, .25), hijau = bahan(0x5eb24b, .45, .25), karung = bahan(0xc9b694, .9), dus = bahan(0xb58958, .9);
  for (let a=0;a<3;a++) for (let b=0;b<4;b++) for (let t=0;t<2;t++){
    const x = -.5 + a*.5, z = -.35 - b*.58, y = .82 + t*.52;
    if (t && (b === 0) !== (a === 1) && (a+b)%2) continue;
    if (muatan === 0){ pasang(g, SILINDER, biru, x,y+.24,z, .22,.46,.22); pasang(g, SILINDER, biru, x,y+.5,z, .08,.08,.08); pasang(g, SILINDER, M.putih, x,y+.56,z, .085,.04,.085); }
    else if (muatan === 1){ pasang(g, SILINDER, hijau, x,y+.2,z, .22,.3,.22); bola(g, hijau, x,y+.36,z, .215,.11,.215); pasang(g, SILINDER, M.krom, x,y+.48,z, .09,.09,.09); }
    else if (muatan === 2) bola(g, karung, x,y+.24,z, .29,.25,.33);
    else { kotak(g, dus, x,y+.24,z, .46,.46,.52); kotak(g, karung, x,y+.475,z, .1,.015,.53); }
  }
  [-.5,-1.6].forEach(z => batang(g, K, [-.82,1.62,z], [.82,1.62,z], .012));                      // tali pengikat
  spion(g, .86, 1.5, -3.75, K);
  [-.74,.74].forEach(x => { ban(g, x, -.62, .34, .22); ban(g, x, -3.45, .34, .22); });
  bayang(g, 0, -2.1, 2.2, 4.7);
  return g;
}
// ---------- Sepeda ontel dan simbah bercaping ----------
const GEO_RODA_ONTEL = new THREE.TorusGeometry(.33, .028, 6, 24), GEO_CAPING = new THREE.ConeGeometry(1, 1, 14);
function ontel(){                                       // pusat memanjang di z=-.9
  const g = new THREE.Group(), R = bahan(0x202226,.45,.4), baju = tekstil(0x9a5a2e), sarung = tekstil(0x2e4a63), sadel = bahan(0x6e4528,.7);
  const depan = -1.45, blkg = -.36;
  [depan, blkg].forEach(z => { pasang(g, GEO_RODA_ONTEL, M.ban, 0,.36,z).rotation.y = Math.PI/2; for (let k=0;k<6;k++){ const a = k*Math.PI/6; batang(g, M.krom, [0,.36+Math.cos(a)*.3,z+Math.sin(a)*.3], [0,.36-Math.cos(a)*.3,z-Math.sin(a)*.3], .005); } });
  const bb = [0,.36,-.82], sd = [0,.92,-.62], st = [0,.92,-1.24];
  [[bb,sd],[bb,st],[sd,st],[bb,[0,.36,blkg]],[sd,[0,.36,blkg]],[st,[0,.36,depan]],[st,[0,1.08,-1.2]]].forEach(([a,b]) => batang(g, R, a, b, .022));
  batang(g, M.krom, [-.3,1.08,-1.16], [.3,1.08,-1.16], .018); bola(g, M.putih, 0,.98,-1.36, .06,.06,.05);
  kotak(g, sadel, 0,.96,-.62, .17,.06,.28);
  kotak(g, R, 0,.78,-.24, .24,.025,.44);                                                       // boncengan
  kotak(g, bahan(0xc49a5a,.9), 0,.96,-.2, .42,.3,.36); [-.1,.02,.12].forEach((x,k) => bola(g, DAUN_TERANG, x,1.14,-.2 + (k-1)*.08, .11,.09,.11));
  [-1,1].forEach(s => {
    batang(g, sarung, [s*.09,.99,-.62], [s*.14,.72,-.98], .075); batang(g, sarung, [s*.14,.72,-.98], [s*.13,.4 + (s>0 ? .12 : 0),-.82], .052);
    bola(g, M.hitam, s*.13,.37 + (s>0 ? .12 : 0),-.85, .06,.045,.11);
    batang(g, baju, [s*.19,1.4,-.82], [s*.28,1.2,-1.0], .05); batang(g, M.kulit, [s*.28,1.2,-1.0], [s*.27,1.09,-1.16], .037);
  });
  batang(g, baju, [0,1.0,-.64], [0,1.4,-.82], .17); bola(g, sarung, 0,.99,-.62, .17,.11,.13);
  bola(g, M.kulit, 0,1.62,-.9, .12,.13,.12);
  pasang(g, GEO_CAPING, bahan(0xd9b56a,.9), 0,1.78,-.9, .36,.2,.36);
  [.83,.94].forEach(x => 0);
  bayang(g, 0, -.9, .8, 2.0);
  return g;
}

// ---------- daftar kendaraan ----------
const BAJU_LAIN = [[0x24538f,0x27303f,0x14161c,false],[0x3c6e47,0x2b2b2e,0x1f7a3d,false],[0x7a4550,0x3f3f46,0xd8dade,true],[0x555a63,0x1f2733,0xb8321f,false]];
function lampuDari(o){ const a = []; o.traverse(x => { if (x.name === "lampu") a.push(x); }); o.userData = {lampu:a}; return o; }
const berpelat = (o, y, z, w, kuning) => { plat(o, platBerikut(), 0, y, z, w, kuning); return lampuDari(o); };
const BENTUK = {
  motor:  {w:.8,  panjang:1.8, buat:() => {
    const i = Math.random()*4|0, c = Math.random()*4|0, b = BAJU_LAIN[i];
    const m = dariCetakan(`motor${i}-${c}`, () => { const luar = new THREE.Group(), isi = motor([0x1b1d22,0x1f4f9c,0xa62b22,0xd9dade][c], pengendara(b[0],b[1],b[2],b[3]), null); isi.position.z = -.95; luar.add(isi); return luar; });
    return berpelat(m, .47, .105, .26); }},
  mobil:  {w:1.75, panjang:3.9, buat:() => { const i = Math.random()*5|0; return berpelat(dariCetakan("mobil"+i, () => mobil([0xd5d7dc,0x9d1c1c,0x1d2838,0x4c5058,0x14507a][i])), .72, .118, .46); }},
  angkot: {w:1.8,  panjang:3.95, buat:() => berpelat(dariCetakan("angkot", angkot), .46, .215, .46, true)},
  truk:   {w:2.25, panjang:5.9,  buat:() => { const i = Math.random()*3|0; return berpelat(dariCetakan("canter"+i, () => truk(i)), .5, .14, .46, true); }},
  bus:    {w:2.45, panjang:8.9,  buat:() => berpelat(dariCetakan("bus"+(Math.random()*3|0), bus), .84, .19, .5, true)},
  pickup: {w:1.75, panjang:4.2,  buat:() => { const i = Math.random()*4|0; return berpelat(dariCetakan("pickup"+i, () => pickup(i)), .63, .1, .4); }},
  ontel:  {w:.6,   panjang:1.8,  buat:() => lampuDari(dariCetakan("ontel", ontel))}
};
function genangan(){
  const g = new THREE.Group(), geo = new THREE.CircleGeometry(1, 28), air = bahan(0x4a6272, .04, .9, {transparent:true, opacity:.85});
  [[0,0,.95,1.5],[.45,-.6,.55,.9],[-.4,.7,.6,.8]].forEach(([x,z,a,b],i) => {
    const m = pasang(g, geo, air, x, .012+i*.002, z, a, b, 1); m.rotation.x = -Math.PI/2; m.castShadow = false;
  });
  return g;
}
function lubang(){
  const g = new THREE.Group(), geo = new THREE.CircleGeometry(1, 11);
  const datar = (mat, y, sx, sz) => { const m = pasang(g, geo, mat, 0, y, 0, sx, sz, 1); m.rotation.x = -Math.PI/2; m.castShadow = false; };
  const cincin = pasang(g, new THREE.RingGeometry(.92,1.05,16), M.putih, 0,.02,0, .72,.9,1); cincin.rotation.x = -Math.PI/2; cincin.castShadow = false;
  datar(bahan(0x5a4c3b,1), .012, .66, .82); datar(bahan(0x0d0b0a,1), .016, .46, .58);
  for (let i=0;i<9;i++){ const a = Math.random()*6.3; bola(g, M.hitam, Math.cos(a)*.62, .03, Math.sin(a)*.78, .06,.04,.06); }
  return g;
}

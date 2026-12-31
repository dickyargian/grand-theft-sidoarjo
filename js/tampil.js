"use strict";
// ---------- gambar ----------
function ukur(){
  renderer.setPixelRatio(rasioLayar());
  $("game").classList.toggle("pixel", modeGrafis === "pixel");
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth/innerHeight; camera.fov = camera.aspect < 1 ? 70 : 55; camera.updateProjectionMatrix();
}
addEventListener("resize", ukur);
const bayangPemain = new THREE.Mesh(GEO_BIDANG, M.kontak), bayangKaki = new THREE.Mesh(GEO_BIDANG, M.kontak);
bayangPemain.scale.set(.85, 2.3, 1); bayangKaki.scale.set(.36, .5, 1); bayangKaki.rotation.x = -Math.PI/2; scene.add(bayangPemain, bayangKaki);
// Sistem partikel cipratan air kanan-kiri (banjir) & semburan salju (nyungsep)
const CIPRAT_AIR = bahan(0xd6ecfa, .2, .1, {transparent:true, opacity:.82});
const CIPRAT_SALJU = bahan(0xffffff, .6, 0);
const CIPRAT = Array.from({length:28}, (_, i) => {
  const m = new THREE.Mesh(BOLA_UJUNG, CIPRAT_AIR);
  m.visible = false; scene.add(m);
  return { m, fase: (i / 28), sisi: i % 2 ? 1 : -1, acak: ((i * 37) % 100) / 100 };
});
// Partikel asap putih tipis 2-tak (RX-King & Vespa 2T) & api knalpot racing (Drag & Aerox)
const ASAP_MAT = bahan(0xeceff4, .95, 0, {transparent:true, opacity:.46});
const ASAP2T = Array.from({length:16}, (_, i) => {
  const m = new THREE.Mesh(BOLA_UJUNG, ASAP_MAT);
  m.visible = false; scene.add(m);
  return { m, fase: i / 16, acak: ((i * 53) % 100) / 100 };
});
// Asap HITAM PEKAT khas Diesel Cumi Darat (Pajero Ugal & Fortuner Ugal!)
const ASAP_DIESEL_MAT = bahan(0x1f2126, .98, 0, {transparent:true, opacity:.56});
const ASAP_DIESEL = Array.from({length:24}, (_, i) => {
  const m = new THREE.Mesh(BOLA_UJUNG, ASAP_DIESEL_MAT);
  m.visible = false; scene.add(m);
  return { m, fase: i / 24, acak: ((i * 41) % 100) / 100 };
});
// Sorot lampu dim (high-beam) 3D dari belakang + 2 berkas cahaya lurus di atas aspal pada lajur yang akan dilewati mobil ugal!
const lampuDimUgal = new THREE.PointLight(0xeef7ff, 0, 26, 1.35);
scene.add(lampuDimUgal);
// Unit 3D Mobil Polisi PJR + Petugas untuk Special Stage Tol Juanda (berbagi 1 PointLight bersama lampuDimUgal agar hemat shader!)
const UNIT_POLISI = {};                                           // satu mobil + petugas untuk tol (PJR), satu untuk kota (Satlantas)
function pastikanPolisiPJR(){
  const jenis = L.tol ? "tol" : "kota";
  if (UNIT_POLISI[jenis]) return UNIT_POLISI[jenis];
  const mobil = mobilPolisiPJR(jenis === "kota"), petugas = petugasPJR();
  mobil.visible = false; petugas.visible = false;
  scene.add(mobil); scene.add(petugas);
  return UNIT_POLISI[jenis] = { mobil, petugas };
}
const texSorotDim = tekstur(256, 512, (x, w, h) => {
  // 2 berkas lampu tembak kembar (kiri & kanan mobil) memanjang lurus ke depan, terang di belakang -> memudar ke depan
  [-0.27, 0.27].forEach(ox => {
    const cx = w * (0.5 + ox);
    const gr = x.createLinearGradient(0, h, 0, 0);
    gr.addColorStop(0.0, "rgba(255,253,240,0.92)");
    gr.addColorStop(0.42, "rgba(205,232,255,0.55)");
    gr.addColorStop(0.82, "rgba(180,220,255,0.16)");
    gr.addColorStop(1.0, "rgba(180,220,255,0.0)");
    x.fillStyle = gr;
    x.beginPath();
    x.moveTo(cx - 22, h);
    x.lineTo(cx + 22, h);
    x.lineTo(cx + 58, 0);
    x.lineTo(cx - 58, 0);
    x.closePath();
    x.fill();
  });
});
const matSorotDim = new THREE.MeshBasicMaterial({ map: texSorotDim, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
const SOROT_DIM_WRAP = new THREE.Group();
const SOROT_DIM_UGAL = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 28), matSorotDim);
SOROT_DIM_UGAL.rotation.x = -Math.PI / 2;
SOROT_DIM_WRAP.add(SOROT_DIM_UGAL);
SOROT_DIM_WRAP.visible = false;
scene.add(SOROT_DIM_WRAP);
let _faseDim = 0, _lastDimMs = performance.now();
const API_KNALPOT = new THREE.Mesh(
  new THREE.ConeGeometry(.11, .56, 8),
  new THREE.MeshBasicMaterial({color:0xff7a1a, transparent:true, opacity:.92})
);
API_KNALPOT.rotation.x = Math.PI / 2;
API_KNALPOT.visible = false;
scene.add(API_KNALPOT);
const API_KNALPOT_INTI = new THREE.Mesh(
  new THREE.ConeGeometry(.06, .38, 8),
  new THREE.MeshBasicMaterial({color:0x38bdf8, transparent:true, opacity:.95})
);
API_KNALPOT_INTI.rotation.x = Math.PI / 2;
API_KNALPOT_INTI.visible = false;
scene.add(API_KNALPOT_INTI);
// Partikel api-api di ban belakang sepeda saat BOOST (Gowes mode!)
const MAT_API_BAN = [
  new THREE.MeshBasicMaterial({color:0xff4500, transparent:true, opacity:.92}),
  new THREE.MeshBasicMaterial({color:0xff9500, transparent:true, opacity:.9}),
  new THREE.MeshBasicMaterial({color:0xffe040, transparent:true, opacity:.88})
];
const API_BAN = Array.from({length:20}, (_, i) => {
  const m = new THREE.Mesh(BOLA_UJUNG, MAT_API_BAN[i % 3]);
  m.visible = false; scene.add(m);
  return { m, fase: i / 20, acak: ((i * 67) % 100) / 100 };
});
// Api di telapak kaki saat LARI + BOOST: ditinggalkan di jalan tepat di posisi kaki (satu InstancedMesh = satu kali gambar)
const API_KAKI_N = 100, API_KAKI = new THREE.InstancedMesh(new THREE.LatheGeometry([[0,-.42],[.3,-.3],[.46,-.02],[.4,.32],[.2,.8],[.07,1.2],[0,1.45]].map(q => new THREE.Vector2(...q)), 7), new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:.93, toneMapped:false, fog:false}), API_KAKI_N);
const WARNA_API = [0xfff6b8, 0xffd23f, 0xff8a1f, 0xe8380d, 0x7a1c10].map(h => new THREE.Color(h).convertSRGBToLinear());
const BUTIR_API = Array.from({length:API_KAKI_N}, () => ({ umur:9, usia:1, p:new THREE.Vector3(), v:new THREE.Vector3(), besar:0, miring:0 }));
for (let i = 0; i < API_KAKI_N; i++) API_KAKI.setColorAt(i, WARNA_API[0]);
API_KAKI.frustumCulled = false; API_KAKI.visible = false; scene.add(API_KAKI);
let _apiKe = 0, _apiMs = 0, _apiSisa = 0;
const _apiO = new THREE.Object3D(), _apiC = new THREE.Color();
function apiKaki(kini, nyala, rig){
  const dt = Math.min(.05, Math.max(0, (kini - _apiMs)/1000)); _apiMs = kini;
  if (!nyala && !API_KAKI.visible) return;
  if (nyala){
    pemain.updateMatrixWorld(true);
    for (_apiSisa += dt*130; _apiSisa >= 1; _apiSisa--) for (const {kaki} of rig.sisi){
      const b = BUTIR_API[_apiKe = (_apiKe + 1) % API_KAKI_N], jejak = Math.random() < .3;   // jejak: api rendah yang tertinggal di aspal
      b.p.set(kaki.U.x + (Math.random() - .5)*.1, Math.max(.04, kaki.U.y - .07), kaki.U.z + .08 + Math.random()*.1); rig.orang.localToWorld(b.p);
      b.p.z += _apiSisa*S.v/130*.5;
      b.v.set((Math.random() - .5)*.7, jejak ? .25 : .7 + Math.random()*1.1, -S.v*(jejak ? 0 : .3 + Math.random()*.25));
      b.umur = 0; b.usia = jejak ? .34 : .2 + Math.random()*.12; b.besar = (jejak ? .13 : .2) + Math.random()*.1; b.miring = (Math.random() - .5)*.7;
    }
  }
  let hidup = 0;
  BUTIR_API.forEach((b, i) => {
    b.umur += dt; const u = b.umur/b.usia;
    if (u < 1){
      hidup++; b.p.addScaledVector(b.v, dt);
      const w = u*(WARNA_API.length - 1.01), j = Math.floor(w), sk = b.besar*(1 - u*.8);
      _apiO.position.copy(b.p); _apiO.rotation.set(.95 - u*.55, 0, b.miring); _apiO.scale.set(sk, sk*(1.15 + u*.7), sk);
      API_KAKI.setColorAt(i, _apiC.copy(WARNA_API[j]).lerp(WARNA_API[j + 1], w - j));
    } else _apiO.scale.setScalar(0);
    _apiO.updateMatrix(); API_KAKI.setMatrixAt(i, _apiO.matrix);
  });
  API_KAKI.instanceMatrix.needsUpdate = API_KAKI.instanceColor.needsUpdate = true;
  API_KAKI.visible = hidup > 0;
}
// Efek Sparkle / Bintang berkilau meledak saat mengambil item pickup (Es Teh / Kanebo)!
const GEO_SPARKLE = new THREE.OctahedronGeometry(0.14, 0);
const SPARKLE_POOL = Array.from({length:22}, (_, i) => {
  const mat = new THREE.MeshBasicMaterial({color: i % 2 ? 0xffffff : 0xffd23f, transparent:true, opacity:1});
  const m = new THREE.Mesh(GEO_SPARKLE, mat);
  m.visible = false; scene.add(m);
  const a = (i / 22) * Math.PI * 2, elev = ((i * 37) % 100) / 100;
  return { m, vx: Math.cos(a) * (1.8 + elev * 2.2), vy: 1.6 + elev * 2.4, vz: Math.sin(a) * (1.8 + elev * 2.2), isPutih: i % 3 === 0 };
});
let sparkleAktif = null;
function pemicuSparkle(x, y, z, warna){
  sparkleAktif = { x, y, z, mulai: performance.now() };
  for (const sp of SPARKLE_POOL){
    sp.m.material.color.setHex(sp.isPutih ? 0xffffff : warna);
    sp.m.visible = true;
  }
}
function gambar(kini){
  const tegak = camera.aspect < 1;
  updateJalan(S.m);
  gerakHorizon(S.m);
  if (typeof gerakKoridorDinamis === "function") gerakKoridorDinamis(kini / 1000);
  if (typeof SUARA !== "undefined") SUARA.updateMesin(S.v, S.jalan && !S.jeda, tahan.rem, motorAktif().id, Math.max(S.wheelie || 0, S.boosting ? 0.9 : 0));
  for (const l of LAMPU) lukisLampu(l.obj, statusLampu(S.t, l.geser));
  // Animasi Palang Pintu Kereta Api & Kereta 3D melintas
  if (typeof KERETA !== "undefined"){
    const kedipKA = Math.floor(kini / 260) % 2 === 0;
    for (const ka of KERETA){
      const u = ka.obj.userData;
      if (!u || !u.pivot) continue;
      const turun = ka.aktif ? Math.min(1, ka.fase / 0.65) : 0;
      u.pivot.rotation.z = (1 - turun) * 1.38;
      u.lKiri.material  = matLampu.merah[ka.aktif && kedipKA ? 1 : 0];
      u.lKanan.material = matLampu.merah[ka.aktif && !kedipKA ? 1 : 0];
      if (ka.aktif && ka.fase > 0.7 && ka.fase < 4.3){
        u.ka.visible = true;
        const prog = (ka.fase - 0.7) / 3.6;
        u.ka.position.x = -26 + prog * 118;
      } else {
        u.ka.visible = false;
      }
    }
  }
  // Animasi Pak Ogah melambai, Pickup berputar & melayang, dan Pesawat Juanda melintas di langit!
  if (typeof PAK_OGAH !== "undefined"){
    for (const po of PAK_OGAH) if (po.obj.userData && po.obj.userData.tangan) po.obj.userData.tangan.rotation.z = Math.sin(kini / 180) * 0.45;
  }
  if (typeof PICKUP_JALAN !== "undefined"){
    for (const pk of PICKUP_JALAN){
      if (pk.ambil) continue;
      pk.obj.rotation.y = (kini / 550) % (Math.PI * 2);
      pk.obj.position.y = tinggi(pk.m, true) + Math.sin(kini / 280 + pk.m) * 0.16;
    }
  }
  if (typeof PESAWAT_OBJ !== "undefined" && PESAWAT_OBJ){
    const uP = ((kini / 16000) % 1);
    PESAWAT_OBJ.position.set(belokJalan(S.m + 90) - 90 + uP * 180, 34 + Math.sin(uP * Math.PI) * 6, -S.m - 95);
    PESAWAT_OBJ.rotation.set(0, 0, .08);
  }
  const yP = tinggi(S.m);
  mutu.jarak += (JARAK_MUTU[mutu.tingkat] - mutu.jarak)*.04;
  const jarakP = (modeGrafis === "ringan" ? 105 : IS_HP ? 114 : 132)*mutu.jarak;
  const jarakK = (modeGrafis === "ringan" ? 100 : IS_HP ? 108 : 128)*mutu.jarak;
  scene.fog.near = scene.userData.kabut[0]*mutu.jarak; scene.fog.far = scene.userData.kabut[1]*mutu.jarak;
  for (const p of pemandangan){ const d = p.m - S.m; p.obj.visible = !p.obj.userData.hilang && d + (p.panjang || 0) > -16 && d < jarakP; }
  const adeganAkhir = !!(S.fotoFinish || S.gagalMode || S.ditangkap);
  for (const k of S.kendaraan){
    const bkx = belokJalan(k.m), sk = sudutJalan(k.m), dKm = k.m - S.m;
    // Saat finish / kecelakaan APESSS / ditangkap PJR, kendaraan NPC minggir jauh agar tidak menghalangi kamera & karakter
    const dekatAkhir = adeganAkhir && Math.abs(dKm) < 42;
    const xTampil = dekatAkhir ? ((k.x >= S.x ? 1 : -1) * Math.max(Math.abs(k.x), 6.8)) : k.x;
    k.obj.position.set(xTampil + bkx, tinggi(k.m), -k.m);
    k.obj.rotation.set(k.lawanArah ? -Math.atan(miring(k.m + 1)) : Math.atan(miring(k.m + 1)), -sk + (k.lawanArah ? Math.PI : 0), 0, "YXZ");
    const halangiAdegan = adeganAkhir && Math.abs(dKm) < 26;
    k.obj.visible = !halangiAdegan && dKm + k.p > -.9 && dKm < jarakK; // yang menghalangi adegan akhir / tertelan kabut disembunyikan
    if (k.emak){
      const kedip = Math.floor(kini / 220) % 2 === 0;
      k.obj.traverse(o => { if (o.userData && o.userData.sein) o.visible = kedip; });
    }
    if (k.ugal){
      const faseStrobo = Math.floor(kini / 95) % 2 === 0;
      k.obj.traverse(o => {
        if (o.userData && o.userData.strobo === 1) o.visible = faseStrobo;
        if (o.userData && o.userData.strobo === 2) o.visible = !faseStrobo;
      });
    }
    const mat = k.henti > 0 ? M.remNyala : M.rem;
    (k.obj.userData.lampu || []).forEach(l => l.material = mat);
  }
  for (const r of S.rintangan) { r.obj.position.set(r.x + belokJalan(r.m), tinggi(r.m), -r.m); r.obj.rotation.set(Math.atan(miring(r.m)), -sudutJalan(r.m), 0, "YXZ"); }

  const ndlosorAktif = S.gagalMode === "apesss";
  const belok = S.parkir ? (S.v > 0.6 ? -0.55 : 0) : (S.kecebur || S.ditangkap || ndlosorAktif) ? 0 : nilaiBelok();
  const bpx = belokJalan(S.m), sp = sudutJalan(S.m), pxDunia = S.x + bpx;
  const turunKecebur = S.kecebur === "banjir" ? -Math.min(.26, S.keceburT * .5) : 0;
  const isLari = !!motorAktif().lari, lompat = (isLari && !S.kecebur && !S.fotoFinish && !S.ditangkap && !ndlosorAktif) ? (S.wheelie || 0) : 0;
  const sapaT = (!S.jalan && _sapaLoncat > 0) ? Math.max(0, 1 - (kini - _sapaLoncat) / 280) : 0;
  if (_sapaLoncat > 0 && sapaT <= 0) _sapaLoncat = 0;
  const loncatSapa = sapaT > 0 ? Math.sin(sapaT * Math.PI) * 0.24 : 0;
  pemain.position.set(pxDunia, yP + turunKecebur + lompat*Math.abs(Math.sin(kini/210))*.55 + loncatSapa, -S.m);
  pemain.rotation.order = "YXZ";
  pemain.rotation.x = ndlosorAktif ? Math.atan(miring(S.m)) : ((S.kecebur === "salju" ? -Math.min(.35, S.keceburT * .8) : Math.atan(miring(S.m))) + (isLari || S.ditangkap ? 0 : (S.wheelie || 0) * 0.48));
  if (ndlosorAktif){
    pemain.rotation.z = 0;
  } else if (S.kecebur === "banjir"){
    pemain.rotation.z = Math.min(.48, S.keceburT * 1.1) + Math.sin(kini/90) * .08;
  } else {
    pemain.rotation.z += (-belok*.2 + (pemain.userData.rig.keadaan.goyang || 0) - pemain.rotation.z) * .15;
  }
  const targetYaw = S.fotoFinish ? (-sp + 0.35) : S.ditangkap ? (-sp - 0.12) : ndlosorAktif ? (-sp + 0.18) : S.parkir ? (-sp + 0.55) : (-sp - belok*.08);
  pemain.rotation.y += (targetYaw - pemain.rotation.y) * (S.fotoFinish || ndlosorAktif ? 1 : .15);
  const povAktif = (modeKamera === "pov") && (S.jalan || S.m > 0) && !S.fotoFinish && !S.parkir && !S.kecebur && !S.ditangkap && !ndlosorAktif;
  pemain.visible = (povAktif || ndlosorAktif || S.ditangkap || S.fotoFinish) ? true : !(S.kebal > 1.2 && Math.floor(S.t*12) % 2);
  setVisibilitasRigPOV(pemain.userData.rig, povAktif);
  const dalamBanjir = typeof BANJIR !== "undefined" && BANJIR.some(b => S.m >= b.dari && S.m <= b.sampai);
  const basah = dalamBanjir || S.rintangan.some(r => !r.bolong && Math.abs(r.m - S.m) < 1.6 && Math.abs(r.x - S.x) < r.w/2 + .2);
  bayangPemain.scale.set(isLari ? .7 : .85, isLari ? .8 : 2.3, 1);
  bayangPemain.position.set(pxDunia, yP + .03, -S.m); bayangPemain.rotation.x = -Math.PI/2 + Math.atan(miring(S.m));
  const fotoShowroom = typeof modeGayane !== "undefined" && modeGayane && typeof modeFotoGayane !== "undefined" && modeFotoGayane;
  bayangKaki.visible = !isLari && Math.abs(S.v) < 1 && !S.kecebur && !S.fotoFinish && !fotoShowroom && !S.ditangkap && !ndlosorAktif; bayangKaki.position.set(pxDunia - .36, yP + .032, -S.m - .02);
  // Gaya Boost (js/gayaboost.js): keluar selama boost, berhenti saat nabrak, standing, kecebur, atau ditangkap; diperagakan juga di tab Gaya Boost
  const pamerGaya = typeof modeGayane !== "undefined" && modeGayane && !fotoShowroom && gayaneTabAktif === "gaya" && !S.jalan;
  const boostKini = S.boosting && S.jalan, gayaKini = gayaBoostKini(kelasGaya(motorAktif()), boostKini, pamerGaya ? kini : 0);
  const bolehGaya = pamerGaya || (boostKini && !S.kecebur && !S.parkir && !S.fotoFinish && !S.ditangkap && !ndlosorAktif && S.kebal <= .6 && (S.wheelie || 0) < .2);
  if (pamerGaya) bayangKaki.visible = false;
  animasi(pemain.userData.rig, {v:pamerGaya ? 8 : Math.abs(S.v), belok, gaya:bolehGaya && !povAktif ? gayaKini : null, kena:S.kebal > .6 ? S.kebal - .6 : 0, basah, kecebur:S.kecebur, ndlosor:ndlosorAktif, gagalT:S.gagalT || 0, foto:S.fotoFinish || fotoShowroom, poseFoto:fotoShowroom ? poseFotoAktif : "santai", ditangkap:!!S.ditangkap, wheelie:S.wheelie || 0, miring:miring(S.m), t:kini/1000, jarak:pamerGaya ? kini/125 : S.m, boost:(boostKini || pamerGaya) && (povAktif || gayaKini === "ninja"), pov:povAktif && mataPOV(pemain.userData.rig.pose)});
  pemain.userData.lampu.material = (tahan.rem || S.parkir) ? M.remNyala : M.rem;

  // Efek asap knalpot (2-tak selalu ngebul, semua motor makin ngebul saat BOOST!) & api knalpot / api ban sepeda!
  const mid = motorAktif().id, isGowes = !!motorAktif().gowes;
  const tanpaKnalpot = isGowes || isLari || !!motorAktif().listrik || !!motorAktif().celeng;
  const duaTak = (mid === "rxking" || mid === "vespa_2t") && S.jalan && !S.kecebur;
  const sedangGeber = typeof SUARA !== "undefined" && performance.now() < (SUARA.geberSampai || 0);
  const ngebulBoost = !tanpaKnalpot && (S.boosting || sedangGeber) && S.jalan && !S.kecebur;
  const aktifAsap = duaTak || ngebulBoost;
  for (const a of ASAP2T){
    if (!aktifAsap){ a.m.visible = false; continue; }
    a.m.visible = true;
    const u = ((kini / (S.boosting ? 320 : 520)) + a.fase) % 1;
    const driftX = (a.acak - 0.5) * (S.boosting ? 0.65 : 0.45) * u + 0.24;
    a.m.position.set(pxDunia + driftX, yP + 0.30 + u * (S.boosting ? 0.92 : 0.65), -S.m + 0.98 + u * (S.boosting ? 3.1 : 1.9));
    const skAsap = (0.06 + u * (S.boosting ? 0.34 : 0.22)) * (1 - u * 0.25);
    a.m.scale.setScalar(skAsap);
  }
  const nyalaApi = S.jalan && !S.kecebur && !tanpaKnalpot && (S.boosting || (typeof SUARA !== "undefined" && performance.now() < (SUARA.apiNyala || 0)));
  API_KNALPOT.visible = nyalaApi;
  API_KNALPOT_INTI.visible = nyalaApi && S.boosting;
  if (nyalaApi){
    const pulse = 0.8 + Math.random() * 0.85;
    API_KNALPOT.position.set(pxDunia + 0.24, yP + 0.34, -S.m + (S.boosting ? 1.28 : 1.15));
    API_KNALPOT.scale.set(S.boosting ? 1.4 : 1, (S.boosting ? 1.55 : 0.85) * pulse, S.boosting ? 1.4 : 1);
    API_KNALPOT.material.color.setHex(Math.random() > 0.3 ? 0xff6a00 : 0xffb703);
    if (S.boosting){
      API_KNALPOT_INTI.position.set(pxDunia + 0.24, yP + 0.34, -S.m + 1.14);
      API_KNALPOT_INTI.scale.set(1.1, 1.15 * pulse, 1.1);
    }
  }
  apiKaki(kini, isLari && S.jalan && !S.jeda && !S.kecebur && S.boosting, pemain.userData.rig);
  // Efek api-api berkobar di ban belakang sepeda saat BOOST (gowes, Selis, dan CB Celeng: tidak punya knalpot)!
  const apiSepeda = S.jalan && !S.kecebur && tanpaKnalpot && !isLari && S.boosting;
  for (const f of API_BAN){
    if (!apiSepeda){ f.m.visible = false; continue; }
    f.m.visible = true;
    const u = ((kini / 260) + f.fase) % 1;
    const dx = (f.acak - 0.5) * (0.24 + u * 0.28);
    const dy = 0.08 + u * 0.52 + Math.sin(u * Math.PI) * 0.18;
    const dz = 0.65 + u * 2.4;
    f.m.position.set(pxDunia + dx, yP + dy, -S.m + dz);
    f.m.scale.setScalar((1 - u * 0.72) * (0.14 + f.acak * 0.09));
  }

  // Update suara knalpot Turbo-Diesel Doppler & efek Asap Hitam Pekat (Cumi Darat) dari knalpot Pajero/Fortuner Ugal!
  const ugalDekat = (S.jalan && !S.jeda) ? S.kendaraan.find(k => k.ugal && k.m - S.m > -36 && k.m - S.m < 44) : null;
  if (typeof SUARA !== "undefined" && SUARA.updateDiesel){
    SUARA.updateDiesel(ugalDekat ? (ugalDekat.m - S.m) : 999, !!ugalDekat);
  }
  // Efek NGEDIM LAMPU (high-beam flash) dari belakang — makin dekat kedipannya makin cepat!
  const dtDim = Math.min(0.05, Math.max(0, (kini - _lastDimMs) / 1000)); _lastDimMs = kini;
  const dimEl = $("dimUgal");
  const ugalBelakang = ugalDekat && (ugalDekat.m - S.m) < 0.8 && (ugalDekat.m - S.m) > -36 ? ugalDekat : null;
  if (ugalBelakang){
    const dBel = Math.abs(ugalBelakang.m - S.m);
    const dekat = Math.max(0, Math.min(1, 1 - dBel / 36));
    const freqDim = 2.4 + dekat * 9.8; // 2.4 Hz saat jauh -> 12.2 Hz kedipan panik super cepat saat mepet!
    _faseDim = (_faseDim + dtDim * freqDim) % 1;
    const nyalaDim = _faseDim < 0.48;
    // Posisi sorot tepat lurus di lajur yang akan dilewati (k.tx)!
    const xLajur = ugalBelakang.tx;
    const xPct = Math.max(14, Math.min(86, 50 + (xLajur - S.x * 0.72) * 11)).toFixed(1) + "%";
    if (dimEl){
      dimEl.style.setProperty("--dimX", xPct);
      dimEl.style.opacity = nyalaDim ? (0.28 + dekat * 0.52).toFixed(2) : "0";
    }
    lampuDimUgal.color.setHex(0xeef7ff);
    lampuDimUgal.position.set(xLajur + belokJalan(S.m - 2), yP + 1.45, -S.m + 2.4);
    lampuDimUgal.intensity = nyalaDim ? (1.8 + dekat * 4.5) : 0;
    // 2 berkas sorot lampu tembak lurus memanjang rata di atas aspal (tanpa miring/gimbal roll!)
    SOROT_DIM_WRAP.visible = nyalaDim;
    if (nyalaDim){
      const mSorot = S.m + 8;
      SOROT_DIM_WRAP.position.set(xLajur + belokJalan(mSorot), tinggi(mSorot) + 0.08, -mSorot);
      SOROT_DIM_WRAP.rotation.set(Math.atan(miring(mSorot)), -sudutJalan(mSorot), 0, "YXZ");
      matSorotDim.opacity = 0.42 + dekat * 0.56;
    }
  } else {
    if (dimEl) dimEl.style.opacity = "0";
    lampuDimUgal.intensity = 0;
    SOROT_DIM_WRAP.visible = false;
  }
  for (const ad of ASAP_DIESEL){
    if (!ugalDekat || ugalDekat.v < 4){ ad.m.visible = false; continue; }
    ad.m.visible = true;
    const u = ((kini / 420) + ad.fase) % 1;
    const ux = ugalDekat.x + belokJalan(ugalDekat.m) + 0.56 + (ad.acak - 0.5) * (0.28 + u * 1.1);
    const uy = tinggi(ugalDekat.m) + 0.30 + u * 0.95 + Math.sin(u * 6 + ad.acak * 6) * 0.1;
    const uz = -ugalDekat.m + 0.35 + u * 5.2;
    ad.m.position.set(ux, uy, uz);
    ad.m.scale.setScalar((0.09 + u * 0.26) * (1 - u * 0.32));
  }
  // Update animasi Sparkle Burst saat item pickup (Es Teh / Kanebo) diambil!
  if (sparkleAktif){
    const dtS = (kini - sparkleAktif.mulai) / 1000;
    if (dtS >= 0.72){
      for (const sp of SPARKLE_POOL) sp.m.visible = false;
      sparkleAktif = null;
    } else {
      const fade = 1 - dtS / 0.72;
      for (const sp of SPARKLE_POOL){
        sp.m.visible = true;
        sp.m.position.set(
          sparkleAktif.x + sp.vx * dtS,
          sparkleAktif.y + sp.vy * dtS - 2.6 * dtS * dtS,
          sparkleAktif.z + sp.vz * dtS
        );
        sp.m.rotation.set(dtS * 9, dtS * 12, 0);
        sp.m.scale.setScalar(Math.max(0.01, fade * (0.9 + Math.sin(dtS * 28) * 0.35)));
        sp.m.material.opacity = fade;
      }
    }
  }
  // Update partikel cipratan air kanan-kiri (saat banjir kencang / kecebur) atau semburan salju
  const kuatCiprat = S.ciprat || 0;
  const matP = S.kecebur === "salju" ? CIPRAT_SALJU : CIPRAT_AIR;
  for (const c of CIPRAT){
    if (kuatCiprat <= 0.05 || !S.jalan){ c.m.visible = false; continue; }
    c.m.visible = true; c.m.material = matP;
    const u = ((kini / 420) + c.fase) % 1;
    const lebar = (0.35 + u * (1.2 + kuatCiprat * .9)) * c.sisi;
    const tinggiP = (u * (1 - u) * 4) * (0.55 + kuatCiprat * .75) * (0.7 + c.acak * .6);
    const zOff = (c.acak - 0.5) * 1.1 + u * 0.8;
    c.m.position.set(pxDunia + lebar, yP + 0.08 + tinggiP, -S.m + zOff);
    const sk = (1 - u * .65) * (0.07 + kuatCiprat * .06);
    c.m.scale.setScalar(sk);
  }

  // Animasi palang tol patah terpental (Special Stage Tol Juanda!)
  if (typeof GARDU_TOL !== "undefined" && GARDU_TOL.length){
    for (const g of GARDU_TOL){
      const pls = g.obj && g.obj.userData && g.obj.userData.palang;
      if (!pls) continue;
      for (let i = 0; i < pls.length; i++){
        const bar = pls[i];
        if (!g.jebol) continue;
        const t = Math.min(2.2, g.tJebol || 0);
        bar.position.z = 1.55 - t * (10 + i * 1.4);
        bar.position.y = Math.max(0.08, 1.08 + t * 5.2 - 5.8 * t * t);
        bar.rotation.z = t * (i % 2 ? 7.5 : -6.8);
        bar.rotation.y = t * 4.2;
      }
    }
  }
  // Efek strobo biru-merah samar dari belakang, sirine PJR, mobil PJR mengejar, & adegan ditangkap!
  const stroboEl = $("stroboPolisi");
  const pjrAktif = ((S.jalan && !S.jeda) || S.gagalMode === "kecekel") && (S.kejarPolisi || S.ditangkap);
  const pjrObj = pjrAktif ? pastikanPolisiPJR() : null;
  if (pjrAktif){
    const dekatPJR = S.ditangkap ? 1.0 : Math.max(0, Math.min(1, 1 - (S.jarakPolisi || 0) / 100));
    const faseSt = Math.floor(kini / (S.ditangkap ? 130 : (220 - dekatPJR * 95))) % 2;
    const biruNyala = faseSt === 0;
    if (stroboEl){
      stroboEl.style.setProperty("--stC", biruNyala ? "rgba(24,118,255,.54)" : "rgba(255,40,48,.42)");
      stroboEl.style.setProperty("--stC2", biruNyala ? "rgba(20,90,255,.16)" : "rgba(255,40,48,.12)");
      stroboEl.style.setProperty("--stX", biruNyala ? "34%" : "66%");
      stroboEl.style.opacity = (S.ditangkap ? 0.52 : (0.18 + dekatPJR * 0.48)).toFixed(2);
    }
    lampuDimUgal.color.setHex(biruNyala ? 0x1e78ff : 0xff2830);
    lampuDimUgal.position.set(pxDunia + (biruNyala ? -1.4 : 1.4), yP + 2.1, -S.m + (S.ditangkap ? -2.2 : 3.2));
    lampuDimUgal.intensity = S.ditangkap ? 4.2 : (1.2 + dekatPJR * 3.8);
    if (typeof SUARA !== "undefined" && SUARA.updateSirine){
      SUARA.updateSirine(S.jalan && S.kejarPolisi && !S.ditangkap, dekatPJR);
    }
    if (pjrObj){
      pjrObj.mobil.visible = true;
      const sb = pjrObj.mobil.userData.stroboB, sm = pjrObj.mobil.userData.stroboM;
      if (sb && sb.material) sb.material.emissiveIntensity = biruNyala ? 3.2 : 0.2;
      if (sm && sm.material) sm.material.emissiveIntensity = biruNyala ? 0.2 : 3.2;
      if (S.ditangkap){
        // Mobil PJR menyalip lewat lajur sebelah (tanpa menyenggol motor!) lalu berhenti menyerong jauh di depan pemain
        const ease = 1 - Math.pow(1 - Math.min(1, S.ditangkapT / 0.85), 3);
        const sisiPol = S.x > 1.2 ? -1 : 1;
        const mPol = S.m - 4.5 + ease * 10.3;                      // berhenti di S.m + 5.8 (bumper belakang di ~S.m + 3.5)
        const xPol = S.x + sisiPol * (2.35 - 1.15 * ease);
        pjrObj.mobil.position.set(xPol + belokJalan(mPol), tinggi(mPol), -mPol);
        pjrObj.mobil.rotation.set(Math.atan(miring(mPol)), -sudutJalan(mPol) - sisiPol * 0.46 * ease, 0, "YXZ");
        // Petugas turun setelah mobil berhenti di depan, berdiri di aspal kosong antara motor (S.m) dan bumper mobil (~S.m + 3.5)
        pjrObj.petugas.visible = S.ditangkapT > 0.55;
        const mPet = S.m + 2.05;
        const xPet = S.x > 1.8 ? (S.x - 1.45) : (S.x + 1.55);
        const xPetDunia = xPet + belokJalan(mPet);
        pjrObj.petugas.position.set(xPetDunia, tinggi(mPet), -mPet);
        pjrObj.petugas.rotation.y = Math.atan2(((pxDunia - 0.65) - xPetDunia), (-S.m - (-mPet))) + Math.PI;
      } else {
        const distBel = 5.2 + (S.jarakPolisi / 100) * 26;
        const mPol = Math.max(0, S.m - distBel);
        const xPol = S.x * 0.72 + Math.sin(kini / 750) * 0.65;
        pjrObj.mobil.position.set(xPol + belokJalan(mPol), tinggi(mPol), -mPol);
        pjrObj.mobil.rotation.set(Math.atan(miring(mPol)), -sudutJalan(mPol), 0, "YXZ");
        pjrObj.petugas.visible = false;
      }
    }
  } else {
    if (stroboEl) stroboEl.style.opacity = "0";
    if (!ugalBelakang) lampuDimUgal.intensity = 0;
    if (typeof SUARA !== "undefined" && SUARA.stopSirine) SUARA.stopSirine();
    Object.values(UNIT_POLISI).forEach(u => { u.mobil.visible = u.petugas.visible = false; });
  }

  if (S.gagalMode === "apesss"){
    // Kamera sinematik GTA WASTED: pelan mengorbit & agak naik menyorot karakter ndlosor + motor jatuh di aspal
    camera.up.set(0, 1, 0);
    const wFov = tegak ? 60 : 50;
    if (Math.abs(camera.fov - wFov) > .1){ camera.fov = wFov; camera.updateProjectionMatrix(); }
    const gt = S.gagalT || 0;
    const ang = -0.58 + Math.min(0.65, gt * 0.14);
    const rad = tegak ? 4.35 : 3.85;
    camera.position.set(pxDunia + Math.sin(ang) * rad, yP + 2.25 + Math.min(0.95, gt * 0.22), -S.m + Math.cos(ang) * rad);
    camera.lookAt(pxDunia - 0.18, yP + 0.48, -S.m + 0.05);
  } else if (S.ditangkap || S.gagalMode === "kecekel"){
    camera.up.set(0, 1, 0);
    const dFov = tegak ? 62 : 50;
    if (Math.abs(camera.fov - dFov) > .1){ camera.fov = dFov; camera.updateProjectionMatrix(); }
    const tC = Math.min(1, (S.ditangkapT || 1.4) / 1.4);
    const orbitK = S.gagalMode === "kecekel" ? Math.sin((S.gagalT || 0) * 0.35) * 0.45 : 0;
    camera.position.set(pxDunia - 2.6 - tC * 1.1 + orbitK, yP + 2.1, -S.m + 4.5 - tC * 0.5);
    camera.lookAt(pxDunia + 0.35, yP + 1.05, -S.m - 1.2);
  } else if (S.fotoFinish){
    camera.up.set(0, 1, 0);
    // Kamera potret lapang: karakter & kendaraan tampil penuh di tengah layar di depan coffeeshop!
    const fFov = tegak ? 60 : 50;
    if (Math.abs(camera.fov - fFov) > .1){ camera.fov = fFov; camera.updateProjectionMatrix(); }
    camera.position.set(pxDunia + 3.55, yP + 1.42, -S.m + 4.35);
    camera.lookAt(pxDunia - 0.55, yP + (tegak ? 1.55 : 1.42), -S.m - 0.7);
  } else if (S.parkir){
    camera.up.set(0, 1, 0);
    // Sudut kamera cozy memperlihatkan pemain parkir di depan coffeeshop samping jalan!
    const tCam = Math.min(1, S.parkirT / 1.8);
    camera.position.set(pxDunia + 3.6 + tCam * 1.4, yP + 2.35, -S.m + 4.8 - tCam * 0.8);
    camera.lookAt(pxDunia - 1.4, yP + 1.45, -S.m - 0.6);
  } else if (S.jalan || S.m > 0){
    if (povAktif){
      // Kamera POV Stang (1st-Person): letak mata dihitung dari grip tiap kendaraan (mataPOV)
      const dasarFov = tegak ? 84 : 72;
      const targetFov = dasarFov + Math.min(5, Math.max(0, (S.v - 8) * .45)) + (S.boosting ? 8.5 : 0);
      if (Math.abs(camera.fov - targetFov) > .05){ camera.fov += (targetFov - camera.fov) * .12; camera.updateProjectionMatrix(); }
      const mata = mataPOV(pemain.userData.rig.pose);
      const getar = isLari ? Math.abs(Math.sin(S.m*Math.PI*2/LANGKAH_LARI))*.045*Math.min(1, S.v/5) : S.v > 1 ? Math.sin(kini * 0.042) * (isGowes ? 0.005 : 0.0035) : 0;
      const kenaGoyang = S.kebal > 1.0 ? Math.sin(kini * 0.09) * 0.06 * Math.min(1, S.kebal - 1.0) : 0;
      pemain.updateMatrixWorld(true);
      _povPos.set(kenaGoyang, mata.y + getar, mata.z);
      pemain.localToWorld(_povPos);
      camera.position.copy(_povPos);
      const roll = Math.max(-0.14, Math.min(0.14, pemain.rotation.z * 0.48));
      camera.up.set(-Math.sin(roll), Math.cos(roll), 0);
      const lookM = S.m + 18;
      const whPitch = isLari ? 0 : Math.min(2.6, (S.wheelie || 0) * 2.6);
      camera.lookAt(belokJalan(lookM) + S.x * 0.92 + kenaGoyang * 1.4, tinggi(lookM) + mata.y - 18.5*mata.tunduk + whPitch, -lookM);
    } else {
      camera.up.set(0, 1, 0);
      const dasarFov = tegak ? 70 : 55;
      const targetFov = dasarFov + Math.min(5, Math.max(0, (S.v - 8) * .45)) + (S.boosting ? 7.5 : 0);
      if (Math.abs(camera.fov - targetFov) > .05){ camera.fov += (targetFov - camera.fov) * .08; camera.updateProjectionMatrix(); }
      camera.position.set(belokJalan(S.m - 5) + S.x*.72, yP*.5 + tinggi(S.m - 5)*.5 + (tegak ? 3.9 : 3.15), -S.m + (tegak ? 6 : 5.2));
      camera.lookAt(belokJalan(S.m + 14) + S.x*.82, tinggi(S.m + 8) + (tegak ? .9 : 1.15), -S.m - 8);
    }
  } else if (typeof modeGayane !== "undefined" && modeGayane){  // Showroom 360° "Gayane" & Mode Foto Bersama Kendaraan
    camera.up.set(0, 1, 0);
    const gFov = tegak ? 54 : 46;
    if (Math.abs(camera.fov - gFov) > .1){ camera.fov = gFov; camera.updateProjectionMatrix(); }
    if (gayaneSpin && !gayaneDrag){
      const dtCam = Math.min(0.05, Math.max(0.004, (kini - (gayaneKini || kini)) / 1000));
      gayaneSudut = (gayaneSudut + dtCam * (modeFotoGayane ? 0.36 : 0.62)) % (Math.PI * 2);
    }
    gayaneKini = kini;
    const isLariG = !!motorAktif().lari;
    if (modeFotoGayane){
      const focusX = pxDunia + (isLariG ? 0 : 0.42);
      const dist = (tegak ? (isLariG ? 3.55 : 4.25) : (isLariG ? 3.1 : 3.85)) * fotoZoom;
      const camY = yP + (tegak ? 1.38 : 1.36);
      camera.position.set(focusX + Math.sin(gayaneSudut) * dist, camY, Math.cos(gayaneSudut) * dist);
      camera.lookAt(focusX, yP + (tegak ? 0.78 : 0.92), 0.05);
    } else {
      const lega = gayaneTabAktif === "gaya" ? 1 : 0;             // gaya boost ada yang berdiri di jok: kamera mundur dan naik sedikit
      const dist = (tegak ? (isLariG ? 3.55 : 3.85) : (isLariG ? 3.15 : 3.55)) + lega*(isLariG ? .5 : 1.15);
      const camY = yP + (tegak ? 1.50 : 1.52) + lega*.25;
      const cx = pxDunia + Math.sin(gayaneSudut) * dist;
      const cz = Math.cos(gayaneSudut) * dist;
      camera.position.set(cx, camY, cz);
      if (tegak){
        camera.lookAt(pxDunia, yP + (isLariG ? 0.34 : 0.24) + lega*.1, 0);
      } else {
        const rightX = Math.cos(gayaneSudut) * 0.72;
        const rightZ = -Math.sin(gayaneSudut) * 0.72;
        camera.lookAt(pxDunia + rightX*(1 + lega*.3), yP + 0.94 + lega*.2, rightZ*(1 + lega*.3));
      }
    }
  } else {                                                    // pratinjau tokoh di menu
    camera.up.set(0, 1, 0);
    const mFov = tegak ? 60 : 50;
    if (Math.abs(camera.fov - mFov) > .1){ camera.fov = mFov; camera.updateProjectionMatrix(); }
    const a = Math.sin(kini/2600)*.45 + .35;
    const dist = tegak ? 4.45 : 4.35;
    camera.position.set(pxDunia + Math.sin(a)*dist, yP + (tegak ? 1.55 : 2.0), Math.cos(a)*dist);
    camera.lookAt(pxDunia + (tegak ? 0 : 1.05), yP + (tegak ? (motorAktif().lari ? -0.6 : -0.42) : 0.96), 0);
  }
  const zBayang = Math.round(-S.m*2)/2;                        // digeser bertahap agar tepi bayangan tidak bergetar
  matahari.position.set(pxDunia - 14, yP + 22, zBayang + 12); matahari.target.position.set(pxDunia, yP, zBayang - 10);
  if (hujan){ hujan.position.set(pxDunia, yP - ((kini/1000*14) % 3), -S.m); }
  if (typeof salju !== "undefined" && salju){ salju.position.set(pxDunia + Math.sin(kini/900)*1.4, yP - ((kini/1000*2.6) % 4), -S.m); }
  if (lampuDepan){ lampuDepan.position.set(pxDunia, 1.3, -S.m - .6); lampuDepan.target.position.set(belokJalan(S.m + 14) + S.x, 0, -S.m - 14); }
  const titipan = titipKirim(jarakP);
  renderer.render(scene, camera);
  if (titipan) titipan();
}
// Potongan jalan di luar jarak pandang dikirim ke GPU satu mesh per frame (tanpa menggambar), supaya tidak menumpuk di satu frame saat potongannya muncul
function titipKirim(jarakP){
  for (const p of pemandangan){
    const d = p.m - S.m; if (!p.obj.userData.potongan || d < jarakP || d > jarakP + 85) continue;
    const m = p.obj.children.find(o => o.isMesh && !o.userData.terkirim); if (!m) continue;
    const tampak = p.obj.children.map(o => o.visible), g = m.geometry, potong = m.frustumCulled;
    p.obj.children.forEach(o => { o.visible = o === m; }); p.obj.visible = true; m.frustumCulled = false; g.setDrawRange(0, 0);
    return () => { p.obj.children.forEach((o, i) => { o.visible = tampak[i]; }); p.obj.visible = false; m.frustumCulled = potong; g.setDrawRange(0, Infinity); m.userData.terkirim = true; };
  }
  return null;
}
// ---------- pemanasan ----------
// Semua yang akan muncul di stage ini digambar sekali sebelum main, supaya shader dan teksturnya tidak disiapkan di tengah jalan (penyebab patah-patah)
const CONTOH_CUACA = (() => {
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([0,0,0, 0,.01,0], 3));
  return [new THREE.LineSegments(g, new THREE.LineBasicMaterial({transparent:true, opacity:.01})), new THREE.Points(g, new THREE.PointsMaterial({size:.01, transparent:true, opacity:.01}))];
})();
function panaskan(){
  if (typeof L === "undefined" || !L || !pemain) return;
  siapkanPantulanCuaca(L);
  pastikanPolisiPJR();
  gambar(performance.now());
  const g = new THREE.Group(), semula = [];
  if (window.contohGLB) contohGLB(modeEndless ? null : L).forEach(o => g.add(o));
  g.add(gerobakBakso(), lubang(), genangan(), ...CONTOH_CUACA); semuaPlat(g);
  [M.sein, M.rem, M.remNyala, M.sorot, M.stroboMerah, M.stroboBiru, CIPRAT_AIR, CIPRAT_SALJU].forEach(m => bola(g, m, 0,0,0, .01));
  g.position.copy(pemain.position); g.position.z -= 14; scene.add(g);
  const nyalakan = o => {
    if (o.userData.potongan) return;
    semula.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; o.children.forEach(nyalakan);
  };
  nyalakan(scene);
  try { renderer.render(scene, camera); }
  finally {
    semula.forEach(([o, v, f]) => { o.visible = v; o.frustumCulled = f; });
    g.remove(...CONTOH_CUACA); bersihkan(g);
  }
  gambar(performance.now());                                   // langsung ditimpa gambar aslinya, pemain tidak melihat contohnya
}
// ---------- mutu otomatis ----------
// Rata-rata di bawah ~52 fps: jarak pandang dan kabut dimajukan bertahap; lega lagi: dikembalikan. Jumlah kendaraan tidak disentuh karena mengubah kesulitan.
const JARAK_MUTU = [1, .86, .74, .64], mutu = { tingkat:0, jarak:1, n:0, t:0, buruk:0, baik:0, awal:0, tahan:0, sabar:10 };
function aturMutu(ms){
  if (ms > 250) return;                                        // baru kembali dari tab lain
  mutu.n++; mutu.t += ms; if (mutu.t < 2000) return;
  const rata = mutu.t/mutu.n; mutu.n = mutu.t = 0;
  if (mutu.tahan > 0){ mutu.tahan--; return; }
  if (rata > 19.2){
    mutu.baik = 0; if (++mutu.buruk < 2) return;
    mutu.buruk = 0;
    if (mutu.tingkat >= 2 && rata > mutu.awal*.94){ mutu.tingkat = 0; mutu.tahan = 30; return; }   // tidak menolong (mis. Mode Daya Rendah mengunci 30 fps): kembalikan gambarnya
    if (mutu.tingkat < JARAK_MUTU.length - 1){
      if (!mutu.tingkat) mutu.awal = rata; else mutu.sabar = Math.min(60, mutu.sabar*2);
      mutu.tingkat++;
    }
  } else {
    mutu.buruk = 0;
    if (rata < 17.5 && mutu.tingkat && ++mutu.baik >= mutu.sabar){ mutu.baik = 0; mutu.tingkat--; }
  }
}
function hud(){
  $("bMood").style.width = Math.max(0, S.mood) + "%"; $("bMood").classList.toggle("kritis", S.mood < 35);
  $("bOutfit").style.width = S.outfit + "%";
  if ($("bBoost")){
    $("bBoost").style.width = Math.max(0, Math.min(100, S.boost || 0)) + "%";
    $("bBoost").classList.toggle("nyala", !!S.boosting);
  }
  const kb = $("komboBox"), hangus = S.komboHangus > 0;
  kb.classList.toggle("sembunyi", !hangus && S.kombo < 2);
  kb.classList.toggle("hangus", hangus);
  if (hangus){ $("komboKali").textContent = "HANGUS"; $("komboPoin").textContent = ""; }
  else if (S.kombo >= 2){
    $("komboKali").textContent = "x" + Math.min(KOMBO.MAKS, S.kombo);
    $("komboPoin").textContent = "+" + S.komboPoin;
    $("bKombo").style.width = Math.max(0, S.komboT / KOMBO.JENDELA * 100) + "%";
  }
  if ($("barPolisi")){
    $("barPolisi").classList.toggle("sembunyi", !S.kejarPolisi);
    $("barPolisi").firstElementChild.textContent = L.tol ? "PJR" : "POLISI";
    if (S.kejarPolisi && $("bPolisi")){
      $("bPolisi").style.width = Math.max(0, Math.min(100, S.jarakPolisi || 0)) + "%";
      $("bPolisi").classList.toggle("kritis", (S.jarakPolisi || 0) < 35);
    }
  }
  const tempuh = totalJarakEndless + Math.round(S.m);
  $("detik").textContent = !modeEndless ? Math.max(0, Math.ceil(S.waktu)) + " dtk" : tempuh < 10000 ? tempuh + " m" : (tempuh/1000).toFixed(1).replace(".", ",") + " km";
  $("detik").classList.toggle("panjang", modeEndless);
  $("detik").classList.toggle("kritis", !modeEndless && S.waktu < 20);
  $("sisaM").innerHTML = modeEndless ? "Endless" : Math.max(0, Math.ceil(L.jarak - S.m)) + ' m<span class="lagi"> lagi</span>';
  $("kmj").textContent = Math.max(0, Math.round(S.v*3.6)) + " km/j";            // terpental ke belakang tidak ditulis minus
  $("klaksonSisa").classList.toggle("sembunyi", !(S.klakson > 0));
  if (S.klakson > 0) tulisIkon($("klaksonSisa"), "tin", Math.ceil(S.klakson) + " dtk");
  const pct = Math.min(100, Math.max(0, S.m / L.jarak * 100));
  $("bJalur").style.width = pct + "%";
  if ($("routePlayer")){
    $("routePlayer").style.left = pct + "%";
    tulisIkon($("routePlayer"), motorAktif().lari ? "lari" : motorAktif().gowes ? "sepeda" : "motor", "");
  }
  const namaSeg = L.segmen ? L.segmen.reduce((n, [m, nama]) => S.m >= m ? nama : n, "") : L.zona[indeksZona(S.m)];
  tulisIkon($("zonaNama"), "lokasi", namaSeg);
  $("zonaProgres").textContent = `${Math.round(pct)}% · ${namaStage(level)}`;
  if ($("spionUgal")){
    if (S.ugalPeringatan){
      $("spionUgal").classList.remove("sembunyi");
      tulisIkon($("spionUgal"), "waspada", `${S.ugalPeringatan.nama || "PAJERO UGAL"} DARI BELAKANG, LAJUR ${S.ugalPeringatan.lajur || "TENGAH"}!`);
    } else {
      $("spionUgal").classList.add("sembunyi");
    }
  }
  if ($("teriakPJR")){
    if (S.teriakSisa > 0 && S.teriakPolisi){
      $("teriakPJR").classList.remove("sembunyi");
      $("teriakPJR").textContent = (L.tol ? "PJR" : "POLISI") + ": \"" + S.teriakPolisi + "\"";
    } else {
      $("teriakPJR").classList.add("sembunyi");
    }
  }
  gambarMinimap();
  $("pesan").style.visibility = S.pesanSisa > 0 ? "visible" : "hidden";
}
let _lastMinimap = 0;
function gambarMinimap(){
  const now = performance.now();
  if (now - _lastMinimap < 72) return; // ~14 fps: tetap mulus tapi hemat CPU canvas 2D hingga 75%!
  _lastMinimap = now;
  const cv = $("minimap"), wrap = $("minimapWrap");
  if (!cv || !wrap) return;
  const gowes = !!(motorAktif().gowes || motorAktif().lari);          // lari juga olahraga Strava
  wrap.classList.toggle("strava", gowes);
  const ctx = cv.getContext("2d"), W = cv.width, H = cv.height;
  ctx.clearRect(0, 0, W, H);
  // Latar layar HP (dark Maps) vs layar Cyclocomputer (high-contrast LCD putih-abu)
  ctx.fillStyle = gowes ? "#f4f6f2" : "#141a24";
  ctx.fillRect(0, 0, W, H);

  if (gowes){
    // Header Cyclocomp Strava Live
    ctx.fillStyle = "#fc4c02";
    ctx.fillRect(0, 0, W, 28);
    ctx.fillStyle = "#141a26";
    ctx.font = "24px 'Jersey 10', system-ui, sans-serif";
    ctx.fillText("STRAVA LIVE", 7, 21);
  } else {
    // Bar navigasi Maps: tujuan stage
    ctx.fillStyle = "#1d683d";
    ctx.fillRect(0, 0, W, 28);
    ctx.fillStyle = "#fff";
    ctx.font = "24px 'Jersey 10', system-ui, sans-serif";
    ctx.fillText(L.kedai || "Coffeeshop", 7, 21);
  }

  // Area peta rute berkelok
  const yTop = 28, yBot = gowes ? H - 78 : H - 28;
  const rentangM = 280, mMulai = Math.max(0, S.m - 30);
  const mapX = (m) => W * 0.5 + (belokJalan(m) - belokJalan(S.m)) * 1.9;
  const mapY = (m) => yBot - ((m - mMulai) / rentangM) * (yBot - yTop);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, yTop, W, yBot - yTop); ctx.clip();
  // Grid peta
  ctx.strokeStyle = gowes ? "rgba(30,40,30,.08)" : "rgba(255,255,255,.06)";
  ctx.lineWidth = 1;
  for (let gx = 24; gx < W; gx += 30){ ctx.beginPath(); ctx.moveTo(gx, yTop); ctx.lineTo(gx, yBot); ctx.stroke(); }
  for (let gy = yTop + 24; gy < yBot; gy += 28){ ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }
  // Jalur utama
  ctx.beginPath();
  for (let i = 0; i <= 24; i++){
    const mm = mMulai + (i / 24) * rentangM;
    const px = mapX(mm), py = mapY(mm);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = gowes ? "#fc4c02" : "#4da6ff";
  ctx.lineWidth = gowes ? 4.5 : 6;
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.stroke();
  // Titik lampu merah APILL
  for (const l of LAMPU){
    if (l.m >= mMulai && l.m <= mMulai + rentangM){
      ctx.fillStyle = statusLampu(S.t, l.geser).nama === "merah" ? "#ff3b30" : "#34c759";
      ctx.beginPath(); ctx.arc(mapX(l.m), mapY(l.m), 4, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Mobil Ugal (titik strobo merah-biru)
  for (const k of S.kendaraan){
    if (k.ugal && k.m >= mMulai - 15 && k.m <= mMulai + rentangM){
      ctx.fillStyle = (Math.floor(performance.now() / 120) % 2) ? "#ff2d2d" : "#2d7bff";
      ctx.beginPath(); ctx.arc(mapX(k.m) + k.x * 1.8, mapY(k.m), 5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Terop hajatan & rel kereta api di mini-map
  if (typeof TEROP !== "undefined"){
    for (const tp of TEROP){
      if (tp.m >= mMulai && tp.m <= mMulai + rentangM){
        gambarIkon(ctx, "terop", mapX(tp.m), mapY(tp.m));
      }
    }
  }
  if (typeof KERETA !== "undefined"){
    for (const ka of KERETA){
      if (ka.m >= mMulai && ka.m <= mMulai + rentangM){
        gambarIkon(ctx, "kereta", mapX(ka.m), mapY(ka.m));
      }
    }
  }
  // Pin Coffeeshop Finish
  if (L.jarak >= mMulai && L.jarak <= mMulai + rentangM){
    gambarIkon(ctx, "kopi", mapX(L.jarak), mapY(L.jarak));
  }
  // Posisi Pemain (panah navigasi di HP / titik hitam di Cyclocomp)
  const pyP = mapY(S.m), pxP = mapX(S.m) + S.x * 1.5;
  ctx.fillStyle = gowes ? "#111" : "#ffc23d";
  ctx.beginPath(); ctx.arc(pxP, pyP, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();

  // Simbol cuaca kecil di pojok kanan atas peta (mengikuti tema pixel game)
  const wIdMap = (typeof waktuEfektif === "function" && L) ? waktuEfektif(L) : "siang";
  const malamMap = wIdMap === "malam";
  const ikonCuaca = cuacaAktif === "hujan" ? "hujan"
    : cuacaAktif === "salju" ? "salju"
    : cuacaAktif === "gerimis" ? (malamMap ? "berawanMalam" : "berawan")
    : (malamMap ? "malam" : "terang");
  if (KANVAS_IKON[ikonCuaca]){
    const bx = W - 31, by = yTop + 5, bs = 26;
    ctx.fillStyle = gowes ? "rgba(255,250,240,.92)" : "rgba(20,26,38,.86)";
    ctx.fillRect(bx, by, bs, bs);
    ctx.strokeStyle = gowes ? "#141a26" : "#4c5159";
    ctx.lineWidth = 2;
    ctx.strokeRect(bx + 1, by + 1, bs - 2, bs - 2);
    gambarIkon(ctx, ikonCuaca, bx + bs / 2, by + bs / 2, 20);
  }

  if (gowes){
    // Panel 4 kotak data Cyclocomputer (SPEED | DIST | ELEV | CADENCE)
    const yD = H - 78;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, yD, W, 78);
    ctx.strokeStyle = "#cfd5cc";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, yD); ctx.lineTo(W, yD);
    ctx.moveTo(0, yD + 39); ctx.lineTo(W, yD + 39);
    ctx.moveTo(W / 2, yD); ctx.lineTo(W / 2, H);
    ctx.stroke();
    const kmj = Math.max(0, Math.round(S.v * 3.6));
    const rpm = Math.round(S.v * 6.8);
    // Baris 1: KM/J & DIST
    ctx.fillStyle = "#555"; ctx.font = "17px 'Jersey 10', system-ui, sans-serif";
    ctx.fillText("SPEED", 6, yD + 14); ctx.fillText("DIST", W / 2 + 6, yD + 14);
    ctx.fillStyle = "#111"; ctx.font = "23px 'Jersey 10', system-ui, sans-serif";
    ctx.fillText(kmj + " km/j", 6, yD + 33);
    ctx.fillText((S.m / 1000).toFixed(2) + " km", W / 2 + 6, yD + 33);
    // Baris 2: ELEV & CAD
    ctx.fillStyle = "#555"; ctx.font = "17px 'Jersey 10', system-ui, sans-serif";
    ctx.fillText("ELEV", 6, yD + 53); ctx.fillText("CADENCE", W / 2 + 6, yD + 53);
    ctx.fillStyle = "#b5380a"; ctx.font = "23px 'Jersey 10', system-ui, sans-serif";
    ctx.fillText("+" + Math.round(S.elevGain || 0) + " m", 6, yD + 72);
    ctx.fillStyle = "#111";
    ctx.fillText(rpm + " RPM", W / 2 + 6, yD + 72);
  } else {
    // Footer HP Google Maps (ETA & sisa jarak)
    ctx.fillStyle = "#10151e";
    ctx.fillRect(0, H - 28, W, 28);
    ctx.fillStyle = "#6fdc7a";
    ctx.font = "24px 'Jersey 10', system-ui, sans-serif";
    const sisa = Math.max(0, Math.ceil(L.jarak - S.m));
    ctx.fillText(sisa + " m", 8, H - 8);
    ctx.textAlign = "right";
    ctx.fillStyle = "#cfd6e0";
    ctx.font = "24px 'Jersey 10', system-ui, sans-serif";
    ctx.fillText(Math.max(0, Math.ceil(S.waktu)) + " dtk", W - 8, H - 8);
    ctx.textAlign = "left";
  }
}

// ---------- layar muat: menu ditahan sampai langit dan aspal siap ----------
let _caraMainSudahTampil = false;
function bukaCaraMain(){
  const m = $("modalCaraMain"); if (!m) return;
  tutupModal(); tutupGayane();
  m.classList.remove("sembunyi");
  if ($("menu")) $("menu").classList.add("tertutup");
  const body = m.querySelector(".modalBody"); if (body) body.scrollTop = 0;
  if ($("mulaiCaraMain")) $("mulaiCaraMain").focus({preventScroll:true});
}
function tutupCaraMain(){
  const m = $("modalCaraMain"); if (!m || m.classList.contains("sembunyi")) return;
  m.classList.add("sembunyi");
  if ($("menu")) $("menu").classList.remove("tertutup");
  if ($("mulai")) $("mulai").focus({preventScroll:true});
}
function bukaTirai(){
  const t = $("muat"); if (!t || t.classList.contains("pudar")) return;
  gambar(performance.now()); t.classList.add("pudar"); setTimeout(() => t.remove(), 750);
  if (!_caraMainSudahTampil && !S.jalan && $("menu") && !$("menu").classList.contains("sembunyi")){
    _caraMainSudahTampil = true;
    bukaCaraMain();
  }
}
const bagianMuat = {aspal:0, langit:0, glb:0};                 // bobot mengikuti besar filenya
function catatMuat(nama, n){ bagianMuat[nama] = n; majuMuat(30 + 68*(bagianMuat.aspal*.1 + bagianMuat.langit*.15 + bagianMuat.glb*.75)); }
window.kemajuanGLB = n => catatMuat("glb", n);
siapAspal.then(() => catatMuat("aspal", 1)); siapLangit.then(() => catatMuat("langit", 1));
Promise.all([siapAspal, siapLangit, window.siapGLB || Promise.resolve()]).then(() => {
  if (!S.jalan){ baru(); panaskan(); }
  majuMuat(100); setTimeout(bukaTirai, Math.max(350, 1700 - performance.now()));   // sempat terlihat walau semuanya sudah ada di cache
});
setTimeout(bukaTirai, 9000);                                   // jaringan lambat: tetap lanjut

// ---------- alur ----------
let lalu = performance.now();
function putar(kini){
  const ms = kini - lalu, dt = Math.min(.05, Math.max(0, ms/1000)); lalu = kini;
  if (S.jalan && !S.jeda && !document.hidden){ aturMutu(ms); maju(dt); hud(); }
  else if (S.gagalMode && !document.hidden){ S.gagalT = (S.gagalT || 0) + dt; }
  if (typeof BGM !== "undefined") BGM.perbarui(S.jalan, S.jeda, S.kejarPolisi, S.boosting, S.fotoFinish);
  gambar(kini);
  requestAnimationFrame(putar);
}
function toggleJeda(paksa){
  if (!S || !S.jalan) return;
  S.jeda = typeof paksa === "boolean" ? paksa : !S.jeda;
  lepasSemua();
  const mp = $("modalPause");
  if (mp) mp.classList.toggle("sembunyi", !S.jeda);
  if (S.jeda) $("lanjutPause").focus({preventScroll:true});
  if (S.jeda){
    if (typeof SUARA !== "undefined" && SUARA.stopSirine) SUARA.stopSirine();
    const pct = Math.min(100, Math.round(S.m / L.jarak * 100));
    if ($("infoPause")) $("infoPause").textContent = `${namaStage(level)}: ${L.kedai} · ${pct}% (${Math.max(0, Math.ceil(L.jarak - S.m))} m lagi)`;
  } else {
    lalu = performance.now();
  }
}
let _sedangMulai = false, _timerMuatMotor = 0;
function mulai(dariSesi = null){
  if (_sedangMulai) return;
  if (!dariSesi && stageTerkunci(level)) return;      // stage terkunci tidak bisa dimulai lewat jalan mana pun
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch(e){}
  UCAPAN.muatDaftar();
  clearTimeout(_timerMuatMotor); _timerMuatMotor = 0;
  const targetId = (dariSesi && dariSesi.motor) ? dariSesi.motor : motorAktif().id;
  const mpTarget = MOTOR_PEMAIN.find(x => x.id === targetId) || motorAktif();
  const stage = modeEndless ? null : LEVEL[dariSesi ? dariSesi.level : level];
  const tunggu = [];
  if (perluGLBMotor(mpTarget) && !(window.MOTOR_PEMAIN_GLB && window.MOTOR_PEMAIN_GLB[mpTarget.id]) && window.muatSatuMotorPemain) tunggu.push(window.muatSatuMotorPemain(mpTarget.id));
  const btnM = $("mulai");
  if (window.siapkanGLB && !window.glbLengkap(stage)) tunggu.push(window.siapkanGLB(stage, n => { if (_sedangMulai && btnM) tulisIkon(btnM, "", `MEMUAT ${Math.round(n*100)}%`); }));
  if (tunggu.length){
    _sedangMulai = true;
    if (btnM){ btnM.disabled = true; tulisIkon(btnM, "", "MEMUAT MODEL..."); }
    Promise.race([Promise.all(tunggu), new Promise(r => setTimeout(r, 12000))]).then(() => {
      _sedangMulai = false;
      const terkunci = stageTerkunci(level);
      if (btnM){ btnM.disabled = terkunci; tulisIkon(btnM, terkunci ? "gembok" : "", terkunci ? "TERKUNCI" : (LEVEL[level] && LEVEL[level].special ? "NGE-LOSS TOL!" : "BERANGKAT!")); }
      mulaiSekarang(dariSesi);
    });
    return;
  }
  mulaiSekarang(dariSesi);
}
function mulaiSekarang(dariSesi = null){
  if (!dariSesi && stageTerkunci(level)) return;
  tutupCaraMain(); tutupModal(); tutupGayane();
  tulis("gts.nama", $("nama").value.trim());
  if (modeEndless){ if (S.jalan) tutupEndless(); totalJarakEndless = poinEndless = 0; }
  if (dariSesi){
    level = Math.max(0, Math.min(LEVEL.length - 1, dariSesi.level));
    tulis("gts.level", level);
    if (dariSesi.diff){ diffPilihan = dariSesi.diff; tulis("gts.diff", diffPilihan); }
    const idxM = MOTOR_PEMAIN.findIndex(x => x.id === dariSesi.motor);
    if (idxM >= 0){ motorPilihan = idxM; tulis("gts.motor", dariSesi.motor); }
  } else {
    hapusSesi();
  }
  baru(); S.jalan = true; S.jeda = false; lalu = performance.now(); lepasSemua();
  if ($("modalPause")) $("modalPause").classList.add("sembunyi");
  if (dariSesi){
    S.m = dariSesi.m; S.x = dariSesi.x || 0; S.waktu = Math.max(15, dariSesi.waktu);
    S.mood = Math.max(20, dariSesi.mood); S.outfit = Math.max(20, dariSesi.outfit);
    S.boost = dariSesi.boost ?? 50; S.nyelip = dariSesi.nyelip || 0;
    S.poinNyelip = dariSesi.poinNyelip ?? S.nyelip * 20; S.komboMaks = dariSesi.komboMaks || 0;   // simpanan lama belum punya poin kombo
    S.wheeliePoin = dariSesi.wheeliePoin || 0; S.bonusKhas = dariSesi.bonusKhas || 0;
    S.elevGain = dariSesi.elevGain || 0; S.t = dariSesi.t || 0;
    S.barisBerikut = Math.max(S.barisBerikut, S.m + 35); S.rintBerikut = Math.max(S.rintBerikut, S.m + 55);
    S.blokCuaca = Math.floor(S.m / 800); S.mElevLalu = tinggi(S.m);   // cuaca tersimpan dipertahankan, elevasi tidak dihitung dobel
    S.ugalBerikut = Math.max(85, S.m + 110);
    if (dariSesi.cuaca && dariSesi.cuaca !== cuacaAktif && typeof terapkanCuacaDinamis === "function") terapkanCuacaDinamis(dariSesi.cuaca, S.m + 40);
  }
  const qM = +new URLSearchParams(location.search).get("m");
  if (!dariSesi && qM > 0 && qM < L.jarak) S.m = qM;
  panaskan(); lalu = performance.now();
  if (typeof SUARA !== "undefined") SUARA.mulaiMesin(motorAktif().id);
  if (typeof BGM !== "undefined"){ BGM.jalankan(); BGM.perbarui(true, false, false, false); }
  UCAPAN.siapkan();
  if (typeof ANALITIK !== "undefined") ANALITIK.catat("mulai", {
    nama: baca("gts.nama", ""),
    stage: `${namaStage(level)}: ${L.kedai}`,
    kendaraan: motorAktif().nama,
    diff: diffAktif().nama
  });
  $("menu").classList.add("sembunyi"); $("hasil").classList.add("sembunyi"); $("hud").classList.remove("sembunyi");
  document.activeElement.blur();
  if (matchMedia("(pointer: coarse)").matches || innerWidth < 760){ if ($("aksiHP")) $("aksiHP").classList.remove("sembunyi"); }
  terapkanLayoutKontrolHP();
  pesan(dariSesi ? `Lanjut dari ${Math.round(S.m)} m, Gas!` : "Budal, " + (baca("gts.nama","") || "Rek") + "!"); hud();
}
function pilih(i){
  pilihan = i; tulis("gts.tokoh", i); gantiPemain();
  [0,1].forEach(n => $("p"+n).setAttribute("aria-pressed", n === i));
}
function renderRoutePins(){
  const box = $("routePins"); if (!box || !L) return;
  box.innerHTML = "";
  const pins = [];
  (L.elevasi || []).forEach(e => pins.push([((e.dari + e.sampai) / 2) / L.jarak * 100, "jembatan", "Flyover / Jembatan"]));
  (L.kereta || []).forEach(m => pins.push([m / L.jarak * 100, "kereta", "Perlintasan KA"]));
  (L.terop || []).forEach(tp => pins.push([tp.m / L.jarak * 100, "terop", "Terop Hajatan"]));
  pins.forEach(([p, ico, tit]) => {
    if (p <= 4 || p >= 96) return;
    const s = document.createElement("span");
    s.className = "rPin"; s.style.left = p.toFixed(1) + "%"; s.innerHTML = ikon(ico); s.title = tit;
    box.appendChild(s);
  });
}
function tampilMenu(){
  const l = LEVEL[level], terkunci = stageTerkunci(level);
  const bintangLv = (typeof bacaBintang === "function" ? bacaBintang()[level] : 0) || 0;
  const tagStage = `${namaStage(level)} · ${labelSuasana()}`;
  $("infoLevel").innerHTML = `<span class="nomor">${tagStage}</span><b>${l.kedai}</b>`
    + (terkunci ? `Selesaikan Stage ${level} dulu untuk membuka` : l.rute) + (bintangLv > 0 ? `<br>${bintangIkon(bintangLv)}` : "") + `<span id="rekorMenu"></span>`;
  $("lvKurang").disabled = false; $("lvTambah").disabled = false;
  $("mulai").disabled = terkunci;
  tulisIkon($("mulai"), terkunci ? "gembok" : "", terkunci ? "TERKUNCI" : (l.special ? "NGE-LOSS TOL!" : "BERANGKAT!"));
  const sesi = typeof bacaSesi === "function" ? bacaSesi() : null;
  if ($("lanjutSesi")){
    if (sesi){
      const ls = LEVEL[sesi.level], pct = Math.min(99, Math.round(sesi.m / ls.jarak * 100));
      tulisIkon($("lanjutSesi"), "lanjut", `Lanjut ke ${ls.kedai} (${pct}%)`);
      $("lanjutSesi").classList.remove("sembunyi");
    } else {
      $("lanjutSesi").classList.add("sembunyi");
    }
  }
  tulisIkon($("poin"), "bintang", (+baca("gts.poin",0) || 0) + " Poin");
  tulisIkon($("modeEndless"), "endless", "Endless " + (modeEndless ? "nyala" : "mati"));
  renderMotor();
  renderSuasana();
  renderGarasi();
}
function renderRekor(){                                          // rekor sesuai stage, tingkat kesulitan, dan mode Endless
  const el = $("rekorMenu"); if (!el) return;
  const r = !modeEndless && rekorStage(diffPilihan, level), jauh = modeEndless ? rekorEndless(diffPilihan) : 0;
  const mp = r && MOTOR_PEMAIN.find(m => m.id === r.motor);
  el.textContent = r ? `Rekor ${angka(r.poin)}${teksKombo(r.kombo)}${mp ? " · " + mp.nama : ""}` : jauh ? `Rekor Endless ${angka(jauh)} m` : "";
}
function buatTombolItem(kategori, item, aktif, onClick){
  const b = document.createElement("button");
  b.type = "button";
  b.className = "tokoItem" + (aktif ? " aktif" : "");
  b.setAttribute("aria-pressed", String(!!aktif));
  const thumb = document.createElement("span");
  thumb.className = "tokoThumb";
  thumb.setAttribute("aria-hidden", "true");
  if (typeof PREVIEW_GAYANE !== "undefined") thumb.innerHTML = PREVIEW_GAYANE.gambar(kategori, item);
  const meta = document.createElement("span");
  meta.className = "tokoMeta";
  const nm = document.createElement("span");
  nm.className = "tokoNama";
  nm.textContent = item.nama;
  meta.appendChild(nm);
  const ket = typeof PREVIEW_GAYANE !== "undefined" ? PREVIEW_GAYANE.sub(kategori, item) : (item.ket || "");
  if (ket){
    const sub = document.createElement("span");
    sub.className = "tokoSub";
    sub.textContent = ket;
    meta.appendChild(sub);
  }
  b.append(thumb, meta);
  if (aktif){
    const tag = document.createElement("span");
    tag.className = "tokoBadge";
    tag.textContent = "DIPAKAI";
    b.appendChild(tag);
  }
  b.onclick = onClick;
  return b;
}
function renderGayaBoost(){                                      // isi tab mengikuti kendaraan: motor, gowes, atau lari
  const w = $("tokoGaya"); if (!w) return;
  const kelas = kelasGaya(motorAktif()), aktif = gayaPilihan[kelas];
  $("judulGaya").textContent = "Gaya saat boost: " + (kelas === "motor" ? "motor" : kelas === "gowes" ? "sepeda" : "lari");
  $("ketGaya").textContent = GAYA_BOOST[kelas].find(g => g.id === aktif).ket;
  w.innerHTML = "";
  GAYA_BOOST[kelas].forEach(g => {
    w.appendChild(buatTombolItem("gaya", g, g.id === aktif, () => { pilihGayaBoost(kelas, g.id); renderGayaBoost(); }));
  });
}
function renderGarasi(){
  const buatBaris = (wadahId, kategori, list, aktifId, kunci, setFn) => {
    const wadah = $(wadahId); if (!wadah) return;
    wadah.innerHTML = "";
    list.forEach(item => {
      wadah.appendChild(buatTombolItem(kategori, item, item.id === aktifId, () => {
        setFn(item.id); tulis(kunci, item.id); gantiPemain(); renderGarasi();
      }));
    });
  };
  const presetWadah = $("tokoPreset");
  if (presetWadah && typeof PRESET_GAYA !== "undefined"){
    presetWadah.innerHTML = "";
    PRESET_GAYA.forEach(p => {
      const aktif = outfitAktif === p.outfit && celanaAktif === p.celana && tasAktif === p.tas && helmAktif === p.helm;
      presetWadah.appendChild(buatTombolItem("preset", p, aktif, () => {
        outfitAktif = p.outfit; celanaAktif = p.celana; tasAktif = p.tas; helmAktif = p.helm;
        tulis("gts.outfit", outfitAktif); tulis("gts.celana", celanaAktif);
        tulis("gts.tas", tasAktif); tulis("gts.helm", helmAktif);
        gantiPemain(); renderGarasi();
      }));
    });
  }
  buatBaris("tokoOutfit", "outfit", OUTFIT_LIST, outfitAktif, "gts.outfit", v => outfitAktif = v);
  buatBaris("tokoCelana", "celana", CELANA_LIST, celanaAktif, "gts.celana", v => celanaAktif = v);
  buatBaris("tokoTas",    "tas",    TAS_LIST,    tasAktif,    "gts.tas",    v => tasAktif = v);
  buatBaris("tokoHelm",   "helm",   HELM_LIST.filter(h => h.grup !== "topi"), helmAktif, "gts.helm", v => helmAktif = v);
  buatBaris("tokoTopi",   "topi",   HELM_LIST.filter(h => h.grup === "topi"), helmAktif, "gts.helm", v => helmAktif = v);
  buatBaris("tokoCat",    "cat",    CAT_LIST,    catAktif,    "gts.cat",    v => catAktif = v);
  renderKlakson();
}
function renderKlakson(){
  const w = $("tokoKlakson"); if (!w || typeof KLAKSON_LIST === "undefined") return;
  const info = KLAKSON_LIST.find(k => k.id === klaksonAktif) || KLAKSON_LIST[0];
  klaksonAktif = info.id;
  if ($("ketKlakson")) $("ketKlakson").textContent = info.ket;
  w.innerHTML = "";
  KLAKSON_LIST.forEach(k => {
    w.appendChild(buatTombolItem("klakson", k, k.id === klaksonAktif, () => {
      klaksonAktif = k.id;
      tulis("gts.klakson", k.id);
      renderKlakson();
      if (typeof SUARA !== "undefined" && SUARA.klaksonPilihan) SUARA.klaksonPilihan(k.id, motorAktif());
    }));
  });
}
if ($("tesKlaksonBtn")) $("tesKlaksonBtn").onclick = () => {
  if (typeof SUARA !== "undefined" && SUARA.klaksonPilihan) SUARA.klaksonPilihan(klaksonAktif, motorAktif());
};
function labelSuasana(){                                        // tingkat kesulitan & waktu yang akan dimainkan
  const w = WAKTU_LIST.find(x => x.id === waktuPilihan) || WAKTU_LIST[0], nama = w.id === "auto" ? (LEVEL[level].waktuStage || "siang") : w.nama;
  return `${diffAktif().nama} · ${nama.charAt(0).toUpperCase() + nama.slice(1)}`;
}
function renderSuasana(){
  const w = WAKTU_LIST.find(x => x.id === waktuPilihan) || WAKTU_LIST[0];
  const df = diffAktif();
  const wLabel = w.id === "auto" ? `Auto (${(LEVEL[level].waktuStage || "siang").toUpperCase()})` : w.nama;
  if ($("infoWaktu")) $("infoWaktu").textContent = wLabel;
  if ($("infoDiff")) $("infoDiff").textContent = df.ket;
  const nomor = document.querySelector("#infoLevel .nomor");
  if (nomor) nomor.textContent = `${namaStage(level)} · ${labelSuasana()}`;
  renderRekor();
  DIFF_LIST.forEach(d => {
    const b = $("df_" + d.id);
    if (b) b.setAttribute("aria-pressed", d.id === df.id);
  });
}
function pilihDiff(id){
  diffPilihan = id; tulis("gts.diff", id); baru(); renderSuasana();
}
DIFF_LIST.forEach(d => { const b = $("df_" + d.id); if (b) b.onclick = () => pilihDiff(d.id); });
function gantiWaktu(d){
  const idx = Math.max(0, WAKTU_LIST.findIndex(x => x.id === waktuPilihan));
  waktuPilihan = WAKTU_LIST[(idx + d + WAKTU_LIST.length) % WAKTU_LIST.length].id;
  tulis("gts.waktu", waktuPilihan); baru(); renderSuasana();
}
if ($("wkKurang")) $("wkKurang").onclick = () => gantiWaktu(-1);
if ($("wkTambah")) $("wkTambah").onclick = () => gantiWaktu(1);
function renderMotor(){
  const mp = motorAktif();
  renderGayaBoost();
  if ($("infoMotor")) $("infoMotor").textContent = mp.nama;
  const kmj = Math.round(mp.topSpeed * 3.6);
  if ($("cekSoundMenu")) tulisIkon($("cekSoundMenu"), mp.lari ? "lari" : "geber", mp.lari ? "Tes lari" : "Geber");
  const suaraNama = (typeof PROFIL_SUARA !== "undefined" && PROFIL_SUARA[mp.id]) ? PROFIL_SUARA[mp.id].nama : "Mesin Standar";
  if ($("ringkasMotor")){
    const butuhGLB = perluGLBMotor(mp) && !(window.MOTOR_PEMAIN_GLB && window.MOTOR_PEMAIN_GLB[mp.id]);
    const stGLB = window.statusMotorGLB && window.statusMotorGLB[mp.id];
    if (butuhGLB && stGLB === "gagal"){
      $("ringkasMotor").textContent = "Gagal memuat model · ketuk ulang";
      $("ringkasMotor").style.cursor = "pointer";
      $("ringkasMotor").onclick = () => { $("ringkasMotor").onclick = null; gantiPemain(); renderMotor(); };
    } else if (butuhGLB){
      $("ringkasMotor").textContent = "Memuat model 3D...";
      $("ringkasMotor").style.cursor = "";
      $("ringkasMotor").onclick = null;
    } else {
      $("ringkasMotor").textContent = `${kmj} km/j · Handling ${mp.bar[3]}%`;
      $("ringkasMotor").style.cursor = "";
      $("ringkasMotor").onclick = null;
    }
    const bm = $("cekSoundMenu");
    if (bm) bm.onclick = () => { if (typeof SUARA !== "undefined") SUARA.geber(mp.id); };
  }
  const box = $("spekMotor"); if (!box) return;
  const label = [["Top speed", mp.bar[0], kmj + " km/j"], ["Akselerasi", mp.bar[1], mp.bar[1] + "%"], ["Pengereman", mp.bar[2], mp.bar[2] + "%"], ["Handling", mp.bar[3], mp.bar[3] + "%"]];
  box.innerHTML = `<div class="spekKet">${mp.ket}</div>` + label.map(([n, pct, val]) =>
    `<div class="spekBar"><span>${n}</span><i><b style="width:${pct}%"></b></i><em>${val}</em></div>`
  ).join("") + `<div class="spekKaki"><span>${suaraNama}</span><button id="cekSound" type="button" class="miniAct kecil">${mp.lari ? ikon("lari") + "Tes lari" : ikon("geber") + "Geber"}</button></div>`;
  const btn = $("cekSound");
  if (btn) btn.onclick = () => { if (typeof SUARA !== "undefined") SUARA.geber(mp.id); };
  const daftarMotor = $("tokoMotor");
  if (daftarMotor){
    daftarMotor.innerHTML = "";
    MOTOR_PEMAIN.forEach((m, idx) => {
      daftarMotor.appendChild(buatTombolItem("motor", m, idx === motorPilihan, () => {
        const delta = idx - motorPilihan;
        if (delta !== 0) gantiMotor(delta);
      }));
    });
  }
}
function gantiMotor(delta){
  motorPilihan = (motorPilihan + delta + MOTOR_PEMAIN.length) % MOTOR_PEMAIN.length;
  const mp = motorAktif(), id = mp.id;
  tulis("gts.motor", id);
  clearTimeout(_timerMuatMotor); _timerMuatMotor = 0;
  if (!perluGLBMotor(mp) || (window.MOTOR_PEMAIN_GLB && window.MOTOR_PEMAIN_GLB[id])){
    gantiPemain();
  } else {
    // Debounce singkat agar klik cepat melewati beberapa motor tidak menumpuk antrean unduhan GLB
    _timerMuatMotor = setTimeout(() => { _timerMuatMotor = 0; gantiPemain(); }, 220);
  }
  renderMotor();
  if (typeof SUARA !== "undefined") { SUARA.setMotor(id); SUARA.geber(id); }
}
if ($("mtKurang")) $("mtKurang").onclick = () => gantiMotor(-1);
if ($("mtTambah")) $("mtTambah").onclick = () => gantiMotor(1);
if ($("modeEndless")) $("modeEndless").onclick = () => {
  modeEndless = !modeEndless;
  $("modeEndless").setAttribute("aria-pressed", modeEndless);
  tampilMenu();
};
const _povPos = new THREE.Vector3(), _mata = {y:0, z:0, tunduk:0, bahu:.23};
// Letak mata POV per kendaraan: mundur secukupnya sampai kedua kepalan masuk layar, lalu menunduk agar kepalan ada di sepertiga bawah
function mataPOV(p){
  if (p.lari){                                                         // lari: mata setinggi kepala, kepalan mengayun masuk layar
    const n = pemain.userData.rig.keadaan.ninja;
    _mata.y = 1.5 - n*.2; _mata.z = -.06 - n*.2; _mata.tunduk = .1; _mata.bahu = camera.aspect < 1 ? .16 : .2; return _mata;
  }
  const tegak = camera.aspect < 1, th = Math.tan((tegak ? 84 : 72)*Math.PI/360), [x, y, z] = p.handR;
  const naik = tegak ? .42 : .32, dalam = (x + (tegak ? .062 : .05))/(th*camera.aspect);                 // kedalaman agar kepalan tidak terpotong samping
  const mundur = Math.max(.52, Math.min(1.04, dalam - naik*.12));
  _mata.y = y + naik; _mata.z = z + mundur; _mata.bahu = tegak ? .15 : .23;   // layar sempit: lengan masuk dari bawah, bukan dari samping
  _mata.tunduk = Math.max(.03, Math.min(.2, Math.tan(Math.atan(naik/mundur) - Math.atan((tegak ? .5 : .66)*th))));
  return _mata;
}
function setVisibilitasRigPOV(rig, pov){
  if (!rig) return;
  // POV: hanya kedua lengan yang tampak; badan dan kepala disembunyikan karena kamera ada di posisi mata
  if (rig.pov === pov) return;
  rig.pov = pov;
  const lengan = new Set(rig.sisi.flatMap(x => Object.values(x.lengan)));
  rig.orang.children.forEach(o => { o.visible = !o.userData.sembunyi && (!pov || lengan.has(o)); });
}
function syncTombolKamera(){
  const pov = modeKamera === "pov";
  const bHud = $("camBtn");
  if (bHud){
    tulisIkon(bHud, pov ? "pov" : "kamera", pov ? "POV" : "3P");
    bHud.setAttribute("aria-pressed", pov);
  }
  const bSet = $("modeKamera");
  if (bSet){
    tulisIkon(bSet, pov ? "pov" : "kamera", pov ? "POV stang" : "Dari belakang");
    bSet.setAttribute("aria-pressed", pov);
  }
}
function toggleKamera(paksa){
  modeKamera = paksa || (modeKamera === "pov" ? "3p" : "pov");
  tulis("gts.kamera", modeKamera);
  syncTombolKamera();
  if (S && S.jalan && !S.jeda && typeof pesan === "function"){
    modeKamera === "pov" ? pesan("Kamera POV stang", "pov") : pesan("Kamera belakang", "kamera");
  }
}
if ($("camBtn")) $("camBtn").onclick = () => toggleKamera();
if ($("modeKamera")) $("modeKamera").onclick = () => toggleKamera();
syncTombolKamera();
function syncTombolBgm(){
  const b = $("modeBgm"); if (!b || typeof BGM === "undefined") return;
  tulisIkon(b, BGM.nyala ? "musik" : "bisu", BGM.nyala ? "Musik BGM: Nyala" : "Musik BGM: Mati");
  b.setAttribute("aria-pressed", BGM.nyala);
}
if ($("modeBgm")) $("modeBgm").onclick = () => { if (typeof BGM !== "undefined"){ BGM.toggle(); syncTombolBgm(); } };
syncTombolBgm();

// ---------- PWA Fullscreen (Service Worker + Install Prompt) ----------
(function initPWA(){
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")){
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
  const standalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
  if (standalone) return;
  const sec = $("pwaSec"), btn = $("btnInstallPwa"), iosInfo = $("infoPwaIos");
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  if (isIOS && sec && iosInfo){
    sec.classList.remove("sembunyi");
    iosInfo.classList.remove("sembunyi");
  }
  let deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    deferredPrompt = e;
    if (sec) sec.classList.remove("sembunyi");
    if (btn) btn.classList.remove("sembunyi");
  });
  if (btn) btn.onclick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try { await deferredPrompt.userChoice; } catch(_){}
    deferredPrompt = null;
    btn.classList.add("sembunyi");
    if (sec && (!iosInfo || iosInfo.classList.contains("sembunyi"))) sec.classList.add("sembunyi");
  };
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    if (sec) sec.classList.add("sembunyi");
  });
})();

function syncTombolGrafis(){
  ["pixel","normal","ringan"].forEach(m => $("gf_" + m).setAttribute("aria-pressed", m === modeGrafis));
  $("gf_pixel").disabled = !PIXEL_BISA;
  $("infoGrafis").textContent = !PIXEL_BISA ? "Gaya pixel tidak didukung browser ini." :
    { pixel:"Gambar pixel dengan garis tepi, tampilan utama game ini.", normal:"Grafis 3D halus seperti versi sebelumnya.", ringan:"3D tanpa bayangan, untuk HP yang tersendat." }[modeGrafis];
}
["pixel","normal","ringan"].forEach(m => $("gf_" + m).onclick = () => { terapkanGrafis(m); syncTombolGrafis(); });
syncTombolGrafis();
if ($("pauseBtn")) $("pauseBtn").onclick = () => toggleJeda(true);
if ($("lanjutPause")) $("lanjutPause").onclick = () => toggleJeda(false);
if ($("kontrolPause")) $("kontrolPause").onclick = () => bukaTabModal("Kontrol", true);
if ($("ulangiPause")) $("ulangiPause").onclick = () => { toggleJeda(false); mulai(); };
if ($("menuPause")) $("menuPause").onclick = () => {
  tutupEndless();
  S.jalan = false; S.jeda = false; lepasSemua();
  if ($("modalPause")) $("modalPause").classList.add("sembunyi");
  ["aksiHP","hud"].forEach(i => { if ($(i)) $(i).classList.add("sembunyi"); });
  baru(); tampilMenu(); $("menu").classList.remove("sembunyi");
};
if ($("muteBtn")) $("muteBtn").onclick = () => {
  const bisu = typeof SUARA !== "undefined" ? SUARA.toggle() : true;
  syncTombolSuara(bisu);
};
function syncTombolSuara(bisu){
  tulisIkon($("muteBtn"), bisu ? "bisu" : "suara", "");
  $("muteBtn").setAttribute("aria-label", bisu ? "Nyalakan suara" : "Matikan suara");
}
syncTombolSuara(typeof SUARA !== "undefined" && !!SUARA.bisu);
let _timerModelStage = 0;
function gantiLevel(n){
  level = (n + LEVEL.length) % LEVEL.length;
  if (!stageTerkunci(level)){
    tulis("gts.level", level);
    try { baru(); } catch(e){ console.warn("[Stage] fallback preview:", e); }
    clearTimeout(_timerModelStage);                             // model stage pilihan diambil selagi pemain masih di menu
    if (window.siapkanGLB) _timerModelStage = setTimeout(() => window.siapkanGLB(LEVEL[level]), 450);
  }
  tampilMenu();
}
[0,1].forEach(i => $("p"+i).onclick = () => pilih(i));
$("nama").value = baca("gts.nama", "");
$("nama").addEventListener("input", e => tulis("gts.nama", e.target.value));
$("nama").addEventListener("keydown", e => { if (e.key === "Enter") e.target.blur(); });
$("lvKurang").onclick = () => gantiLevel(level-1);
$("lvTambah").onclick = () => gantiLevel(level+1);
$("mulai").onclick = () => mulai(null);
if ($("lanjutSesi")) $("lanjutSesi").onclick = () => { const s = bacaSesi(); if (s) mulai(s); };
if ($("btnEksporSave")) $("btnEksporSave").onclick = () => {
  const kode = eksporSave();
  if (navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(kode).then(() => { tulisIkon($("statusSave"), "centang", " Kode save tersalin. Simpan di catatan atau WA untuk pindah HP."); })
      .catch(() => { prompt("Salin kode save ini:", kode); });
  } else { prompt("Salin kode save ini:", kode); }
};
if ($("btnImporSave")) $("btnImporSave").onclick = () => {
  const kode = prompt("Tempel Kode Save kamu di sini:");
  if (!kode) return;
  try { imporSave(kode); } catch(e){ tulisIkon($("statusSave"), "silang", " Kode save tidak valid. Salin ulang dari HP lama."); }
};
$("lagi").onclick = () => mulai(null);
$("keMenu").onclick = () => { baru(); tampilMenu(); $("hasil").classList.add("sembunyi"); $("menu").classList.remove("sembunyi"); };
if ($("stLanjut")) $("stLanjut").onclick = () => { level = Math.min(LEVEL.length - 1, level + 1); tulis("gts.level", level); mulai(null); };
if ($("stSimpan")) $("stSimpan").onclick = unduhKartuFoto;
if ($("stLagi"))   $("stLagi").onclick   = () => mulai(null);
if ($("stMenu"))   $("stMenu").onclick   = () => { baru(); tampilMenu(); $("hasil").classList.add("sembunyi"); $("menu").classList.remove("sembunyi"); };
// Layar Showroom 360° "Gayane" (Kendaraan + Outfit + Mode Foto 9 Pose) & Pop-up Pengaturan / Kontrol
let modeGayane = false, modeFotoGayane = false, gayaneSpin = true, gayaneDrag = false, gayaneSudut = 0.55, gayaneKini = 0, gayaneDragX = 0, fotoZoom = 1.0;
const GAYANE_TABS = ["kendaraan","klakson","gaya","preset","atasan","celana","tas","helm","topi","cat"];
let gayaneTabAktif = "kendaraan";
const POSE_FOTO_LIST = [
  { id:"santai",  nama:"Santai Kalcer" },
  { id:"jongkok", nama:"Jongkok Skena" },
  { id:"wibu",    nama:"Pose Chuuni" },
  { id:"ninja",   nama:"Lari Ninja" },
  { id:"idol",    nama:"Idol Cute" },
  { id:"tpose",   nama:"T-Pose Meme" },
  { id:"dab",     nama:"Dab Flexing" },
  { id:"joget",   nama:"Joget Dangdut" },
  { id:"tilang",  nama:"Pasrah Ditilang" }
];
let poseFotoAktif = "santai";

function renderPoseFoto(){
  const w = $("fotoPoses"); if (!w) return;
  w.innerHTML = "";
  POSE_FOTO_LIST.forEach(p => {
    const b = document.createElement("button");
    b.textContent = p.nama;
    b.classList.toggle("aktif", p.id === poseFotoAktif);
    b.onclick = () => { poseFotoAktif = p.id; renderPoseFoto(); };
    w.appendChild(b);
  });
}
function setModeFotoGayane(aktif){
  modeFotoGayane = !!aktif;
  const el = $("layarGayane");
  if (el) el.classList.toggle("fotoAktif", modeFotoGayane);
  const bf = $("toggleFotoGayane");
  if (bf){
    bf.setAttribute("aria-pressed", modeFotoGayane);
    tulisIkon(bf, modeFotoGayane ? "garasi" : "foto", modeFotoGayane ? "Ubah Gaya" : "Mode Foto");
  }
  if (modeFotoGayane){
    // Hadapkan kamera ke serong depan tokoh + kendaraan dan hentikan putar otomatis agar mudah ambil foto
    gayaneSudut = 0.28;
    gayaneSpin = false;
    fotoZoom = 1.0;
    if ($("togglePutarGayane")){
      $("togglePutarGayane").setAttribute("aria-pressed", false);
      $("togglePutarGayane").textContent = "Diam";
    }
    renderPoseFoto();
  }
}
function jepretFotoGayane(){
  const fl = $("fotoFlash");
  if (fl){ fl.classList.add("nyala"); setTimeout(() => fl.classList.remove("nyala"), 60); }
  if (typeof bunyi === "function") bunyi(880, 0.08, "triangle", 0.07);
  const tegak = innerHeight > innerWidth;
  const W = tegak ? 900 : 1440, H = tegak ? 1600 : 810;
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d");
  try {
    gambar(performance.now());
    renderer.render(scene, camera);
    const src = renderer.domElement, sw = src.width, sh = src.height;
    const sc = Math.max(W / sw, H / sh), dw = sw * sc, dh = sh * sc;
    ctx.imageSmoothingEnabled = modeGrafis !== "pixel";
    ctx.drawImage(src, (W - dw) / 2, (H - dh) / 2, dw, dh);
  } catch(e){ ctx.fillStyle = "#1c2430"; ctx.fillRect(0, 0, W, H); }
  // Watermark estetik Grand Theft Sidoarjo di sudut bawah
  const gr = ctx.createLinearGradient(0, H - 220, 0, H);
  gr.addColorStop(0, "rgba(20,17,16,0)"); gr.addColorStop(1, "rgba(20,17,16,0.72)");
  ctx.fillStyle = gr; ctx.fillRect(0, H - 220, W, 220);
  ctx.save();
  ctx.fillStyle = "#f2c224"; ctx.shadowColor = "rgba(0,0,0,0.85)"; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
  ctx.font = `bold ${tegak ? 44 : 40}px 'Jersey 10', system-ui, sans-serif`;
  ctx.fillText("GRAND THEFT SIDOARJO", 32, H - 68);
  const poseNama = (POSE_FOTO_LIST.find(x => x.id === poseFotoAktif) || POSE_FOTO_LIST[0]).nama;
  const namaPemain = (baca("gts.nama", "") || (pilihan === 1 ? "Pemudi Darjo" : "Pemuda Darjo"));
  ctx.fillStyle = "#fff8e8";
  ctx.font = `${tegak ? 28 : 26}px 'Jersey 10', system-ui, sans-serif`;
  ctx.fillText(`${namaPemain} · ${motorAktif().nama} · ${poseNama}`, 32, H - 30);
  ctx.restore();
  const namaFile = `gts-foto-${poseFotoAktif}-${Date.now()}.png`;
  if (cv.toBlob){
    cv.toBlob(blob => {
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = namaFile; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }, "image/png");
  } else {
    const a = document.createElement("a");
    a.href = cv.toDataURL("image/png"); a.download = namaFile; a.click();
  }
}

function pilihTabGayane(tab){
  gayaneTabAktif = GAYANE_TABS.includes(tab) ? tab : "kendaraan";
  GAYANE_TABS.forEach(t => {
    const bt = $("gtab_" + t), pn = $("gpan_" + t);
    if (bt) bt.setAttribute("aria-selected", t === gayaneTabAktif);
    if (pn) pn.classList.toggle("sembunyi", t !== gayaneTabAktif);
  });
  const body = document.querySelector("#layarGayane .gayaneBody");
  if (body) body.scrollTop = 0;
}
function bukaGayane(tab){
  tutupModal();
  const el = $("layarGayane"); if (!el) return;
  modeGayane = true;
  setModeFotoGayane(false);
  gayaneSpin = true;
  if ($("togglePutarGayane")){
    $("togglePutarGayane").setAttribute("aria-pressed", true);
    $("togglePutarGayane").textContent = "Putar 360°";
  }
  gayaneKini = performance.now();
  el.classList.remove("sembunyi");
  $("menu").classList.add("tertutup");
  renderMotor();
  renderGarasi();
  pilihTabGayane(tab || gayaneTabAktif);
}
function tutupGayane(){
  const el = $("layarGayane"); if (!el || !modeGayane) return;
  modeGayane = false;
  setModeFotoGayane(false);
  gayaneDrag = false;
  el.classList.add("sembunyi");
  $("menu").classList.remove("tertutup");
  if ($("bukaGayane")) $("bukaGayane").focus({preventScroll:true});
}
if ($("bukaGayane")) $("bukaGayane").onclick = () => bukaGayane();
if ($("tutupGayane")) $("tutupGayane").onclick = tutupGayane;
if ($("toggleFotoGayane")) $("toggleFotoGayane").onclick = () => setModeFotoGayane(!modeFotoGayane);
if ($("fotoZoomIn"))  $("fotoZoomIn").onclick  = () => { fotoZoom = Math.max(0.68, +(fotoZoom - 0.14).toFixed(2)); };
if ($("fotoZoomOut")) $("fotoZoomOut").onclick = () => { fotoZoom = Math.min(1.55, +(fotoZoom + 0.14).toFixed(2)); };
if ($("fotoGantiGender")) $("fotoGantiGender").onclick = () => pilih(pilihan === 0 ? 1 : 0);
if ($("btnJepretFoto")) $("btnJepretFoto").onclick = jepretFotoGayane;
if ($("togglePutarGayane")) $("togglePutarGayane").onclick = () => {
  gayaneSpin = !gayaneSpin;
  $("togglePutarGayane").setAttribute("aria-pressed", gayaneSpin);
  $("togglePutarGayane").textContent = gayaneSpin ? "Putar 360°" : "Diam";
};
GAYANE_TABS.forEach(t => { if ($("gtab_" + t)) $("gtab_" + t).onclick = () => pilihTabGayane(t); });
const _gStage = $("gayaneStage");
if (_gStage){
  _gStage.addEventListener("pointerdown", e => {
    gayaneDrag = true; gayaneDragX = e.clientX;
    if (_gStage.setPointerCapture) try { _gStage.setPointerCapture(e.pointerId); } catch(_){}
  });
  _gStage.addEventListener("pointermove", e => {
    if (!gayaneDrag) return;
    const dx = e.clientX - gayaneDragX; gayaneDragX = e.clientX;
    gayaneSudut = (gayaneSudut - dx * 0.012 + Math.PI * 2) % (Math.PI * 2);
  });
  const endDrag = () => { gayaneDrag = false; };
  _gStage.addEventListener("pointerup", endDrag);
  _gStage.addEventListener("pointercancel", endDrag);
}

let modalDariPause = false;
function syncPengaturanKontrol(){
  KONTROL_HP_LIST.forEach(m => { const b = $("kh_" + m); if (b) b.setAttribute("aria-pressed", m === kontrolHP); });
  if ($("infoKontrolHP")) $("infoKontrolHP").textContent = {
    zona: "Tahan sisi kiri/kanan layar untuk belok, tengah untuk rem. Layar bersih tanpa tombol arah.",
    joystick: "Thumbstick virtual di pojok bawah — geser halus kiri/kanan untuk belok, tarik ke bawah untuk rem.",
    panah: "Tombol panah ◀ ▶ terpisah dan tombol REM khusus merah di samping tombol aksi."
  }[kontrolHP];

  if ($("secKidal")) $("secKidal").classList.toggle("sembunyi", kontrolHP === "zona");
  if ($("modeKidal")){
    $("modeKidal").setAttribute("aria-pressed", kontrolKidal);
    tulisIkon($("modeKidal"), "kontrol", kontrolKidal ? "Mode Kidal (Aksi kiri, Kemudi kanan)" : "Normal (Kemudi kiri, Aksi kanan)");
  }

  KONTROL_PC_LIST.forEach(m => { const b = $("kp_" + m); if (b) b.setAttribute("aria-pressed", m === kontrolPC); });
  if ($("infoKontrolPC")) $("infoKontrolPC").textContent = {
    standar: "Bawaan: panah atau WASD untuk gerak, Spasi klakson, G geber, Shift standing.",
    arcade: "Gaya 2 tangan: tangan kiri W/A/S/D, tangan kanan J (klakson), K (geber), L (standing).",
    satutangan: "Praktis 1 tangan: kiri (WASD + Q/E/Spasi) atau kanan (Panah + Ctrl/Shift/Titik)."
  }[kontrolPC];

  const dlPC = $("daftarKtrPC");
  if (dlPC){
    const barisPC = {
      standar: [
        ["<kbd>&larr;</kbd><kbd>&rarr;</kbd>", "Belok kiri dan kanan (atau A / D)"],
        ["<kbd>&uarr;</kbd><kbd>W</kbd>", "BOOST, tambahan kecepatan selama bar masih ada"],
        ["<kbd>&darr;</kbd><kbd>S</kbd>", "Rem, wajib di palang KA dan lampu merah"],
        ["<kbd>Spasi</kbd>", "Klakson: bus telolet, terop manten, pak ogah"],
        ["<kbd>G</kbd>", "Geber knalpot, bisa diulang-ulang"],
        ["<kbd>Shift</kbd>", "Standing / wheelie"],
        ["<kbd>C</kbd>", "Ganti kamera: belakang atau POV stang"],
        ["<kbd>Esc</kbd><kbd>P</kbd>", "Jeda permainan"]
      ],
      arcade: [
        ["<kbd>A</kbd><kbd>D</kbd>", "Belok kiri dan kanan (panah &larr;/&rarr; juga aktif)"],
        ["<kbd>W</kbd><kbd>S</kbd>", "BOOST (W) dan Rem (S)"],
        ["<kbd>J</kbd><kbd>Spasi</kbd>", "Klakson: bus telolet, terop manten, pak ogah"],
        ["<kbd>K</kbd><kbd>G</kbd>", "Geber knalpot, bisa diulang-ulang"],
        ["<kbd>L</kbd><kbd>Shift</kbd>", "Standing / wheelie"],
        ["<kbd>C</kbd>", "Ganti kamera: belakang atau POV stang"],
        ["<kbd>Esc</kbd><kbd>P</kbd>", "Jeda permainan"]
      ],
      satutangan: [
        ["<kbd>A</kbd><kbd>D</kbd>", "Belok kiri/kanan (atau &larr;/&rarr; untuk tangan kanan)"],
        ["<kbd>W</kbd><kbd>S</kbd>", "BOOST (W/&uarr;) dan Rem (S/&darr;)"],
        ["<kbd>Spasi</kbd><kbd>Ctrl</kbd>", "Klakson (tangan kiri: Spasi, tangan kanan: Ctrl kanan / M)"],
        ["<kbd>E</kbd><kbd>.</kbd>", "Geber knalpot (tangan kiri: E, tangan kanan: . atau /)"],
        ["<kbd>Q</kbd><kbd>Shift</kbd>", "Standing / wheelie"],
        ["<kbd>C</kbd>", "Ganti kamera: belakang atau POV stang"],
        ["<kbd>Esc</kbd><kbd>P</kbd>", "Jeda permainan"]
      ]
    }[kontrolPC];
    dlPC.innerHTML = barisPC.map(([k, d]) => `<dt>${k}</dt><dd>${d}</dd>`).join("");
  }

  const dlHP = $("daftarKtrHP");
  if (dlHP){
    const sisiKemudi = kontrolKidal ? "kanan bawah" : "kiri bawah";
    const barisKemudi = {
      zona: [
        ["<kbd>Kiri</kbd>", "Tahan sisi kiri layar untuk belok kiri"],
        ["<kbd>Tengah</kbd>", "Tahan tengah layar untuk rem"],
        ["<kbd>Kanan</kbd>", "Tahan sisi kanan layar untuk belok kanan"]
      ],
      joystick: [
        ["<kbd>&#9664; &#9654;</kbd>", `Geser joystick di ${sisiKemudi} untuk belok halus proporsional`],
        ["<kbd>&#9660; REM</kbd>", "Tarik joystick ke bawah untuk mengerem"]
      ],
      panah: [
        ["<kbd>&#9664;</kbd><kbd>&#9654;</kbd>", `Tahan tombol panah di ${sisiKemudi} untuk belok kiri / kanan`],
        ["<kbd>REM</kbd>", "Tahan tombol merah REM untuk berhenti di lampu merah &amp; palang KA"]
      ]
    }[kontrolHP];
    const barisAksi = [
      [ikon("boost"), "BOOST, tahan untuk menambah kecepatan. Isi lagi dengan nyelip, standing, atau es teh"],
      [ikon("geber"), "GEBER knalpot (lari: pemanasan)"],
      [ikon("stand"), "STAND, tahan untuk wheelie (lari: lompat)"],
      [ikon("tin"), "TIN! alias klakson"],
      [ikon("kamera"), "Ganti kamera, di kiri atas"]
    ];
    dlHP.innerHTML = [...barisKemudi, ...barisAksi].map(([k, d]) => `<dt>${k}</dt><dd>${d}</dd>`).join("");
  }

  terapkanLayoutKontrolHP();
}
KONTROL_HP_LIST.forEach(m => {
  const b = $("kh_" + m);
  if (b) b.onclick = () => { kontrolHP = m; tulis("gts.kontrolHP", m); lepasSemua(); syncPengaturanKontrol(); };
});
if ($("modeKidal")) $("modeKidal").onclick = () => {
  kontrolKidal = !kontrolKidal;
  tulis("gts.kontrolKidal", kontrolKidal ? "1" : "0");
  syncPengaturanKontrol();
};
KONTROL_PC_LIST.forEach(m => {
  const b = $("kp_" + m);
  if (b) b.onclick = () => { kontrolPC = m; tulis("gts.kontrolPC", m); lepasSemua(); syncPengaturanKontrol(); };
});
syncPengaturanKontrol();
addEventListener("resize", () => {
  if (!S || !S.jalan || !$("aksiHP")) return;
  const tampilHP = matchMedia("(pointer: coarse)").matches || innerWidth < 760;
  $("aksiHP").classList.toggle("sembunyi", !tampilHP);
});

function bukaTabModal(tab, dariPause = false){
  tutupGayane();
  const m = $("modalSetting"); if (!m) return;
  const baruDibuka = m.classList.contains("sembunyi");
  modalDariPause = !!dariPause;
  if (modalDariPause){
    if ($("modalPause")) $("modalPause").classList.add("sembunyi");
  } else {
    $("menu").classList.add("tertutup");
  }
  m.classList.remove("sembunyi");
  [["Setting","tabSetting","panelSetting"],["Kontrol","tabKontrol","panelKontrol"]].forEach(([k, tb, pn]) => {
    const aktif = k === tab;
    if ($(tb)) $(tb).setAttribute("aria-selected", aktif);
    if ($(pn)) $(pn).classList.toggle("sembunyi", !aktif);
    if (aktif && baruDibuka && $(tb)) $(tb).focus({preventScroll:true});
  });
  m.querySelector(".modalBody").scrollTop = 0;
}
function tutupModal(){
  const m = $("modalSetting"); if (!m || m.classList.contains("sembunyi")) return;
  m.classList.add("sembunyi");
  if (modalDariPause){
    modalDariPause = false;
    if ($("modalPause") && S && S.jalan && S.jeda){
      $("modalPause").classList.remove("sembunyi");
      if ($("lanjutPause")) $("lanjutPause").focus({preventScroll:true});
    }
  } else {
    $("menu").classList.remove("tertutup");
    if ($("bukaSetting")) $("bukaSetting").focus({preventScroll:true});
  }
}
if ($("tutupCaraMain")) $("tutupCaraMain").onclick = tutupCaraMain;
if ($("mulaiCaraMain")) $("mulaiCaraMain").onclick = tutupCaraMain;
if ($("modalCaraMain")) $("modalCaraMain").addEventListener("click", e => { if (e.target === $("modalCaraMain")) tutupCaraMain(); });
if ($("bukaSetting")) $("bukaSetting").onclick = () => bukaTabModal("Setting");
if ($("tabSetting"))  $("tabSetting").onclick  = () => bukaTabModal("Setting");
if ($("tabKontrol"))  $("tabKontrol").onclick  = () => bukaTabModal("Kontrol");
if ($("tutupModal"))  $("tutupModal").onclick  = tutupModal;
if ($("modalSetting")) $("modalSetting").addEventListener("click", e => { if (e.target === $("modalSetting")) tutupModal(); });
addEventListener("keydown", e => { if (e.key === "Escape"){ tutupCaraMain(); tutupModal(); tutupGayane(); } });
// Ketuk karakter 3D di menu utama -> bunyi SFX "iwak tempek" + animasi loncat kecil
let _sapaLoncat = 0;
const _rayMenu = new THREE.Raycaster(), _ndcMenu = new THREE.Vector2(), _boxPemain = new THREE.Box3();
function kenaKarakterMenu(clientX, clientY){
  if (S.jalan || modeGayane || !pemain || !camera) return false;
  const menuEl = $("menu");
  if (!menuEl || menuEl.classList.contains("sembunyi") || menuEl.classList.contains("tertutup")) return false;
  const rect = renderer.domElement.getBoundingClientRect();
  if (!rect.width || !rect.height) return false;
  _ndcMenu.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  _ndcMenu.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  pemain.updateMatrixWorld(true);
  _rayMenu.setFromCamera(_ndcMenu, camera);
  if (_rayMenu.intersectObject(pemain, true).length > 0) return true;
  _boxPemain.setFromObject(pemain);
  return _rayMenu.ray.intersectsBox(_boxPemain);
}
if ($("menu")){
  $("menu").addEventListener("pointerdown", e => {
    if (e.target.closest(".kartu, h1, button, input")) return;
    if (kenaKarakterMenu(e.clientX, e.clientY)){
      _sapaLoncat = performance.now();
      if (typeof window.putarSfxTap === "function") window.putarSfxTap();
    }
  });
  $("menu").addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    const atasUI = !!e.target.closest(".kartu, h1, button, input");
    $("menu").style.cursor = (!atasUI && kenaKarakterMenu(e.clientX, e.clientY)) ? "pointer" : "";
  });
}

ukur(); baru(); pilih(pilihan); tampilMenu();
if (typeof BGM !== "undefined") BGM.siapkan();
if (typeof ANALITIK !== "undefined") ANALITIK.buka();
requestAnimationFrame(putar);

"use strict";
// ---------- gambar ----------
function ukur(){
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
const lampuDimUgal = new THREE.PointLight(0xeef7ff, 0, 24, 1.4);
scene.add(lampuDimUgal);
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
  const jarakP = modeGrafis === "ringan" ? 105 : 132;
  const jarakK = modeGrafis === "ringan" ? 100 : 128;
  for (const p of pemandangan){ const d = p.m - S.m; p.obj.visible = !p.obj.userData.hilang && d + (p.panjang || 0) > -16 && d < jarakP; }
  for (const k of S.kendaraan){
    const bkx = belokJalan(k.m), sk = sudutJalan(k.m);
    k.obj.position.set(k.x + bkx, tinggi(k.m), -k.m);
    k.obj.rotation.set(k.lawanArah ? -Math.atan(miring(k.m + 1)) : Math.atan(miring(k.m + 1)), -sk + (k.lawanArah ? Math.PI : 0), 0, "YXZ");
    k.obj.visible = k.m + k.p - S.m > -.9 && k.m - S.m < jarakK; // yang sudah lewat atau tertelan kabut tidak digambar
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

  const belok = S.parkir ? (S.v > 0.6 ? -0.55 : 0) : S.kecebur ? 0 : ((tahan.kanan?1:0) - (tahan.kiri?1:0));
  const bpx = belokJalan(S.m), sp = sudutJalan(S.m), pxDunia = S.x + bpx;
  const turunKecebur = S.kecebur === "banjir" ? -Math.min(.26, S.keceburT * .5) : 0;
  pemain.position.set(pxDunia, yP + turunKecebur, -S.m);
  pemain.rotation.order = "YXZ";
  pemain.rotation.x = (S.kecebur === "salju" ? -Math.min(.35, S.keceburT * .8) : Math.atan(miring(S.m))) + (S.wheelie || 0) * 0.48;
  if (S.kecebur === "banjir"){
    pemain.rotation.z = Math.min(.48, S.keceburT * 1.1) + Math.sin(kini/90) * .08;
  } else {
    pemain.rotation.z += (-belok*.2 - pemain.rotation.z) * .15;
  }
  const targetYaw = S.fotoFinish ? (-sp + 0.35) : S.parkir ? (-sp + 0.55) : (-sp - belok*.08);
  pemain.rotation.y += (targetYaw - pemain.rotation.y) * (S.fotoFinish ? 1 : .15);
  const povAktif = (modeKamera === "pov") && (S.jalan || S.m > 0) && !S.fotoFinish && !S.parkir && !S.kecebur;
  pemain.visible = povAktif ? true : !(S.kebal > 1.2 && Math.floor(S.t*12) % 2);
  setVisibilitasRigPOV(pemain.userData.rig, povAktif);
  const dalamBanjir = typeof BANJIR !== "undefined" && BANJIR.some(b => S.m >= b.dari && S.m <= b.sampai);
  const basah = dalamBanjir || S.rintangan.some(r => !r.bolong && Math.abs(r.m - S.m) < 1.6 && Math.abs(r.x - S.x) < r.w/2 + .2);
  bayangPemain.position.set(pxDunia, yP + .03, -S.m); bayangPemain.rotation.x = -Math.PI/2 + Math.atan(miring(S.m));
  bayangKaki.visible = Math.abs(S.v) < 1 && !S.kecebur && !S.fotoFinish; bayangKaki.position.set(pxDunia - .36, yP + .032, -S.m - .02);
  animasi(pemain.userData.rig, {v:Math.abs(S.v), belok, kena:S.kebal > .6 ? S.kebal - .6 : 0, basah, kecebur:S.kecebur, foto:S.fotoFinish, wheelie:S.wheelie || 0, miring:miring(S.m), t:kini/1000, jarak:S.m});
  pemain.userData.lampu.material = (tahan.rem || S.parkir) ? M.remNyala : M.rem;

  // Efek asap knalpot (2-tak selalu ngebul, semua motor makin ngebul saat BOOST!) & api knalpot / api ban sepeda!
  const mid = motorAktif().id, isGowes = !!motorAktif().gowes;
  const duaTak = (mid === "rxking" || mid === "vespa_2t") && S.jalan && !S.kecebur;
  const sedangGeber = typeof SUARA !== "undefined" && performance.now() < (SUARA.geberSampai || 0);
  const ngebulBoost = !isGowes && (S.boosting || sedangGeber) && S.jalan && !S.kecebur;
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
  const nyalaApi = S.jalan && !S.kecebur && !isGowes && (S.boosting || (typeof SUARA !== "undefined" && performance.now() < (SUARA.apiNyala || 0)));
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
  // Efek api-api berkobar di ban belakang sepeda saat BOOST (Gowes)!
  const apiSepeda = S.jalan && !S.kecebur && isGowes && S.boosting;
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

  if (S.fotoFinish){
    camera.up.set(0, 1, 0);
    // Kamera potret rendah estetik: pemain berdiri bersampingan dengan kendaraan di bagian bawah, coffeeshop di belakang, dan langit luas di atas untuk overlay Strava!
    const fFov = tegak ? 64 : 52;
    if (Math.abs(camera.fov - fFov) > .1){ camera.fov = fFov; camera.updateProjectionMatrix(); }
    camera.position.set(pxDunia + 3.6, yP + 1.38, -S.m + 4.1);
    camera.lookAt(pxDunia - 0.8, yP + 2.35, -S.m - 1.4);
  } else if (S.parkir){
    camera.up.set(0, 1, 0);
    // Sudut kamera cozy memperlihatkan pemain parkir di depan coffeeshop samping jalan!
    const tCam = Math.min(1, S.parkirT / 1.8);
    camera.position.set(pxDunia + 3.6 + tCam * 1.4, yP + 2.35, -S.m + 4.8 - tCam * 0.8);
    camera.lookAt(pxDunia - 1.4, yP + 1.45, -S.m - 0.6);
  } else if (S.jalan || S.m > 0){
    if (povAktif){
      // Kamera POV Stang (1st-Person): dikalibrasi otomatis dari POSE_MOTOR agar stang 3D & kedua tangan terlihat alami
      const dasarFov = tegak ? 84 : 72;
      const targetFov = dasarFov + Math.min(5, Math.max(0, (S.v - 8) * .45)) + (S.boosting ? 8.5 : 0);
      if (Math.abs(camera.fov - targetFov) > .05){ camera.fov += (targetFov - camera.fov) * .12; camera.updateProjectionMatrix(); }
      const p = (pemain.userData.rig && pemain.userData.rig.pose) || POSE_MOTOR.kalcer;
      const handY = (p.handL[1] + p.handR[1]) * 0.5;
      const handZ = (p.handL[2] + p.handR[2]) * 0.5;
      const getar = S.v > 1 ? Math.sin(kini * 0.042) * (isGowes ? 0.005 : 0.0035) : 0;
      const kenaGoyang = S.kebal > 1.0 ? Math.sin(kini * 0.09) * 0.06 * Math.min(1, S.kebal - 1.0) : 0;
      pemain.updateMatrixWorld(true);
      _povPos.set(kenaGoyang, handY + (tegak ? 0.38 : 0.33) + getar, handZ + (tegak ? 0.60 : 0.48));
      pemain.localToWorld(_povPos);
      camera.position.copy(_povPos);
      const roll = Math.max(-0.14, Math.min(0.14, pemain.rotation.z * 0.48));
      camera.up.set(-Math.sin(roll), Math.cos(roll), 0);
      const lookM = S.m + 18;
      const whPitch = Math.min(2.6, (S.wheelie || 0) * 2.6);
      camera.lookAt(belokJalan(lookM) + S.x * 0.92 + kenaGoyang * 1.4, tinggi(lookM) + handY * 0.72 + whPitch, -lookM);
    } else {
      camera.up.set(0, 1, 0);
      const dasarFov = tegak ? 70 : 55;
      const targetFov = dasarFov + Math.min(5, Math.max(0, (S.v - 8) * .45)) + (S.boosting ? 7.5 : 0);
      if (Math.abs(camera.fov - targetFov) > .05){ camera.fov += (targetFov - camera.fov) * .08; camera.updateProjectionMatrix(); }
      camera.position.set(belokJalan(S.m - 5) + S.x*.72, yP*.5 + tinggi(S.m - 5)*.5 + (tegak ? 3.9 : 3.15), -S.m + (tegak ? 6 : 5.2));
      camera.lookAt(belokJalan(S.m + 14) + S.x*.82, tinggi(S.m + 8) + (tegak ? .9 : 1.15), -S.m - 8);
    }
  } else {                                                    // pratinjau tokoh di menu
    camera.up.set(0, 1, 0);
    const mFov = tegak ? 60 : 50;
    if (Math.abs(camera.fov - mFov) > .1){ camera.fov = mFov; camera.updateProjectionMatrix(); }
    const a = Math.sin(kini/2600)*.45 + .35;
    const dist = tegak ? 4.05 : 4.35;
    camera.position.set(pxDunia + Math.sin(a)*dist, yP + (tegak ? 1.55 : 2.0), Math.cos(a)*dist);
    camera.lookAt(pxDunia + (tegak ? 0 : 1.05), yP + (tegak ? -0.14 : 0.96), 0);
  }
  const zBayang = Math.round(-S.m*2)/2;                        // digeser bertahap agar tepi bayangan tidak bergetar
  matahari.position.set(pxDunia - 14, yP + 22, zBayang + 12); matahari.target.position.set(pxDunia, yP, zBayang - 10);
  if (hujan){ hujan.position.set(pxDunia, yP - ((kini/1000*14) % 3), -S.m); }
  if (typeof salju !== "undefined" && salju){ salju.position.set(pxDunia + Math.sin(kini/900)*1.4, yP - ((kini/1000*2.6) % 4), -S.m); }
  if (lampuDepan){ lampuDepan.position.set(pxDunia, 1.3, -S.m - .6); lampuDepan.target.position.set(belokJalan(S.m + 14) + S.x, 0, -S.m - 14); }
  renderer.render(scene, camera);
}
function hud(){
  $("bMood").style.width = Math.max(0, S.mood) + "%"; $("bMood").style.background = S.mood < 35 ? "#ff5b4d" : "";
  $("bOutfit").style.width = S.outfit + "%";
  if ($("bBoost")){
    $("bBoost").style.width = Math.max(0, Math.min(100, S.boost || 0)) + "%";
    $("bBoost").style.background = S.boosting ? "linear-gradient(90deg,#38bdf8,#ff7a1a)" : "#38bdf8";
  }
  $("detik").textContent = modeEndless ? (totalJarakEndless + Math.round(S.m)) + " m" : Math.max(0, Math.ceil(S.waktu)) + " dtk";
  $("detik").style.color = (!modeEndless && S.waktu < 20) ? "#ff8a80" : "";
  $("sisaM").textContent = modeEndless ? "ENDLESS" : Math.max(0, Math.ceil(L.jarak - S.m)) + " m lagi";
  $("kmj").textContent = Math.round(S.v*3.6) + " km/j" + (S.klakson > 0 ? " · klakson " + Math.ceil(S.klakson) : "");
  const pct = Math.min(100, Math.max(0, S.m / L.jarak * 100));
  $("bJalur").style.width = pct + "%";
  if ($("routePlayer")){
    $("routePlayer").style.left = pct + "%";
    $("routePlayer").textContent = motorAktif().gowes ? "🚴" : "🏍️";
  }
  const namaSeg = L.segmen ? L.segmen.reduce((n, [m, nama]) => S.m >= m ? nama : n, "") : L.zona[indeksZona(S.m)];
  $("zona").textContent = `📍 ${namaSeg} · ${Math.round(pct)}% · Stage ${level+1}/${LEVEL.length} · ${diffAktif().nama}`;
  if ($("badgeCuaca")){
    const ci = CUACA_LIST.find(x => x.id === cuacaAktif) || CUACA_LIST[0];
    $("badgeCuaca").textContent = ci.nama;
  }
  if ($("spionUgal")){
    if (S.ugalPeringatan){
      $("spionUgal").classList.remove("sembunyi");
      $("spionUgal").textContent = `⚠️ ${S.ugalPeringatan.nama || "PAJERO UGAL"} DARI BELAKANG · LAJUR ${S.ugalPeringatan.lajur || "TENGAH"}!`;
    } else {
      $("spionUgal").classList.add("sembunyi");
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
  const gowes = !!motorAktif().gowes;
  wrap.classList.toggle("strava", gowes);
  const ctx = cv.getContext("2d"), W = cv.width, H = cv.height;
  ctx.clearRect(0, 0, W, H);
  // Latar layar HP (dark Maps) vs layar Cyclocomputer (high-contrast LCD putih-abu)
  ctx.fillStyle = gowes ? "#f4f6f2" : "#141a24";
  ctx.fillRect(0, 0, W, H);

  if (gowes){
    // Header Cyclocomp Strava Live
    ctx.fillStyle = "#fc4c02";
    ctx.fillRect(0, 0, W, 24);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 10.5px system-ui, sans-serif";
    ctx.fillText("STRAVA · LIVE", 7, 16);
    ctx.textAlign = "right";
    ctx.fillText("GPS ▮▮▮", W - 7, 16);
    ctx.textAlign = "left";
  } else {
    // Status bar HP (jam, 5G, baterai) + bar navigasi Maps
    ctx.fillStyle = "#0d1117";
    ctx.fillRect(0, 0, W, 15);
    ctx.fillStyle = "rgba(255,255,255,.78)";
    ctx.font = "bold 8.5px system-ui, sans-serif";
    ctx.fillText("07:45", 7, 11);
    ctx.textAlign = "right";
    ctx.fillText("5G 94%", W - 7, 11);
    ctx.textAlign = "left";
    ctx.fillStyle = "#1d7a5f";
    ctx.fillRect(0, 15, W, 20);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 10px system-ui, sans-serif";
    ctx.fillText("▲ " + (L.kedai || "Coffeeshop"), 7, 29);
  }

  // Area peta rute berkelok
  const yTop = gowes ? 26 : 37, yBot = gowes ? H - 56 : H - 24;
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
  // Titik Terop Hajatan (⛺) & Rel Kereta Api (🚂) di Mini-Map!
  if (typeof TEROP !== "undefined"){
    for (const tp of TEROP){
      if (tp.m >= mMulai && tp.m <= mMulai + rentangM){
        ctx.fillStyle = "#e11d48";
        ctx.beginPath(); ctx.arc(mapX(tp.m), mapY(tp.m), 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.font = "bold 7.5px sans-serif"; ctx.fillText("⛺", mapX(tp.m) - 4.5, mapY(tp.m) + 3);
      }
    }
  }
  if (typeof KERETA !== "undefined"){
    for (const ka of KERETA){
      if (ka.m >= mMulai && ka.m <= mMulai + rentangM){
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath(); ctx.arc(mapX(ka.m), mapY(ka.m), 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#111"; ctx.font = "bold 7.5px sans-serif"; ctx.fillText("🚂", mapX(ka.m) - 4.5, mapY(ka.m) + 3);
      }
    }
  }
  // Pin Coffeeshop Finish
  if (L.jarak >= mMulai && L.jarak <= mMulai + rentangM){
    ctx.fillStyle = "#22c55e";
    ctx.beginPath(); ctx.arc(mapX(L.jarak), mapY(L.jarak), 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "bold 9px sans-serif"; ctx.fillText("☕", mapX(L.jarak) - 5, mapY(L.jarak) + 3.5);
  }
  // Posisi Pemain (panah navigasi di HP / titik hitam di Cyclocomp)
  const pyP = mapY(S.m), pxP = mapX(S.m) + S.x * 1.5;
  ctx.fillStyle = gowes ? "#111" : "#ffc23d";
  ctx.beginPath(); ctx.arc(pxP, pyP, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();

  if (gowes){
    // Panel 4 kotak data Cyclocomputer (SPEED | DIST | ELEV | CADENCE)
    const yD = H - 54;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, yD, W, 54);
    ctx.strokeStyle = "#cfd5cc";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, yD); ctx.lineTo(W, yD);
    ctx.moveTo(0, yD + 27); ctx.lineTo(W, yD + 27);
    ctx.moveTo(W / 2, yD); ctx.lineTo(W / 2, H);
    ctx.stroke();
    const kmj = Math.round(S.v * 3.6);
    const rpm = Math.round(S.v * 6.8);
    // Baris 1: KM/J & DIST
    ctx.fillStyle = "#666"; ctx.font = "bold 7.5px system-ui, sans-serif";
    ctx.fillText("SPEED", 6, yD + 9); ctx.fillText("DIST", W / 2 + 6, yD + 9);
    ctx.fillStyle = "#111"; ctx.font = "900 13px system-ui, sans-serif";
    ctx.fillText(kmj + " km/j", 6, yD + 23);
    ctx.fillText((S.m / 1000).toFixed(2) + " km", W / 2 + 6, yD + 23);
    // Baris 2: ELEV & CAD
    ctx.fillStyle = "#666"; ctx.font = "bold 7.5px system-ui, sans-serif";
    ctx.fillText("ELEV", 6, yD + 36); ctx.fillText("CADENCE", W / 2 + 6, yD + 36);
    ctx.fillStyle = "#fc4c02"; ctx.font = "900 12.5px system-ui, sans-serif";
    ctx.fillText("+" + Math.round(S.elevGain || 0) + " m", 6, yD + 50);
    ctx.fillStyle = "#111";
    ctx.fillText(rpm + " RPM", W / 2 + 6, yD + 50);
  } else {
    // Footer HP Google Maps (ETA & sisa jarak)
    ctx.fillStyle = "#10151e";
    ctx.fillRect(0, H - 24, W, 24);
    ctx.fillStyle = "#34c759";
    ctx.font = "bold 10.5px system-ui, sans-serif";
    const sisa = Math.max(0, Math.ceil(L.jarak - S.m));
    ctx.fillText(sisa + " m", 8, H - 8);
    ctx.textAlign = "right";
    ctx.fillStyle = "#cfd6e0";
    ctx.font = "bold 9.5px system-ui, sans-serif";
    ctx.fillText(Math.max(0, Math.ceil(S.waktu)) + " dtk", W - 8, H - 8);
    ctx.textAlign = "left";
  }
}

// ---------- layar muat: menu ditahan sampai langit dan aspal siap ----------
function bukaTirai(){
  const t = $("muat"); if (!t || t.classList.contains("pudar")) return;
  gambar(performance.now()); t.classList.add("pudar"); setTimeout(() => t.remove(), 600);
}
Promise.all([siapAspal, siapLangit, window.siapGLB || Promise.resolve()]).then(() => { if (!S.jalan) baru(); setTimeout(bukaTirai, 120); });
setTimeout(bukaTirai, 9000);                                   // jaringan lambat: tetap lanjut

// ---------- alur ----------
let lalu = performance.now();
function putar(kini){
  const dt = Math.min(.05, Math.max(0, (kini - lalu)/1000)); lalu = kini;
  if (S.jalan && !S.jeda && !document.hidden){ maju(dt); hud(); }
  gambar(kini);
  requestAnimationFrame(putar);
}
function toggleJeda(paksa){
  if (!S || !S.jalan) return;
  S.jeda = typeof paksa === "boolean" ? paksa : !S.jeda;
  lepasSemua();
  const mp = $("modalPause");
  if (mp) mp.classList.toggle("sembunyi", !S.jeda);
  if (S.jeda){
    const pct = Math.min(100, Math.round(S.m / L.jarak * 100));
    if ($("infoPause")) $("infoPause").textContent = `Stage ${level+1}/${LEVEL.length}: ${L.kedai} · ${pct}% (${Math.max(0, Math.ceil(L.jarak - S.m))} m lagi)`;
  } else {
    lalu = performance.now();
  }
}
function mulai(dariSesi = null){
  if (!dariSesi && !modeEndless && level > terbuka) return;      // stage terkunci tidak bisa dimulai lewat jalan mana pun
  tutupModal();
  tulis("gts.nama", $("nama").value.trim());
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch(e){}
  if (modeEndless) totalJarakEndless = 0;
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
    S.boost = dariSesi.boost ?? 100; S.nyelip = dariSesi.nyelip || 0;
    S.wheeliePoin = dariSesi.wheeliePoin || 0; S.bonusKhas = dariSesi.bonusKhas || 0;
    S.elevGain = dariSesi.elevGain || 0; S.t = dariSesi.t || 0;
    S.barisBerikut = Math.max(S.barisBerikut, S.m + 35); S.rintBerikut = Math.max(S.rintBerikut, S.m + 55);
    S.blokCuaca = Math.floor(S.m / 800); S.mElevLalu = tinggi(S.m);   // cuaca tersimpan dipertahankan, elevasi tidak dihitung dobel
    S.ugalBerikut = Math.max(85, S.m + 110);
    if (dariSesi.cuaca && dariSesi.cuaca !== cuacaAktif && typeof terapkanCuacaDinamis === "function") terapkanCuacaDinamis(dariSesi.cuaca, S.m + 40);
  }
  const qM = +new URLSearchParams(location.search).get("m");
  if (!dariSesi && qM > 0 && qM < L.jarak) S.m = qM;
  if (typeof SUARA !== "undefined") SUARA.mulaiMesin(motorAktif().id);
  $("menu").classList.add("sembunyi"); $("hasil").classList.add("sembunyi"); $("hud").classList.remove("sembunyi");
  document.activeElement.blur();
  if (matchMedia("(pointer: coarse)").matches || innerWidth < 760){ if ($("aksiHP")) $("aksiHP").classList.remove("sembunyi"); }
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
  (L.elevasi || []).forEach(e => pins.push([((e.dari + e.sampai) / 2) / L.jarak * 100, "🌉", "Flyover / Jembatan"]));
  (L.kereta || []).forEach(m => pins.push([m / L.jarak * 100, "🚂", "Perlintasan KA"]));
  (L.terop || []).forEach(tp => pins.push([tp.m / L.jarak * 100, "⛺", "Terop Hajatan"]));
  pins.forEach(([p, ico, tit]) => {
    if (p <= 4 || p >= 96) return;
    const s = document.createElement("span");
    s.className = "rPin"; s.style.left = p.toFixed(1) + "%"; s.textContent = ico; s.title = tit;
    box.appendChild(s);
  });
}
function tampilMenu(){
  const l = LEVEL[level], terkunci = !modeEndless && level > terbuka;
  const bintangLv = (typeof bacaBintang === "function" ? bacaBintang()[level] : 0) || 0;
  $("infoLevel").innerHTML = "";
  const b = document.createElement("b");
  b.textContent = `Stage ${level+1}/${LEVEL.length}: ${l.kedai}${terkunci ? " 🔒" : ""}`;
  $("infoLevel").append(b, document.createElement("br"), terkunci ? `Selesaikan Stage ${level} dulu untuk membuka` : l.rute);
  if (bintangLv > 0){
    const st = document.createElement("div");
    st.style.cssText = "color:#e69a18;font-size:12px;margin-top:2px;letter-spacing:1px";
    st.textContent = "★".repeat(bintangLv) + "☆".repeat(3 - bintangLv);
    $("infoLevel").append(st);
  }
  $("lvKurang").disabled = level === 0; $("lvTambah").disabled = level >= LEVEL.length - 1;
  $("mulai").disabled = terkunci;
  $("mulai").textContent = terkunci ? "STAGE TERKUNCI 🔒" : "BERANGKAT!";
  const sesi = typeof bacaSesi === "function" ? bacaSesi() : null;
  if ($("lanjutSesi")){
    if (sesi){
      const ls = LEVEL[sesi.level], pct = Math.min(99, Math.round(sesi.m / ls.jarak * 100));
      $("lanjutSesi").textContent = `▶ Lanjutkan Stage ${sesi.level+1}: ${ls.kedai} (${pct}%)`;
      $("lanjutSesi").classList.remove("sembunyi");
    } else {
      $("lanjutSesi").classList.add("sembunyi");
    }
  }
  $("poin").textContent = "★ " + (+baca("gts.poin",0) || 0) + " Poin";
  renderMotor();
  renderSuasana();
  renderToko();
  renderGarasi();
}
function renderGarasi(){
  const buatBaris = (wadahId, list, punyaSet, aktifId, keyAktif, keyPunya, setFn) => {
    const wadah = $(wadahId); if (!wadah) return;
    wadah.innerHTML = "";
    const poin = +baca("gts.poin", 0) || 0;
    list.forEach(item => {
      const b = document.createElement("button");
      const punya = punyaSet.has(item.id);
      b.textContent = punya ? item.nama : `${item.nama} (${item.harga})`;
      if (item.id === aktifId) b.classList.add("aktif");
      b.onclick = () => {
        if (punya){ setFn(item.id); tulis(keyAktif, item.id); gantiPemain(); renderGarasi(); return; }
        if (poin < item.harga){ b.textContent = "Poin kurang"; setTimeout(renderGarasi, 900); return; }
        tulis("gts.poin", poin - item.harga); punyaSet.add(item.id);
        tulis(keyPunya, [...punyaSet].join(","));
        setFn(item.id); tulis(keyAktif, item.id);
        if (typeof SUARA !== "undefined") SUARA.beli();
        gantiPemain(); tampilMenu();
      };
      wadah.appendChild(b);
    });
  };
  buatBaris("tokoHelm", HELM_LIST, helmPunya, helmAktif, "gts.helm", "gts.helm_punya", v => helmAktif = v);
  buatBaris("tokoCat",  CAT_LIST,  catPunya,  catAktif,  "gts.cat",  "gts.cat_punya",  v => catAktif = v);
}
function renderSuasana(){
  const w = WAKTU_LIST.find(x => x.id === waktuPilihan) || WAKTU_LIST[0];
  const df = diffAktif();
  const wLabel = w.id === "auto" ? `Auto (${(LEVEL[level].waktuStage || "siang").toUpperCase()})` : w.nama;
  if ($("infoWaktu")) $("infoWaktu").textContent = wLabel;
  if ($("infoDiff")) $("infoDiff").textContent = df.ket;
  if ($("badgeDiffMenu")) $("badgeDiffMenu").textContent = `${df.nama} · ${w.id === "auto" ? (LEVEL[level].waktuStage || "siang").toUpperCase() : w.nama.toUpperCase()}`;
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
  if ($("infoMotor")) $("infoMotor").textContent = mp.nama;
  const kmj = Math.round(mp.topSpeed * 3.6);
  const suaraNama = (typeof PROFIL_SUARA !== "undefined" && PROFIL_SUARA[mp.id]) ? PROFIL_SUARA[mp.id].nama : "Mesin Standar";
  if ($("ringkasMotor")){
    $("ringkasMotor").innerHTML = `<span>${kmj} km/j · Handling ${mp.bar[3]}%</span><button id="cekSoundMenu" type="button" class="miniAct">🔊 Geber</button>`;
    const bm = $("cekSoundMenu");
    if (bm) bm.onclick = () => { if (typeof SUARA !== "undefined") SUARA.geber(mp.id); };
  }
  const box = $("spekMotor"); if (!box) return;
  const label = [["Top Speed", mp.bar[0], kmj + " km/j", "#e8552d"], ["Akselerasi", mp.bar[1], mp.bar[1] + "%", "#e69a18"], ["Pengereman", mp.bar[2], mp.bar[2] + "%", "#1c8c84"], ["Handling", mp.bar[3], mp.bar[3] + "%", "#2b6cb0"]];
  box.innerHTML = `<div class="spekKet">${mp.ket}</div>` + label.map(([n, pct, val, col]) =>
    `<div class="spekBar"><span>${n}</span><i><b style="width:${pct}%;background:${col}"></b></i><em>${val}</em></div>`
  ).join("") + `<div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px;padding-top:5px;border-top:1px dashed rgba(45,42,38,.12);font-size:11px;color:#555"><span style="font-weight:600">Knalpot: ${suaraNama}</span><button id="cekSound" type="button" style="padding:3px 9px;font-size:11px;border-radius:8px;min-height:0">🔊 Geber</button></div>`;
  const btn = $("cekSound");
  if (btn) btn.onclick = () => { if (typeof SUARA !== "undefined") SUARA.geber(mp.id); };
}
function gantiMotor(delta){
  motorPilihan = (motorPilihan + delta + MOTOR_PEMAIN.length) % MOTOR_PEMAIN.length;
  const id = motorAktif().id;
  tulis("gts.motor", id);
  gantiPemain();
  renderMotor();
  if (typeof SUARA !== "undefined") { SUARA.setMotor(id); SUARA.geber(id); }
}
if ($("mtKurang")) $("mtKurang").onclick = () => gantiMotor(-1);
if ($("mtTambah")) $("mtTambah").onclick = () => gantiMotor(1);
function renderToko(){
  const wadah = $("tokoOutfit"); if (!wadah) return;
  wadah.innerHTML = "";
  const poin = +baca("gts.poin", 0) || 0;
  OUTFIT_LIST.forEach(o => {
    const b = document.createElement("button");
    const punya = outfitPunya.has(o.id);
    b.textContent = punya ? o.nama : `${o.nama} (${o.harga})`;
    if (o.id === outfitAktif) b.classList.add("aktif");
    b.onclick = () => {
      if (punya){ outfitAktif = o.id; tulis("gts.outfit", o.id); gantiPemain(); renderToko(); return; }
      if (poin < o.harga){ b.textContent = "Poin kurang"; setTimeout(renderToko, 900); return; }
      tulis("gts.poin", poin - o.harga); outfitPunya.add(o.id);
      tulis("gts.outfit_punya", [...outfitPunya].join(","));
      outfitAktif = o.id; tulis("gts.outfit", o.id);
      if (typeof SUARA !== "undefined") SUARA.beli();
      gantiPemain(); tampilMenu();
    };
    wadah.appendChild(b);
  });
}
if ($("modeEndless")) $("modeEndless").onclick = () => {
  modeEndless = !modeEndless;
  $("modeEndless").setAttribute("aria-pressed", modeEndless);
  $("modeEndless").textContent = "♾️ Mode Endless: " + (modeEndless ? "NYALA" : "MATI");
  tampilMenu();
};
const _povPos = new THREE.Vector3();
function setVisibilitasRigPOV(rig, pov){
  if (!rig) return;
  // Sembunyikan seluruh tubuh pengendara di mode POV Stang agar stang/speedometer 3D & jalan 100% bersih tanpa clipping lengan
  if (rig.orang) rig.orang.visible = !pov;
}
function syncTombolKamera(){
  const pov = modeKamera === "pov";
  const bHud = $("camBtn");
  if (bHud){
    bHud.textContent = pov ? "🎥 POV" : "🎥 3P";
    bHud.classList.toggle("pov", pov);
    bHud.setAttribute("aria-pressed", pov);
  }
  const bSet = $("modeKamera");
  if (bSet){
    bSet.textContent = pov ? "🎥 Kamera: POV STANG (1P)" : "🎥 Kamera: BELAKANG (3P)";
    bSet.setAttribute("aria-pressed", pov);
  }
}
function toggleKamera(paksa){
  modeKamera = paksa || (modeKamera === "pov" ? "3p" : "pov");
  tulis("gts.kamera", modeKamera);
  syncTombolKamera();
  if (S && S.jalan && !S.jeda && typeof pesan === "function"){
    pesan(modeKamera === "pov" ? "🎥 Kamera POV Stang" : "🎥 Kamera Belakang");
  }
}
if ($("camBtn")) $("camBtn").onclick = () => toggleKamera();
if ($("modeKamera")) $("modeKamera").onclick = () => toggleKamera();
syncTombolKamera();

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
  const b = $("modeGrafis"); if (!b) return;
  const ringan = modeGrafis === "ringan";
  b.setAttribute("aria-pressed", ringan);
  b.textContent = ringan ? "Grafis: RINGAN (Super Ngebut)" : "Grafis: NORMAL (Optimal)";
}
if ($("modeGrafis")) $("modeGrafis").onclick = () => {
  if (typeof terapkanGrafis === "function") terapkanGrafis(modeGrafis === "ringan" ? "normal" : "ringan");
  syncTombolGrafis();
};
syncTombolGrafis();
if ($("pauseBtn")) $("pauseBtn").onclick = () => toggleJeda(true);
if ($("lanjutPause")) $("lanjutPause").onclick = () => toggleJeda(false);
if ($("ulangiPause")) $("ulangiPause").onclick = () => { toggleJeda(false); mulai(); };
if ($("menuPause")) $("menuPause").onclick = () => {
  S.jalan = false; S.jeda = false; lepasSemua();
  if ($("modalPause")) $("modalPause").classList.add("sembunyi");
  ["aksiHP","hud"].forEach(i => { if ($(i)) $(i).classList.add("sembunyi"); });
  baru(); tampilMenu(); $("menu").classList.remove("sembunyi");
};
if ($("muteBtn")) $("muteBtn").onclick = () => {
  const bisu = typeof SUARA !== "undefined" ? SUARA.toggle() : true;
  $("muteBtn").textContent = bisu ? "🔇 Bisu" : "🔊 Suara";
};
if ($("muteBtn") && typeof SUARA !== "undefined") $("muteBtn").textContent = SUARA.bisu ? "🔇 Bisu" : "🔊 Suara";
function gantiLevel(n){
  level = Math.max(0, Math.min(LEVEL.length - 1, n));
  if (level <= terbuka){
    tulis("gts.level", level);
    try { baru(); } catch(e){ console.warn("[Stage] fallback preview:", e); }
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
    navigator.clipboard.writeText(kode).then(() => { if ($("statusSave")) $("statusSave").textContent = "✅ Kode Save tersalin! Simpan di catatan/WA untuk pindah HP."; })
      .catch(() => { prompt("Salin kode save ini:", kode); });
  } else { prompt("Salin kode save ini:", kode); }
};
if ($("btnImporSave")) $("btnImporSave").onclick = () => {
  const kode = prompt("Tempel Kode Save kamu di sini:");
  if (!kode) return;
  try { imporSave(kode); } catch(e){ if ($("statusSave")) $("statusSave").textContent = "❌ Kode Save tidak valid."; }
};
$("lagi").onclick = () => mulai(null);
if ($("simpanFoto")) $("simpanFoto").onclick = unduhKartuFoto;
$("lanjut").onclick = () => { level = Math.min(LEVEL.length - 1, level + 1); tulis("gts.level", level); mulai(null); };
$("keMenu").onclick = () => { baru(); tampilMenu(); $("hasil").classList.add("sembunyi"); $("menu").classList.remove("sembunyi"); };
if ($("stLanjut")) $("stLanjut").onclick = () => { level = Math.min(LEVEL.length - 1, level + 1); tulis("gts.level", level); mulai(null); };
if ($("stSimpan")) $("stSimpan").onclick = unduhKartuFoto;
if ($("stLagi"))   $("stLagi").onclick   = () => mulai(null);
if ($("stMenu"))   $("stMenu").onclick   = () => { baru(); tampilMenu(); $("hasil").classList.add("sembunyi"); $("menu").classList.remove("sembunyi"); };
// Pop-up terpadu Garasi / Pengaturan / Kontrol
function bukaTabModal(tab){
  const m = $("modalSetting"); if (!m) return;
  m.classList.remove("sembunyi");
  [["Garasi","tabGarasi","panelGarasi"],["Setting","tabSetting","panelSetting"],["Kontrol","tabKontrol","panelKontrol"]].forEach(([k, tb, pn]) => {
    const aktif = k === tab;
    if ($(tb)) $(tb).setAttribute("aria-selected", aktif);
    if ($(pn)) $(pn).classList.toggle("sembunyi", !aktif);
  });
}
function tutupModal(){ if ($("modalSetting")) $("modalSetting").classList.add("sembunyi"); }
if ($("bukaGarasi"))  $("bukaGarasi").onclick  = () => bukaTabModal("Garasi");
if ($("bukaSetting")) $("bukaSetting").onclick = () => bukaTabModal("Setting");
if ($("tabGarasi"))   $("tabGarasi").onclick   = () => bukaTabModal("Garasi");
if ($("tabSetting"))  $("tabSetting").onclick  = () => bukaTabModal("Setting");
if ($("tabKontrol"))  $("tabKontrol").onclick  = () => bukaTabModal("Kontrol");
if ($("tutupModal"))  $("tutupModal").onclick  = tutupModal;
if ($("modalSetting")) $("modalSetting").addEventListener("click", e => { if (e.target === $("modalSetting")) tutupModal(); });
addEventListener("keydown", e => { if (e.key === "Escape") tutupModal(); });
ukur(); baru(); pilih(pilihan); tampilMenu();
requestAnimationFrame(putar);

"use strict";
// Pemain sesuai sidoarjo-character-3d-spec.md: pemuda kalcer (cowo dan cewe) di atas motor,
// Stylized PBR dengan rim light hangat, rig sederhana (IK dua tulang), dan animasi prosedural.

// ---------- shader: PBR + rim light berarah ----------
// Hangat di sisi yang menghadap matahari (kiri atas), dingin samar di sisi bayangan; dihitung sebelum tone mapping.
function gaya(warna, kasar=.82, logam=0, extra={}){
  const m = bahan(warna, kasar, logam, extra);
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace("#include <tonemapping_fragment>", `
      float tepi = smoothstep(0.52, 0.96, 1.0 - saturate(dot(normalize(vViewPosition), normal)));
      float terang = smoothstep(-0.25, 0.85, normal.y * 0.75 - normal.x * 0.66);
      vec3 rona = mix(vec3(0.35), diffuseColor.rgb, 0.55);
      float _lum = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));
      gl_FragColor.rgb = mix(gl_FragColor.rgb * 0.92, gl_FragColor.rgb * 1.12, smoothstep(0.16, 0.42, _lum));
      gl_FragColor.rgb += tepi * (terang * vec3(1.9, 1.25, 0.72) + (1.0 - terang) * vec3(0.16, 0.26, 0.48)) * rona;
      #include <tonemapping_fragment>`);
  };
  m.customProgramCacheKey = () => "rim3";
  return m;
}
const MAT_OUTLINE = new THREE.MeshBasicMaterial({color:0x231d1a, side:THREE.BackSide});
function beriOutline(obj, tebal=1.045){
  const tambah = [];
  obj.traverse(o => {
    if (!o.isMesh || !o.geometry || o.userData.noOutline) return;
    if (o.material && (o.material.transparent || (o.material.emissive && (o.material.emissive.r + o.material.emissive.g + o.material.emissive.b) > 0.2))) return;
    const h = new THREE.Mesh(o.geometry, MAT_OUTLINE);
    h.position.copy(o.position); h.quaternion.copy(o.quaternion);
    h.scale.set(o.scale.x * tebal, o.scale.y * tebal, o.scale.z * tebal);
    h.castShadow = false; h.receiveShadow = false; h.userData.noOutline = true;
    tambah.push([o.parent, h]);
  });
  tambah.forEach(([induk, h]) => induk && induk.add(h));
}
// tekstur kain: anyaman, jahitan, dan bayangan lipatan (putih, dikalikan warna jaket). u = keliling badan, 0 = punggung
const texKain = tekstur(512, 256, (x,w,h) => {
  x.fillStyle = "#f2f2f2"; x.fillRect(0,0,w,h);
  bintik(x,w,h,9000,["rgba(0,0,0,.05)","rgba(255,255,255,.35)"]);
  const lipat = (x1,y1,cx,cy,x2,y2,tebal) => {
    [[tebal*2.2,"rgba(0,0,0,.05)",0],[tebal,"rgba(0,0,0,.11)",0],[tebal*.7,"rgba(255,255,255,.55)",-tebal]].forEach(([l,c,g]) => {
      x.strokeStyle = c; x.lineWidth = l; x.lineCap = "round"; x.beginPath(); x.moveTo(x1,y1+g); x.quadraticCurveTo(cx,cy+g,x2,y2+g); x.stroke(); });
  };
  for (const o of [0, w]){                                   // di sekitar punggung (tepi kiri dan kanan kanvas)
    lipat(o-96,150, o-40,196, o-8,214, 9); lipat(o+96,142, o+44,190, o+10,216, 9);
    lipat(o-78,96, o-52,120, o-20,126, 6); lipat(o+70,182, o+38,205, o+14,236, 6);
  }
  [128,384].forEach(cx => { lipat(cx-40,90, cx,126, cx+44,150, 8); lipat(cx-30,190, cx,208, cx+36,200, 6); });
  const jahit = (pts) => {
    x.strokeStyle = "rgba(0,0,0,.34)"; x.lineWidth = 3; x.beginPath(); x.moveTo(...pts[0]); pts.slice(1).forEach(q => x.lineTo(...q)); x.stroke();
    x.strokeStyle = "rgba(0,0,0,.28)"; x.lineWidth = 1.5; x.setLineDash([5,4]); x.beginPath(); x.moveTo(pts[0][0],pts[0][1]+5); pts.slice(1).forEach(q => x.lineTo(q[0],q[1]+5)); x.stroke(); x.setLineDash([]);
  };
  jahit([[0,78],[44,70],[92,54],[128,48]]); jahit([[w,78],[w-44,70],[w-92,54],[w-128,48]]);      // yoke punggung
  jahit([[2,80],[2,h]]); jahit([[w-4,80],[w-4,h]]); jahit([[128,50],[128,h]]); jahit([[384,50],[384,h]]);
  jahit([[0,h-22],[w,h-22]]);
});
const TOKOH = [
  { kulit:0xb98562, rambut:0x231f1e, helm:0xc8c3b3, topi:0x2f3338, garisTopi:0xc2593f, kacamata:0x20242a, jaket:0x3f9a5a, kaos:0xf4f0e6,
    celana:0x283249, kaus:0xf5f3ee, garis1:0xe8552f, garis2:0x23354a, sepatu:0xeae4d8, sol:0xb98249, tas:0x2b2622,
    rangka:0x12806a, aksen:0x12806a, sadel:0x7a4526, cewek:false, nomor:"W 4021 NG" },
  { kulit:0xc18e6b, rambut:0x231f1e, helm:0xf1ede4, topi:0xc2593f, garisTopi:0xc2593f, kacamata:0x5c3b28, jaket:0xef6434, kaos:0xfff6e6,
    celana:0x8b9489, kaus:0xf5f0e6, garis1:0x4b7f7d, garis2:0xd1a33a, sepatu:0xf2ece1, sol:0xb98249, tas:0xe6dac7,
    rangka:0xeae2d3, aksen:0x4b7f7d, sadel:0x7a4f32, cewek:true, nomor:"W 2708 NI" }
];

// ---------- potongan tubuh ----------
const geoRuas = {};
function ruas(induk, mat, r1, r2){          // silinder meruncing sepanjang 1 satuan, diarahkan tiap frame
  const k = r1 + "-" + r2;
  const g = geoRuas[k] || (geoRuas[k] = new THREE.CylinderGeometry(r2, r1, 1, 10, 1, true));
  return pasang(induk, g, mat, 0, 0, 0);
}
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3(), _p = new THREE.Vector3();
function arahkan(mesh, a, b, dari=0, sampai=1){
  _d.subVectors(b, a); const L2 = _d.length();
  mesh.position.copy(a).addScaledVector(_d, (dari + sampai)/2);
  mesh.scale.set(1, L2*(sampai - dari), 1);
  mesh.quaternion.setFromUnitVectors(ATAS, _d.divideScalar(L2));
}
// IK dua tulang: cari lutut/siku dari pangkal, ujung, panjang tulang, dan arah tekuk
function tekuk(pangkal, ujung, l1, l2, kutub, hasil){
  _d.subVectors(ujung, pangkal);
  const d = Math.min(_d.length(), l1 + l2 - .001); _d.normalize();
  const a = (l1*l1 - l2*l2 + d*d) / (2*d), h = Math.sqrt(Math.max(0, l1*l1 - a*a));
  _p.copy(kutub).addScaledVector(_d, -kutub.dot(_d)).normalize();
  return hasil.copy(pangkal).addScaledVector(_d, a).addScaledVector(_p, h);
}
function sepatu(T){
  const g = new THREE.Group();
  panel(g, T.sepatu, [[-.09,-.045,.02],[.15,-.045,.03],[.14,.005,.04],[.03,.045,.04],[-.085,.06,.04]], .115, {halus:.022});
  panel(g, T.sol, [[-.095,-.078,.012],[.16,-.078,.025],[.158,-.045,.008],[-.095,-.045,.008]], .128, {halus:.008});
  kotak(g, T.garis, 0,.0,.02, .119,.012,.1);
  return gabung(g);
}
// Tangan menggenggam: pusatnya di sumbu grip, X = sepanjang grip (jari kelingking di luar), Z = ke arah pergelangan.
// r = jari-jari grip, sehingga jari melingkar pas di grip tipis maupun gemuk. Sepeda: ibu jari di sisi dalam tanduk stang.
const PERGELANGAN = [.02, .08];                                  // tinggi & jarak pergelangan dari pusat grip
function tanganGenggam(T, s, r, sepeda){
  const g = new THREE.Group(), R = r + .011, lingkar = (x, sudut, j) => [s*x, Math.cos(sudut)*j, -Math.sin(sudut)*j];
  const jari = (mat, x, tebal, dalam) => {
    const t = [[.1, R + .008], [1.25, R + .006], [2.35, R + .001], [3.3, R - .001]].map(([a, j]) => lingkar(x, a, j - dalam));
    batang(g, mat, [s*x*.62, .021 - dalam, .068], t[0], tebal*1.12);                    // punggung tangan
    for (let i = 0; i < 3; i++) batang(g, mat, t[i], t[i+1], tebal*(1 - i*.06));
  };
  [[-.0325,.0118],[-.0108,.0123],[.0108,.0119],[.0315,.0106]].forEach(([x, tebal]) => jari(T.kulitLengan, x, tebal, 0));
  [-.0217, 0, .0212].forEach(x => jari(T.kulitGelap, x, .0085, .0045));                 // celah antarjari
  bola(g, T.kulitLengan, 0,.012,.046, .036,.017,.036);
  bola(g, T.kulitLengan, 0,PERGELANGAN[0],PERGELANGAN[1], .027,.023,.026);
  bola(g, T.kulitLengan, s*-.027,.008,.047, .018,.017,.028);
  const jempol = sepeda ? [[-.03,.012,.05],[-.06,.012,.016],[-.066,.002,-.018]] : [[-.031,.008,.05],[-.05,.002,R*.75],[-.054,-R*.8,R*.35]];
  for (let i = 0; i < 2; i++) batang(g, T.kulitLengan, [s*jempol[i][0], ...jempol[i].slice(1)], [s*jempol[i+1][0], ...jempol[i+1].slice(1)], .0132 - i*.001);
  return gabung(g);
}
const _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _m = new THREE.Matrix4();
// Putar tangan: x = arah grip (ke kanan), belakang = arah kira-kira ke lengan. Tegak lurusnya dihitung agar pergelangan tidak terpelintir.
function putarTangan(mesh, x, belakang){
  _x.copy(x).normalize(); _z.copy(belakang).addScaledVector(_x, -belakang.dot(_x)).normalize(); _y.crossVectors(_z, _x);
  mesh.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
}
// Tangan bebas (melambai, pinggang, kecebur): pergelangan tepat di ujung lengan bawah
function tanganBebas(lengan, sumbu){
  _d.subVectors(lengan.S, lengan.U); _p.set(1, 0, 0); if (Math.abs(_d.x) > Math.abs(_d.y) + Math.abs(_d.z)) _p.set(0, 1, 0);
  putarTangan(lengan.tangan, sumbu || _p, _d);
  lengan.tangan.position.copy(lengan.U).addScaledVector(_y, -PERGELANGAN[0]).addScaledVector(_z, -PERGELANGAN[1]);
}
// Profil gaya 3D modular (Atasan/Outer, Celana/Bawahan IK, dan Headgear non-helm)
const GAYA_ATASAN = {
  coach_skena:     { glb:"coach_skena",     lengan:0x1a1c20, lenganGelap:0x121417, lenganPanjang:true },
  varsity_retro:   { glb:"varsity_retro",   lengan:0xe8dec8, lenganGelap:0x1a5238, lenganPanjang:true },
  work_denim:      { glb:"work_denim",      lengan:0x3a587e, lenganGelap:0x273d5a, lenganPanjang:true },
  gorp_vest:       { glb:"gorp_vest",       lengan:0xf2efe8, lenganGelap:0xd8d2c6, lenganPanjang:false },
  tracktop_90:     { glb:"tracktop_90",     lengan:0x1e2c4a, lenganGelap:0xe8dec8, lenganPanjang:true },
  hoodie_boxy:     { glb:"hoodie_boxy",     lengan:0x2b2f36, lenganGelap:0x1a1c20, lenganPanjang:true, lebarLengan:1.12 },
  croptop_kalcer:  { glb:"croptop_kalcer",  lengan:0xe8dec8, lenganGelap:0x8ca086, lenganPanjang:false, punyaCewe:true },
  croptop_y2k:     { glb:"croptop_y2k",     lengan:0x1a1c20, lenganGelap:0xf08cae, lenganPanjang:false, punyaCewe:true },
  cropped_leather: { glb:"cropped_leather", lengan:0x26201d, lenganGelap:0x141210, lenganPanjang:true,  punyaCewe:true },
  graphic_tee:     { glb:"graphic_tee",     lengan:0x2b2f36, lenganGelap:0x1a1c20, lenganPanjang:false, punyaCewe:true },
  flannel_skena:   { glb:"flannel_skena",   lengan:0x6e212b, lenganGelap:0x1a1c20, lenganPanjang:true,  punyaCewe:true },
  cardigan_kalcer: { glb:"cardigan_kalcer", lengan:0x76533b, lenganGelap:0x573b29, lenganPanjang:true,  punyaCewe:true },
  haori_slayer:    { glb:"haori_slayer",    lengan:0x209d69, lenganGelap:0x181a1d, lenganPanjang:true, lebarLengan:1.34 },
  haori_api:       { glb:"haori_api",       lengan:0xf2efe8, lenganGelap:0xea6a20, lenganPanjang:true, lebarLengan:1.34 },
  jubah_shinobi:   { glb:"jubah_shinobi",   lengan:0x18191e, lenganGelap:0xa81d26, lenganPanjang:true, lebarLengan:1.36 },
  jubah_scout:     { glb:"jubah_scout",     lengan:0xb8a07a, lenganGelap:0x2f573d, lenganPanjang:true },
  seragam_jp:      { glb:"seragam_jp",      lengan:0x1e2c4a, lenganGelap:0xf2efe8, lenganPanjang:true },
  techwear_wibu:   { glb:"techwear_wibu",   lengan:0x1a1c20, lenganGelap:0x00e5ff, lenganPanjang:true }
};
const GAYA_CELANA = {
  default:         { panjang:false, rPaha:[.092,.078], rBetis:[.058,.038] },
  cargo_short:     { glb:"cargo_short",     warna:0xb8a07a, gelap:0x526243, panjang:false, rPaha:[.104,.094], rBetis:[.058,.038], sakuBesar:true },
  baggy_jorts:     { glb:"baggy_jorts",     warna:0x3a587e, gelap:0x273d5a, panjang:false, rPaha:[.110,.104], rBetis:[.058,.038], sembunyiSaku:true },
  hotpants_kalcer: { glb:"hotpants_kalcer", warna:0x273d5a, gelap:0x1e2f46, panjang:false, rPaha:[.084,.070], rBetis:[.056,.038], pendekBanget:true, sembunyiSaku:true },
  carpenter_short: { glb:"carpenter_short", warna:0x7d4c2b, gelap:0x5a361e, panjang:false, rPaha:[.100,.090], rBetis:[.058,.038], sakuBesar:true },
  baggy_jeans:     { glb:"baggy_jeans",     warna:0x3a587e, gelap:0x273d5a, panjang:true,  rPaha:[.108,.095], rBetis:[.092,.084], cuff:0xd9d2c3, sembunyiSaku:true },
  cargo_panjang:   { glb:"cargo_panjang",   warna:0x4b5a3e, gelap:0x333f2a, panjang:true,  rPaha:[.105,.093], rBetis:[.088,.072], sakuBesar:true },
  parachute:       { glb:"parachute",       warna:0xd8d0be, gelap:0xbab19f, panjang:true,  rPaha:[.118,.108], rBetis:[.104,.068], sembunyiSaku:true },
  work_chino:      { glb:"work_chino",      warna:0xb8a07a, gelap:0x8e7957, panjang:true,  rPaha:[.096,.085], rBetis:[.080,.072], sembunyiSaku:true },
  trackpants:      { glb:"trackpants",      warna:0x1d2026, gelap:0x121418, panjang:true,  rPaha:[.098,.086], rBetis:[.082,.066], strip:0xf2efe8, sembunyiSaku:true },
  hakama:          { glb:"hakama",          warna:0x1e2c4a, gelap:0x141e33, panjang:true,  rPaha:[.124,.118], rBetis:[.114,.106], sembunyiSaku:true },
  rok_plisket:     { glb:"rok_plisket",     warna:0x1e2c4a, gelap:0x141e33, panjang:false, rPaha:[.080,.066], rBetis:[.056,.038], kaosTinggi:true, warnaKaus:0xf5f3ee, sembunyiSaku:true },
  tech_jogger:     { glb:"tech_jogger",     warna:0x1a1c20, gelap:0x2b2f36, panjang:true,  rPaha:[.096,.082], rBetis:[.074,.052], strapPaha:0x00e5ff, sembunyiSaku:true },
  celana_shinobi:  { glb:"celana_shinobi",  warna:0x222938, gelap:0x171c26, panjang:true,  rPaha:[.098,.084], rBetis:[.078,.056], perban:0xf0ece3, sembunyiSaku:true }
};
const NON_HELM_SET = { cap_kalcer:1, bucket_hat:1, beanie_skena:1, beret_kalcer:1, headphone_retro:1, topi_jerami:1, headband_shinobi:1, bando_neko:1, headset_cyber:1 };

function kepala(T){
  const g = new THREE.Group(), r = .112;
  bola(g, T.kulit, 0,0,0, r*.93, r*1.08, r);
  [-1,1].forEach(s => bola(g, T.kulit, s*.104,-.008,.004, .016,.028,.02));
  bola(g, T.kulit, 0,-.015,-.111, .015,.02,.018);
  kotak(g, T.bibir, 0,-.058,-.1, .045,.009,.012);
  [-1,1].forEach(s => { kotak(g, T.lensa, s*.046,.012,-.108, .072,.033,.012).rotation.y = -s*.3; batang(g, T.bingkai, [s*.08,.022,-.098], [s*.107,.012,.01], .006); });
  kotak(g, T.bingkai, 0,.026,-.114, .03,.008,.008);
  for (let i=0;i<13;i++){ const a = -1.5 + i*.25; bola(g, T.rambut, Math.sin(a)*.092, -.012 + (i%3)*.014, Math.cos(a)*.092, .036,.043,.034); }
  if (T.helmGLB){
    if (NON_HELM_SET[T.helmId]){
      // Tambah mahkota rambut atas agar topi/headband/bando tidak memperlihatkan kepala botak
      bola(g, T.rambut, 0,.042,.005, .106,.092,.110);
    } else {
      [-1,1].forEach(s => batang(g, M.hitam, [s*.104,.02,-.01], [s*.05,-.105,-.045], .0045));
    }
    const hasil = gabung(g);
    const glb = T.helmGLB.clone(true);
    hasil.add(glb);
    return hasil;
  }
  pasang(g, GEO_HELM_PEMAIN, T.helm, 0,.026,.006, .128,.124,.142);
  if (T.helmId === "fullface"){
    pasang(g, GEO_CINCIN, T.helm, 0,-.028,-.018, .118,.124,.095).rotation.x = Math.PI/2;
    kotak(g, T.helm, 0,-.055,-.118, .14,.065,.06);
    kotak(g, T.lensa, 0,.018,-.126, .185,.072,.04);
    pasang(g, GEO_CINCIN, T.garisTopi, 0,.06,.006, .13,.142,.045).rotation.x = Math.PI/2;
  } else if (T.helmId === "aero"){
    kotak(g, T.helm, 0,.085,.08, .14,.07,.16);
    pasang(g, GEO_CINCIN, T.garisTopi, 0,.035,.006, .126,.144,.045).rotation.x = Math.PI/2;
    [-.05,0,.05].forEach(x => kotak(g, M.hitam, x,.145,.02, .018,.014,.14));
  } else if (T.helmId === "halfface"){
    pasang(g, GEO_CINCIN, T.garisTopi, 0,.04,.006, .128,.14,.06).rotation.x = Math.PI/2;
    kotak(g, T.lensa, 0,.015,-.128, .175,.075,.025);
  } else {
    pasang(g, GEO_CINCIN, T.garisTopi, 0,.04,.006, .128,.14,.06).rotation.x = Math.PI/2;
    [-.045,0,.045].forEach(x => kotak(g, M.hitam, x,.142,.01, .014,.012,.1));
    panel(g, T.topi, [[.1,.045,.01],[.19,.028,.012],[.19,.043,.008],[.1,.064,.01]], .15, {halus:.006}).rotation.z = T.cewek ? 0 : .09;
    if (!T.cewek) pasang(g, GEO_CINCIN, T.topi, 0,.022,.006, .12,.132,.09).rotation.x = Math.PI/2;
  }
  [-1,1].forEach(s => batang(g, M.hitam, [s*.104,.02,-.01], [s*.05,-.105,-.045], .0045));  // tali helm
  return gabung(g);
}
const GEO_HELM_PEMAIN = new THREE.SphereGeometry(1, 18, 9, 0, Math.PI*2, 0, Math.PI*.54);
const PROFIL_JAKET = [[.126,0],[.144,.02],[.148,.08],[.150,.14],[.156,.2],[.165,.28],[.188,.38],[.178,.45],[.124,.5],[.054,.525]];
const PROFIL_CROP  = [[.134,.18],[.136,.21],[.140,.25],[.150,.30],[.176,.37],[.168,.44],[.114,.498],[.052,.525]];
const PROFIL_CEWE_PINGGANG = [[.146,0],[.136,.05],[.122,.13],[.124,.19],[.142,.27],[.168,.36],[.162,.44],[.110,.498],[.052,.525]];
function lipatan(profil){                        // badan jaket dengan kerutan halus di pinggang
  const g = new THREE.LatheGeometry(profil.map(p => new THREE.Vector2(...p)), 36), a = g.attributes.position, dasar = profil[0][1];
  for (let i=0;i<a.count;i++){
    const x = a.getX(i), y = a.getY(i), z = a.getZ(i), phi = Math.atan2(x, z), kuat = Math.max(0, 1 - Math.abs(y - dasar - .08)/.13);
    const k = 1 + kuat * (.035*Math.sin(phi*5 + y*46) + .018*Math.sin(phi*9 - y*71));
    a.setX(i, x*k); a.setZ(i, z*k);
  }
  g.computeVertexNormals(); return g;
}
const GEO_JAKET = lipatan(PROFIL_JAKET), GEO_JAKET_CROP = lipatan(PROFIL_CROP), GEO_CEWE_PINGGANG = lipatan(PROFIL_CEWE_PINGGANG);
const jariProfil = (profil, y) => {                    // jari-jari profil pada tinggi y
  if (y <= profil[0][1]) return profil[0][0];
  for (let i=1;i<profil.length;i++) if (y <= profil[i][1]){ const [r0,y0] = profil[i-1], [r1,y1] = profil[i]; return r0 + (r1-r0)*(y-y0)/(y1-y0 || 1); }
  return profil[profil.length-1][0];
};
// lembaran yang menempel di permukaan badan: titik(u,v) menghasilkan [sudut, tinggi, tebal]. sudut 0 = punggung
function tempel(induk, mat, permukaan, nu, nv, titik){
  const pos = [], uv = [], idx = [];
  for (let j=0;j<=nv;j++) for (let i=0;i<=nu;i++){
    const [th, y, t] = titik(i/nu, j/nv), [rx, rz] = permukaan(y);
    pos.push((rx + t)*Math.sin(th), y, (rz + t)*Math.cos(th)); uv.push(i/nu, j/nv);
  }
  for (let j=0;j<nv;j++) for (let i=0;i<nu;i++){ const a = j*(nu+1)+i, b = a+nu+1; idx.push(a, a+1, b, a+1, b+1, b); }
  const g = new THREE.BufferGeometry(); g.setIndex(idx);
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos,3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv,2));
  g.computeVertexNormals(); return pasang(induk, g, mat, 0,0,0);
}
function badan(T){
  const g = new THREE.Group(), s = T.cewek ? .92 : .96, sz = T.cewek ? .74 : .66;
  const lathe = (geo, mat, sx, sz2) => pasang(g, geo, mat, 0,0,0, sx, 1, sz2);
  if (!T.atasanGLB){
    if (T.cewek){
      lathe(GEO_CEWE_PINGGANG, T.kaos, s*.96, .66);
      lathe(GEO_JAKET_CROP, T.jaket, s*1.04, sz);
      // Kontur dada feminin stylized untuk Pemudi (menghadap depan -Z)
      [-1, 1].forEach(b => bola(g, T.jaket, b*.056, .342, -.112, .063, .057, .064));
    } else {
      lathe(GEO_JAKET, T.jaket, s, sz);
    }
    pasang(g, GEO_CINCIN, T.jaketGelap, 0, T.cewek ? .185 : .028, 0, (T.cewek ? .138 : .146)*s, .105, .14).rotation.x = Math.PI/2;
    pasang(g, GEO_CINCIN, T.jaketGelap, 0,.505,-.005, .076,.068,.13).rotation.x = Math.PI/2;
    pasang(g, GEO_CINCIN, T.kaos, 0,.52,-.008, .060,.054,.1).rotation.x = Math.PI/2;
    [-1,1].forEach(x => bola(g, T.jaket, x*.156*s,.425,0, .060,.054,.058));
  }
  // Tas selempang bawaan hanya dipakai bila slot tas == "default"
  if (!T.tasGLB && T.tasId !== "kosong"){
    const kulitBadan = y => T.cewek && !T.atasanGLB && y < .18 ? [jariProfil(PROFIL_CEWE_PINGGANG,y)*s*.96, jariProfil(PROFIL_CEWE_PINGGANG,y)*.66] : [jariProfil(T.cewek && !T.atasanGLB ? PROFIL_CROP : PROFIL_JAKET, y)*s, jariProfil(T.cewek && !T.atasanGLB ? PROFIL_CROP : PROFIL_JAKET, y)*sz];
    const jalurTali = [[-.82,.485],[-.3,.405],[.22,.3],[.8,.13],[Math.PI*.6,.14],[Math.PI,.3],[Math.PI*1.5,.45],[Math.PI*2-.82,.485]];
    tempel(g, T.tas, kulitBadan, 56, 1, (u,v) => {
      const k = Math.min(jalurTali.length-2, Math.floor(u*(jalurTali.length-1))), f = u*(jalurTali.length-1) - k, [t0,y0] = jalurTali[k], [t1,y1] = jalurTali[k+1];
      return [t0 + (t1-t0)*f, y0 + (y1-y0)*f + (v - .5)*.032, .006 + (T.atasanGLB ? .012 : 0)];
    });
    const miringTas = -.5, cs = Math.cos(miringTas), sn = Math.sin(miringTas), cy = .255, cth = .22;
    const diTas = (a, b, t) => { const sx = cs*a - sn*b, y = cy + sn*a + cs*b; return [cth + sx/(kulitBadan(y)[1] + .03), y, t + (T.atasanGLB ? .014 : 0)]; };
    tempel(g, T.tas, kulitBadan, 20, 14, (u,v) => {
      const p = u*2-1, q = v*2-1;
      return diTas(p*.098*(1 - .12*q**4), q*.05*(1 - .12*p**4), .005 + .009*Math.pow(Math.max(0, (1 - p**8)*(1 - q**8)), .3));
    });
    tempel(g, T.jaketGelap, kulitBadan, 14, 1, (u,v) => diTas((u*2-1)*.078, .012 + (v-.5)*.006, .0165));
    const kepalaRit = diTas(.08, .006, .019), rk = kulitBadan(kepalaRit[1]);
    bola(g, M.krom, (rk[0]+.019)*Math.sin(kepalaRit[0]), kepalaRit[1], (rk[1]+.019)*Math.cos(kepalaRit[0]), .007,.012,.005);
    if (T.cewek){ batang(g, M.krom, [-.02,.2,.165], [-.035,.15,.17], .0035); bola(g, T.gantungan, -.038,.132,.172, .019,.022,.014); }
  }
  const hasil = g.children.length ? gabung(g) : new THREE.Group();
  if (T.atasanGLB){
    const ag = T.atasanGLB.clone(true);
    // Cowo lebih ramping lurus; cewe memakai mesh curvy _f (atau skala bahu lebih ramping)
    if (T.atasanPakaiCewe) ag.scale.set(0.98, 1, 1);
    else ag.scale.set(T.cewek ? 0.93 : 0.96, 1, T.cewek ? 0.98 : 0.90);
    hasil.add(ag);
  }
  if (T.tasGLB){
    const tg = T.tasGLB.clone(true);
    tg.scale.set(T.cewek ? 0.95 : 0.98, 1, 1);
    hasil.add(tg);
  }
  return hasil;
}function buntutRambut(T){
  const g = new THREE.Group();
  [[0,0,.055],[-.075,.028,.05],[-.145,.045,.04],[-.205,.052,.028]].forEach(([y,z,r], i) => bola(g, T.rambut, Math.sin(i*2)*.012, y, z, r, r*1.45, r*.9));
  pasang(g, GEO_CINCIN, T.topi, 0,-.035,.015, .034,.034,.2).rotation.x = Math.PI/2;
  return gabung(g);
}
function aksesorisMotor(T, induk){
  const g = new THREE.Group();
  panel(g, T.sadel, [[-.75,.91,.03],[-.66,.958,.04],[-.3,.935,.08],[-.14,.972,.035],[.02,.85,.04],[-.6,.87,.03]], .275, {halus:.04});
  if (T.cewek){
    [-1,1].forEach(s => batang(g, T.helm, [s*.2,.62,.99*-1+.34], [s*.2,.9,-.3], .006));
    for (let i=0;i<=6;i++){ const x = -.17 + i*.0567; batang(g, M.krom, [x,.66,-.72], [x,.86,-.74], .006); batang(g, M.krom, [x,.66,-.72], [x,.66,-.92], .006); batang(g, M.krom, [x,.66,-.92], [x,.86,-.94], .006); }
    [.66,.86].forEach(y => [[-.17,-.72,.17,-.72],[-.17,-.93,.17,-.93],[-.17,-.72,-.17,-.93],[.17,-.72,.17,-.93]].forEach(([a,b,c,d]) => batang(g, M.krom, [a,y,b], [c,y,d], .009)));
    pasang(g, SILINDER, T.aksenMat, .07,.82,-.82, .045,.26,.045); pasang(g, SILINDER, M.krom, .07,.96,-.82, .047,.03,.047);
    [-1,1].forEach(s => kotak(g, T.aksenMat, s*.232,.66,.5, .012,.045,.6));
    kotak(g, T.aksenMat, 0,.78,-.625, .09,.3,.02);
  } else {
    [-1,1].forEach(s => { batang(g, M.hitam, [s*.14,.84,.72], [s*.15,.86,1.07], .012); batang(g, M.hitam, [s*.14,.68,.76], [s*.15,.86,1.04], .01); });
    [.86,.97,1.07].forEach(z => batang(g, M.hitam, [-.15,.86,z], [.15,.86,z], .012));
    panel(g, T.kanvas, [[-1.09,.875,.04],[-.87,.875,.04],[-.88,1.04,.07],[-1.08,1.04,.07]], .27, {halus:.025});
    [-.07,.07].forEach(x => kotak(g, T.sadel, x,.955,1.096, .022,.17,.008));
    pasang(g, SILINDER, M.krom, -.205,.63,.62, .037,.22,.037); pasang(g, SILINDER, M.hitam, -.205,.755,.62, .022,.03,.022);
    pasang(g, GEO_CINCIN, M.hitam, -.205,.6,.62, .041,.041,.09).rotation.x = Math.PI/2;
  }
  induk.add(gabung(g));
}

// ---------- rakit pemain ----------
function buatPemain(i, motorId="kalcer", kustom={}){
  const d = TOKOH[i];
  const outfitId = kustom.outfitId || "default";
  const celanaId = kustom.celanaId || "default";
  const tasId    = kustom.tasId    || "default";
  const helmId   = kustom.helmId   || "bogo";
  const ga = GAYA_ATASAN[outfitId] || null;
  const gc = GAYA_CELANA[celanaId] || GAYA_CELANA.default;
  const OGLB = window.OUTFIT_GLB || {};
  const atasanCeweGLB = d.cewek && ga && ga.punyaCewe ? OGLB["atasan:" + ga.glb + "_f"] : null;
  const atasanGLB = atasanCeweGLB || (ga && ga.glb ? OGLB["atasan:" + ga.glb] : null);
  const celanaGLB = gc && gc.glb ? OGLB["celana:" + gc.glb] : null;
  const tasGLB    = tasId !== "default" && tasId !== "kosong" ? OGLB["tas:" + tasId] : null;
  const helmGLB   = OGLB["helm:" + helmId] || null;
  const jaketHex  = ga ? ga.lengan : d.jaket;
  const jaketGelapHex = ga ? ga.lenganGelap : new THREE.Color(d.jaket).multiplyScalar(.62).getHex();
  const celanaHex = gc.warna != null ? gc.warna : d.celana;
  const kausHex   = gc.warnaKaus != null ? gc.warnaKaus : d.kaus;
  const helmWarna = kustom.helmWarna != null ? kustom.helmWarna : d.helm;
  const T = { kulit:gaya(d.kulit,.62), kulitLengan:bahan(d.kulit,.8), kulitGelap:bahan(new THREE.Color(d.kulit).multiplyScalar(.6).getHex(),.9),   // lengan tanpa rim light: dilihat searah dari POV, rim-nya menyilaukan
    rambut:gaya(d.rambut,.7), helm:gaya(helmWarna,.55, helmId==="fullface" ? .25 : 0), helmId, helmGLB, topi:gaya(d.topi), garisTopi:gaya(d.garisTopi),
    lensa:gaya(d.kacamata,.1,.85), bingkai:gaya(d.kacamata,.4), bibir:gaya(0x9a5548,.6),
    jaket:gaya(jaketHex,.86,0,{map:texKain, bumpMap:texKain, bumpScale:.006}), jaketGelap:gaya(jaketGelapHex,.84),
    kaos:gaya(d.kaos,.9), celana:gaya(celanaHex,.85), celanaGelap:gaya(gc.gelap != null ? gc.gelap : new THREE.Color(celanaHex).multiplyScalar(.75).getHex(), .86),
    kaus:gaya(kausHex,.9), garis:gaya(d.garis1), garis2:gaya(d.garis2), sepatu:gaya(d.sepatu,.7), sol:gaya(d.sol,.8),
    tas:gaya(d.tas,.8), uv:gaya(0x36383d,.75), manik:gaya(0xc2593f,.5), gantungan:gaya(0xd1a33a,.4,.5), kanvas:gaya(0x5e5346,.92), sadel:gaya(d.sadel,.65),
    aksenMat:gaya(d.aksen,.35,.5), helmTopi:null, cewek:d.cewek, outfitId, tasId, atasanGLB, atasanPakaiCewe:!!atasanCeweGLB, tasGLB };
  const akar = new THREE.Group();
  const kendaraanGrup = new THREE.Group();
  akar.add(kendaraanGrup);
  const roda = [], lari = motorId === "lari";
  if (lari && kustom.catWarna != null) T.sepatu = gaya(kustom.catWarna,.7);              // tanpa kendaraan: warna cat jadi warna sepatu
  const glbMotor = motorId && motorId !== "kalcer" && window.MOTOR_PEMAIN_GLB && window.MOTOR_PEMAIN_GLB[motorId];

  let motorMeshRef = null, kakiCeleng = null;
  if (glbMotor){
    const m = glbMotor.clone(true);
    motorMeshRef = m;
    let lampuGlb = null;
    const catCol = kustom.catWarna != null ? new THREE.Color(kustom.catWarna) : null;
    let punyaCat = false;                          // model yang bodinya ditandai "cat_": hanya bagian itu yang ganti warna
    m.traverse(o => {
      if (o.name === "celeng_leg_fl" || o.name === "celeng_leg_fr" || o.name === "celeng_leg_rl" || o.name === "celeng_leg_rr"){
        if (!kakiCeleng) kakiCeleng = {};
        kakiCeleng[o.name.slice(-2)] = o;
      }
      if (o.isMesh && o.material && /^cat_/.test(o.material.name)) punyaCat = true;
    });
    m.traverse(o => {
      if (!o.isMesh || !o.material) return;
      const mn = (o.material.name || "").toLowerCase();
      if (mn.includes("taillight")) lampuGlb = o;
      if (punyaCat){
        if (catCol && mn.startsWith("cat_")){ o.material = o.material.clone(); o.material.color.copy(catCol).convertSRGBToLinear(); }
      } else if (catCol && !mn.includes("tire") && !mn.includes("ban") && !mn.includes("wheel") && !mn.includes("glass") && !mn.includes("light") && !mn.includes("chrome") && !mn.includes("seat") && !mn.includes("jok") && o.material.color){
        const lum = o.material.color.r*.3 + o.material.color.g*.59 + o.material.color.b*.11;
        if (lum > 0.14){ o.material = o.material.clone(); o.material.color.lerp(catCol, 0.72); }
      }
    });
    kendaraanGrup.add(m);
    akar.userData.lampu = lampuGlb || { material: M.rem };
  } else if (lari){
    akar.userData.lampu = { material: M.rem };
  } else {
    RODA_LEPAS = true;
    const m = gabung(motor(kustom.catWarna != null ? kustom.catWarna : d.rangka, null, d.nomor));
    RODA_LEPAS = false;
    m.traverse(o => { if (o.userData.roda) roda.push(o); if (o.name === "lampu") akar.userData.lampu = o; });
    const dinding = gaya(0xc9b28a,.8), geoDinding = new THREE.TorusGeometry(.215,.018,5,24);
    roda.forEach(r => { [-1,1].forEach(s => { const c = pasang(r, geoDinding, dinding, s*.074,0,0); c.rotation.y = Math.PI/2; }); });
    m.scale.x = 1.12; kendaraanGrup.add(m); aksesorisMotor(T, kendaraanGrup);                        // motor sedikit lebih gemuk
  }

  const orang = new THREE.Group();
  akar.add(orang);
  const pinggul = new THREE.Group(); orang.add(pinggul);
  // Proporsi fisik berbeda: cewe pinggul lebih curvy & berisi, cowo lebih ramping/kurus normal
  bola(pinggul, T.celana, 0,0,0, d.cewek ? .168 : .134, d.cewek ? .112 : .098, d.cewek ? .142 : .118);
  if (celanaGLB){
    const cg = celanaGLB.clone(true);
    cg.scale.set(d.cewek ? 1.08 : 0.94, 1, d.cewek ? 1.06 : 0.94);
    pinggul.add(cg);
  } else {
    pasang(pinggul, GEO_CINCIN, M.hitam, 0,.06,0, d.cewek ? .132 : .126, .100, .115).rotation.x = Math.PI/2;
  }
  const torso = badan(T); orang.add(torso);
  const leher = ruas(orang, T.kulit, .05, .046);
  const muka = kepala(T); orang.add(muka); muka.scale.setScalar(1.17);              // proporsi stylized: kepala dan helm lebih besar
  const buntut = d.cewek ? buntutRambut(T) : null; if (buntut){ muka.add(buntut); buntut.position.set(0,-.05,.11); }
  const pose = POSE_MOTOR[glbMotor || lari ? motorId : "kalcer"] || POSE_MOTOR.kalcer;
  const pnj = !!gc.panjang;
  const fKaki = d.cewek ? 1.05 : 0.93;
  const rP0 = gc.rPaha[0] * fKaki, rP1 = gc.rPaha[1] * fKaki, rB0 = gc.rBetis[0] * (pnj ? fKaki : (d.cewek ? 0.96 : 0.94)), rB1 = gc.rBetis[1] * (pnj ? fKaki : (d.cewek ? 0.95 : 0.94));
  const matBetis = pnj ? T.celana : T.kulit;
  const matLutut = pnj ? T.celana : T.kulit;
  const matUjung = gc.cuff != null ? gaya(gc.cuff, .85) : (pnj ? T.celanaGelap : T.celana);
  const matStrip = gc.strip != null ? gaya(gc.strip, .82) : (gc.strapPaha != null ? gaya(gc.strapPaha, .35) : (gc.perban != null ? gaya(gc.perban, .88) : null));
  const lPnj = !!(ga && ga.lenganPanjang);
  const lSk = ((ga && ga.lebarLengan) || 1) * (d.cewek ? 0.90 : 0.93);
  const sembunyikan = m => { if (m){ m.visible = false; m.userData.sembunyi = true; } };
  const sisi = [-1,1].map(s => {
    const sakuSz = gc.sakuBesar ? [.065,.135,.11] : [.05,.1,.09];
    const sakuMesh = kotak(orang, gc.sakuBesar ? T.celanaGelap : T.celana, 0,0,0, sakuSz[0],sakuSz[1],sakuSz[2]);
    if (gc.sembunyiSaku) sembunyikan(sakuMesh);
    const kaki = {
      paha:ruas(orang, (gc.kaosTinggi || gc.pendekBanget) ? T.kulit : T.celana, rP0, rP1),
      celanaAtas:gc.pendekBanget ? ruas(orang, T.celana, rP0 * 1.05, rP1 * 1.04) : null,
      ujungCelana:ruas(orang, matUjung, pnj ? rB1 * 1.03 : rP1 * 1.04, pnj ? rB1 * 1.02 : rP1 * 1.01),
      saku:sakuMesh,
      lutut:bola(orang, matLutut, 0,0,0, pnj ? rB0 * .96 : .055),
      betis:ruas(orang, matBetis, rB0, rB1),
      kaus:ruas(orang, T.kaus, gc.kaosTinggi ? .054 : .05, .041),
      g1:ruas(orang, T.garis, gc.kaosTinggi ? .056 : .052, gc.kaosTinggi ? .055 : .051),
      g2:ruas(orang, T.garis2, gc.kaosTinggi ? .054 : .05, gc.kaosTinggi ? .053 : .049),
      aksenPaha:matStrip && (gc.strapPaha || (gc.perban && s > 0)) ? ruas(orang, matStrip, rP0 * 1.04, rP1 * 1.04) : null,
      stripBetis:matStrip && gc.strip ? kotak(orang, matStrip, 0,0,0, .016, .38, .022) : null,
      sepatu:sepatu(T), L:new THREE.Vector3(), P:new THREE.Vector3(), U:new THREE.Vector3(),
      panjang:pnj, kaosTinggi:!!gc.kaosTinggi, pendekBanget:!!gc.pendekBanget, punyaCuff:gc.cuff != null
    };
    if (pnj){ sembunyikan(kaki.kaus); sembunyikan(kaki.g1); sembunyikan(kaki.g2); }
    if (gc.kaosTinggi || gc.pendekBanget) sembunyikan(kaki.ujungCelana);
    orang.add(kaki.sepatu);
    const uv = !d.cewek && s < 0 && !lPnj;
    const matBawah = lPnj ? T.jaket : (uv ? T.uv : T.kulitLengan);
    const matSiku  = lPnj ? T.jaket : (uv ? T.uv : T.kulitLengan);
    const lengan = {
      atas:ruas(orang, T.jaket, .066 * lSk, .052 * lSk),
      manset:ruas(orang, T.jaketGelap, (lPnj ? .044 : .056) * lSk, (lPnj ? .042 : .055) * lSk),
      siku:bola(orang, matSiku, 0,0,0, .044 * Math.min(1.22, lSk)),
      bawah:ruas(orang, matBawah, (lPnj ? .052 : .043) * lSk, (lPnj ? .038 : .028) * lSk),
      tangan:tanganGenggam(T, s, pose.grip.r, pose.tanduk),
      jam:s < 0 ? ruas(orang, M.hitam, .036, .035) : ruas(orang, T.manik, .033, .033),
      L:new THREE.Vector3(), S:new THREE.Vector3(), U:new THREE.Vector3(), lPnj
    };
    if (lPnj) sembunyikan(lengan.jam);
    orang.add(lengan.tangan);
    return {s, kaki, lengan};
  });
  akar.userData.rig = { roda, kendaraan:kendaraanGrup, pinggul, torso, leher, muka, buntut, sisi, orang, pose, motorMesh:motorMeshRef, kakiCeleng, punyaRok:(celanaId === "rok_plisket" || celanaId === "hakama"), keadaan:{condong:pose.leanIdle, kakiTurun:1, toleh:0, ayun:0, putar:0, gerak:0, ninja:0} };
  beriOutline(torso, 1.045); beriOutline(muka, 1.045);
  animasi(akar.userData.rig, {v:0, belok:0, kena:0, basah:false, miring:0, t:0, jarak:0});
  return akar;
}

// Koordinat IK presisi per-motor hasil pengukuran grid 0.1m di Blender (jok, grip stang, footpeg/dek, condong badan, & gowes pedal)
const POSE_MOTOR = {
  kalcer:    { seatY:1.015, seatZ:0.17, grip:{a:[0.270, 1.084, -0.497], b:[0.440, 1.077, -0.493], r:0.027}, foot:[0.135, 0.47, -0.36], footIdle:[-0.36, 0.12, -0.02], leanIdle:0.14, leanRide:0.30 },
  vario:     { seatY:0.795, seatZ:0.22, grip:{a:[0.226, 0.989, -0.305], b:[0.336, 0.989, -0.272], r:0.015}, foot:[0.16,  0.38, -0.16], footIdle:[-0.34, 0.12,  0.04], leanIdle:0.06, leanRide:0.16 },
  supra:     { seatY:0.805, seatZ:0.24, grip:{a:[0.200, 1.007, -0.282], b:[0.345, 1.005, -0.252], r:0.019}, foot:[0.22,  0.35, -0.10], footIdle:[-0.35, 0.12,  0.05], leanIdle:0.10, leanRide:0.22 },
  drag:      { seatY:0.755, seatZ:0.20, grip:{a:[0.226, 0.809, -0.464], b:[0.357, 0.769, -0.420], r:0.017}, foot:[0.25,  0.33,  0.04], footIdle:[-0.35, 0.12,  0.08], leanIdle:0.54, leanRide:0.72 },
  aerox:     { seatY:0.725, seatZ:0.18, grip:{a:[0.236, 0.924, -0.370], b:[0.340, 0.905, -0.338], r:0.017}, foot:[0.20,  0.33, -0.18], footIdle:[-0.35, 0.12,  0.04], leanIdle:0.20, leanRide:0.34 },
  rxking:    { seatY:0.865, seatZ:0.30, grip:{a:[0.210, 1.027, -0.285], b:[0.330, 1.027, -0.232], r:0.017}, foot:[0.25,  0.37,  0.08], footIdle:[-0.35, 0.12,  0.06], leanIdle:0.14, leanRide:0.28 },
  vespa_std: { seatY:0.875, seatZ:0.15, grip:{a:[0.205, 1.010, -0.285], b:[0.290, 1.013, -0.272], r:0.018}, foot:[0.16,  0.40, -0.15], footIdle:[-0.35, 0.12,  0.02], leanIdle:0.08, leanRide:0.18 },
  vespa_2t:  { seatY:0.825, seatZ:0.26, grip:{a:[0.310, 0.952, -0.353], b:[0.465, 0.940, -0.323], r:0.034}, foot:[0.18,  0.32, -0.10], footIdle:[-0.35, 0.12,  0.04], leanIdle:0.24, leanRide:0.36 },
  rb_canyon: { seatY:1.095, seatZ:0.26, grip:{a:[0.214, 0.918, -0.455], b:[0.219, 0.945, -0.545], r:0.02}, foot:[0.14,  0.39,  0.08], footIdle:[-0.30, 0.12,  0.08], leanIdle:0.65, leanRide:0.88, gowes:true, crank:[0.14, 0.39, 0.08, 0.165] },
  rb_fixie:  { seatY:1.085, seatZ:0.24, grip:{a:[0.180, 0.942, -0.440], b:[0.180, 0.957, -0.535], r:0.017}, foot:[0.15,  0.36,  0.07], footIdle:[-0.30, 0.12,  0.07], leanIdle:0.56, leanRide:0.78, gowes:true, crank:[0.15, 0.36, 0.07, 0.165] },
  pcx:       { seatY:0.830, seatZ:0.20, grip:{a:[0.218, 1.021, -0.206], b:[0.303, 1.003, -0.178], r:0.017}, foot:[0.17,  0.35, -0.20], footIdle:[-0.36, 0.12,  0.04], leanIdle:0.08, leanRide:0.18 },
  nmax:      { seatY:0.770, seatZ:0.24, grip:{a:[0.285, 1.010, -0.095], b:[0.370, 1.002, -0.037], r:0.012}, foot:[0.17,  0.35, -0.18], footIdle:[-0.36, 0.12,  0.06], leanIdle:0.06, leanRide:0.15 },
  mtb:       { seatY:1.055, seatZ:0.29, grip:{a:[0.225, 1.062, -0.331], b:[0.312, 1.062, -0.318], r:0.015}, foot:[0.15,  0.40,  0.12], footIdle:[-0.32, 0.12,  0.10], leanIdle:0.40, leanRide:0.54, gowes:true, stangRata:true, crank:[0.15, 0.40, 0.12, 0.165] },
  herex:     { seatY:0.865, seatZ:0.28, grip:{a:[0.225, 1.031, -0.272], b:[0.325, 1.027, -0.235], r:0.015}, foot:[0.24,  0.37,  0.06], footIdle:[-0.35, 0.12,  0.06], leanIdle:0.16, leanRide:0.32 },
  aerox_mod: { seatY:0.755, seatZ:0.20, grip:{a:[0.226, 0.908, -0.390], b:[0.331, 0.905, -0.360], r:0.017}, foot:[0.20,  0.33, -0.18], footIdle:[-0.35, 0.12,  0.04], leanIdle:0.22, leanRide:0.38 },
  nmax_mod:  { seatY:0.770, seatZ:0.24, grip:{a:[0.285, 1.023, -0.112], b:[0.370, 1.003, -0.062], r:0.012}, foot:[0.17,  0.35, -0.18], footIdle:[-0.36, 0.12,  0.06], leanIdle:0.06, leanRide:0.15 },
  pcx_mod:   { seatY:0.820, seatZ:0.22, grip:{a:[0.225, 1.020, -0.208], b:[0.315, 1.001, -0.171], r:0.018}, foot:[0.17,  0.35, -0.20], footIdle:[-0.36, 0.12,  0.04], leanIdle:0.08, leanRide:0.18 },
  supra_mod: { seatY:0.800, seatZ:0.24, grip:{a:[0.215, 1.027, -0.285], b:[0.335, 1.025, -0.258], r:0.019}, foot:[0.22,  0.35, -0.10], footIdle:[-0.35, 0.12,  0.05], leanIdle:0.12, leanRide:0.26 },
  selis:     { seatY:0.735, seatZ:0.24, grip:{a:[0.374, 0.881, -0.173], b:[0.458, 0.887, -0.096], r:0.020}, foot:[0.17,  0.32, -0.14], footIdle:[-0.32, 0.12,  0.04], leanIdle:0.04, leanRide:0.12 },
  viar:      { seatY:0.825, seatZ:-0.28, grip:{a:[0.215, 0.979, -0.689], b:[0.305, 0.977, -0.657], r:0.014}, foot:[0.24,  0.37, -0.48], footIdle:[-0.36, 0.12, -0.45], leanIdle:0.12, leanRide:0.24, fotoX:1.12 },
  cb_celeng: { seatY:1.105, seatZ:0.34, grip:{a:[0.225, 1.245, -0.355], b:[0.345, 1.255, -0.320], r:0.019}, foot:[0.28,  0.62,  0.06], footIdle:[-0.38, 0.14,  0.10], leanIdle:0.14, leanRide:0.32, celeng:true, fotoX:0.96 },
  lari:      { seatY:0.890, seatZ:0.00, grip:{a:[0.160, 1.120, -0.420], b:[0.240, 1.120, -0.420], r:0.012}, foot:[0.11,  0.09,  0.00], footIdle:[-0.11, 0.09,  0.00], leanIdle:0.00, leanRide:0.16, lari:true }
};
// grip = ujung dalam (a) & luar (b) karet stang kanan, r = tebalnya; stang kiri cerminannya. Tangan menggenggam di tengahnya.
Object.values(POSE_MOTOR).forEach(p => {
  const t = p.grip.a.map((v, i) => (v + p.grip.b[i])/2);
  p.tanduk = !!p.gowes && !p.stangRata;            // roadbike & fixie menggenggam tanduk; MTB menggenggam stang rata seperti motor
  p.handR = t; p.handL = [-t[0], t[1], t[2]];
});

// Helper penempatan ujung celana, aksen paha/strip, kaos kaki tinggi, serta manset lengan panjang vs pendek
function pasangKakiAksen(kaki, s){
  if (kaki.panjang){
    arahkan(kaki.paha, kaki.L, kaki.P, 0, 1.0);
    arahkan(kaki.ujungCelana, kaki.P, kaki.U, kaki.punyaCuff ? .84 : .88, 1.0);
    if (kaki.stripBetis){
      kaki.stripBetis.position.copy(kaki.P).lerp(kaki.U, .5);
      kaki.stripBetis.position.x += s * .074;
      kaki.stripBetis.quaternion.copy(kaki.betis.quaternion);
    }
  } else {
    arahkan(kaki.paha, kaki.L, kaki.P, 0, kaki.pendekBanget ? 1.0 : .88);
    if (kaki.celanaAtas) arahkan(kaki.celanaAtas, kaki.L, kaki.P, 0, .42);
    arahkan(kaki.ujungCelana, kaki.L, kaki.P, .86, .98);
    if (kaki.kaosTinggi){
      arahkan(kaki.kaus, kaki.P, kaki.U, .08, 1.02);
      arahkan(kaki.g1, kaki.P, kaki.U, .12, .16);
      arahkan(kaki.g2, kaki.P, kaki.U, .19, .22);
    } else {
      arahkan(kaki.kaus, kaki.P, kaki.U, .56, 1.02);
      arahkan(kaki.g1, kaki.P, kaki.U, .6, .64);
      arahkan(kaki.g2, kaki.P, kaki.U, .67, .7);
    }
  }
  if (kaki.aksenPaha) arahkan(kaki.aksenPaha, kaki.L, kaki.P, .42, .68);
  kaki.saku.position.copy(kaki.L).lerp(kaki.P, .66);
  kaki.saku.position.x += s * .072;
  kaki.saku.quaternion.copy(kaki.paha.quaternion);
  kaki.lutut.position.copy(kaki.P);
  arahkan(kaki.betis, kaki.P, kaki.U);
}
function pasangLenganAksen(lengan, atas=.305){
  if (lengan.lPnj){
    arahkan(lengan.atas, lengan.L, lengan.S, 0, 1.0);
    lengan.siku.position.copy(lengan.S);
    arahkan(lengan.bawah, lengan.S, lengan.U, 0, .92);
    arahkan(lengan.manset, lengan.S, lengan.U, .86, .98);
  } else {
    arahkan(lengan.atas, lengan.L, lengan.S, 0, 1 - .043/atas);
    arahkan(lengan.manset, lengan.L, lengan.S, 1 - .061/atas, 1 - .03/atas);
    lengan.siku.position.copy(lengan.S);
    arahkan(lengan.bawah, lengan.S, lengan.U);
    arahkan(lengan.jam, lengan.S, lengan.U, .84, .9);
  }
}

// Tangan menempel di grip; pergelangan mengikuti arah lengan, lalu siku dihitung dari pergelangan
function tanganDiStang(lengan, s, p){
  const hg = s < 0 ? p.handL : p.handR, ga = p.grip.a, gb = p.grip.b;
  if (p.tanduk) _a.set(1, -s*.42, s*.12); else _a.set(gb[0] - ga[0], s*(gb[1] - ga[1]), s*(gb[2] - ga[2]));
  _b.set(hg[0], hg[1], hg[2]); if (p.tanduk) _b.x += s*.014;
  _p.subVectors(lengan.L, _b); _p.y *= .4; if (p.tanduk) _p.x *= .3;
  lengan.tangan.position.copy(_b); putarTangan(lengan.tangan, _a, _p);
  lengan.U.copy(_b).addScaledVector(_y, PERGELANGAN[0]).addScaledVector(_z, PERGELANGAN[1]);
}

// ---------- animasi prosedural ----------
const kutubKaki = new THREE.Vector3(0,.25,-1), kutubTangan = new THREE.Vector3(), bahu = new THREE.Vector3(), tengkuk = new THREE.Vector3();
function animasi(r, a){
  const k = r.keadaan, p = r.pose || POSE_MOTOR.kalcer, halusK = a.t ? .14 : 1;
  if (r.jaran) r.jaran.visible = false;
  // Reset transform kendaraan kecuali saat kecelakaan (ndlosor)
  if (r.kendaraan && !a.ndlosor){
    r.kendaraan.position.set(0, 0, 0);
    r.kendaraan.rotation.set(0, 0, 0);
  }
  if (a.ndlosor){
    // Adegan APESSS (GTA WASTED): motor rebah jatuh ke samping di aspal, karakter terpental ndlosor tengkurap!
    const e = 1 - Math.pow(1 - Math.min(1, (a.gagalT || 0) / 0.42), 3);
    if (r.kendaraan && !p.lari){
      r.kendaraan.position.set(0.46 * e, 0.24 * e, -0.35 * e);
      r.kendaraan.rotation.set(0.06 * e, 0.36 * e, -1.36 * e);
    }
    const kedut = Math.sin((a.t || 0) * 5.2) * 0.025;
    r.orang.position.set(p.lari ? 0 : (-0.88 * e), 0.16 + 0.16 * (1 - e), 0.38 * e);
    r.orang.rotation.set(-Math.PI * 0.48 * e, 0.38 * e, 0.22 * e);
    r.pinggul.rotation.set(0, 0, 0);
    const hy = 0.88, hz = 0;
    r.pinggul.position.set(0, hy, hz);
    r.torso.position.set(0, hy + .02, hz);
    r.torso.rotation.set(-0.08, 0.12, kedut);
    r.torso.updateMatrix();
    tengkuk.set(0, .515, 0).applyMatrix4(r.torso.matrix);
    r.muka.position.set(tengkuk.x, tengkuk.y + .12, tengkuk.z - .02);
    r.muka.rotation.set(0.22, 0.55 + kedut * 2, 0.28);
    _a.copy(tengkuk); _a.y -= .02; _b.copy(r.muka.position); _b.y -= .06; arahkan(r.leher, _a, _b);
    if (r.buntut) r.buntut.rotation.set(0.25, 0, kedut * 3);
    for (const {s, kaki, lengan} of r.sisi){
      kaki.L.set(s * .10, hy - .02, 0);
      kaki.U.set(s * (s > 0 ? .32 : .18), 0.12 + (s > 0 ? 0.06 : 0), s > 0 ? 0.14 : -0.10);
      tekuk(kaki.L, kaki.U, .43, .43, kutubKaki.set(s * .35, .15, -1), kaki.P);
      pasangKakiAksen(kaki, s);
      kaki.sepatu.position.set(kaki.U.x, kaki.U.y - .03, kaki.U.z);
      kaki.sepatu.rotation.set(0.65, s * .4, s * .25);

      lengan.L.set(s * (r.buntut ? .165 : .188), .43, 0).applyMatrix4(r.torso.matrix);
      lengan.U.set(s * (s > 0 ? .58 : .42), hy + (s > 0 ? .56 : .34) + kedut, s > 0 ? -.12 : .08);
      tekuk(lengan.L, lengan.U, .305, .3, kutubTangan.set(s * .85, .25, .45), lengan.S);
      pasangLenganAksen(lengan);
      tanganBebas(lengan);
    }
    return;
  }
  if (a.ditangkap){
    // Pose pasrah ditangkap polisi PJR: turun berdiri sebelah kendaraan sambil ANGKAT KEDUA TANGAN ke atas!
    r.orang.position.set(p.lari ? 0 : -0.78, 0, 0.08);
    r.orang.rotation.set(0, Math.PI * 0.14, 0);
    const getar = Math.sin(a.t * 14) * 0.018;
    const hy = 0.89, hz = 0;
    r.pinggul.position.set(0, hy, hz);
    r.torso.position.set(0, hy + .02, hz);
    r.torso.rotation.set(-0.04, Math.sin(a.t * 2.2) * 0.06, getar * 0.6);
    r.torso.updateMatrix();
    tengkuk.set(0, .515, 0).applyMatrix4(r.torso.matrix);
    r.muka.position.set(tengkuk.x, tengkuk.y + .13, tengkuk.z - .02);
    r.muka.rotation.set(.12, Math.sin(a.t * 3.1) * 0.35, getar);
    _a.copy(tengkuk); _a.y -= .02; _b.copy(r.muka.position); _b.y -= .06; arahkan(r.leher, _a, _b);
    if (r.buntut) r.buntut.rotation.set(0.05, 0, getar * 2);
    for (const {s, kaki, lengan} of r.sisi){
      kaki.L.set(s * .098, hy - .02, 0);
      kaki.U.set(s * .135, 0.085, 0);
      tekuk(kaki.L, kaki.U, .43, .43, kutubKaki.set(s * .08, .10, -1), kaki.P);
      pasangKakiAksen(kaki, s);
      kaki.sepatu.position.set(kaki.U.x, kaki.U.y - .035, kaki.U.z - .03); kaki.sepatu.rotation.set(0, s * .10, 0);

      lengan.L.set(s * (r.buntut ? .165 : .188), .43, 0).applyMatrix4(r.torso.matrix);
      lengan.U.set(s * 0.34, hy + .74 + Math.sin(a.t * 9 + s) * .018, -.16);
      tekuk(lengan.L, lengan.U, .305, .3, kutubTangan.set(s * .95, -.25, .25), lengan.S);
      pasangLenganAksen(lengan);
      tanganBebas(lengan);
    }
    return;
  }
  if (a.foto){
    // Mode Foto Bersama Kendaraan: 9 pose lucu & ikonik (santai, jongkok, wibu, ninja, idol, tpose, dab, joget, tilang)
    const pf = a.poseFoto || "santai", t = a.t || 0;
    const isLariP = !!p.lari;
    r.orang.position.set(isLariP ? 0 : (p.fotoX || .86), 0, .12);
    if (r.kakiCeleng){
      Object.values(r.kakiCeleng).forEach(lg => { lg.rotation.x = 0; });
      if (r.motorMesh){ r.motorMesh.position.y = 0; r.motorMesh.rotation.x = 0; }
    }
    r.orang.rotation.set(0, Math.PI * (isLariP ? 1.0 : .92), 0);
    r.pinggul.rotation.set(0, 0, 0);
    const sway = Math.sin(t * 2.4) * 0.025;
    let hy = 0.89, hz = 0, trx = 0.02, try_ = 0.08, trz = sway * 0.6;
    let mrx = -.05, mry = -0.08, mrz = sway * .5;

    if (pf === "jongkok"){
      // Jongkok Slav / Anak Skena nongkrong di samping motor!
      hy = 0.46 + Math.sin(t * 2.8) * 0.008; hz = 0.08;
      trx = -0.34; try_ = 0.0; trz = Math.sin(t * 2.2) * 0.03;
      mrx = 0.24; mry = Math.sin(t * 1.6) * 0.14; mrz = 0.08;
    } else if (pf === "wibu"){
      // Pose Chuunibyou / Anime lebay: 1 tangan nutup mata, 1 tangan terentang dramatis!
      hy = 0.88; trx = 0.14; try_ = -0.28; trz = -0.12 + Math.sin(t * 2.0) * 0.02;
      mrx = -0.08; mry = 0.26; mrz = -0.14;
    } else if (pf === "ninja"){
      // Pose Lari Ninja siap melesat: bungkuk rendah, kedua tangan lurus ke belakang!
      hy = 0.68 + Math.sin(t * 5.0) * 0.015; hz = 0.06;
      trx = -0.68; try_ = 0.0; trz = 0;
      mrx = 0.45; mry = 0.0; mrz = 0;
    } else if (pf === "idol"){
      // Pose Idol Cute / Kawaii: ceria goyang-goyang + kedua tangan dekat pipi!
      hy = 0.86 + Math.abs(Math.sin(t * 4.5)) * 0.025;
      trx = -0.06; try_ = Math.sin(t * 3.0) * 0.12; trz = Math.sin(t * 3.0) * 0.09;
      mrx = -0.04; mry = -Math.sin(t * 3.0) * 0.14; mrz = Math.sin(t * 3.0) * 0.16;
    } else if (pf === "tpose"){
      // T-Pose Meme legendaris!
      hy = 0.94 + Math.sin(t * 2.2) * 0.018;
      trx = 0; try_ = 0; trz = 0; mrx = 0; mry = 0; mrz = 0;
    } else if (pf === "dab"){
      // Pose Dab Flexing!
      hy = 0.84; trx = -0.16; try_ = 0.34; trz = -0.16;
      mrx = 0.42; mry = -0.52; mrz = -0.20;
    } else if (pf === "joget"){
      // Joget Dangdut / Goyang Heboh!
      const beat = Math.sin(t * 8.2), beat2 = Math.cos(t * 8.2);
      hy = 0.84 + Math.abs(beat) * 0.05;
      trx = -0.05; try_ = beat * 0.24; trz = beat2 * 0.14;
      r.pinggul.rotation.y = -beat * 0.26;
      mrx = beat2 * 0.08; mry = -beat * 0.20; mrz = beat * 0.14;
    } else if (pf === "tilang"){
      // Pose Pasrah Ditilang PJR: kedua tangan angkat tinggi + gemetar lucu!
      const getar = Math.sin(t * 15) * 0.022;
      hy = 0.89; trx = -0.04; try_ = Math.sin(t * 2.5) * 0.08; trz = getar;
      mrx = 0.12; mry = Math.sin(t * 3.4) * 0.38; mrz = getar * 1.4;
    }

    r.pinggul.position.set(0, hy, hz);
    r.torso.position.set(0, hy + .02, hz);
    r.torso.rotation.set(trx, try_, trz);
    r.torso.updateMatrix();
    tengkuk.set(0, .515, 0).applyMatrix4(r.torso.matrix);
    r.muka.position.set(tengkuk.x, tengkuk.y + .135 + Math.sin(t * 2.2) * .004, tengkuk.z - .02);
    r.muka.rotation.set(mrx, mry, mrz);
    _a.copy(tengkuk); _a.y -= .02; _b.copy(r.muka.position); _b.y -= .06; arahkan(r.leher, _a, _b);
    if (r.buntut) r.buntut.rotation.set(-0.08, 0, sway * 1.4);

    for (const {s, kaki, lengan} of r.sisi){
      kaki.L.set(s * .098, hy - .02, hz);
      let footX = s * .145, footY = 0.085, footZ = s > 0 ? -.05 : .03, kneeX = s * .12, kneeZ = -1;
      if (pf === "jongkok"){
        footX = s * .22; footY = 0.085; footZ = -0.04; kneeX = s * .58; kneeZ = -1;
      } else if (pf === "wibu"){
        footX = s * .21; footZ = s > 0 ? -0.14 : 0.10;
      } else if (pf === "ninja"){
        footX = s * .18; footZ = s > 0 ? -0.22 : 0.24;
      } else if (pf === "idol"){
        footX = s * .12; footZ = s > 0 ? -0.06 : 0.06; kneeX = -s * .08;
      } else if (pf === "tpose"){
        footX = s * .10; footY = 0.12; footZ = 0; kneeX = 0;
      } else if (pf === "dab"){
        footX = s * .22; footZ = s > 0 ? -0.10 : 0.08;
      } else if (pf === "joget"){
        const jg = Math.sin(t * 8.2 + (s > 0 ? 0 : Math.PI));
        footX = s * .17; footY = 0.085 + Math.max(0, jg) * 0.05; footZ = jg * 0.07;
      }
      kaki.U.set(footX, footY, footZ);
      tekuk(kaki.L, kaki.U, .43, .43, kutubKaki.set(kneeX, .12, kneeZ), kaki.P);
      pasangKakiAksen(kaki, s);
      kaki.sepatu.position.set(kaki.U.x, kaki.U.y - .035, kaki.U.z - .03);
      kaki.sepatu.rotation.set(0, s * (pf === "jongkok" ? .38 : .14), 0);

      lengan.L.set(s * (r.buntut ? .165 : .188), .43, 0).applyMatrix4(r.torso.matrix);
      let poleArm = kutubTangan.set(s * .85, -.35, .35);
      if (pf === "jongkok"){
        lengan.U.set(s * 0.15, hy + 0.12, -0.34);
        poleArm.set(s * .95, -.2, -.2);
      } else if (pf === "wibu"){
        if (s > 0){ lengan.U.set(0.06, hy + 0.64, -0.19); poleArm.set(0.95, 0.2, -0.2); }
        else      { lengan.U.set(-0.62, hy + 0.48 + Math.sin(t * 3.0) * 0.03, -0.18); poleArm.set(-0.4, -0.6, 0.4); }
      } else if (pf === "ninja"){
        lengan.U.set(s * 0.30, hy + 0.36 + Math.sin(t * 6 + s) * 0.02, 0.56);
        poleArm.set(s * .5, .4, .6);
      } else if (pf === "idol"){
        lengan.U.set(s * 0.22, hy + 0.58 + Math.sin(t * 4.5 + s) * 0.04, -0.20);
        poleArm.set(s * .9, -.4, .1);
      } else if (pf === "tpose"){
        lengan.U.set(s * 0.77, hy + 0.45, 0);
        poleArm.set(0, -1, 0);
      } else if (pf === "dab"){
        if (s < 0){ lengan.U.set(0.14, hy + 0.55, -0.22); poleArm.set(-0.9, 0.15, -0.4); }
        else      { lengan.U.set(0.66, hy + 0.80, -0.08); poleArm.set(0.3, -0.6, 0.4); }
      } else if (pf === "joget"){
        const jg = Math.sin(t * 8.2 + (s > 0 ? 0 : Math.PI));
        lengan.U.set(s * (0.34 + jg * 0.08), hy + 0.46 + jg * 0.24, -0.22);
        poleArm.set(s * .9, -.35, .25);
      } else if (pf === "tilang"){
        lengan.U.set(s * 0.34, hy + .74 + Math.sin(t * 11 + s) * .022, -.16);
        poleArm.set(s * .95, -.25, .25);
      } else {
        // santai
        if (s > 0){ lengan.U.set(0.38 + Math.sin(t * 3.4) * .04, hy + .62 + Math.cos(t * 3.4) * .03, -.14); }
        else      { lengan.U.set(-0.26, hy + .04, -.04); }
      }
      tekuk(lengan.L, lengan.U, .305, .3, poleArm, lengan.S);
      pasangLenganAksen(lengan);
      tanganBebas(lengan);
    }
    return;
  }
  if (p.lari) return animasiLari(r, a, p);
  r.orang.position.set(0, 0, 0);
  r.orang.rotation.set(0, 0, 0);
  const diam = a.v < 1 ? 1 : 0;                                  // Idle: satu kaki menapak aspal
  k.kakiTurun += (diam - k.kakiTurun) * halusK;
  const goyang = a.kena > 0 ? Math.sin(a.t*34) * Math.min(1, a.kena) * .12 : 0;          // Hit / Stumble
  const napas = Math.sin(a.t*2.4) * .006;
  // Sudut putaran pedal saat gowes (roadbike / fixie)
  const sudutPedal = p.gowes ? a.jarak * 3.1 : 0;
  const ayunGowes = (p.gowes && !diam) ? Math.sin(sudutPedal) : 0;
  const kecebur = a.kecebur, wh = a.wheelie || 0;
  // condong: lebih menunduk saat ngebut; saat wheelie condong ke belakang menahan stang; saat kecebur panik!
  const tujuan = kecebur ? -0.18 : (diam ? p.leanIdle : p.leanRide + Math.min(.12, a.v*.006) + Math.max(0, a.miring)*1.6 + (a.basah ? .14 : 0) - wh * 0.42);
  k.condong += (tujuan - k.condong) * halusK;
  k.toleh += ((kecebur ? Math.sin(a.t*16)*.72 : -a.belok*.42) - k.toleh) * halusK;  // kepala geleng panik saat kecebur!
  const angkat = a.miring > .03 ? .05 : 0;                       // tanjakan: sedikit terangkat dari sadel
  const hx = -a.belok*.02 - k.kakiTurun*.035 + ayunGowes * .018 + (kecebur ? Math.sin(a.t*20)*.04 : 0);
  const hy = p.seatY + angkat + (kecebur ? Math.abs(Math.sin(a.t*14))*.08 : (p.gowes ? Math.abs(ayunGowes) * .012 : (a.v > 1 ? Math.sin(a.t*19)*.004 : 0)));
  const hz = p.seatZ - angkat;
  r.pinggul.position.set(hx, hy + (r.punyaRok ? .032 : 0), hz - (r.punyaRok ? .025 : 0));
  r.pinggul.rotation.set(r.punyaRok ? .36 : 0, 0, 0);
  r.torso.position.set(hx, hy + .02, hz);
  r.torso.rotation.set(-k.condong + goyang*.6, k.toleh*.25, goyang + a.belok*.05 + k.kakiTurun*.04 - ayunGowes * .045 + (kecebur ? Math.sin(a.t*18)*.16 : 0));
  r.torso.updateMatrix();
  tengkuk.set(0,.515,0).applyMatrix4(r.torso.matrix);
  r.muka.position.set(tengkuk.x, tengkuk.y + .135 + napas, tengkuk.z - .025);
  r.muka.rotation.set(-.04 - goyang*.5, k.toleh, goyang*.7);
  _a.copy(tengkuk); _a.y -= .02; _b.copy(r.muka.position); _b.y -= .06; arahkan(r.leher, _a, _b);
  if (r.buntut){                                                  // secondary motion ponytail
    k.ayun += (a.belok*.55 - k.toleh*.4 - k.ayun) * .07;
    r.buntut.rotation.set(-Math.min(.75, a.v*.04) + Math.sin(a.t*9)*.05*Math.min(1, a.v/8), 0, k.ayun + Math.sin(a.t*6.5)*.05);
  }
  for (const {s, kaki, lengan} of r.sisi){
    const turun = s < 0 ? k.kakiTurun : 0;
    kaki.L.set(hx + s*.095, hy - .025, hz - .02);
    if (p.gowes && p.crank){
      // Animasi gowes nyata: pedal kiri & kanan berlawanan 180 derajat memutar lingkaran crank
      const [cx, cy, cz, cr] = p.crank;
      const th = sudutPedal + (s > 0 ? 0 : Math.PI);
      const px = s * cx, py = cy + Math.sin(th) * cr, pz = cz - Math.cos(th) * cr;
      kaki.U.set(px, py, pz).lerp(_b.set(p.footIdle[0], p.footIdle[1], p.footIdle[2]), turun);
    } else {
      kaki.U.set(s*p.foot[0], p.foot[1], p.foot[2]).lerp(_b.set(p.footIdle[0], p.footIdle[1], p.footIdle[2]), turun);
    }
    tekuk(kaki.L, kaki.U, .43, .43, kutubKaki.set(s*.25 - turun*.4, .25, -1), kaki.P);
    pasangKakiAksen(kaki, s);
    kaki.sepatu.position.set(kaki.U.x, kaki.U.y - .035, kaki.U.z - .03); kaki.sepatu.rotation.set(turun ? 0 : .08, Math.PI/2 - Math.PI/2 + turun*.25, 0);

    lengan.L.set(s*(r.buntut ? .165 : .188), .43, 0).applyMatrix4(r.torso.matrix);
    // POV: bahu dipasang di bawah kamera, lengan atas dipanjangkan bila perlu supaya selalu masuk dari tepi bawah layar
    if (a.pov) lengan.L.set(s*a.pov.bahu, a.pov.y - .27, a.pov.z + .04);
    if (kecebur){
      // Animasi lucu kecebur/nyungsep: kedua tangan terangkat melambai panik di udara!
      lengan.U.set(s * (.38 + Math.sin(a.t*19 + s)*.09), hy + .82 + Math.cos(a.t*17 + s)*.1, hz - .05);
    } else {
      tanganDiStang(lengan, s, p);
    }
    const atas = a.pov ? Math.max(.305, lengan.L.distanceTo(lengan.U)*1.05 - .3) : .305;
    tekuk(lengan.L, lengan.U, atas, .3, kutubTangan.set(a.pov && a.pov.bahu < .2 ? s*.25 : s*.9, -.55, .35), lengan.S);
    pasangLenganAksen(lengan, atas);
    if (kecebur) tanganBebas(lengan);
  }
  k.putar = -a.jarak / .29;
  r.roda.forEach(o => o.rotation.x = k.putar % (Math.PI*2));
  terapkanGaya(r, a, p);                                          // js/gayaboost.js
  // Animasi lari 4 kaki babi hutan (CB Celeng) — gallop realistis sinkron kecepatan & boost!
  if (r.kakiCeleng){
    const kc = r.kakiCeleng;
    const gerak = Math.min(1, a.v / 5.5);
    const boostMul = a.boost ? 1.28 : 1.0;
    const ph = a.v > 0.35 ? (a.jarak * 3.85 * boostMul) : (a.t * 2.4);
    const amp = a.v > 0.35 ? Math.min(0.72, 0.24 + a.v * 0.028) * boostMul : 0.05;
    if (kc.fl) kc.fl.rotation.x = Math.sin(ph) * amp;
    if (kc.fr) kc.fr.rotation.x = Math.sin(ph + 0.58) * amp;
    if (kc.rl) kc.rl.rotation.x = Math.sin(ph + Math.PI) * amp * 1.10;
    if (kc.rr) kc.rr.rotation.x = Math.sin(ph + Math.PI + 0.58) * amp * 1.10;
    if (r.motorMesh){
      const pantul = gerak * (Math.max(0, Math.sin(ph * 2)) * 0.048 * boostMul);
      r.motorMesh.position.y = pantul;
      r.motorMesh.rotation.x = gerak * Math.cos(ph) * 0.045;
      r.orang.position.y += pantul;
    }
  }
}
// ---------- lari kaki: lari biasa (tangan mengayun), dan lari ninja saat BOOST (badan condong, tangan lurus ke belakang) ----------
const LANGKAH_LARI = 3.3;                                        // meter per putaran dua langkah
const _tuju = new THREE.Vector3();
function animasiLari(r, a, p){
  const k = r.keadaan, kecebur = a.kecebur, halus = a.t ? .16 : 1, lompat = a.wheelie || 0;
  r.orang.position.set(0, 0, 0); r.orang.rotation.set(0, 0, 0);
  k.gerak += (Math.min(1, a.v/4) - k.gerak) * halus;
  k.ninja += ((a.boost && !kecebur ? 1 : 0) - k.ninja) * halus;
  k.toleh += ((kecebur ? Math.sin(a.t*16)*.72 : -a.belok*.35) - k.toleh) * halus;
  const g = kecebur ? 1 : k.gerak, n = k.ninja, putar = kecebur ? a.t*15 : a.jarak * Math.PI*2/LANGKAH_LARI;
  const goyang = a.kena > 0 ? Math.sin(a.t*34) * Math.min(1, a.kena) * .16 : 0;
  const condong = (kecebur ? -.15 : g*.16 + n*.64 + Math.max(0, a.miring)*1.1 + (a.basah ? .1 : 0));
  const hy = .89 - g*.035 - n*.1 + g*(1 - n*.6)*.04*Math.cos(putar*2) + (1 - g)*Math.sin(a.t*2.4)*.004, hz = n*.1;
  r.pinggul.position.set(0, hy, hz); r.pinggul.rotation.y = g*.14*Math.sin(putar);
  r.torso.position.set(0, hy + .02, hz);
  r.torso.rotation.set(-condong + goyang*.6, k.toleh*.25 - g*(1 - n*.8)*.17*Math.sin(putar), goyang - a.belok*.07 + (kecebur ? Math.sin(a.t*18)*.16 : 0));
  r.torso.updateMatrix();
  tengkuk.set(0, .515, 0).applyMatrix4(r.torso.matrix);
  r.muka.position.set(tengkuk.x, tengkuk.y + .135*Math.cos(condong*.5), tengkuk.z - .025 - .135*Math.sin(condong*.5));
  r.muka.rotation.set(-.04 - n*.12 - goyang*.5, k.toleh, goyang*.7);               // badan menunduk, mata tetap ke depan
  _a.copy(tengkuk); _a.y -= .02; _b.copy(r.muka.position); _b.y -= .06; arahkan(r.leher, _a, _b);
  if (r.buntut){
    k.ayun += (a.belok*.55 - k.toleh*.4 - k.ayun) * .07;
    r.buntut.rotation.set(-Math.min(.6, a.v*.05) - n*.55 + Math.sin(putar*2)*.12*g, 0, k.ayun + Math.sin(putar)*.12*g);
  }
  for (const {s, kaki, lengan} of r.sisi){
    const th = putar + (s > 0 ? 0 : Math.PI), sn = Math.sin(th), angkat = Math.max(0, -Math.cos(th + .6)), blkg = (1 + sn)/2;
    kaki.L.set(s*.095, hy - .025, hz);
    // telapak: menapak sambil terdorong ke belakang, lalu terangkat dan diayun ke depan
    kaki.U.set(s*(.11 - g*.035), .085 + g*(.32 + n*.08)*angkat + lompat*.2, g*(.37 + n*.12)*sn + (1 - g)*s*.03 + n*.06);
    tekuk(kaki.L, kaki.U, .43, .43, kutubKaki.set(s*.12, .1, -1), kaki.P);
    pasangKakiAksen(kaki, s);
    const jinjit = g*(angkat*(.35 - 1.55*blkg) - .4*Math.max(0, sn)**2), cj = Math.cos(jinjit), sj = Math.sin(jinjit);
    kaki.sepatu.position.set(kaki.U.x, kaki.U.y - .035*cj + .03*sj, kaki.U.z - .035*sj - .03*cj); kaki.sepatu.rotation.set(jinjit, -s*.06*(1 - g), 0);

    lengan.L.set(s*(r.buntut ? .165 : .188), .43, 0).applyMatrix4(r.torso.matrix);
    if (a.pov) lengan.L.set(s*a.pov.bahu, a.pov.y - .27, a.pov.z + .04);
    if (kecebur) lengan.U.set(s*(.38 + Math.sin(a.t*19 + s)*.09), hy + .82 + Math.cos(a.t*17 + s)*.1, hz - .05);
    else {
      const maju = Math.max(0, sn);                                // kaki kanan di belakang = tangan kanan di depan
      lengan.U.set(s*.05, -.565, -.03).lerp(_tuju.set(-s*(.02 + .07*maju), -.29 + .2*maju + (a.pov ? .13*maju : 0), -.13 - (a.pov ? .32 : .27)*sn), g);
      lengan.U.lerp(_tuju.set(s*(.2 + Math.sin(a.t*31 + s)*.012), .15 + Math.sin(a.t*37 + s*2)*.014, .54), n);
      if (lompat > .05 && !a.pov) lengan.U.lerp(_tuju.set(s*.3, .42, -.1), Math.min(1, lompat)*(1 - n));
      lengan.U.add(lengan.L);
    }
    tekuk(lengan.L, lengan.U, .305, .3, kutubTangan.set(s*.4, -.5, 1 - n*.9), lengan.S);
    pasangLenganAksen(lengan);
    tanganBebas(lengan, kecebur ? null : _tuju.set(1 - g*(1 - n), -s*g*(1 - n), 0));   // berlari: kepalan tegak, jempol di atas
  }
  terapkanGaya(r, a, p);
}
const PEMAIN_GAYA = [(mId, kustom) => buatPemain(0, mId, kustom), (mId, kustom) => buatPemain(1, mId, kustom)];

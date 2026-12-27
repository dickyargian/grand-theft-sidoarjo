"use strict";
// ---------- mesin 3D (dioptimasi untuk FPS tinggi di laptop & HP) ----------
const IS_HP = matchMedia("(pointer: coarse)").matches || innerWidth < 760;
let modeGrafis = baca("gts.grafis", "pixel");
const renderer = new THREE.WebGLRenderer({canvas:$("game"), antialias:!IS_HP, powerPreference:"high-performance"});
const PIXEL_BISA = renderer.capabilities.isWebGL2;               // gaya pixel butuh tekstur kedalaman (WebGL2)
if (!["pixel","normal","ringan"].includes(modeGrafis) || (modeGrafis === "pixel" && !PIXEL_BISA)) modeGrafis = "normal";
// Mode pixel: satu pixel gambar = beberapa pixel layar utuh (min. 2), sasaran ~540 baris (HP) / ~680 baris (desktop) agar enteng & tajam
function rasioLayar(){
  const dpr = devicePixelRatio || 1;
  if (modeGrafis === "pixel") return dpr / Math.max(2, Math.round(innerHeight * dpr / (IS_HP ? 540 : 680)));
  return Math.min(dpr, modeGrafis === "ringan" ? 1 : 1.25);
}
renderer.setPixelRatio(rasioLayar());
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = modeGrafis !== "ringan";
renderer.shadowMap.type = IS_HP ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(58, 1, .1, 600);
const hemi = new THREE.HemisphereLight(0xcfe6ff, 0x94714a, .6);
const matahari = new THREE.DirectionalLight(0xffe8b8, 1.25);
// suasana siang ala Warung Life Simulator: matahari keemasan hangat, kabut krem lembut, rumput tropis kaya (tidak pucat/neon)
Object.assign(SUASANA.siang, {sinar:0xffe4ad, kuat:1.28, bawah:0xf0d6ad, hemi:.72, paparan:1.05, rumput:0x5b8234, kabut:[62, 235]});
matahari.castShadow = modeGrafis !== "ringan";
matahari.shadow.mapSize.set(IS_HP ? 512 : 1024, IS_HP ? 512 : 1024);
Object.assign(matahari.shadow.camera, {left:-13, right:13, top:19, bottom:-19, near:4, far:72});   // rapat di sekitar pemain
matahari.shadow.normalBias = .02;
matahari.shadow.bias = -.0004;
scene.add(hemi, matahari, matahari.target);

function terapkanGrafis(mode){
  modeGrafis = mode === "ringan" || (mode === "pixel" && PIXEL_BISA) ? mode : "normal";
  tulis("gts.grafis", modeGrafis);
  const ringan = modeGrafis === "ringan";
  renderer.shadowMap.enabled = !ringan;
  matahari.castShadow = !ringan;
  renderer.shadowMap.needsUpdate = true;
  if (typeof ukur === "function") ukur();
}

function bahan(warna, kasar=.75, logam=0, extra={}){
  const m = new THREE.MeshStandardMaterial({color:warna, roughness:kasar, metalness:logam, ...extra});
  m.color.convertSRGBToLinear(); m.emissive.convertSRGBToLinear();   // warna ditulis dalam sRGB
  return m;
}
const M = {
  ban: bahan(0x141518, .88), velg: bahan(0xc3c8d0, .28, .95), hitam: bahan(0x1a1c21, .5, .3),
  kaca: bahan(0x17222e, .08, .9), krom: bahan(0xe4e8ee, .15, 1), kulit: bahan(0xc68a62, .65),
  rem: bahan(0x8a1010, .4, 0, {emissive:0x550000}), remNyala: bahan(0xff2a1a, .4, 0, {emissive:0xff1500}),
  sein: bahan(0xffa41c, .4, 0, {emissive:0x6b3b00}), pelat: bahan(0x101114, .6), putih: bahan(0xeeeeea, .55),
  sorot: bahan(0xffffff, .1, 0, {emissive:0xfff6d0, emissiveIntensity:1.4}),
  stroboMerah: bahan(0xff1a1a, .1, 0, {emissive:0xff1a1a, emissiveIntensity:1.6}), stroboBiru: bahan(0x1a66ff, .1, 0, {emissive:0x1a66ff, emissiveIntensity:1.6})
};
const catCache = {};
const cat = w => catCache[w] || (catCache[w] = bahan(w, .4, .2));
const kain = {};
const tekstil = w => kain[w] || (kain[w] = bahan(w, .9));

const KOTAK = new THREE.BoxGeometry(1,1,1);
const SILINDER = new THREE.CylinderGeometry(1,1,1,10);
const BOLA = new THREE.SphereGeometry(1,12,9);
const BOLA_UJUNG = new THREE.SphereGeometry(1,7,5);
const ATAS = new THREE.Vector3(0,1,0);
function pasang(induk, geo, mat, x, y, z, sx=1, sy=1, sz=1){
  const m = new THREE.Mesh(geo, mat); m.position.set(x,y,z); m.scale.set(sx,sy,sz);
  m.castShadow = true; m.receiveShadow = true; induk.add(m); return m;
}
const kotak = (i, mat, x,y,z, w,h,d) => pasang(i, KOTAK, mat, x,y,z, w,h,d);
const bola = (i, mat, x,y,z, rx,ry=rx,rz=rx) => pasang(i, BOLA, mat, x,y,z, rx,ry,rz);
function batang(i, mat, a, b, r){               // silinder dari titik a ke titik b
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va);
  const m = pasang(i, SILINDER, mat, 0,0,0, r, d.length(), r);
  m.position.copy(va).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(ATAS, d.normalize());
  pasang(i, BOLA_UJUNG, mat, ...a, r, r, r); pasang(i, BOLA_UJUNG, mat, ...b, r, r, r); return m;
}
function roda(i, x, z, r, lebar){
  const g = new THREE.Group(); g.position.set(x, r, z); i.add(g);
  pasang(g, SILINDER, M.ban, 0,0,0, r, lebar, r).rotation.z = Math.PI/2;
  pasang(g, SILINDER, M.velg, 0,0,0, r*.55, lebar+.02, r*.55).rotation.z = Math.PI/2;
}
// profil samping (maju, tinggi) diekstrusi selebar `lebar`; maju = arah -z
const geoCache = {};
function profil(induk, kunci, titik, lebar, mat, x=0){
  let geo = geoCache[kunci];
  if (!geo){
    const s = new THREE.Shape(); s.moveTo(...titik[0]); titik.slice(1).forEach(p => s.lineTo(...p));
    geo = geoCache[kunci] = new THREE.ExtrudeGeometry(s, {depth:lebar-.12, bevelEnabled:true, bevelSize:.06, bevelThickness:.06, bevelSegments:3});
    geo.translate(0, 0, -(lebar-.12)/2); geo.rotateY(Math.PI/2);
  }
  return pasang(induk, geo, mat, x, 0, 0);
}

// ---------- tekstur buatan ----------
function tekstur(w, h, gambar){
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  gambar(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}
function bintik(x, w, h, jumlah, warna){
  for (let i=0;i<jumlah;i++){ x.fillStyle = warna[i % warna.length]; x.fillRect(Math.random()*w, Math.random()*h, 2, 2); }
}
const texAspal = tekstur(512, 768, (x,w,h) => {          // satu petak = 8 m x 12 m
  x.fillStyle = "#47484d"; x.fillRect(0,0,w,h); bintik(x,w,h,26000,["#3b3c41","#55565b","#606166","#333438"]);
  [150, 362].forEach(px => { x.fillStyle = "rgba(20,20,22,.16)"; x.fillRect(px-70,0,26,h); x.fillRect(px+40,0,26,h); });
  x.fillStyle = "#e8e6da";
  [84, 428].forEach(() => {});
  x.fillRect(169,0,7,330); x.fillRect(336,0,7,330);
  x.fillRect(8,0,8,h); x.fillStyle = "#e3b72c"; x.fillRect(w-18,0,8,h);
});
const texTanah = tekstur(256, 256, (x,w,h) => {
  x.fillStyle = "#c9d4b8"; x.fillRect(0,0,w,h);
  // bercak hangat rumput tropis & tanah halus ala Warung Life Simulator
  for (let i=0;i<60;i++){
    const px = Math.random()*w, py = Math.random()*h, r = 14 + Math.random()*28;
    const g = x.createRadialGradient(px,py,2,px,py,r);
    g.addColorStop(0, i%3===0 ? "rgba(155,140,95,.22)" : (i%2 ? "rgba(85,125,52,.26)" : "rgba(185,205,125,.24)"));
    g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g; x.fillRect(px-r,py-r,r*2,r*2);
  }
  // helai rumpun rumput stylized
  for (let i=0;i<420;i++){
    const px = Math.random()*w, py = Math.random()*h;
    x.strokeStyle = i%3===0 ? "rgba(72,108,42,.45)" : (i%2 ? "rgba(176,204,116,.42)" : "rgba(105,142,58,.38)");
    x.lineWidth = 1.6;
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + (Math.random()*6-3), py - 5 - Math.random()*6); x.stroke();
  }
});
const texTrotoar = tekstur(128, 256, (x,w,h) => {
  x.fillStyle = "#a9a49a"; x.fillRect(0,0,w,h); bintik(x,w,h,1600,["#99948a","#bab5aa"]);
  x.strokeStyle = "#77736b"; x.lineWidth = 3; for (let y=0;y<h;y+=42) for (let i=0;i<w;i+=42) x.strokeRect(i,y,42,42);
});
const texKansteen = tekstur(16, 128, (x,w,h) => { x.fillStyle="#222"; x.fillRect(0,0,w,h); x.fillStyle="#e9e9e4"; x.fillRect(0,0,w,h/2); });
function fasad(dasar, toko, warnaPapan){
  return tekstur(256, 256, (x,w,h) => {
    x.fillStyle = dasar; x.fillRect(0,0,w,h); bintik(x,w,h,900,["rgba(0,0,0,.07)","rgba(255,255,255,.08)"]);
    const jendela = (px,py,pw,ph) => { x.fillStyle="#5a4a3a"; x.fillRect(px-4,py-4,pw+8,ph+8); x.fillStyle="#2b3d4d"; x.fillRect(px,py,pw,ph);
      x.fillStyle="rgba(255,255,255,.18)"; x.fillRect(px+3,py+3,pw*.35,ph-6); x.fillStyle="#5a4a3a"; x.fillRect(px+pw/2-2,py,4,ph); };
    jendela(30,30,74,62); jendela(152,30,74,62);
    if (toko){
      x.fillStyle = warnaPapan; x.fillRect(0,112,w,38); x.fillStyle="#fff"; x.font="bold 23px sans-serif"; x.textAlign="center"; x.fillText(toko, w/2, 139, w-12);
      x.fillStyle="#3a332c"; x.fillRect(20,158,216,98); x.fillStyle="#6b6258"; for (let y=162;y<190;y+=6) x.fillRect(20,y,216,2);
      ["#e8b21e","#c0392b","#2e8b57","#2471a3","#eee"].forEach((c,i) => { x.fillStyle=c; x.fillRect(34+i*38, 212+(i%2)*8, 26, 36); });
    } else { jendela(36,160,70,56); x.fillStyle="#6e4a2e"; x.fillRect(160,150,58,106); x.fillStyle="#d9b25a"; x.fillRect(204,204,7,7); }
  });
}
const FASAD = [
  fasad("#e9d9b8","WARUNG BU SRI","#b33a2b"), fasad("#cfdcd2","TOKO BERKAH","#1f6f54"), fasad("#e4c2b6",null),
  fasad("#d7d3cc","BENGKEL JAYA","#22527a"), fasad("#f0e6c8",null), fasad("#c9d6e2","ES DEGAN SEGER","#2f7d32"),
  fasad("#e6d0c0","KUPANG LONTONG","#8a4b17"), fasad("#dfe3d0",null)
];
// bayangan kontak: persegi lembut yang ditaruh tepat di atas tanah
M.kontak = new THREE.MeshBasicMaterial({color:0x000000, transparent:true, opacity:.55, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2,
  map:tekstur(128, 128, x => { x.shadowColor = "#fff"; x.shadowBlur = 30; x.shadowOffsetX = 200; x.fillStyle = "#fff"; x.fillRect(-172, 30, 72, 68); })});
const texSeng = tekstur(128,128,(x,w,h)=>{ for(let i=0;i<w;i+=10){ x.fillStyle=i%20?"#8d969c":"#a9b1b6"; x.fillRect(i,0,10,h);} bintik(x,w,h,500,["rgba(120,70,30,.4)"]); });
function teksPapan(teks, dasar, w=512, h=128){
  return tekstur(w,h,(x) => { x.fillStyle=dasar; x.fillRect(0,0,w,h); x.strokeStyle="#fff"; x.lineWidth=8; x.strokeRect(8,8,w-16,h-16);
    x.fillStyle="#fff"; x.font="bold 56px sans-serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText(teks,w/2,h/2,w-40); });
}

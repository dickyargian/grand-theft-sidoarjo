"use strict";
// ---------- elevasi ----------
// L.elevasi = [{dari, sampai, h, jembatan}] : naik halus, rata di puncak, lalu turun
const halus = t => t <= 0 ? 0 : t >= 1 ? 1 : t*t*(3 - 2*t);
function tinggi(m, tanahSaja){
  let y = 0;
  for (const e of (L && L.elevasi) || []){
    if (m <= e.dari || m >= e.sampai || (tanahSaja && e.jembatan)) continue;
    const t = (m - e.dari) / (e.sampai - e.dari);
    y += e.h * halus(Math.min(t, 1 - t) / .32);
  }
  return y;
}
const miring = m => (tinggi(m + 1) - tinggi(m - 1)) / 2;

// ---------- tikungan jalan mengikuti peta Sidoarjo ----------
// L.tikungan = [{dari, sampai, dx}] : belokan halus S-curve menggunakan smoothstep
function belokJalan(m){
  let x = 0;
  for (const k of (L && L.tikungan) || []){
    if (m <= k.dari) continue;
    if (m >= k.sampai){ x += k.dx; continue; }
    x += k.dx * halus((m - k.dari) / (k.sampai - k.dari));
  }
  return x;
}
const sudutJalan = m => Math.atan((belokJalan(m + 1) - belokJalan(m - 1)) / 2);

// ---------- tekstur permukaan ----------
function kanvas(w, h){ const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
// peta normal dan kekasaran dihitung dari terang-gelap gambar warnanya
function petaPermukaan(sumber, normal, kasar, kuat, dasarKasar=232){
  const w = sumber.width, h = sumber.height, d = sumber.getContext("2d").getImageData(0,0,w,h).data, l = new Float32Array(w*h);
  for (let i=0;i<w*h;i++) l[i] = (d[i*4]*.3 + d[i*4+1]*.6 + d[i*4+2]*.1) / 255;
  const n = normal.getContext("2d").createImageData(w,h), r = kasar && kasar.getContext("2d").createImageData(w,h);
  for (let y=0;y<h;y++) for (let x=0;x<w;x++){
    const i = y*w+x, nx = (l[y*w+(x+w-1)%w] - l[y*w+(x+1)%w])*kuat, ny = (l[((y+1)%h)*w+x] - l[((y+h-1)%h)*w+x])*kuat, p = Math.hypot(nx,ny,1);
    n.data.set([128+127*nx/p, 128+127*ny/p, 128+127/p, 255], i*4);
    if (r){ const k = Math.max(120, Math.min(255, dasarKasar - (l[i]-.3)*110)); r.data.set([k,k,k,255], i*4); }
  }
  normal.getContext("2d").putImageData(n,0,0); if (r) kasar.getContext("2d").putImageData(r,0,0);
}
const PETAK_ASPAL = 24;                                          // satu gambar aspal = 8 m x 24 m
const kvAspal = kanvas(512, 1536), nAspal = kanvas(512, 1536), rAspal = kanvas(512, 1536);
const kvTrotoar = kanvas(256, 512), nTrotoar = kanvas(256, 512), rTrotoar = kanvas(256, 512);
const kvPlaster = kanvas(256, 256), nPlaster = kanvas(256, 256);
const texPermukaan = [];
function ubin(x, img, w, h, sisi){ for (let i=0;i<w;i+=sisi) for (let j=0;j<h;j+=sisi) x.drawImage(img, i, j, sisi, sisi); }
function lukisAspal(foto){
  const x = kvAspal.getContext("2d"), w = 512, h = 1536;
  x.fillStyle = "#3d4046"; x.fillRect(0,0,w,h);
  if (foto){ ubin(x, foto, w, h, 256); x.fillStyle = "rgba(48,51,57,.34)"; x.fillRect(0,0,w,h); }
  else bintik(x,w,h,52000,["#32343a","#494c53","#55585f","#2c2e34"]);
  for (let i=0;i<46;i++){                                        // belang luas agar ubin foto tidak terbaca berulang
    const px = Math.random()*w, py = 90 + Math.random()*(h-180), r = 40 + Math.random()*90, g = x.createRadialGradient(px,py,0,px,py,r);
    g.addColorStop(0, i%2 ? "rgba(12,13,16,.13)" : "rgba(150,148,140,.09)"); g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g; x.fillRect(px-r,py-r,r*2,r*2);
  }
  [[108,34],[222,30],[290,30],[404,34]].forEach(([px,l], i) => {   // jejak ban samar, tepinya memudar
    for (let y=0;y<h;y+=8){
      const a = .024 + .016*Math.sin(y/h*Math.PI*4 + i*2) + .008*Math.sin(y/h*Math.PI*14 + i), g = x.createLinearGradient(px-l,0,px+l,0);
      g.addColorStop(0,"rgba(8,8,10,0)"); g.addColorStop(.5,`rgba(8,8,10,${a.toFixed(3)})`); g.addColorStop(1,"rgba(8,8,10,0)");
      x.fillStyle = g; x.fillRect(px-l, y, l*2, 8);
    }
  });
  [[40,150,120,190],[310,520,150,120],[200,860,86,250],[30,1130,130,100],[350,1290,110,170]].forEach(([px,py,pw,ph], i) => {   // tambalan
    x.beginPath(); x.moveTo(px+6,py); x.lineTo(px+pw-4,py+5); x.lineTo(px+pw,py+ph-8); x.lineTo(px+pw-12,py+ph); x.lineTo(px+3,py+ph-4); x.lineTo(px,py+9); x.closePath();
    x.fillStyle = i%2 ? "rgba(118,116,110,.2)" : "rgba(14,15,18,.27)"; x.fill();
    x.strokeStyle = "rgba(8,8,10,.34)"; x.lineWidth = 2; x.stroke();
  });
  x.strokeStyle = "rgba(8,8,10,.5)";
  for (let i=0;i<14;i++){                                        // retakan
    let px = 30 + Math.random()*450, py = 40 + Math.random()*(h-260); x.lineWidth = .8 + Math.random(); x.beginPath(); x.moveTo(px,py);
    for (let k=0;k<7;k++){ px += Math.random()*26-13; py += 8 + Math.random()*18; x.lineTo(px,py); } x.stroke();
  }
  x.fillStyle = "#dedbd0";
  [0, 768].forEach(y => { x.fillRect(169,y,7,330); x.fillRect(336,y,7,330); }); x.fillRect(8,0,8,h);
  x.fillStyle = "#e8b92e"; x.fillRect(w-18,0,8,h);
  for (let i=0;i<900;i++){ x.fillStyle = "rgba(55,57,62,.55)"; x.fillRect([8,169,336,w-18][i%4] + Math.random()*7, Math.random()*h, 2.5, 2.5); }   // cat aus
  petaPermukaan(kvAspal, nAspal, rAspal, 2.2);
}
function lukisTrotoar(foto){
  const x = kvTrotoar.getContext("2d");
  if (foto) ubin(x, foto, 256, 512, 256);
  else { x.fillStyle = "#a9a49a"; x.fillRect(0,0,256,512); x.strokeStyle = "#77736b"; x.lineWidth = 3;
    for (let y=0;y<512;y+=42) for (let i=0;i<256;i+=42) x.strokeRect(i,y,42,42); }
  petaPermukaan(kvTrotoar, nTrotoar, rTrotoar, 3.2);
}
lukisAspal(); lukisTrotoar();
{ const x = kvPlaster.getContext("2d"); x.fillStyle = "#ddd"; x.fillRect(0,0,256,256); bintik(x,256,256,2600,["#d2d2d2","#e8e8e8"]); petaPermukaan(kvPlaster, nPlaster, null, 1.6); }
function texPeta(sumber, ulangU=1, warna=false){
  const t = new THREE.CanvasTexture(sumber);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.x = ulangU; if (warna) t.encoding = THREE.sRGBEncoding;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy(); texPermukaan.push(t); return t;
}
const texNormalDinding = texPeta(nPlaster);

// ---------- pita jalan yang mengikuti pemain ----------
const BARIS = 361, PITA = [];
const geser = m => (L && L.median) ? L.median(m) : 0;    // tambahan lebar median: seluruh sisi timur ikut bergeser
function pita(lebar, x, angkat, petak, mat, ikutTanah){
  const pos = new Float32Array(BARIS*6), uv = new Float32Array(BARIS*4), idx = [];
  for (let i=0;i<BARIS-1;i++){ const a = i*2; idx.push(a, a+1, a+2, a+1, a+3, a+2); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos,3)); g.setAttribute("uv", new THREE.BufferAttribute(uv,2)); g.setIndex(idx);
  const mesh = new THREE.Mesh(g, mat); mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh);
  PITA.push({g, pos, uv, lebar, x, angkat, petak, ikutTanah});
  return mesh;
}
const matJalan = (tex, warna=0xffffff) => bahan(warna, .93, 0, tex ? {map:tex} : {});
// permukaan jalan lengkap: warna, relief, dan kekasaran (map menentukan pengulangan ketiganya)
const matPermukaan = (kv, n, r, ulangU, warna=0xffffff) => bahan(warna, 1, 0, {map:texPeta(kv, ulangU, true), normalMap:texPeta(n), roughnessMap:texPeta(r), normalScale:new THREE.Vector2(.7,.7)});
const tanah = pita(420, 0, -.04, 4, matJalan(null, 0x5f7f3c), true);
(() => { const t = texTanah.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.x = 110; tanah.material.map = t; })();
const aspal = pita(8, 0, 0, PETAK_ASPAL, matPermukaan(kvAspal, nAspal, rAspal, 1));
pita(6, m => 7.5 + geser(m), 0, PETAK_ASPAL, matPermukaan(kvAspal, nAspal, rAspal, .75, 0xcccccc));
pita(1.8, -4.95, .05, 6, matPermukaan(kvTrotoar, nTrotoar, rTrotoar, 1));
const texStrip = tekstur(16, 128, x => { x.fillStyle="#22242a"; x.fillRect(0,0,16,128); x.fillStyle="#ecebe4"; x.fillRect(0,0,16,64); });
texStrip.wrapS = texStrip.wrapT = THREE.RepeatWrapping;
pita(.18, -4.09, .1, 2, matJalan(texStrip));
pita(.36, 4.22, .13, 3, matJalan(texStrip));
pita(.36, m => 4.4 + geser(m), .13, 3, matJalan(texStrip));
const rumputMedian = pita(m => Math.max(.02, geser(m)), m => 4.31 + geser(m)/2, .09, 4, matJalan(null, 0x5b8234));
(() => { const t = texTanah.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.x = 3; rumputMedian.material.map = t; })();

let _jalanM0 = NaN, _jalanL = null;
function updateJalan(m){
  const m0 = Math.floor(m - 30);
  if (m0 === _jalanM0 && L === _jalanL) return;
  _jalanM0 = m0; _jalanL = L;
  const bxPusat = belokJalan(m);
  for (const p of PITA){
    const lebarTetap = typeof p.lebar === "number" && p.lebar > 200;
    for (let i=0;i<BARIS;i++){
      const mm = m0 + i, y = tinggi(mm, p.ikutTanah) + p.angkat, a = i*6, b = i*4, v = (mm % (p.petak*1000)) / p.petak;
      const baseX = typeof p.x === "function" ? p.x(mm) : p.x;
      const x = baseX + (lebarTetap ? bxPusat : belokJalan(mm));
      const l = typeof p.lebar === "function" ? p.lebar(mm) : p.lebar;
      p.pos.set([x - l/2, y, -mm, x + l/2, y, -mm], a);
      p.uv.set([0, v, 1, v], b);
    }
    p.g.attributes.position.needsUpdate = true; p.g.attributes.uv.needsUpdate = true;
    p.g.computeVertexNormals();
  }
}

// ---------- foto tekstur dan langit (Poly Haven, CC0) ----------
function muatFoto(nama, pakai){
  return new Promise(selesaiMuat => { const i = new Image(); i.onload = () => { pakai(i); selesaiMuat(); }; i.onerror = () => selesaiMuat(); i.src = "aset/" + nama + "_diff_1k.jpg"; });
}
const segarkan = () => texPermukaan.forEach(t => t.needsUpdate = true);
const siapAspal = muatFoto("asphalt_02", i => { lukisAspal(i); segarkan(); });
muatFoto("patterned_paving", i => { lukisTrotoar(i); segarkan(); });
muatFoto("painted_plaster_wall", i => {
  FASAD.forEach(t => { const x = t.image.getContext("2d"); x.save(); x.globalAlpha = .4; x.globalCompositeOperation = "multiply"; ubin(x, i, 256, 256, 256); x.restore(); t.needsUpdate = true; });
  ubin(kvPlaster.getContext("2d"), i, 256, 256, 256); petaPermukaan(kvPlaster, nPlaster, null, 2.4); texNormalDinding.needsUpdate = true;
});
muatFoto("corrugated_iron", i => { ubin(texSeng.image.getContext("2d"), i, 128, 128, 128); texSeng.needsUpdate = true; });
let langitSiap; const siapLangit = new Promise(r => langitSiap = r);

const HDR = { sore:"qwantani_dusk_2_puresky", senja:"qwantani_dusk_2_puresky", siang:"kloofendal_48d_partly_cloudy_puresky",
              terik:"kloofendal_48d_partly_cloudy_puresky", hujan:"kloppenheim_02_puresky" };
const langit = {};
let suasanaAktif = "";
const simpananPantulan = new Map();                      // membuat pantulan = menyusun shader lagi, jadi hasilnya disimpan per suasana
function pantulan(sumber, kunci){
  let rt = simpananPantulan.get(kunci);
  if (rt){ simpananPantulan.delete(kunci); simpananPantulan.set(kunci, rt); return rt; }
  const pm = new THREE.PMREMGenerator(renderer);
  const env = new THREE.Scene(); env.background = sumber;
  rt = pm.fromScene(env, .04); pm.dispose();
  if (simpananPantulan.size >= 6){ const tertua = simpananPantulan.keys().next().value; simpananPantulan.get(tertua).dispose(); simpananPantulan.delete(tertua); }
  simpananPantulan.set(kunci, rt); return rt;
}
function terapkanLangit(nama){
  const l = langit[nama];
  if (!l || suasanaAktif !== nama) return;
  scene.background = l.texture; scene.environment = l.texture;
  hemi.intensity = SUASANA[nama].hemi * .78;
}
function pasangLangit(nama, gradasi, kunci){
  suasanaAktif = nama;
  scene.background = gradasi;
  if (!langit[nama]) scene.environment = pantulan(gradasi, kunci).texture;
  const file = HDR[nama];
  if (!file || !THREE.RGBELoader) return langitSiap();
  if (langit[nama]){ terapkanLangit(nama); return langitSiap(); }
  new THREE.RGBELoader().setDataType(THREE.UnsignedByteType).load("aset/" + file + "_1k.hdr", t => {
    const pm = new THREE.PMREMGenerator(renderer);
    langit[nama] = pm.fromEquirectangular(t); pm.dispose(); t.dispose(); terapkanLangit(nama); langitSiap();
  }, undefined, () => langitSiap());
}

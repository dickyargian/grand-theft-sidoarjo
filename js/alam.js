"use strict";
// Pohon berdaun dan bangunan berdetail. Dimuat setelah dunia.js dan menggantikan pohon() serta rumah().
// Kanopi gumpalan halus membulat ala Warung Life Simulator: gradasi hijau tropis hangat, bukan polihedron tajam.
const DAUN_GELAP = bahan(0x2f5a27, .92), DAUN_SEDANG = bahan(0x497d31, .9), DAUN_TERANG = bahan(0x76ab3e, .88), DAUN_KUNING = bahan(0xe8b228, .88), DAUN_KUNING2 = bahan(0xf5cf46, .88);
const GEO_GUMPAL = [0,1,2].map(n => {
  const g = new THREE.IcosahedronGeometry(1, 2), a = g.attributes.position;
  for (let i=0;i<a.count;i++){ const x=a.getX(i), y=a.getY(i), z=a.getZ(i), k = 1 + .09*Math.sin(x*4 + n*2 + y*3)*Math.cos(z*3.5 - y*2 + n); a.setXYZ(i, x*k, y*k, z*k); }
  g.computeVertexNormals(); return g;
});
const texKulitKayu = tekstur(128, 256, (x,w,h) => {
  x.fillStyle = "#d8d0c4"; x.fillRect(0,0,w,h);
  for (let i=0;i<150;i++){ x.fillStyle = ["rgba(40,26,14,.45)","rgba(255,245,225,.35)","rgba(70,48,28,.3)"][i%3]; x.fillRect(Math.random()*w, Math.random()*h, 1+Math.random()*4, 14+Math.random()*60); }
});
BATANGKAYU.map = texKulitKayu; BATANGKAYU.bumpMap = texKulitKayu; BATANGKAYU.bumpScale = .03; BATANGKAYU.needsUpdate = true;
const GEO_BATANG = new THREE.CylinderGeometry(.62, 1, 1, 7, 1, true);
const GEO_AKAR = new THREE.CylinderGeometry(1, 1.75, 1, 7, 1, true);
function pohonBaru(warna=[DAUN_GELAP, DAUN_SEDANG, DAUN_TERANG]){
  const g = new THREE.Group(), t = 2.1 + Math.random()*.6;
  pasang(g, GEO_AKAR, BATANGKAYU, 0,.14,0, .17,.28,.17);
  pasang(g, GEO_BATANG, BATANGKAYU, 0,t/2,0, .18,t,.18);
  const gumpal = [[0,.3,0,1.2,0],[.95,.2,.25,.92,0],[-.9,.28,-.2,.98,1],[.1,.5,-.85,.85,1],[-.15,.3,.9,.82,0],[.4,1.05,.1,.95,2],[-.45,1.15,-.1,.82,2],[0,1.6,0,.7,2]];
  gumpal.forEach(([x,y,z,r,w],i) => { const d = pasang(g, GEO_GUMPAL[i%3], warna[w], x, t+y, z, r, r*.86, r); d.rotation.set(i, i*2.1, 0); });
  [[.95,.2,.25],[-.9,.28,-.2],[-.15,.3,.9]].forEach(([x,y,z]) => batang(g, BATANGKAYU, [0,t-.5,0], [x*.7,t+y,z*.7], .065));
  bayang(g, 0, 0, 3.6, 3.6, .024);
  return g;
}
pohon = () => dariCetakan("pohon" + (Math.random()*4|0), pohonBaru);
const texGenteng = tekstur(128, 128, x => {
  x.fillStyle = "#ffffff"; x.fillRect(0,0,128,128);
  for (let j=0;j<8;j++) for (let i=0;i<9;i++){
    const px = i*16 - (j%2)*8, py = j*16;
    x.fillStyle = ["#d6d6d6","#f2f2f2","#c6c6c6"][(i+j*2)%3]; x.fillRect(px+1,py,14,14);
    x.fillStyle = "#8a8a8a"; x.fillRect(px,py+13,16,3);
  }
});
texGenteng.wrapS = texGenteng.wrapT = THREE.RepeatWrapping; texGenteng.repeat.set(1.6,1.6);
const matGenteng = [0xb9533a,0x944c34,0x616b75,0xb36d3c].map(w => bahan(w, .82, 0, {map:texGenteng}));
const relief = () => ({normalMap:texNormalDinding, normalScale:new THREE.Vector2(.8,.8)});
const matDinding = [0xeedbc0,0xcfdcc9,0xe6bfa8,0xd9d1c3,0xefe2be,0xc8d6df].map(w => bahan(w, .9, 0, relief()));
const matMuka = FASAD.map(t => bahan(0xffffff, .85, 0, {map:t, ...relief()}));
const KUSEN = bahan(0x63452e,.8), BETON = bahan(0xb5aea2,.92), PLINT_BATU = bahan(0x7f786e,.95);
const texConblock = tekstur(128, 128, (x,w,h) => {
  x.fillStyle = "#b8b0a3"; x.fillRect(0,0,w,h);
  for (let r=0;r<8;r++) for (let c=0;c<8;c++){
    x.fillStyle = ["#c6beb0","#ada598","#bfb7aa","#a59d90"][(r*3+c)%4];
    x.fillRect(c*16 + (r%2)*8 - 4, r*16 + 1, 14, 14);
  }
});
texConblock.wrapS = texConblock.wrapT = THREE.RepeatWrapping; texConblock.repeat.set(3,3);
const MAT_CONBLOCK = bahan(0xffffff, .94, 0, {map:texConblock});
const LAMPU_WARUNG = bahan(0xfff1c4, .2, 0, {emissive:0xffcf6e, emissiveIntensity:.75});
const WARUNG_GALON = bahan(0x2d92db,.28,.2), WARUNG_KACA = bahan(0xb8dce8,.12,.35,{transparent:true, opacity:.45}), WARUNG_MERAH = cat(0xc83e2b), WARUNG_BIRU = cat(0x2161a6), WARUNG_KUNING = cat(0xe8a825);
const BANNER_WARUNG = ["#b33a2b","#1f6f54","#22527a","#b87414"].map((w,i) => new THREE.MeshBasicMaterial({map:teksPapan(["KOPI","ES DEGAN","WARUNG","SOTO"][i], w, 256, 128)}));
function atapPelana(g, mat, lebarX, lebarZ, y, tinggiAtap){
  const sisi = lebarX/2 + .35, miring = Math.atan2(tinggiAtap, sisi), sepanjang = Math.hypot(sisi, tinggiAtap);
  [-1,1].forEach(s => { kotak(g, mat, s*sisi/2, y + tinggiAtap/2, 0, sepanjang, .09, lebarZ + .5).rotation.z = -s*miring; });
  batang(g, KUSEN, [0, y+tinggiAtap+.04, -(lebarZ+.5)/2], [0, y+tinggiAtap+.04, (lebarZ+.5)/2], .09);
}
function segitiga(g, mat, x, y, z, lebar, tinggiAtap){        // dinding di bawah pelana
  const s = new THREE.Shape(); s.moveTo(-lebar/2,0); s.lineTo(lebar/2,0); s.lineTo(0,tinggiAtap); s.closePath();
  pasang(g, new THREE.ExtrudeGeometry(s, {depth:.1, bevelEnabled:false}), mat, x, y, z);
}
function rumahBaru(i){
  const g = new THREE.Group(), tingkat = i % 3 !== 2, t = tingkat ? 4.4 : 3.1, lebar = 4.6 + (i%4)*.45;
  const dinding = matDinding[i % matDinding.length];
  // halaman conblock depan & sekeliling agar bangunan menapak halaman bukan rumput polos
  kotak(g, MAT_CONBLOCK, 1.35, .025, 0, 7.2, .05, lebar + 1.4).castShadow = false;
  kotak(g, dinding, 0, t/2, 0, 4, t, lebar);
  // plint batu alam di kaki dinding + lis profil atas (anti kotak polos)
  kotak(g, PLINT_BATU, 0, .28, 0, 4.14, .56, lebar + .14);
  kotak(g, KUSEN, 0, t - .08, 0, 4.18, .16, lebar + .18);
  // jendela samping (+Z & -Z) supaya tampak hidup saat didekati dari arah kamera jalan!
  [-1,1].forEach(sz => {
    const zSisi = sz * (lebar/2 + .04);
    kotak(g, KACA(), .3, 1.55, zSisi, 1.05, 1.05, .06);
    kotak(g, KUSEN, .3, 2.1, zSisi, 1.22, .11, .16);
    kotak(g, KUSEN, .3, 1.0, zSisi, 1.22, .11, .16);
    if (tingkat){
      kotak(g, KACA(), .3, 3.35, zSisi, 1.05, .95, .06);
      kotak(g, KUSEN, .3, 3.85, zSisi, 1.22, .11, .16);
      kotak(g, BETON, .3, 2.82, zSisi + sz*.08, 1.3, .09, .24);
    }
  });
  // muka bangunan 3D: kusen, etalase, kanopi, papan, dan prop (bukan tekstur datar)
  const warna = [0xc84b31,0x1f7a68,0x2a5d9c,0xd9921c][i % 4], toko = i % 2 === 0;
  fasad3D(g, 2, lebar, tingkat ? 2 : 1, 2.2, {aksen:W(warna,.6), warna, kaca:i % 4 === 0, nama:toko ? ["WARUNG BU SRI","TOKO BERKAH","ES DEGAN","BENGKEL JAYA","KUPANG LONTONG","PULSA"][i % 6] : null, papan:hex(warna), toko});
  // lampu bohlam hangat di bawah kanopi warung
  [-lebar*.28, 0, lebar*.28].forEach(z => bola(g, LAMPU_WARUNG, 2.55, 2.22, z, .075));
  const hAtap = 1.05 + (i%2)*.3;
  atapPelana(g, matGenteng[i % 4], 4, lebar, t, hAtap);
  [-1,1].forEach(s => segitiga(g, dinding, 0, t, s*lebar/2 - .05, 4, hAtap*.9));
  kotak(g, BETON, 2.06, .09, 0, .34, .18, lebar + .15);
  bayang(g, .2, 0, 5.4, lebar*1.25, .022);                  // bayangan kontak di kaki ruko
  if (tingkat){
    kotak(g, M.putih, 2.15, t*.6, -lebar*.44, .25, .34, .55); pasang(g, SILINDER, M.hitam, 2.29, t*.6, -lebar*.44, .12,.02,.12).rotation.z = Math.PI/2;
    if (i % 2 === 0){                                      // etalase kaca, galon biru, meja-kursi plastik ala Warung Life Simulator
      kotak(g, M.hitam, 2.38, .66, .55, .44, .96, 1.32);
      kotak(g, WARUNG_KACA, 2.4, .9, .55, .42, .56, 1.24);
      [0,1].forEach(r => kotak(g, M.krom, 2.38, .68 + r*.24, .55, .36, .025, 1.22));
      [-.38,0,.38].forEach((z,k) => kotak(g, [WARUNG_MERAH,WARUNG_KUNING,WARUNG_BIRU][k], 2.38, .8 + (k%2)*.24, .55+z, .16, .16, .18));
      [-.55,-.92].forEach(z => { pasang(g, SILINDER, WARUNG_GALON, 2.36, .34, z, .16,.44,.16); pasang(g, SILINDER, M.putih, 2.36, .59, z, .06,.05,.06); });
      kotak(g, KUSEN, 3.02, .64, -.95, .62, .05, 1.05);
      [-.42,.42].forEach(z => batang(g, M.hitam, [2.78,0,-.95+z], [2.78,.64,-.95+z], .02));
      [-1.32,-.58].forEach((z,k) => { const km = k ? WARUNG_BIRU : WARUNG_MERAH; kotak(g, km, 3.02, .42, z, .34, .05, .34); kotak(g, km, 3.02, .21, z, .28, .4, .28); });
    }
    const bn = new THREE.Mesh(new THREE.PlaneGeometry(.95, .48), BANNER_WARUNG[i % 4]);
    bn.position.set(2.85, t*.42, lebar*.46); g.add(bn);
  }
  batang(g, M.krom, [2.04, t, lebar/2 - .12], [2.04, .2, lebar/2 - .12], .035);
  return g;
}
rumah = () => { const i = Math.random()*12|0; return dariCetakan("rumah"+i, () => rumahBaru(i)); };

"use strict";
// Landmark Stage 1 (nama usaha memakai pelesetan). Semua menghadap +x kecuali disebut lain.
const KREM = () => W(0xefe4ce, .75), TERAKOTA = () => W(0xa84a32, .85), BATA = () => W(0xa5482f, .95), BATA2 = () => W(0x8c3a26, .95);

// ---------- Segmen 1: Kahuripan ----------
function sayapBaja(){                                  // lengkung sayap/daun perak di atas pedestal bundar
  const g = new THREE.Group(), perak = W(0xdfe4ea, .2, .95);
  [-1,1].forEach(s => {
    pasang(g, SILINDER, W(0xd8d4c8), 0,.35,s*2.6, 1.1,.7,1.1);
    for (let k=0;k<3;k++){
      let lalu = [0,.7,s*2.6];
      for (let i=1;i<=9;i++){ const t = i/9, titik = [0, .7 + (6.2-k*1.1)*Math.sin(t*1.9), s*(2.6 + k*.25 - t*(3.3-k*.9) )]; batang(g, perak, lalu, titik, .14*(1-t*.6)); lalu = titik; }
    }
  });
  [-4.4,4.4].forEach(z => { batang(g, M.krom, [0,0,z], [0,6.5,z], .05); kotak(g, W(0xd9342b), 0,6.2,z+.55, .03,.32,1.05); kotak(g, W(0xf5f5f0), 0,5.88,z+.55, .03,.32,1.05); });
  [-5.4,5.4].forEach(z => { pasang(g, SILINDER, W(0x8d8a82), 0,.4,z, .22,.8,.22); bola(g, W(0xfff3cf,.3), 0,.92,z, .18); });
  return g;
}
function hurufKahuripan(){
  const g = new THREE.Group();
  kotak(g, W(0x6e6a62), 0,.3,0, .9,.6,11);
  papan(g, ["KAHURIPAN NYAMAN"], .06,1.15,0, 10.4,1.15, "#34414f", "#ffffff");
  return g;
}
function masjidBaiturrahman(){
  const g = new THREE.Group(), krem = W(0xead9b0,.75), emas = W(0xc89b3c,.35,.8), kaca = W(0x35566b,.15,.7);
  kotak(g, krem, -2,3,0, 7,6,11); kotak(g, emas, -2,6.15,0, 7.4,.35,11.4);
  kotak(g, W(0x827a6e,.9), -2,.3,0, 7.2,.6,11.2);
  // jendela lengkung pada sisi jalan (+X) DAN sisi selatan (+Z) agar tidak tampak tembok polos
  [-3.4,0,3.4].forEach(z => { kotak(g, kaca, 1.52,2.1,z, .08,3,2); limas(g, emas, 1.52,4.1,z, .18,1,2); });
  [-3.8,-2,-0.2].forEach(x => { kotak(g, kaca, x,2.1,5.52, 1.3,2.8,.08); limas(g, emas, x,3.95,5.52, 1.3,.9,.18); });
  // menara dengan kisi emas di sisi +X dan +Z
  kotak(g, krem, 0,7,5.2, 2.2,14,2.2);
  kotak(g, emas, 0,13.6,5.2, 2.55,.35,2.55);
  for (let y=3.6;y<13;y+=1.55){
    [-1,1].forEach(s => {
      kotak(g, emas, 1.12,y,5.2+s*.42, .06,1.05,.42);
      kotak(g, emas, s*.42,y,6.32, .42,1.05,.06);
      kotak(g, kaca, s*.42,y,6.30, .34,.95,.05);
    });
  }
  limas(g, emas, 0,15.3,5.2, 2.4,2.8,2.4); batang(g, emas, [0,16.5,5.2], [0,17.8,5.2], .055);
  bayang(g,-1,0,10,14);
  return g;
}
function ashton(){                                     // hotel menara putih-abu bergaris, detail lengkap 4 sisi!
  const g = new THREE.Group(), putih = W(0xe8e4da,.72), abu = W(0x6e7680,.55,.3), kaca = W(0x2d4e66,.12,.75), podium = W(0x365266,.15,.7);
  kotak(g, podium, 1,3,0, 9,6,13); kotak(g, putih, 1,6.18,0, 9.5,.45,13.5);
  kotak(g, putih, -.5,18,0, 6,23.5,9);
  // garis vertikal & jendela kaca di sisi jalan (+X) DAN sisi selatan/utara (+Z/-Z) yang menghadap kamera pemain!
  for (let z=-3.8;z<=3.9;z+=1.25) kotak(g, abu, 2.55,18,z, .16,23,.48);
  for (let x=-2.9;x<=2.1;x+=1.25) [-4.55,4.55].forEach(z => kotak(g, abu, x,18,z, .45,23,.16));
  for (let y=7.6;y<29;y+=2.1){
    kotak(g, kaca, 2.52,y,0, .06,1.15,8.6);
    [-4.52,4.52].forEach(z => kotak(g, kaca, -.5,y,z, 5.6,1.15,.06));
    kotak(g, putih, -.5,y-.7,0, 6.32,.18,9.32);         // lis lantai melingkar 4 sisi
  }
  kotak(g, abu, -.5,30.1,0, 5.2,1.1,7.8);
  kotak(g, putih, 6.6,3.2,0, 3,.3,6); [-2.6,2.6].forEach(z => batang(g, putih, [7.8,0,z], [7.8,3.2,z], .16));
  kotak(g, W(0x1f4f9c), 8.4,2.2,6, .5,4.4,1.6); papan(g, ["ASHTON","SIDA CITY"], 8.67,3,6, 1.5,1.8, "#1f4f9c");
  papan(g, ["ASHTON SIDA CITY"], 2.64,29.1,0, 8,1.3, "#e9e8e2", "#1f4f9c");
  papan(g, ["ASHTON"], -.5,29.1,4.62, 5.4,1.25, "#1f4f9c", "#ffffff", 0);
  bayang(g,1,0,14,17);
  return g;
}
function apartemen(){                                  // Apartemen Tamansari Prospero — grid jendela & balkon 4 sisi!
  const g = new THREE.Group(), putih = W(0xe6dfd2,.75), krem = W(0xc4a27d,.8), abu = W(0x7c848c,.6,.25), kaca = W(0x325166,.15,.68);
  kotak(g, krem, 1,2.4,0, 9,4.8,13); pasang(g, SILINDER, krem, 5.5,2.4,0, 2.2,4.8,6.4);
  kotak(g, putih, -.5,21,0, 7,33,9);
  for (let y=6;y<37;y+=2.0){
    kotak(g, kaca, 3.02,y,0, .06,1.1,8.4);
    [-4.52,4.52].forEach(z => kotak(g, kaca, -.5,y,z, 6.4,1.1,.06));
    kotak(g, krem, -.5,y-.68,0, 7.36,.2,9.36);         // balkon & lis horizontal melingkar!
  }
  for (let z=-4.2;z<=4.3;z+=1.4) kotak(g, putih, 3.08,21,z, .14,32.6,.28);
  for (let x=-3.4;x<=2.6;x+=1.5) [-4.58,4.58].forEach(z => kotak(g, abu, x,21,z, .32,32.6,.14));
  kotak(g, abu, -.5,38.1,0, 6.2,1.2,8.2);
  papan(g, ["PROSPERO"], -.5,36.8,4.66, 6.2,1.3, "#34414f", "#f5e6c8", 0);
  return g;
}

// ---------- Segmen 2: Alun-Alun ----------
function jayandaru(){
  const g = new THREE.Group();
  const krem = W(0xf0ebdd,.75), beton = W(0xd8ccae,.85), merah = W(0xb3503a,.7), gelap = W(0x3f4248,.45,.6), emas = W(0xc89b3c,.32,.9);
  [[7,.35,.17,beton],[5.4,.35,.52,W(0xc8bc9e)],[4,.35,.87,beton]].forEach(([r,t,y,m]) => pasang(g, SILINDER, m, 0,y,0, r,t,r));
  [-1,1].forEach(f => { const z = f*2.4; [[1.1,.4,1.25],[.72,.4,1.65],[.4,.4,2.05]].forEach(([r,t,y]) => pasang(g, SILINDER, gelap, 4.6,y,z, r,t,r)); bola(g, W(0x9fd4e4,.15,.4), 4.6,2.45,z, .2,.35,.2); });
  const n = 22;                                       // tugu berulir
  for (let i=0;i<n;i++){
    const t = i/n, l = 1.9 - t*1.15, d = pasang(g, KOTAK, krem, 0, 1.3 + i*.5, 0, l, .52, l); d.rotation.y = t*1.9;
  }
  for (let k=0;k<4;k++){                              // garis terakota mengikuti ulir
    let lalu = null;
    for (let i=0;i<=n;i++){ const t = i/n, a = t*1.9 + k*Math.PI/2 + Math.PI/4, r = (1.9 - t*1.15)*.71, titik = [Math.sin(a)*r, 1.1 + i*.5, Math.cos(a)*r]; if (lalu) batang(g, merah, lalu, titik, .075); lalu = titik; }
  }
  for (let k=0;k<4;k++){ const s = new THREE.Group(); s.rotation.y = k*Math.PI/2; g.add(s); const f = pasang(s, GEO_LIMAS, gelap, 0,2.7,1.45, .55,3.2,1.05); f.rotation.x = -.18; }
  pasang(g, SILINDER, krem, 0,12.4,0, 1.25,.35,1.25);
  bola(g, krem, 0,13.3,0, .85,1.05,.85);              // mahkota telur
  for (let i=0;i<5;i++){ const a = i*1.257, f = new THREE.Group(); f.position.set(Math.cos(a)*1.25, 13, Math.sin(a)*1.25); f.rotation.set(0,-a,1,"YXZ"); g.add(f);
    bola(f, emas, 0,0,0, .9,.26,.15); [-1,1].forEach(s => kotak(f, emas, -.95, s*.17, 0, .45,.11,.07).rotation.z = s*.6); }
  for (let i=0;i<8;i++){ const a = i*.45; bola(g, emas, Math.sin(a)*.75, 14.7+Math.cos(a)*.6, 0, .32-i*.028); }   // udang
  [-1,1].forEach(s => batang(g, emas, [0,15.3,0], [s*.9,16.5,.2], .035));
  kotak(g, W(0x8a3b2a), 7,.75,0, .25,.9,7.4);
  papan(g, ["Monumen Jayandaru"], 7.14,.78,0, 7,.7, "#8a3b2a", "#e8ecf0");
  return g;
}
function joglo(l=12, p=9, atap=0x8a4a30, dinding){
  const g = new THREE.Group(), kayu = W(0x6e4a2e), at = W(atap,.85);
  kotak(g, W(0xcfc6b2), 0,.25,0, l,.5,p);
  for (let i=0;i<4;i++) [-1,1].forEach(s => { const z = -p/2+.6 + i*(p-1.2)/3; batang(g, kayu, [s*(l/2-.6),.5,z], [s*(l/2-.6),3.4,z], .14); });
  if (dinding) kotak(g, W(dinding), -.5,1.9,0, l*.6,2.8,p*.7);
  kotak(g, kayu, 0,3.45,0, l+.2,.25,p+.2);
  limas(g, at, 0,4.4,0, l+2.6, 1.8, p+2.6);
  kotak(g, W(0xead9b0), 0,5.2,0, l*.36,.6,p*.36);
  limas(g, at, 0,6.6,0, l*.62, 2.4, p*.62);
  bayang(g,0,0,l+3,p+3);
  return g;
}
function masjidAgung(){                                // atap tajug tiga tingkat terakota, tanpa kubah
  const g = new THREE.Group(), krem = W(0xece4cd,.8), sage = W(0x8fa58a,.7), at = W(0xb04f31,.85), perak = W(0xe4e8ee,.2,1);
  kotak(g, krem, -3,3.4,0, 11,6.8,16);
  // serambi tiga lengkung runcing menghadap jalan
  const muka = new THREE.Shape(); muka.moveTo(-7.5,0); muka.lineTo(7.5,0); muka.lineTo(7.5,6); muka.lineTo(-7.5,6); muka.closePath();
  [-4.7,0,4.7].forEach(c => { const h = new THREE.Path(); h.moveTo(c-1.75,.1); h.lineTo(c-1.75,2.8); h.quadraticCurveTo(c-1.6,4.3,c,5.2); h.quadraticCurveTo(c+1.6,4.3,c+1.75,2.8); h.lineTo(c+1.75,.1); h.closePath(); muka.holes.push(h); });
  const geo = new THREE.ExtrudeGeometry(muka, {depth:.7, bevelEnabled:false, curveSegments:8}); geo.rotateY(Math.PI/2);
  pasang(g, geo, krem, 4.4,0,0); kotak(g, W(0x2f3f3a), 2.7,2.6,0, .1,5.2,14.6); kotak(g, sage, 5.15,6.2,0, .2,.45,15.4); kotak(g, krem, 3.6,6.1,0, 3,.4,15.2);
  // tajug 3 tingkat
  limas(g, at, -3,8.2,0, 16, 2.8, 20);
  kotak(g, krem, -3,9.6,0, 7,1.4,9); limas(g, at, -3,11.3,0, 11, 2.4, 13);
  kotak(g, krem, -3,12.5,0, 4,1.2,5); limas(g, at, -3,14.6,0, 6.6, 3.2, 7.6);
  batang(g, perak, [-3,16,0], [-3,17.6,0], .09); bola(g, perak, -3,17,0, .28);
  const bulan = pasang(g, new THREE.TorusGeometry(.55,.09,6,16,4.6), perak, -3,18.2,0); bulan.rotation.set(0, Math.PI/2, -.75, "YXZ");
  bola(g, perak, -3,18.25,0, .14);
  [-9.6,9.6].forEach(z => { kotak(g, krem, 3,5.5,z, 1.5,11,1.5); kotak(g, sage, 3,11.1,z, 1.9,.3,1.9); kotak(g, krem, 3,11.9,z, 1.1,1.3,1.1); limas(g, at, 3,13.4,z, 2,1.7,2); });
  papan(g, ["MASJID AGUNG SIDOARJO"], 5.3,5.65,0, 9,.62, "#ece4cd", "#3f6e5a");
  bayang(g,-2,0,18,23);
  return g;
}
function lapangan(p=60){                               // rumput alun-alun dengan paving menyilang
  const g = new THREE.Group(), jalur = W(0xc4bcad,.9);
  kotak(g, W(0x6f9a2c,.95), 0,.0,0, 30,.03,p).castShadow = false;
  const n = Math.round(p/20);
  for (let i=0;i<n;i++){ const z = -p/2 + (i+.5)*p/n; [-.72,.72].forEach(a => { const j = kotak(g, jalur, 0,.03,z, 34,.02,1.1); j.rotation.y = a; j.castShadow = false; }); pasang(g, SILINDER, jalur, 0,.035,z, 2.6,.02,2.6).castShadow = false; }
  return g;
}
function beringin(){ const g = new THREE.Group(), p = pohonBaru(); p.scale.set(2.1,1.6,2.1); g.add(p); for (let i=0;i<6;i++) batang(g, BATANGKAYU, [Math.cos(i)*.5,0,Math.sin(i)*.5], [Math.cos(i)*.9,3.4,Math.sin(i)*.9], .09); return g; }
function pilarJayandaru(){
  const g = new THREE.Group();
  kotak(g, W(0x2f7f86,.4,.5), 0,1.6,0, .34,3.2,.34); kotak(g, W(0xfff0c0,.35), 0,3.35,0, .42,.3,.42); limas(g, W(0x1f4f9c), 0,3.7,0, .55,.4,.55);
  papan(g, ["JAYANDARU","SIDOARJO"], .18,2.1,0, .34,1.5, "#1f5f8c");
  return g;
}
function plantAlun(){                                  // tembok planter rendah bermahkota bola batu
  const g = new THREE.Group();
  kotak(g, W(0x8a7a52), 0,.32,0, .45,.64,5.6); kotak(g, W(0x6f6342), 0,.68,0, .56,.1,5.7);
  [-2.6,2.6].forEach(z => { kotak(g, W(0x8a7a52), 0,.45,z, .6,.9,.5); bola(g, W(0x9ea0a2,.6), 0,1.12,z, .24); });
  for (let i=0;i<5;i++){ const s = semak(i%2 ? DAUN_SEDANG : DAUN_GELAP, .2); s.position.set(0,.68,-1.8+i*.9); g.add(s); }
  return g;
}
function trotoarAlun(){                                // strip taktil kuning dan bollard hitam, 6 m
  const g = new THREE.Group();
  kotak(g, W(0xf2bf2e,.7), 0,.07,-3, .4,.03,6).castShadow = false;
  [-1.5,-4.5].forEach(z => { batang(g, W(0x24262a,.4,.7), [.6,0,z], [.6,.78,z], .075); bola(g, W(0x24262a,.4,.7), .6,.82,z, .095); });
  return g;
}
function barrier(){ const g = new THREE.Group(), o = W(0xf07a1c,.55); kotak(g, o, 0,.22,0, .5,.4,1.3); kotak(g, o, 0,.6,0, .3,.4,1.15); kotak(g, W(0xf5f5f0), 0,.6,0, .32,.14,1.0); return g; }
function pendopoDelta(){
  const g = joglo(10, 8, 0x6e3524);
  const t = tembok(0xc9c6bc, 0x8d8a80, 16, .8); t.position.x = 8; g.add(t);
  const p = pagarBesi(0x1d1f22, 16, .9); p.position.set(8,.85,0); g.add(p);
  kotak(g, W(0xb4523a,.9), 9.4,.05,0, 2,.08,16);
  papan(g, ["PENDOPO DELTA WIBAWA"], 8.22,.45,0, 7,.55, "#6e3524");
  return g;
}
function rsDKT(){
  const g = ruko({l:13, d:6, lantai:2, dinding:0xe4e6e2, aksen:0x8c8f93, atap:"datar", nama:"RS DKT", papan:"#232528", tinta:"#e6c15a"});
  kotak(g, W(0x232528,.25,.4), 3.06,3.9,0, .08,2.2,3);
  for (let z=-1.3;z<=1.3;z+=.33) kotak(g, W(0xc89b3c,.35,.85), 3.14,3.9,z, .06,2.1,.09);
  return g;
}
function bankCuan(){
  const g = new THREE.Group();
  kotak(g, W(0xb9bec4,.45,.6), 0,4.5,0, 5,9,11);
  for (let y=1.6;y<9;y+=2.7) kotak(g, W(0x1d2b3a,.1,.85), 2.52,y,0, .05,2,9.6);
  for (let z=-4.8;z<=4.8;z+=1.6) kotak(g, M.krom, 2.58,4.5,z, .05,8.4,.09);
  pasang(g, SILINDER, W(0xb9bec4,.45,.6), 2.6,3.05,0, 1.1,6.4,1.1).rotation.x = Math.PI/2;
  papan(g, ["BANK CUAN ABADI"], 2.6,8.5,0, 8.4,.95, "#14478a");
  [-4.6,4.6].forEach(z => { const p = palem(3.4); p.position.set(4,0,z); g.add(p); });
  bayang(g,0,0,7,13);
  return g;
}
function rumahKodim(){
  const g = ruko({l:8, d:4, lantai:1, dinding:0xdce3d6, aksen:0x3c6e47, nama:"RUMAH DINAS KODIM", kaca:false});
  const p = pagarBesi(0x2f6b45, 9, 1.1); p.position.x = 3.6; g.add(p);
  return g;
}
function warungAlas(){
  const g = warung("WARUNG ALAS KOTA", 0x1f6f54);
  papan(g, ["SEGO SAMBEL · KOPI"], 1.66,1.55,0, 4.6,.8, "#e6a82e", "#3a2a12");
  const k = kursiMeja(); k.position.set(3,0,.4); g.add(k);
  return g;
}
function hartonox(){                                   // charcoal gelap dengan list oranye tebal
  const g = new THREE.Group(), arang = W(0x34363b,.6,.2), krem = W(0xe9ddc0,.7), oranye = W(0xf07a1c,.5);
  kotak(g, arang, 0,4.2,0, 6,8.4,15);
  pasang(g, SILINDER, krem, 1.6,4.2,7.4, 2.2,8.4,2.2);
  kotak(g, W(0x2f4c60,.12,.75), 3.03,3.4,-1, .05,5,9.6);
  for (let z=-5.8;z<=3.9;z+=1.2) kotak(g, arang, 3.08,3.4,z, .04,5,.09);
  for (let y=1.6;y<6;y+=1.25) kotak(g, arang, 3.08,y,-1, .04,.09,9.6);
  [6.2,8.55].forEach(y => { kotak(g, oranye, .2,y,0, 6.7,.55,15.4); pasang(g, SILINDER, oranye, 1.6,y,7.4, 2.45,.55,2.45); });
  papan(g, ["HARTONOX ELEKTRONIK"], 3.6,7.35,-1, 11.5,1.55, "#f07a1c");
  bayang(g,.5,1,9,18);
  return g;
}
function bankSendiri(){
  const g = ruko({l:8, d:4.6, lantai:2, dinding:0xf2f2ee, aksen:0x25344a, nama:"BANK SENDIRI", papan:"#14325c", tinta:"#ffd23a"});
  kotak(g, W(0xffc82e,.5), 2.42,5.3,0, .1,.22,8.1);
  return g;
}

// ---------- Segmen 3: Jenggolo utara ----------
function billboard(barisTeks, dasar, tinta){ const g = new THREE.Group(); batang(g, TIANG, [0,0,0], [0,7,0], .22); kotak(g, W(0x2c2e33), 0,8.4,0, .25,3,5.4); papan(g, barisTeks, .14,8.4,0, 5.2,2.8, dasar, tinta); return g; }
function pylon(nama, atas, bawah){ const g = new THREE.Group(); batang(g, M.krom, [0,0,0], [0,3,0], .14); kotak(g, W(parseInt(atas.slice(1),16)), 0,4.4,0, .35,2.8,1.7); papan(g, nama.split(" "), .19,4.8,0, 1.6,1.7, atas); kotak(g, W(parseInt(bawah.slice(1),16)), 0,3.2,0, .38,.4,1.75); return g; }
function mitraSepuluh(){
  const g = ruko({l:17, d:6, lantai:2, dinding:0xf0efe9, aksen:0x1f57a5, nama:"MITRA SEPULUH"});
  kotak(g, W(0xd9342b), 3.05,4.95,0, .1,.3,17.1);
  const p = pylon("MITRA 10", "#1f57a5", "#d9342b"); p.position.set(6.4,0,7); g.add(p);
  kotak(g, W(0xa9a49a,.95), 4.8,.03,0, 3.4,.05,17).castShadow = false;
  return g;
}
function storeIjo(){
  const g = ruko({l:7, d:4.6, lantai:2, dinding:0x0f9a63, aksen:0x0a5c3b, atap:"datar", nama:"STORE BAJU IJO", papan:"#0a5c3b"});
  const p = pagarBesi(0x0a7a4a, 7, 1); p.position.x = 3.9; g.add(p);
  return g;
}
function bumiSejahtera(){
  const g = ruko({l:7.5, d:4.8, lantai:3, dinding:0xf2f1ec, aksen:0x2f7f5a, atap:"datar", nama:"BUMI SEJAHTERA"});
  [-3.55,3.55].forEach(z => kotak(g, W(0xc7372f), 2.5,3.9,z, .3,7.8,.42));
  pasang(g, SILINDER, W(0x3f9a78,.12,.7), 2.0,5.6,0, 1,4,1.4);
  return g;
}
function gapura(teks, warna=0xf0ede2){
  const g = new THREE.Group(), m = W(warna,.85);
  [-3,3].forEach(z => { kotak(g, m, 0,2,z, .8,4,.8); kotak(g, m, 0,4.15,z, 1.05,.3,1.05); limas(g, TERAKOTA(), 0,4.6,z, 1,.6,1); });
  kotak(g, m, 0,3.7,0, .5,.7,6.2); papan(g, [teks], .28,3.7,0, 5,.62, "#8c3a26");
  return g;
}
function hondar(){
  const g = ruko({l:9, d:5, lantai:2, dinding:0xf2f2ee, aksen:0xc7272d, atap:"datar", nama:"HONDAR PERKASA"});
  [-2.5,0,2.5].forEach((z,i) => { const m = dariCetakan("pajang"+i, () => motor([0xa62b22,0x1f4f9c,0x1b1d22][i], null, null)); m.position.set(3.6,0,z); m.rotation.y = -Math.PI/2; g.add(m); });
  return g;
}
function klinikNgopi(){ return ruko({l:8, d:4.8, lantai:3, dinding:0x45484e, aksen:0xf2f2ee, atap:"datar", nama:"KLINIK NGOPI", papan:"#f2f2ee", tinta:"#2b2e33"}); }
function azkoi(){
  const g = ruko({l:9, d:5, lantai:2, dinding:0xf0e6d0, aksen:0xd0202a, atap:"datar", nama:"AZKOI"});
  kotak(g, W(0xd0202a), 2.54,1.1,3.9, .08,2.2,1.1);
  const p = pagarBesi(0xd0202a, 9, .9); p.position.x = 4.2; g.add(p);
  return g;
}
function spbu(){
  const g = new THREE.Group(), putih = W(0xf4f4f0,.6), merah = W(0xd9342b,.5), biru = W(0x1f57a5,.5);
  kotak(g, W(0xb4b0a6,.95), 1,.04,0, 10,.06,13).castShadow = false;
  [-3,3].forEach(z => batang(g, putih, [1,0,z], [1,4.4,z], .2));
  kotak(g, putih, 1,4.75,0, 7.5,.7,11); kotak(g, merah, 1,4.55,0, 7.6,.2,11.1); kotak(g, biru, 1,4.95,0, 7.55,.14,11.05);
  [-3,0,3].forEach((z,i) => { kotak(g, [merah,biru,W(0x2e8b57)][i], 1.9,.75,z, .5,1.4,.7); kotak(g, M.hitam, 2.17,1.1,z, .04,.3,.4); });
  papan(g, ["SPBU PERTAMAJU"], 4.8,4.75,0, 8,.6, "#d9342b");
  bayang(g,1,0,9,12);
  return g;
}
function faveIn(){                                     // 6 lantai putih-abu, sayap sudut magenta
  const g = new THREE.Group(), putih = W(0xe8e7e3,.7), magenta = W(0xd1247f,.45);
  kotak(g, W(0x8e949a,.6), 0,1.6,0, 6.6,3.2,13);
  kotak(g, putih, -.3,11.4,0, 5.4,16.4,11);
  for (let y=4.6;y<19;y+=2.6) for (let z=-4;z<=4;z+=1.6) kotak(g, W(0x2f4c60,.15,.7), 2.43,y,z, .05,1.4,1.1);
  [-5.7,5.7].forEach(z => { kotak(g, magenta, 2.5,11.8,z, .7,18.4,.55); kotak(g, magenta, 2.0,21.2,z, 1.7,.45,.55); });
  kotak(g, magenta, 3.55,3.25,0, .9,.3,8); papan(g, ["FAVE-IN HOTEL"], 2.6,19.9,0, 8,1.35, "#d1247f");
  papan(g, ["FAVE-IN"], 4.02,3.25,0, 4,.5, "#d1247f");
  bayang(g,0,0,10,15);
  return g;
}
function bankSantuy(){
  const g = ruko({l:8.5, d:4.8, lantai:2, dinding:0xeef2ee, aksen:0x0e8c8c, atap:"datar", nama:"BANK SANTUY"});
  const p = pylon("BANK SANTUY", "#f2b31c", "#0e8c8c"); p.position.set(5,0,3.6); g.add(p);
  return g;
}
function sareSare(){ return ruko({l:8, d:4.8, lantai:3, dinding:0xf0d9b5, aksen:0x6e4a2e, nama:"SARE-SARE HOTEL"}); }
function menaraStadion(){
  const g = new THREE.Group();
  [-.5,.5].forEach(x => batang(g, TIANG, [x,0,0], [x*.3,19,0], .14));
  for (let y=2;y<18;y+=2.4) batang(g, TIANG, [-.4,y,0], [.4,y+1.6,0], .05);
  kotak(g, W(0x55585e,.5,.5), 0,20,0, 3.4,2,.4);
  for (let i=0;i<4;i++) for (let j=0;j<2;j++) bola(g, W(0xfdf6dc,.25,.3), -1.2+i*.8, 19.5+j*.9, .26, .3,.3,.14);
  return g;
}

// ---------- Segmen 4: flyover dan Museum Mpu Tantular ----------
const GEO_SEGITIGA = (() => { const s = new THREE.Shape(); s.moveTo(-.85,0); s.lineTo(.85,0); s.lineTo(0,.95); s.closePath(); return new THREE.ExtrudeGeometry(s, {depth:.09, bevelEnabled:false}); })();
function ruasFlyover(kanan, lampu){                    // 6 m dek, pagar pipa ganda merah-oranye, tiang kuning, segitiga Majapahit
  const g = new THREE.Group(), beton = W(0xb8b6ae,.85), kuning = W(0xf2c22a,.55), pipa = W(0xe2451f,.45,.3), hitam = W(0x24262a,.7);
  const kiri = -6.1, l = kanan - kiri;
  kotak(g, beton, (kiri+kanan)/2,-.52,0, l,.5,6.08);
  [[kiri,1],[kanan,-1]].forEach(([x,d]) => {
    for (let i=0;i<4;i++) kotak(g, i%2 ? kuning : hitam, x+d*.35, .1, -2.25+i*1.5, .3,.3,1.48);
    kotak(g, beton, x,.12,0, .4,.55,6.05);
    for (let i=0;i<3;i++){ const s = semak(i%2 ? DAUN_KUNING2 : DAUN_SEDANG, .16); s.position.set(x, .4, -2+i*2); g.add(s); }
    [-2,1].forEach(z => batang(g, kuning, [x+d*.14,.25,z], [x+d*.14,1.38,z], .075));
    [.92,1.32].forEach(y => batang(g, pipa, [x+d*.14,y,-3], [x+d*.14,y,3], .075));
    const t = pasang(g, GEO_SEGITIGA, TERAKOTA(), x+d*.16, .42, 0); t.rotation.y = Math.PI/2;
    kotak(g, W(0xe9b62c), x+d*.27,.62,0, .04,.22,.22).rotation.x = .785;
  });
  if (lampu) [kiri, kanan].forEach(x => { const d = x < 0 ? 1 : -1; batang(g, TIANG, [x,0,0], [x,5,0], .09); batang(g, TIANG, [x,5,0], [x+d*.5,5.7,0], .05); batang(g, TIANG, [x+d*.5,5.7,0], [x+d*1.4,5.85,0], .05); bola(g, W(0xfff3cf,.3), x+d*1.5,5.8,0, .24,.1,.15); });
  return g;
}
function pilarFlyover(tinggiPilar, lebar){
  const g = new THREE.Group();
  [-3.4, lebar-9.4].forEach(x => {
    kotak(g, W(0xb8b6ae,.85), x,tinggiPilar/2,0, 1.3,tinggiPilar,1.6);
    kotak(g, W(0xa84a32), x,.55,0, 1.36,1.1,1.66); kotak(g, W(0xf2c22a), x,1.25,0, 1.36,.3,1.66);
  });
  kotak(g, W(0xa9a79f), (lebar-12.8)/2,tinggiPilar-.25,0, lebar-4.4,.5,2);
  return g;
}
function candiBentar(){                                // gapura belah bata merah, menghadap +x
  const g = new THREE.Group();
  [-1,1].forEach(s => {
    const undak = [[2.6,1.1],[2.2,1.0],[1.85,.9],[1.5,.85],[1.15,.8],[.82,.75],[.5,.7]];
    let y = 0;
    undak.forEach(([w,t],i) => {
      const z = s*(1.15 + w/2);                        // sisi dalam rata, membentuk celah gerbang
      kotak(g, i%2 ? BATA2() : BATA(), 0, y+t/2, z, 1.5 - i*.13, t, w);
      kotak(g, BATA2(), 0, y+t, z + s*.08, 1.72 - i*.13, .16, w + .16);
      if (i > 0) limas(g, BATA(), 0, y+t+.3, s*(1.15+w-.12), .35, .5, .35);
      y += t;
    });
    limas(g, BATA2(), 0, y+.4, s*1.4, .55,.8,.55);
  });
  kotak(g, W(0xcfc6b2), .9,.08,0, 1.2,.16,2.2);
  return g;
}
function tembokMuseum(){                              // bata merah dengan celah tegak dan pilar berhias, 6 m
  const g = new THREE.Group();
  kotak(g, BATA(), 0,.35,0, .5,.7,6); kotak(g, BATA2(), 0,1.75,0, .62,.22,6);
  for (let z=-2.6;z<=2.6;z+=.43) kotak(g, BATA(), 0,1.15,z, .36,1.0,.26);
  kotak(g, BATA2(), 0,1.1,3, .8,2.2,.8); kotak(g, BATA(), 0,2.35,3, .98,.28,.98); limas(g, BATA2(), 0,2.75,3, .7,.55,.7);
  return g;
}
function papanMuseum(){
  const g = new THREE.Group();
  kotak(g, BATA2(), 0,.5,0, .6,1,7.4); [-3,3].forEach(z => kotak(g, BATA(), 0,2.4,z, .4,3.8,.5)); kotak(g, W(0xf4f2ea), 0,4.9,0, .2,2.0,7.4);
  papan(g, ["MUSEUM NEGERI","MPU TANTULAR"], .12,4.9,0, 7.0,1.75, "#f4f2ea", "#7a2a1a");
  return g;
}
function smk(){
  const g = ruko({l:16, d:6, lantai:2, dinding:0xf0e3b4, aksen:0xf4f4ee, nama:"SMK NEGERI 1 BUDURAN", papan:"#14478a"});
  const p = pagarBesi(0x1f57a5, 17, 1.6); p.position.x = 5; g.add(p);
  [-8.5,-4.25,0,4.25,8.5].forEach(z => kotak(g, W(0xecebe4), 5,.9,z, .45,1.8,.45));
  return g;
}
function relKereta(p){                                 // rel tunggal di atas balas
  const g = new THREE.Group();
  kotak(g, W(0x8a857c,.98), 0,.1,0, 3,.2,p).castShadow = false;
  for (let z=-p/2+.4; z<p/2; z+=.75) kotak(g, W(0x4a3a2c), 0,.23,z, 2.3,.09,.24);
  [-.72,.72].forEach(x => kotak(g, W(0x8d9299,.3,.95), x,.33,0, .09,.14,p));
  return g;
}
function jpo(kanan){                                   // jembatan penyeberangan melintasi semua lajur
  const g = new THREE.Group(), besi = W(0xe9e6dc,.5,.3), oranye = W(0xe0651c,.45), kiri = -6.6, l = kanan - kiri, tengah = (kiri+kanan)/2;
  kotak(g, W(0x6f7276,.6,.4), tengah,5.2,0, l,.45,2.2);
  [-1.05,1.05].forEach(z => { kotak(g, oranye, tengah,5.55,z, l,.18,.1); kotak(g, oranye, tengah,6.55,z, l,.1,.1); for (let x=kiri+.3;x<kanan;x+=.6) batang(g, besi, [x,5.5,z], [x,6.5,z], .03); });
  kotak(g, W(0x1f7a68), tengah,7.7,0, l,.12,2.6);
  for (let x=kiri+1;x<kanan;x+=3) batang(g, besi, [x,5.4,-1], [x,7.7,-1], .05);
  [kiri+.3, kanan-.3].forEach(x => { batang(g, besi, [x,0,0], [x,5.2,0], .28); for (let i=0;i<14;i++) kotak(g, W(0x8a8d90), x + (x < 0 ? -.9 : .9), 5.1-i*.37, 1.4 + i*.34, 1.1,.14,.4); });
  papan(g, ["UTAMAKAN KESELAMATAN · LEWAT JPO"], tengah,5.2,1.13, Math.min(11,l-1),.42, "#14478a", "#ffffff", 0);
  return g;
}
function pagarEmas(){                                  // pagar median oranye-terakota dan emas bermotif daun, 6 m
  const g = new THREE.Group(), o = W(0xd4561f,.45,.3), e = W(0xd9a62e,.35,.8);
  [-3,0].forEach(z => { batang(g, o, [0,0,z], [0,1.5,z], .08); bola(g, W(0xffffff,.25), 0,1.68,z, .17); });
  [-1.5,1.5].forEach(c => { [.35,1.15].forEach(y => batang(g, o, [0,y,c-1.5], [0,y,c+1.5], .04));
    [-.9,0,.9].forEach(dz => { const d = pasang(g, GEO_DAUNLOGAM, e, -.025,.42,c+dz, .5,.5,1); d.rotation.y = Math.PI/2; }); });
  return g;
}

// ---------- Landmark Khas Kecamatan Sidoarjo (Stage 2..12) ----------
function gorDelta(){
  const g = new THREE.Group(), beton = W(0xd9d5ca,.8), merah = W(0xc43c2b,.7), biru = W(0x1f528c,.65), sorot = bahan(0xfff4cc,.2,0,{emissive:0xffe49a,emissiveIntensity:1.1});
  pasang(g, SILINDER, beton, -8, 4.5, 0, 12, 9, 16);
  pasang(g, SILINDER, merah, -8, 9.4, 0, 13.4, 1.4, 17.4);
  pasang(g, SILINDER, biru, -8, 6.2, 0, 12.2, 1.1, 16.2);
  // 4 menara lampu stadion menjulang tinggi
  [[-15,-9],[-15,9],[-1,-9],[-1,9]].forEach(([x,z]) => {
    batang(g, TIANG, [x,0,z], [x,18,z], .22);
    kotak(g, sorot, x,18.4,z, 2.2,1.2,.4);
  });
  papan(g, ["STADION GELORA DELTA","SIDOARJO"], 4.4, 5.2, 0, 9.5, 1.8, "#1f528c", "#ffffff");
  return g;
}
function pabrikGula(nama="PABRIK GULA CANDI"){
  const g = new THREE.Group(), bata = W(0x9a4a30,.9), krem = W(0xe8dcc2,.82), seng = W(0x5d6670,.65,.35), asap = bahan(0xe4e7ec,.95,0,{transparent:true,opacity:.55});
  kotak(g, krem, -6, 3.6, 0, 11, 7.2, 18);
  kotak(g, bata, -6, 1.2, 0, 11.2, 2.4, 18.2);
  limas(g, seng, -6, 8.8, 0, 12.5, 3.4, 19.5);
  // Cerobong bata kolonial tinggi + gumpalan asap
  pasang(g, SILINDER, bata, -9, 13, -5, 1.1, 22, 1.1);
  pasang(g, SILINDER, krem, -9, 23.6, -5, 1.35, .8, 1.35);
  bola(g, asap, -9, 25.4, -5.4, 1.6, 1.2, 1.6);
  bola(g, asap, -8.2, 27.2, -6.5, 2.2, 1.4, 2.2);
  papan(g, [nama], -.3, 5.4, 0, 9.6, 1.4, "#8a3b2a", "#fff8e8");
  return g;
}
function intako(){
  const g = new THREE.Group(), krem = W(0xf0e4ce,.8), coklat = W(0x6b3f22,.72), emas = W(0xd4a238,.35,.75);
  kotak(g, krem, -4, 3.2, 0, 8, 6.4, 15);
  kotak(g, coklat, -4, 6.8, 0, 8.6, .9, 15.6);
  // Etalase tas & koper kulit warna-warni di jendela toko
  for (let z=-5.5; z<=5.5; z+=2.2){
    kotak(g, W(0x2d4a5e,.15,.7), .08, 1.8, z, .08, 2.4, 1.7);
    kotak(g, acak([coklat, W(0x9a4822), W(0x282828)]), .25, 1.2, z, .28, .45, .42);
  }
  papan(g, ["INTAKO TANGGULANGIN","SENTRA TAS KULIT"], .2, 5.4, 0, 11, 1.5, "#5a3218", "#ffd466");
  return g;
}
function pesawatJuanda(){
  const g = new THREE.Group(), putih = bahan(0xf4f6f8,.35,.35), merah = bahan(0xd62828,.4,.2), biru = bahan(0x1d4ed8,.4,.2);
  pasang(g, SILINDER, putih, 0, 0, 0, .95, 14, .95).rotation.z = Math.PI/2;
  bola(g, putih, 7, 0, 0, 1.6, .92, .92);
  kotak(g, putih, .5, -.1, 0, 2.6, .18, 13.5);
  kotak(g, putih, -6.2, .2, 0, 1.4, .14, 4.6);
  kotak(g, merah, -6.1, 1.8, 0, 1.9, 2.9, .18);
  kotak(g, biru, 1.2, -.55, 3.2, 1.7, .62, .62);
  kotak(g, biru, 1.2, -.55, -3.2, 1.7, .62, .62);
  g.userData.sendiri = true;
  return g;
}

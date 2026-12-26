"use strict";
// Siluet jauh di belakang ruko: deretan pohon dan atap, lalu sutet. Ikut bergerak bersama pemain,
// teksturnya digeser berlawanan sehingga terlihat diam di tempat.
const acakDari = benih => () => (benih = (benih*16807) % 2147483647) / 2147483647;
const texKampung = tekstur(1024, 128, (x,w,h) => {
  const r = acakDari(7), gumpal = (px, py, rx, warna) => { x.fillStyle = warna; x.beginPath(); x.ellipse(px, py, rx, rx*.8, 0, 0, 7); x.fill(); };
  const ulang = f => [-w, 0, w].forEach(f);                  // gambar diulang di tepi agar sambungannya mulus
  for (let i=0;i<130;i++){ const px = r()*w, rx = 12 + r()*18, py = h - 20 - r()*34; ulang(o => gumpal(px+o, py, rx, "#5f7a68")); }
  for (let i=0;i<26;i++){
    const px = r()*w, l = 34 + r()*40, t = 18 + r()*22, atap = r() < .6 ? "#8f5a4c" : "#66707a";
    ulang(o => { x.fillStyle = "#b9bbb2"; x.fillRect(px+o, h-t, l, t); x.fillStyle = atap; x.beginPath(); x.moveTo(px+o-4, h-t); x.lineTo(px+o+l/2, h-t-15); x.lineTo(px+o+l+4, h-t); x.fill();
      x.fillStyle = "#6c7378"; for (let k=6;k<l-8;k+=12) x.fillRect(px+o+k, h-t+6, 5, 7); });
  }
  for (let i=0;i<90;i++){ const px = r()*w, rx = 8 + r()*13; ulang(o => gumpal(px+o, h - 6 - r()*6, rx, "#48644f")); }
});
const texSutet = tekstur(1024, 512, (x,w,h) => {
  x.strokeStyle = "#5d6b76"; x.lineCap = "round";
  const garis = (a,b,c,d,l=2) => { x.lineWidth = l; x.beginPath(); x.moveTo(a,b); x.lineTo(c,d); x.stroke(); };
  const menara = cx => {
    const atas = 40, kaki = 46;
    garis(cx-kaki,h,cx-8,atas,3); garis(cx+kaki,h,cx+8,atas,3); garis(cx-8,atas,cx+8,atas,3);
    for (let y=h-40, i=0; y>atas+20; y-=44, i++){ const s = 8 + (kaki-8)*(y-atas)/(h-atas), s2 = 8 + (kaki-8)*(y-44-atas)/(h-atas); garis(cx-s,y,cx+s2,y-44,1.5); garis(cx+s,y,cx-s2,y-44,1.5); garis(cx-s,y,cx+s,y,1.5); }
    [[atas+8,62],[atas+56,78],[atas+104,62]].forEach(([y,l]) => { garis(cx-l,y+10,cx+l,y+10,3); garis(cx-l,y+10,cx,y-8,1.5); garis(cx+l,y+10,cx,y-8,1.5); });
  };
  menara(512);
  [[48,62],[96,78],[144,62]].forEach(([y,l]) => [-1,1].forEach(s => {          // kabel menuju menara berikutnya
    x.lineWidth = 1; x.beginPath(); x.moveTo(512+s*l, y+10); x.quadraticCurveTo(s < 0 ? 0 : 1024, y+56, s < 0 ? -512+l : 1536-l, y+10); x.stroke(); }));
  const r = acakDari(31); x.fillStyle = "#6f857a";
  for (let i=0;i<160;i++){ const px = r()*w, rx = 8 + r()*14; [-w,0,w].forEach(o => { x.beginPath(); x.ellipse(px+o, h - 6 - r()*16, rx, rx*.75, 0, 0, 7); x.fill(); }); }
});
const horizon = new THREE.Group(); scene.add(horizon);
const LAPIS = [];
function lapis(tex, lebar, tinggiLapis, x, y, putar, ubinM){
  const map = tex.clone(); map.needsUpdate = true; map.wrapS = THREE.RepeatWrapping; map.repeat.x = lebar/ubinM;
  const mat = new THREE.MeshBasicMaterial({map, alphaTest:.4, side:THREE.DoubleSide});
  const m = new THREE.Mesh(new THREE.PlaneGeometry(lebar, tinggiLapis), mat);
  m.position.set(x, y + tinggiLapis/2 - .3, 0); m.rotation.y = putar; horizon.add(m);
  LAPIS.push({m, map, mat, ubinM, arah:Math.sign(putar)});
  return m;
}
[-1,1].forEach(s => {
  lapis(texKampung, 440, 8.5, s*40, 0, -s*Math.PI/2, 62);
  lapis(texSutet, 440, 34, s*72, 0, -s*Math.PI/2, 96);
});
const depan = lapis(texKampung, 300, 11, 0, 0, 0, 70);        // penutup di ujung pandangan
const TINTA = {pagi:0xfff3de, siang:0xfaf2e1, terik:0xfff4df, sore:0xe0b592, senja:0x9f707d, hujan:0x848f9a, malam:0x1b253d, salju:0xe5eff8};
function warnaiHorizon(suasana){ LAPIS.forEach(l => l.mat.color.setHex(TINTA[suasana] || 0xffffff)); }
function gerakHorizon(m){
  horizon.position.z = -m;
  horizon.position.x = typeof belokJalan === "function" ? belokJalan(m) : 0;
  depan.position.z = -190;
  for (const l of LAPIS) if (l.arah) l.map.offset.x = (-l.arah * m / l.ubinM) % 1;
}

// Uji aturan buron polisi tanpa browser: node alat/uji-polisi.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";
import test from "node:test";
import assert from "node:assert/strict";

const kode = readFileSync(new URL("../js/polisi.js", import.meta.url), "utf8");
const a = vm.runInContext(kode + "\n;({POLISI,keadaanPolisi,langgar,kecepatanPolisi,majuKejar,catatTabrak,pilihTitikJaga})", vm.createContext({}));
const S0 = (x = {}) => ({ t:0, v:0, boosting:false, mood:80, kejarPolisi:false, jarakPolisi:100, ...a.keadaanPolisi(), ...x });
const dikejar = x => { const S = S0(); a.langgar(S, "umume", false); return Object.assign(S, x); };
const jalan = (S, detik, v, beku = false) => { for (let i = 0; i < Math.round(detik*60); i++){ const h = a.majuKejar(S, 1/60, v, beku); if (h) return h; } return null; };
const dekat = (x, y) => assert.ok(Math.abs(x - y) < .05, `${x} bukan ${y}`);

test("pelanggaran memulai kejaran dari 50", () => {
  const S = S0();
  assert.equal(a.langgar(S, "umume", false), "kejar");
  assert.equal(S.kejarPolisi, true); assert.equal(S.jarakPolisi, 50);
  assert.equal(a.langgar(S, "umume", false), "dikejar");
});
test("stage tol memakai aturan lama", () => {
  const S = S0(); assert.equal(a.langgar(S, "umume", true), "lama"); assert.equal(S.kejarPolisi, false);
});
test("CUPU ditegur sekali, tidak langsung disusul kejaran", () => {
  const S = S0();
  assert.equal(a.langgar(S, "cupu", false), "tegur");
  assert.equal(a.langgar(S, "cupu", false), "lama");
  a.majuKejar(S, 15.1, 10, false);
  assert.equal(a.langgar(S, "cupu", false), "kejar");
});
test("beda kecepatan x1,2 per detik dan boost +3 per detik", () => {
  const S = dikejar({ v:12 }); jalan(S, 2, 10); dekat(S.jarakPolisi, 54.8);
  const B = dikejar({ v:12, boosting:true }); jalan(B, 2, 10); dekat(B.jarakPolisi, 60.8);
});
test("4 detik pertama tidak bisa tertangkap", () => {
  const S = dikejar({ v:0, jarakPolisi:5 });
  assert.equal(jalan(S, 3.9, 15), null);
  assert.equal(jalan(S, .3, 15), "tangkap");
  assert.equal(S.kejarPolisi, false);
});
test("bar penuh harus bertahan 3 detik", () => {
  const S = dikejar({ v:15, jarakPolisi:100 });
  assert.equal(jalan(S, 2.9, 10), null);
  S.jarakPolisi = 80; assert.equal(jalan(S, .1, 10), null);
  S.jarakPolisi = 100; assert.equal(jalan(S, 2.9, 10), null);
  assert.equal(jalan(S, .2, 10), "lolos");
  assert.equal(S.kejarPolisi, false);
  assert.equal(a.langgar(S, "umume", false), "lama");
  a.majuKejar(S, 15.1, 10, false);
  assert.equal(a.langgar(S, "umume", false), "kejar");
});
test("mood habis saat dikejar berarti tertangkap", () => {
  assert.equal(a.majuKejar(dikejar({ v:15, mood:0 }), 1/60, 10, false), "tangkap");
});
test("menunggu palang kereta: jarak beku dan tidak pernah tertangkap", () => {
  const S = dikejar({ v:0, jarakPolisi:20 });
  assert.equal(jalan(S, 10, 15, true), null); assert.equal(S.jarakPolisi, 20);
  S.jarakPolisi = -4; assert.equal(jalan(S, 1, 15, true), null);
});
test("kecepatan polisi mengikuti tingkat, tanjakan, dan banjir", () => {
  const mp = { topSpeed:15, tanjak:20 };
  dekat(a.kecepatanPolisi(mp, "cupu", 0, false), 12.6);
  dekat(a.kecepatanPolisi(mp, "umume", 0, false), 13.8);
  dekat(a.kecepatanPolisi(mp, "darjo", 0, false), 15);
  dekat(a.kecepatanPolisi(mp, "darjo", .1, false), 13);
  assert.ok(a.kecepatanPolisi(mp, "darjo", 0, true) <= 8.4);
});
test("3 nabrak dalam 15 detik", () => {
  const S = S0();
  assert.equal(a.catatTabrak(S), false); S.t = 8; assert.equal(a.catatTabrak(S), false);
  S.t = 14.9; assert.equal(a.catatTabrak(S), true);
  const R = S0(); a.catatTabrak(R); R.t = 8; a.catatTabrak(R); R.t = 15.1; assert.equal(a.catatTabrak(R), false);
});
test("titik jaga di 30-70% rute dan jauh dari rintangan", () => {
  for (let i = 0; i < 200; i++){
    const m = a.pilihTitikJaga(1800, [[760, 90], [900, 40]], Math.random);
    assert.ok(m >= 540 && m <= 1260 && Math.abs(m - 760) >= 90 && Math.abs(m - 900) >= 40, String(m));
  }
  assert.equal(a.pilihTitikJaga(1000, [[500, 400]], Math.random), null);
});

// Uji aturan kombo, poin, dan rekor tanpa browser: node alat/uji-kombo.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";
import test from "node:test";
import assert from "node:assert/strict";

const kode = readFileSync(new URL("../js/kombo.js", import.meta.url), "utf8");
const NAMA = ["KOMBO", "keadaanKombo", "tambahKombo", "hangusKombo", "majuKombo", "poinAksi",
  "bacaRekor", "rekorStage", "rekorEndless", "catatRekorStage", "catatRekorEndless"];
function muat(awal = {}){
  const simpanan = { ...awal };
  const c = vm.createContext({ baca:(k, a) => simpanan[k] ?? a, tulis:(k, v) => { simpanan[k] = String(v); } });
  const api = vm.runInContext(kode + `\n;({${NAMA.join(",")}})`, c);
  return { ...api, simpanan };
}
const S0 = a => ({ boosting:false, wheeliePoin:0, bonusKhas:0, ...a.keadaanKombo() });

test("pengali naik x1 sampai x5 lalu tertahan", () => {
  const a = muat(), S = S0(a), poin = [];
  for (let i = 0; i < 7; i++){ poin.push(a.tambahKombo(S, .4)); a.majuKombo(S, 3.9, false); }
  assert.deepEqual(poin, [20, 40, 60, 80, 100, 100, 100]);
  assert.equal(S.poinNyelip, 500);
  assert.equal(S.komboMaks, 7);
});
test("bonus MEPET dan boost dikali pengali", () => {
  const a = muat(), S = S0(a);
  assert.equal(a.tambahKombo(S, .19), 30); assert.equal(S.komboMepet, true);
  S.boosting = true;
  assert.equal(a.tambahKombo(S, .1), 80);
  assert.equal(a.tambahKombo(S, .2), 90); assert.equal(S.komboMepet, false);
});
test("lewat 4 detik kombo habis, poin tetap", () => {
  const a = muat(), S = S0(a);
  a.tambahKombo(S, .4); a.tambahKombo(S, .4); a.majuKombo(S, 4.01, false);
  assert.equal(S.kombo, 0); assert.equal(S.poinNyelip, 60); assert.equal(S.komboHangus, 0);
  assert.equal(a.tambahKombo(S, .4), 20);
});
test("hitungan beku saat menunggu", () => {
  const a = muat(), S = S0(a);
  a.tambahKombo(S, .4); a.majuKombo(S, 30, true);
  assert.equal(S.kombo, 1); assert.equal(a.tambahKombo(S, .4), 40);
});
test("nabrak menghanguskan, tandanya hanya kalau kombo sudah x2", () => {
  const a = muat(), S = S0(a);
  a.tambahKombo(S, .4); a.hangusKombo(S); assert.equal(S.komboHangus, 0);
  a.tambahKombo(S, .4); a.tambahKombo(S, .4); a.hangusKombo(S);
  assert.equal(S.kombo, 0); assert.ok(S.komboHangus > 0); assert.equal(S.poinNyelip, 80);
});
test("poin aksi menjumlah nyelip, standing, dan bonus", () => {
  const a = muat();
  assert.equal(a.poinAksi({ poinNyelip:100, wheeliePoin:25, bonusKhas:30 }), 155);
});
test("rekor stage: per kesulitan, tidak turun, kombo terpisah dari poin", () => {
  const a = muat();
  assert.equal(a.rekorStage("umume", 0), null);
  assert.equal(a.catatRekorStage("umume", 0, 900, 4, "vario"), true);
  assert.equal(a.catatRekorStage("umume", 0, 900, 2, "supra"), false);
  assert.equal(a.catatRekorStage("umume", 0, 700, 9, "drag"), false);
  assert.deepEqual({ ...a.rekorStage("umume", 0) }, { poin:900, kombo:9, motor:"vario" });
  assert.equal(a.rekorStage("darjo", 0), null);
  assert.ok(a.simpanan["gts.rekor"]);
});
test("rekor Endless hanya naik", () => {
  const a = muat();
  assert.equal(a.rekorEndless("cupu"), 0);
  assert.equal(a.catatRekorEndless("cupu", 1200), true);
  assert.equal(a.catatRekorEndless("cupu", 1100), false);
  assert.equal(a.rekorEndless("cupu"), 1200);
});
for (const rusak of ["", "bukan json", "null", "[]", "5", '{"umume":7}']) test("simpanan rusak: " + JSON.stringify(rusak), () => {
  const a = muat({ "gts.rekor":rusak });
  assert.equal(a.rekorStage("umume", 0), null); assert.equal(a.rekorEndless("umume"), 0);
  assert.equal(a.catatRekorStage("umume", 0, 10, 1, "vario"), true);
  assert.equal(a.rekorStage("umume", 0).poin, 10);
});

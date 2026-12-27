// Uji daftar dan pilihan gaya boost tanpa browser: node alat/uji-gaya.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";
import test from "node:test";
import assert from "node:assert/strict";

const kode = readFileSync(new URL("../js/gayaboost.js", import.meta.url), "utf8");
const muat = (simpanan = {}, acak = Math.random) => {
  const Mth = Object.create(Math); Mth.random = acak;
  const ctx = vm.createContext({ baca:(k, d) => simpanan[k] ?? d, tulis:(k, v) => { simpanan[k] = v; }, Math:Mth });
  return vm.runInContext(kode + "\n;({GAYA_BOOST,GERAK_GAYA,gayaPilihan,kelasGaya,pilihGayaBoost,gayaBoostKini})", ctx);
};

test("jumlah gaya sesuai rancangan", () => {
  const { GAYA_BOOST } = muat();
  const asli = k => GAYA_BOOST[k].filter(g => g.id !== "normal" && g.id !== "acak").length;
  assert.equal(asli("motor"), 8); assert.equal(asli("gowes"), 6); assert.equal(asli("lari"), 7);
});
test("tiap gaya punya gerakan, nama, dan keterangan; id tidak kembar", () => {
  const { GAYA_BOOST, GERAK_GAYA } = muat();
  for (const k in GAYA_BOOST){
    assert.equal(new Set(GAYA_BOOST[k].map(g => g.id)).size, GAYA_BOOST[k].length);
    for (const g of GAYA_BOOST[k]){
      assert.ok(g.nama && g.ket, g.id);
      if (!["normal","acak","ninja"].includes(g.id)) assert.equal(typeof GERAK_GAYA[g.id], "function", g.id);
    }
  }
});
test("bawaan: normal, normal, ninja", () => {
  const { gayaPilihan } = muat();
  assert.deepEqual({ ...gayaPilihan }, { motor:"normal", gowes:"normal", lari:"ninja" });
});
test("simpanan dipakai, simpanan rusak atau dari kelas lain diabaikan", () => {
  assert.equal(muat({ "gts.gayaMotor":"surfing" }).gayaPilihan.motor, "surfing");
  assert.equal(muat({ "gts.gayaMotor":"phoebe" }).gayaPilihan.motor, "normal");
  assert.equal(muat({ "gts.gayaLari":"" }).gayaPilihan.lari, "ninja");
});
test("memilih gaya menyimpan hanya kelasnya", () => {
  const s = {}, a = muat(s);
  a.pilihGayaBoost("gowes", "sedekap");
  assert.deepEqual(s, { "gts.gayaGowes":"sedekap" });
  a.pilihGayaBoost("gowes", "surfing"); assert.equal(a.gayaPilihan.gowes, "sedekap");
});
test("kelas kendaraan", () => {
  const { kelasGaya } = muat();
  assert.equal(kelasGaya({ lari:true }), "lari"); assert.equal(kelasGaya({ gowes:true }), "gowes"); assert.equal(kelasGaya({}), "motor");
});
test("acak: tetap selama satu boost, ganti di boost berikutnya, tidak pernah mengulang", () => {
  const a = muat({ "gts.gayaMotor":"acak" }); let lalu = null; const keluar = new Set();
  for (let i = 0; i < 300; i++){
    const g = a.gayaBoostKini("motor", true);
    assert.equal(a.gayaBoostKini("motor", true), g);
    assert.notEqual(g, lalu); assert.ok(!["normal","acak"].includes(g)); keluar.add(g); lalu = g;
    a.gayaBoostKini("motor", false);
  }
  assert.equal(keluar.size, 8);
});
test("acak: ganti kendaraan di tengah boost memberi gaya yang cocok", () => {
  const a = muat({ "gts.gayaMotor":"acak", "gts.gayaLari":"acak" });
  a.gayaBoostKini("motor", true);
  assert.ok(a.GAYA_BOOST.lari.some(g => g.id === a.gayaBoostKini("lari", true)));
});
test("normal berarti tanpa gaya", () => assert.equal(muat().gayaBoostKini("motor", true), null));
test("pameran acak di Gayane berganti sendiri", () => {
  const a = muat({ "gts.gayaMotor":"acak" });
  assert.notEqual(a.gayaBoostKini("motor", false, 1000), a.gayaBoostKini("motor", false, 4000));
});

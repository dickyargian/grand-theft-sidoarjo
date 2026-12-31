// Uji Papan Peringkat Global Sidoarjo tanpa browser: node alat/uji-peringkat.mjs
import test from "node:test";
import assert from "node:assert/strict";

import { normalisasiQueryPeringkat, susunPeringkat } from "../lib/peringkat-server.js";
import { onRequestGet as getPeringkat } from "../functions/api/peringkat.js";

const SAMPLE_ROWS = [
  {
    google_sub: "sub_a",
    nama_google: "Andi Darjo",
    foto: "https://lh3.googleusercontent.com/a/andi",
    diperbarui_pada: "2026-12-30T10:00:00.000Z",
    data_json: JSON.stringify({
      "gts.nama": "Cak Andi",
      "gts.poin": "15200",
      "gts.terbuka": "8",
      "gts.motor": "rxking",
      "gts.rekor": JSON.stringify({
        umume: { stage: { 0: { poin: 1400, kombo: 7, motor: "rxking" } }, endless: 3200 }
      })
    })
  },
  {
    google_sub: "sub_b",
    nama_google: "Budi Santoso",
    foto: "",
    diperbarui_pada: "2026-12-30T09:00:00.000Z",
    data_json: JSON.stringify({
      "gts.poin": "22400",
      "gts.terbuka": "11",
      "gts.motor": "vespa",
      "gts.rekor": JSON.stringify({
        umume: { stage: { 0: { poin: 1850, kombo: 5, motor: "vespa" } }, endless: 1900 },
        darjo: { stage: { 0: { poin: 2400, kombo: 9, motor: "drag" } }, endless: 4100 }
      })
    })
  },
  {
    google_sub: "sub_c",
    nama_google: "Citra",
    foto: "javascript:alert(1)", // harus ditolak oleh sanitasi URL foto
    diperbarui_pada: "2026-12-30T11:00:00.000Z",
    data_json: JSON.stringify({
      "gts.nama": "Ning Citra",
      "gts.poin": "8500",
      "gts.terbuka": "4",
      "gts.motor": "vario",
      "gts.rekor": JSON.stringify({
        umume: { stage: { 0: { poin: 900, kombo: 3, motor: "vario" } }, endless: 5400 }
      })
    })
  }
];

test("susunPeringkat mengurutkan tab poin, menyembunyikan sub/email, dan menyaring foto tidak aman", () => {
  const res = susunPeringkat(SAMPLE_ROWS, { tab: "poin", limit: 2, currentSub: "sub_c" });
  assert.equal(res.totalPemain, 3);
  assert.equal(res.items.length, 2);
  assert.equal(res.items[0].nama, "Budi"); // fallback nama depan Google saat gts.nama kosong
  assert.equal(res.items[0].nilai, 22400);
  assert.equal(res.items[0].rank, 1);
  assert.equal(res.items[1].nama, "Cak Andi");
  assert.equal(res.items[1].rank, 2);
  // Tidak boleh ada kebocoran privasi
  assert.equal("google_sub" in res.items[0], false);
  assert.equal("_sub" in res.items[0], false);
  assert.equal("email" in res.items[0], false);
  // currentSub di luar limit (rank #3) tetap muncul di `saya`, dan foto javascript: dibuang
  assert.ok(res.saya);
  assert.equal(res.saya.rank, 3);
  assert.equal(res.saya.nama, "Ning Citra");
  assert.equal(res.saya.foto, "");
  assert.equal(res.saya.adalahSaya, true);
});

test("susunPeringkat mengurutkan tab endless & stage sesuai filter kesulitan", () => {
  const endUmume = susunPeringkat(SAMPLE_ROWS, { tab: "endless", diff: "umume" });
  assert.equal(endUmume.items[0].nama, "Ning Citra");
  assert.equal(endUmume.items[0].nilai, 5400);

  const stDarjo = susunPeringkat(SAMPLE_ROWS, { tab: "stage", diff: "darjo", stage: 0 });
  assert.equal(stDarjo.items.length, 1);
  assert.equal(stDarjo.items[0].nama, "Budi");
  assert.equal(stDarjo.items[0].nilai, 2400);
  assert.equal(stDarjo.items[0].kombo, 9);
  assert.equal(stDarjo.items[0].motor, "drag");
});

test("normalisasiQueryPeringkat & endpoint /api/peringkat degrade ramah saat DB tidak terpasang", async () => {
  const q = normalisasiQueryPeringkat(new URLSearchParams("tab=invalid&diff=aneh&stage=-5&limit=999"));
  assert.deepEqual(q, { tab: "poin", diff: "umume", stage: 0, limit: 50 });

  const res = await getPeringkat({ request: new Request("https://sidoarjo.pages.dev/api/peringkat"), env: {} });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.configured, false);
  assert.deepEqual(body.items, []);
});

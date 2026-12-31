// Uji sistem akun Google OAuth & Cloud Save tanpa browser: node alat/uji-akun.mjs
import test from "node:test";
import assert from "node:assert/strict";

import {
  KUNCI_PROGRES,
  bacaCookie,
  bersihkanProgres,
  buatCookie,
  cocokAman,
  gabungProgres,
  sha256Hex
} from "../lib/akun-server.js";
import { onRequestGet as authMe } from "../functions/api/auth/me.js";
import { onRequestGet as authGoogle } from "../functions/api/auth/google.js";
import { onRequestGet as authCallback } from "../functions/api/auth/callback.js";
import { onRequestPost as postProgres } from "../functions/api/progres.js";

test("bersihkanProgres hanya menerima 17 key progres dan membuang pengaturan perangkat", () => {
  const kotor = {
    "gts.terbuka": "5",
    "gts.poin": "12500",
    "gts.nama": "  Dicky\nSidoarjo  ",
    "gts.motor": "rxking",
    "gts.grafis": "pixel",
    "gts.kamera": "pov",
    "gts.kontrolHP": "joystick",
    "gts.bgm": "0",
    "gts.sesi": "{\"m\":400}",
    "hack.key": "evil"
  };
  const bersih = bersihkanProgres(kotor);
  assert.equal(bersih["gts.terbuka"], "5");
  assert.equal(bersih["gts.poin"], "12500");
  assert.equal(bersih["gts.nama"], "Dicky Sidoarjo");
  assert.equal(bersih["gts.motor"], "rxking");
  assert.equal("gts.grafis" in bersih, false);
  assert.equal("gts.kamera" in bersih, false);
  assert.equal("gts.kontrolHP" in bersih, false);
  assert.equal("gts.bgm" in bersih, false);
  assert.equal("gts.sesi" in bersih, false);
  assert.equal("hack.key" in bersih, false);
  assert.equal(KUNCI_PROGRES.length, 17);
});

test("gabungProgres (merge tamu pertama kali) membawa seluruh progres lokal ke cloud kosong", () => {
  const lokal = {
    "gts.terbuka": "4",
    "gts.level": "4",
    "gts.poin": "4200",
    "gts.bintang": JSON.stringify({ 0: 3, 1: 2 }),
    "gts.rekor": JSON.stringify({ umume: { stage: { 0: { poin: 1100, kombo: 6, motor: "vario" } }, endless: 2300 } }),
    "gts.nama": "Cak Budi",
    "gts.motor": "supra",
    "gts.outfit": "jaket_ojol"
  };
  const hasil = gabungProgres({}, lokal, { preferCloud: true });
  assert.equal(hasil["gts.terbuka"], "4");
  assert.equal(hasil["gts.poin"], "4200");
  assert.equal(hasil["gts.nama"], "Cak Budi");
  assert.equal(hasil["gts.motor"], "supra");
  assert.deepEqual(JSON.parse(hasil["gts.bintang"]), { 0: 3, 1: 2 });
  assert.deepEqual(JSON.parse(hasil["gts.rekor"]), {
    umume: { stage: { 0: { poin: 1100, kombo: 6, motor: "vario" } }, endless: 2300 }
  });
});

test("gabungProgres (multi-device) mengambil nilai tertinggi untuk progresi & rekor tanpa pernah turun", () => {
  const cloud = {
    "gts.terbuka": "6",
    "gts.level": "6",
    "gts.poin": "9000",
    "gts.bintang": JSON.stringify({ 0: 3, 1: 1, 2: 2 }),
    "gts.rekor": JSON.stringify({
      umume: { stage: { 0: { poin: 1500, kombo: 4, motor: "vespa" } }, endless: 1800 }
    }),
    "gts.motor": "vespa",
    "gts.outfit": "batik"
  };
  const lokal = {
    "gts.terbuka": "3",
    "gts.level": "3",
    "gts.poin": "11500",
    "gts.bintang": JSON.stringify({ 0: 2, 1: 3 }),
    "gts.rekor": JSON.stringify({
      umume: { stage: { 0: { poin: 1200, kombo: 9, motor: "vario" }, 1: { poin: 950, kombo: 5, motor: "supra" } }, endless: 3100 }
    }),
    "gts.motor": "rxking",
    "gts.outfit": "hoodie"
  };

  // Mode merge (login di perangkat baru): koleksi prefer cloud, angka ambil max
  const merged = gabungProgres(cloud, lokal, { preferCloud: true });
  assert.equal(merged["gts.terbuka"], "6");
  assert.equal(merged["gts.poin"], "11500");
  assert.deepEqual(JSON.parse(merged["gts.bintang"]), { 0: 3, 1: 3, 2: 2 });
  const rMerged = JSON.parse(merged["gts.rekor"]);
  assert.equal(rMerged.umume.endless, 3100);
  assert.deepEqual(rMerged.umume.stage["0"], { poin: 1500, kombo: 9, motor: "vespa" });
  assert.deepEqual(rMerged.umume.stage["1"], { poin: 950, kombo: 5, motor: "supra" });
  assert.equal(merged["gts.motor"], "vespa");

  // Mode save (simpan perubahan outfit/motor lokal): koleksi prefer lokal, angka tetap max
  const saved = gabungProgres(cloud, lokal, { preferCloud: false });
  assert.equal(saved["gts.terbuka"], "6");
  assert.equal(saved["gts.poin"], "11500");
  assert.equal(saved["gts.motor"], "rxking");
  assert.equal(saved["gts.outfit"], "hoodie");
});

test("helper cookie, cocokAman, dan sha256Hex bekerja akurat", async () => {
  const req = new Request("https://gts.example.com/api/auth/me", {
    headers: { Cookie: "a=1; gts_sid=abc%20123; z=9" }
  });
  assert.equal(bacaCookie(req, "gts_sid"), "abc 123");
  assert.equal(bacaCookie(req, "tidak_ada"), "");

  const setC = buatCookie("gts_sid", "tok123", { maxAge: 3600, secure: true });
  assert.ok(setC.includes("gts_sid=tok123"));
  assert.ok(setC.includes("HttpOnly"));
  assert.ok(setC.includes("SameSite=Lax"));
  assert.ok(setC.includes("Secure"));

  assert.equal(cocokAman("rahasia123", "rahasia123"), true);
  assert.equal(cocokAman("rahasia123", "rahasia124"), false);
  assert.equal(cocokAman("pendek", "panjang_banget"), false);

  const h1 = await sha256Hex("halo");
  const h2 = await sha256Hex("halo");
  assert.equal(h1.length, 64);
  assert.equal(h1, h2);
});

test("endpoint auth degrade ramah saat env belum dikonfigurasi dan menolak CSRF state tidak cocok", async () => {
  // /api/auth/me tanpa env -> 200 { loggedIn: false, configured: false }
  const resMe = await authMe({ request: new Request("https://gts.example.com/api/auth/me"), env: {} });
  assert.equal(resMe.status, 200);
  const bodyMe = await resMe.json();
  assert.deepEqual(bodyMe, { loggedIn: false, configured: false });

  // /api/auth/google tanpa env -> 302 redirect ke /?login_err=belum_siap
  const resG = await authGoogle({ request: new Request("https://gts.example.com/api/auth/google"), env: {} });
  assert.equal(resG.status, 302);
  assert.equal(resG.headers.get("Location"), "https://gts.example.com/?login_err=belum_siap");

  // /api/auth/callback dengan state mismatch -> 302 redirect ke /?login_err=state_invalid
  const fakeEnv = { DB: {}, GOOGLE_CLIENT_ID: "cid", GOOGLE_CLIENT_SECRET: "csec" };
  const reqCb = new Request("https://gts.example.com/api/auth/callback?code=abc&state=salah", {
    headers: { Cookie: "gts_oauth_state=benar" }
  });
  const resCb = await authCallback({ request: reqCb, env: fakeEnv });
  assert.equal(resCb.status, 302);
  assert.equal(resCb.headers.get("Location"), "https://gts.example.com/?login_err=state_invalid");

  // /api/progres tanpa cookie sesi -> 401
  const reqP = new Request("https://gts.example.com/api/progres", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mode: "save", progress: { "gts.poin": "100" } })
  });
  const resP = await postProgres({ request: reqP, env: fakeEnv });
  assert.equal(resP.status, 401);
});

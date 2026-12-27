"use strict";
// ---------- Kombo nyelip, poin aksi, dan rekor (diuji: node alat/uji-kombo.mjs) ----------
const KOMBO = { JENDELA:4, MAKS:5 };                           // detik menuju nyelip berikutnya, pengali tertinggi
const keadaanKombo = () => ({ kombo:0, komboT:0, komboMaks:0, komboPoin:0, komboMepet:false, komboHangus:0, poinNyelip:0 });

// Satu nyelip mulus; sela = jarak badan ke kendaraan (meter). Mengembalikan poin yang didapat.
function tambahKombo(S, sela){
  S.kombo++; S.komboT = KOMBO.JENDELA; S.komboHangus = 0;
  S.komboMaks = Math.max(S.komboMaks, S.kombo);
  S.komboMepet = sela < .2;
  S.komboPoin = (20 + (S.komboMepet ? 10 : 0) + (S.boosting ? 10 : 0)) * Math.min(KOMBO.MAKS, S.kombo);
  S.poinNyelip += S.komboPoin;
  return S.komboPoin;
}
function hangusKombo(S){
  if (S.kombo >= 2) S.komboHangus = .9;                        // tanda merah sebentar di HUD
  S.kombo = 0; S.komboT = 0;
}
function majuKombo(S, dt, beku){
  if (S.komboHangus > 0) S.komboHangus -= dt;
  if (!S.kombo || beku) return;
  S.komboT -= dt;
  if (S.komboT <= 0){ S.kombo = 0; S.komboT = 0; }
}
const angka = n => Math.round(n).toLocaleString("id-ID");       // 1840 -> 1.840
const teksKombo = n => n >= 2 ? ` · Kombo ${n}` : "";
const poinAksi = S => S.poinNyelip + S.wheeliePoin + (S.bonusKhas || 0);

// gts.rekor = { umume:{ stage:{ 0:{poin, kombo, motor} }, endless:1200 }, ... }
function bacaRekor(){
  try { const r = JSON.parse(baca("gts.rekor", "{}")); return r && typeof r === "object" && !Array.isArray(r) ? r : {}; } catch(e){ return {}; }
}
const rekorStage = (diff, lv) => { const d = bacaRekor()[diff]; return (d && d.stage && d.stage[lv]) || null; };
const rekorEndless = diff => { const d = bacaRekor()[diff]; return (d && +d.endless) || 0; };
function ubahRekor(diff, ubah){
  const semua = bacaRekor(), d = semua[diff] && typeof semua[diff] === "object" ? semua[diff] : (semua[diff] = {});
  ubah(d); tulis("gts.rekor", JSON.stringify(semua));
}
function catatRekorStage(diff, lv, poin, kombo, motor){
  const lama = rekorStage(diff, lv), pecah = !lama || poin > lama.poin;
  if (!pecah && kombo <= lama.kombo) return false;
  ubahRekor(diff, d => {
    d.stage = d.stage || {};
    d.stage[lv] = { poin:pecah ? poin : lama.poin, kombo:Math.max(kombo, lama ? lama.kombo : 0), motor:pecah ? motor : lama.motor };
  });
  return pecah;
}
function catatRekorEndless(diff, m){
  if (m <= rekorEndless(diff)) return false;
  ubahRekor(diff, d => { d.endless = m; });
  return true;
}

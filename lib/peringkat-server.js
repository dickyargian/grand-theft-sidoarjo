// Utilitas penyusunan Papan Peringkat Global (Leaderboard) Grand Theft Sidoarjo.
// Dipakai oleh functions/api/peringkat.js dan diuji oleh alat/uji-peringkat.mjs.

import { bersihkanProgres, bersihTeks } from "./akun-server.js";

const TAB_VALID = new Set(["poin", "endless", "stage"]);
const DIFF_VALID = new Set(["cupu", "umume", "darjo"]);

function namaTampil(progres, namaGoogle) {
  const nGame = bersihTeks(String(progres["gts.nama"] || ""), 24);
  if (nGame) return nGame;
  const nG = bersihTeks(String(namaGoogle || ""), 40);
  if (nG) return nG.split(/\s+/)[0].slice(0, 16);
  return "Pemain Darjo";
}

function parseJsonObj(str) {
  if (!str || typeof str !== "string") return {};
  try {
    const o = JSON.parse(str);
    return o && typeof o === "object" && !Array.isArray(o) ? o : {};
  } catch {
    return {};
  }
}

export function normalisasiQueryPeringkat(searchParams) {
  const tabRaw = String(searchParams.get("tab") || "poin").toLowerCase();
  const tab = TAB_VALID.has(tabRaw) ? tabRaw : "poin";
  const diffRaw = String(searchParams.get("diff") || "umume").toLowerCase();
  const diff = DIFF_VALID.has(diffRaw) ? diffRaw : "umume";
  const stageNum = Math.floor(Number(searchParams.get("stage")));
  const stage = Number.isFinite(stageNum) ? Math.max(0, Math.min(20, stageNum)) : 0;
  const limitNum = Math.floor(Number(searchParams.get("limit")));
  const limit = Number.isFinite(limitNum) ? Math.max(5, Math.min(50, limitNum)) : 20;
  return { tab, diff, stage, limit };
}

export function susunPeringkat(rows, { tab = "poin", diff = "umume", stage = 0, limit = 20, currentSub = null } = {}) {
  const daftar = [];

  for (const r of rows || []) {
    if (!r || !r.data_json) continue;
    let raw;
    try {
      raw = JSON.parse(r.data_json);
    } catch {
      continue;
    }
    const p = bersihkanProgres(raw);
    const nama = namaTampil(p, r.nama_google);
    const foto = typeof r.foto === "string" && /^https:\/\/[^"'<>\s]{8,300}$/.test(r.foto) ? r.foto : "";
    const motorAktif = p["gts.motor"] || "vario";
    const terbuka = Number(p["gts.terbuka"] || 0);

    let nilai = 0;
    let kombo = 0;
    let motor = motorAktif;

    if (tab === "poin") {
      nilai = Number(p["gts.poin"] || 0);
    } else if (tab === "endless") {
      const rekor = parseJsonObj(p["gts.rekor"]);
      nilai = Number(rekor?.[diff]?.endless || 0);
    } else if (tab === "stage") {
      const rekor = parseJsonObj(p["gts.rekor"]);
      const st = rekor?.[diff]?.stage?.[String(stage)];
      if (st && typeof st === "object") {
        nilai = Number(st.poin || 0);
        kombo = Number(st.kombo || 0);
        if (st.motor) motor = String(st.motor);
      }
    }

    if (nilai <= 0) continue;

    daftar.push({
      _sub: r.google_sub,
      _updated: r.diperbarui_pada || "",
      nama,
      foto,
      motor,
      nilai,
      kombo,
      terbuka,
      adalahSaya: Boolean(currentSub && r.google_sub === currentSub)
    });
  }

  // Urutkan nilai tertinggi; tie-breaker: kombo tertinggi -> terbuka tertinggi -> lebih dulu mencapai
  daftar.sort((a, b) => {
    if (b.nilai !== a.nilai) return b.nilai - a.nilai;
    if (b.kombo !== a.kombo) return b.kombo - a.kombo;
    if (b.terbuka !== a.terbuka) return b.terbuka - a.terbuka;
    return a._updated.localeCompare(b._updated);
  });

  let saya = null;
  const items = [];
  for (let i = 0; i < daftar.length; i++) {
    const e = daftar[i];
    const entriPublik = {
      rank: i + 1,
      nama: e.nama,
      foto: e.foto,
      motor: e.motor,
      nilai: e.nilai,
      kombo: e.kombo,
      terbuka: e.terbuka,
      adalahSaya: e.adalahSaya
    };
    if (e.adalahSaya) saya = entriPublik;
    if (items.length < limit) items.push(entriPublik);
  }

  return {
    tab,
    diff,
    stage,
    totalPemain: daftar.length,
    items,
    saya
  };
}

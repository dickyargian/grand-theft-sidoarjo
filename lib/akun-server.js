// Utilitas bersama untuk autentikasi Google OAuth & Cloud Save di Cloudflare Pages Functions + D1.
// Dipakai oleh functions/api/auth/* dan functions/api/progres.js.

export const NAMA_COOKIE_SESI = "gts_sid";
export const NAMA_COOKIE_STATE = "gts_oauth_state";
export const MASA_SESI_DETIK = 60 * 60 * 24 * 30; // 30 hari

export const KUNCI_PROGRES = [
  "gts.terbuka",
  "gts.level",
  "gts.poin",
  "gts.bintang",
  "gts.rekor",
  "gts.nama",
  "gts.tokoh",
  "gts.motor",
  "gts.outfit",
  "gts.celana",
  "gts.tas",
  "gts.helm",
  "gts.cat",
  "gts.klakson",
  "gts.gayaMotor",
  "gts.gayaGowes",
  "gts.gayaLari"
];

const SET_KUNCI_PROGRES = new Set(KUNCI_PROGRES);

const KUNCI_KOLEKSI = [
  "gts.nama",
  "gts.tokoh",
  "gts.motor",
  "gts.outfit",
  "gts.celana",
  "gts.tas",
  "gts.helm",
  "gts.cat",
  "gts.klakson",
  "gts.gayaMotor",
  "gts.gayaGowes",
  "gts.gayaLari"
];

let _skemaAkunSiap = false;

export async function pastikanSkemaAkun(db) {
  if (_skemaAkunSiap) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS akun (
      google_sub TEXT PRIMARY KEY,
      email TEXT NOT NULL DEFAULT '',
      nama_google TEXT NOT NULL DEFAULT '',
      foto TEXT NOT NULL DEFAULT '',
      dibuat_pada TEXT NOT NULL,
      login_terakhir TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS sesi_akun (
      token_hash TEXT PRIMARY KEY,
      google_sub TEXT NOT NULL,
      dibuat_pada TEXT NOT NULL,
      kedaluwarsa TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS progres_akun (
      google_sub TEXT PRIMARY KEY,
      data_json TEXT NOT NULL,
      versi INTEGER NOT NULL DEFAULT 1,
      diperbarui_pada TEXT NOT NULL
    )`),
    db.prepare("CREATE INDEX IF NOT EXISTS idx_sesi_sub ON sesi_akun(google_sub)"),
    db.prepare("CREATE INDEX IF NOT EXISTS idx_sesi_exp ON sesi_akun(kedaluwarsa)")
  ]);
  _skemaAkunSiap = true;
}

export function jsonResp(obj, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, private",
      "X-Robots-Tag": "noindex, nofollow",
      ...extraHeaders
    }
  });
}

export function isHttps(request) {
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return true;
  }
}

export function bacaCookie(request, nama) {
  const raw = request.headers.get("Cookie") || "";
  if (!raw) return "";
  for (const bagian of raw.split(";")) {
    const idx = bagian.indexOf("=");
    if (idx < 0) continue;
    const k = bagian.slice(0, idx).trim();
    if (k === nama) return decodeURIComponent(bagian.slice(idx + 1).trim());
  }
  return "";
}

export function buatCookie(nama, nilai, { maxAge = 0, path = "/", secure = true, sameSite = "Lax" } = {}) {
  const parts = [
    `${nama}=${encodeURIComponent(nilai)}`,
    `Path=${path}`,
    "HttpOnly",
    `SameSite=${sameSite}`,
    `Max-Age=${Math.max(0, Math.floor(maxAge))}`
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function tokenAcakHex(bytes = 32) {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return Array.from(buf, b => b.toString(16).padStart(2, "0")).join("");
}

export async function sha256Hex(teks) {
  const data = new TextEncoder().encode(String(teks));
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, "0")).join("");
}

export function cocokAman(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || !a || !b) return false;
  const enc = new TextEncoder();
  const ba = enc.encode(a);
  const bb = enc.encode(b);
  if (ba.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ba.length; i++) diff |= ba[i] ^ bb[i];
  return diff === 0;
}

export function bersihTeks(v, maks = 64) {
  if (typeof v !== "string") return "";
  return v.replace(/[\r\n\t\x00-\x1f]/g, " ").trim().slice(0, maks);
}

function intAman(v, min = 0, max = 100000000) {
  const n = Math.floor(Number(v));
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function parseObjJson(str) {
  if (typeof str === "object" && str !== null && !Array.isArray(str)) return str;
  if (typeof str !== "string" || !str.trim()) return {};
  try {
    const o = JSON.parse(str);
    return o && typeof o === "object" && !Array.isArray(o) ? o : {};
  } catch {
    return {};
  }
}

function bersihkanBintang(val) {
  const src = parseObjJson(val);
  const out = {};
  for (const [k, v] of Object.entries(src)) {
    if (!/^\d{1,2}$/.test(k)) continue;
    const b = intAman(v, 0, 3);
    if (b > 0) out[k] = b;
  }
  return out;
}

function bersihkanRekor(val) {
  const src = parseObjJson(val);
  const out = {};
  for (const [diff, dVal] of Object.entries(src)) {
    if (!/^[a-z0-9_]{1,16}$/i.test(diff) || !dVal || typeof dVal !== "object") continue;
    const entri = { stage: {}, endless: intAman(dVal.endless, 0, 10000000) };
    if (dVal.stage && typeof dVal.stage === "object") {
      for (const [lv, st] of Object.entries(dVal.stage)) {
        if (!/^\d{1,2}$/.test(lv) || !st || typeof st !== "object") continue;
        entri.stage[lv] = {
          poin: intAman(st.poin, 0, 10000000),
          kombo: intAman(st.kombo, 0, 9999),
          motor: bersihTeks(String(st.motor || ""), 32)
        };
      }
    }
    out[diff] = entri;
  }
  return out;
}

export function bersihkanProgres(raw) {
  const out = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw)) {
    if (!SET_KUNCI_PROGRES.has(k) || v === undefined || v === null) continue;
    if (k === "gts.terbuka" || k === "gts.level") {
      out[k] = String(intAman(v, 0, 30));
    } else if (k === "gts.poin") {
      out[k] = String(intAman(v, 0, 100000000));
    } else if (k === "gts.tokoh") {
      out[k] = Number(v) === 1 ? "1" : "0";
    } else if (k === "gts.bintang") {
      out[k] = JSON.stringify(bersihkanBintang(v));
    } else if (k === "gts.rekor") {
      out[k] = JSON.stringify(bersihkanRekor(v));
    } else if (k === "gts.nama") {
      out[k] = bersihTeks(String(v), 24);
    } else {
      out[k] = bersihTeks(String(v), 40);
    }
  }
  return out;
}

// Smart Merge: progresi numerik/rekor selalu mengambil nilai tertinggi (monotonic max),
// sehingga progress tamu otomatis terbawa saat login pertama dan tidak pernah mundur saat ganti HP/PC.
export function gabungProgres(cloudRaw, lokalRaw, { preferCloud = true } = {}) {
  const c = bersihkanProgres(cloudRaw);
  const l = bersihkanProgres(lokalRaw);
  const hasil = {};

  const terbuka = Math.max(intAman(c["gts.terbuka"], 0, 30), intAman(l["gts.terbuka"], 0, 30));
  hasil["gts.terbuka"] = String(terbuka);

  const poin = Math.max(intAman(c["gts.poin"], 0, 100000000), intAman(l["gts.poin"], 0, 100000000));
  hasil["gts.poin"] = String(poin);

  const lvSumber = preferCloud ? (c["gts.level"] ?? l["gts.level"]) : (l["gts.level"] ?? c["gts.level"]);
  if (lvSumber !== undefined) hasil["gts.level"] = String(intAman(lvSumber, 0, 30));

  // Gabung bintang per stage (ambil tertinggi)
  const bC = bersihkanBintang(c["gts.bintang"]);
  const bL = bersihkanBintang(l["gts.bintang"]);
  const bGabung = { ...bC };
  for (const [lv, val] of Object.entries(bL)) {
    bGabung[lv] = Math.max(bGabung[lv] || 0, val);
  }
  hasil["gts.bintang"] = JSON.stringify(bGabung);

  // Gabung rekor per kesulitan & per stage (ambil poin tertinggi, kombo tertinggi, endless terjauh)
  const rC = bersihkanRekor(c["gts.rekor"]);
  const rL = bersihkanRekor(l["gts.rekor"]);
  const rGabung = {};
  const semuaDiff = new Set([...Object.keys(rC), ...Object.keys(rL)]);
  for (const diff of semuaDiff) {
    const dc = rC[diff] || { stage: {}, endless: 0 };
    const dl = rL[diff] || { stage: {}, endless: 0 };
    const stGabung = {};
    const semuaLv = new Set([...Object.keys(dc.stage || {}), ...Object.keys(dl.stage || {})]);
    for (const lv of semuaLv) {
      const sc = dc.stage?.[lv];
      const sl = dl.stage?.[lv];
      if (!sc) stGabung[lv] = { ...sl };
      else if (!sl) stGabung[lv] = { ...sc };
      else {
        const menangLokal = sl.poin > sc.poin;
        stGabung[lv] = {
          poin: Math.max(sc.poin, sl.poin),
          kombo: Math.max(sc.kombo, sl.kombo),
          motor: menangLokal ? (sl.motor || sc.motor) : (sc.motor || sl.motor)
        };
      }
    }
    rGabung[diff] = {
      stage: stGabung,
      endless: Math.max(dc.endless || 0, dl.endless || 0)
    };
  }
  hasil["gts.rekor"] = JSON.stringify(rGabung);

  // Profil & koleksi Gayane
  for (const k of KUNCI_KOLEKSI) {
    const pertama = preferCloud ? c[k] : l[k];
    const kedua = preferCloud ? l[k] : c[k];
    if (pertama !== undefined && pertama !== "") hasil[k] = pertama;
    else if (kedua !== undefined && kedua !== "") hasil[k] = kedua;
  }

  return hasil;
}

export async function ambilSesiAktif(request, env) {
  if (!env || !env.DB) return null;
  const sid = bacaCookie(request, NAMA_COOKIE_SESI);
  if (!sid || sid.length < 32 || sid.length > 128) return null;

  await pastikanSkemaAkun(env.DB);
  const hash = await sha256Hex(sid);
  const sekarang = new Date().toISOString();

  const row = await env.DB.prepare(`
    SELECT a.google_sub, a.email, a.nama_google, a.foto, s.kedaluwarsa
    FROM sesi_akun s
    JOIN akun a ON a.google_sub = s.google_sub
    WHERE s.token_hash = ? AND s.kedaluwarsa > ?
    LIMIT 1
  `).bind(hash, sekarang).first();

  if (!row) return null;
  return {
    tokenHash: hash,
    sub: row.google_sub,
    email: row.email,
    nama: row.nama_google,
    foto: row.foto
  };
}

export function oauthSiap(env) {
  return Boolean(
    env &&
    env.DB &&
    env.GOOGLE_CLIENT_ID &&
    env.GOOGLE_CLIENT_SECRET
  );
}

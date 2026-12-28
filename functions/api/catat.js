// Cloudflare Pages Function: POST /api/catat
// Menerima catatan sesi/main secara senyap (write-only, tidak membocorkan data).

const JENIS_VALID = new Set(["buka", "mulai", "finish", "gagal"]);
const PID_RE = /^[a-zA-Z0-9_-]{8,64}$/;

let _skemaSiap = false;

async function pastikanSkema(db) {
  if (_skemaSiap) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS pemain (
      player_id TEXT PRIMARY KEY,
      nama TEXT NOT NULL DEFAULT '',
      kota TEXT NOT NULL DEFAULT '',
      negara TEXT NOT NULL DEFAULT '',
      perangkat TEXT NOT NULL DEFAULT 'PC',
      kendaraan_terakhir TEXT NOT NULL DEFAULT '',
      stage_terakhir TEXT NOT NULL DEFAULT '',
      poin_terbaik INTEGER NOT NULL DEFAULT 0,
      total_kunjungan INTEGER NOT NULL DEFAULT 0,
      total_main INTEGER NOT NULL DEFAULT 0,
      total_finish INTEGER NOT NULL DEFAULT 0,
      pertama_kali TEXT NOT NULL,
      terakhir_kali TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS aktivitas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      player_id TEXT NOT NULL,
      nama TEXT NOT NULL DEFAULT '',
      jenis TEXT NOT NULL,
      stage TEXT NOT NULL DEFAULT '',
      kendaraan TEXT NOT NULL DEFAULT '',
      diff TEXT NOT NULL DEFAULT '',
      poin INTEGER NOT NULL DEFAULT 0,
      jarak INTEGER NOT NULL DEFAULT 0,
      kota TEXT NOT NULL DEFAULT '',
      negara TEXT NOT NULL DEFAULT '',
      perangkat TEXT NOT NULL DEFAULT 'PC',
      dibuat_pada TEXT NOT NULL
    )`),
    db.prepare("CREATE INDEX IF NOT EXISTS idx_pemain_terakhir ON pemain(terakhir_kali DESC)"),
    db.prepare("CREATE INDEX IF NOT EXISTS idx_aktivitas_waktu ON aktivitas(dibuat_pada DESC)"),
    db.prepare("CREATE INDEX IF NOT EXISTS idx_aktivitas_player ON aktivitas(player_id)"),
    db.prepare("CREATE INDEX IF NOT EXISTS idx_aktivitas_jenis ON aktivitas(jenis)")
  ]);
  _skemaSiap = true;
}

function bersihTeks(v, maks) {
  if (typeof v !== "string") return "";
  return v.replace(/[\r\n\t\x00-\x1f]/g, " ").trim().slice(0, maks);
}

function bersihAngka(v, maks = 10000000) {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(maks, Math.round(n));
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const headers = {
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow"
  };

  // Jika binding D1 (DB) belum dipasang di Cloudflare Pages, selesai senyap agar game tidak error.
  if (!env || !env.DB) {
    return new Response(null, { status: 204, headers });
  }

  const lenHeader = Number(request.headers.get("content-length") || "0");
  if (lenHeader > 4096) {
    return new Response(null, { status: 413, headers });
  }

  let body;
  try {
    const raw = await request.text();
    if (!raw || raw.length > 4096) return new Response(null, { status: 400, headers });
    body = JSON.parse(raw);
  } catch {
    return new Response(null, { status: 400, headers });
  }

  const pid = typeof body.pid === "string" ? body.pid.trim() : "";
  const jenis = typeof body.jenis === "string" ? body.jenis.trim() : "";
  if (!PID_RE.test(pid) || !JENIS_VALID.has(jenis)) {
    return new Response(null, { status: 400, headers });
  }

  const nama = bersihTeks(body.nama, 24);
  const stage = bersihTeks(body.stage, 48);
  const kendaraan = bersihTeks(body.kendaraan, 40);
  const diff = bersihTeks(body.diff, 16);
  const poin = bersihAngka(body.poin);
  const jarak = bersihAngka(body.jarak);
  const perangkat = body.perangkat === "HP" ? "HP" : "PC";

  const cf = request.cf || {};
  const kota = bersihTeks(cf.city || "", 40);
  const negara = bersihTeks(cf.country || "", 8);
  const sekarang = new Date().toISOString();

  const incKunjungan = jenis === "buka" ? 1 : 0;
  const incMain = jenis === "mulai" ? 1 : 0;
  const incFinish = jenis === "finish" ? 1 : 0;

  try {
    await pastikanSkema(env.DB);
    await env.DB.batch([
      env.DB.prepare(`
        INSERT INTO pemain (
          player_id, nama, kota, negara, perangkat,
          kendaraan_terakhir, stage_terakhir, poin_terbaik,
          total_kunjungan, total_main, total_finish, pertama_kali, terakhir_kali
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(player_id) DO UPDATE SET
          nama = CASE WHEN excluded.nama != '' THEN excluded.nama ELSE pemain.nama END,
          kota = CASE WHEN excluded.kota != '' THEN excluded.kota ELSE pemain.kota END,
          negara = CASE WHEN excluded.negara != '' THEN excluded.negara ELSE pemain.negara END,
          perangkat = excluded.perangkat,
          kendaraan_terakhir = CASE WHEN excluded.kendaraan_terakhir != '' THEN excluded.kendaraan_terakhir ELSE pemain.kendaraan_terakhir END,
          stage_terakhir = CASE WHEN excluded.stage_terakhir != '' THEN excluded.stage_terakhir ELSE pemain.stage_terakhir END,
          poin_terbaik = MAX(pemain.poin_terbaik, excluded.poin_terbaik),
          total_kunjungan = pemain.total_kunjungan + excluded.total_kunjungan,
          total_main = pemain.total_main + excluded.total_main,
          total_finish = pemain.total_finish + excluded.total_finish,
          terakhir_kali = excluded.terakhir_kali
      `).bind(
        pid, nama, kota, negara, perangkat,
        kendaraan, stage, poin,
        incKunjungan, incMain, incFinish, sekarang, sekarang
      ),
      env.DB.prepare(`
        INSERT INTO aktivitas (
          player_id, nama, jenis, stage, kendaraan, diff,
          poin, jarak, kota, negara, perangkat, dibuat_pada
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        pid, nama, jenis, stage, kendaraan, diff,
        poin, jarak, kota, negara, perangkat, sekarang
      )
    ]);
  } catch (err) {
    console.error("[catat] D1 error:", err && err.message ? err.message : err);
    return new Response(null, { status: 204, headers });
  }

  return new Response(null, { status: 204, headers });
}

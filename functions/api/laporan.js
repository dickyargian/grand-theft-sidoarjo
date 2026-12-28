// Cloudflare Pages Function: GET /api/laporan
// Endpoint privat untuk melihat statistik dan daftar pemain.
// Wajib dilindungi secret ADMIN_TOKEN di Environment Variables Cloudflare Pages (dikirim lewat header X-Admin-Token).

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
    )`)
  ]);
  _skemaSiap = true;
}

function cocokToken(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || !a || !b) return false;
  const enc = new TextEncoder();
  const ba = enc.encode(a);
  const bb = enc.encode(b);
  if (ba.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ba.length; i++) diff |= ba[i] ^ bb[i];
  return diff === 0;
}

function jsonResp(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, private",
      "X-Robots-Tag": "noindex, nofollow"
    }
  });
}

function batasIso(rentang) {
  const now = Date.now();
  if (rentang === "hari") {
    // Awal hari ini di WIB (UTC+7)
    const wib = new Date(now + 7 * 3600 * 1000);
    wib.setUTCHours(0, 0, 0, 0);
    return new Date(wib.getTime() - 7 * 3600 * 1000).toISOString();
  }
  if (rentang === "7h") return new Date(now - 7 * 86400 * 1000).toISOString();
  if (rentang === "30h") return new Date(now - 30 * 86400 * 1000).toISOString();
  return null;
}

export async function onRequestGet(context) {
  const { request, env } = context;

  if (!env || !env.ADMIN_TOKEN) {
    return jsonResp({ error: "ADMIN_TOKEN belum diatur di Environment Variables Cloudflare Pages." }, 503);
  }
  const token = (request.headers.get("X-Admin-Token") || "").trim();
  if (!cocokToken(token, String(env.ADMIN_TOKEN).trim())) {
    return jsonResp({ error: "Kunci admin salah." }, 401);
  }
  if (!env.DB) {
    return jsonResp({ error: "Binding D1 database bernama 'DB' belum dihubungkan di Cloudflare Pages." }, 503);
  }

  const url = new URL(request.url);
  const rentang = ["hari", "7h", "30h", "semua"].includes(url.searchParams.get("rentang"))
    ? url.searchParams.get("rentang")
    : "semua";
  const cari = (url.searchParams.get("cari") || "").trim().slice(0, 40);
  const limit = Math.max(10, Math.min(200, Number(url.searchParams.get("limit")) || 100));

  const sejak = batasIso(rentang);
  const sejakHariIni = batasIso("hari");
  const sejak7Hari = batasIso("7h");
  const sejak14Hari = new Date(Date.now() - 14 * 86400 * 1000).toISOString();

  try {
    await pastikanSkema(env.DB);

    // 1. Ringkasan global + rentang aktif
    const qGlobal = env.DB.prepare(`
      SELECT
        COUNT(*) AS totalPemainUnik,
        COALESCE(SUM(total_kunjungan), 0) AS totalKunjungan,
        COALESCE(SUM(total_main), 0) AS totalMain,
        COALESCE(SUM(total_finish), 0) AS totalFinish,
        SUM(CASE WHEN perangkat = 'HP' THEN 1 ELSE 0 END) AS jumlahHP,
        SUM(CASE WHEN perangkat = 'PC' THEN 1 ELSE 0 END) AS jumlahPC,
        SUM(CASE WHEN terakhir_kali >= ? THEN 1 ELSE 0 END) AS aktifHariIni,
        SUM(CASE WHEN terakhir_kali >= ? THEN 1 ELSE 0 END) AS aktif7Hari
      FROM pemain
    `).bind(sejakHariIni, sejak7Hari);

    // 2. Ringkasan sesuai filter rentang (bila bukan "semua")
    const qRentang = sejak
      ? env.DB.prepare(`
          SELECT
            COUNT(DISTINCT player_id) AS pemainUnik,
            SUM(CASE WHEN jenis = 'buka' THEN 1 ELSE 0 END) AS kunjungan,
            SUM(CASE WHEN jenis = 'mulai' THEN 1 ELSE 0 END) AS mulai,
            SUM(CASE WHEN jenis = 'finish' THEN 1 ELSE 0 END) AS finish
          FROM aktivitas
          WHERE dibuat_pada >= ?
        `).bind(sejak)
      : null;

    // 3. Daftar pemain unik
    const kondisiPemain = [];
    const bindPemain = [];
    if (sejak) {
      kondisiPemain.push("terakhir_kali >= ?");
      bindPemain.push(sejak);
    }
    if (cari) {
      kondisiPemain.push("(nama LIKE ? OR kota LIKE ? OR kendaraan_terakhir LIKE ? OR stage_terakhir LIKE ? OR player_id LIKE ?)");
      const like = `%${cari}%`;
      bindPemain.push(like, like, like, like, like);
    }
    const wherePemain = kondisiPemain.length ? `WHERE ${kondisiPemain.join(" AND ")}` : "";
    const qPemain = env.DB.prepare(`
      SELECT
        player_id, nama, kota, negara, perangkat,
        kendaraan_terakhir, stage_terakhir, poin_terbaik,
        total_kunjungan, total_main, total_finish, pertama_kali, terakhir_kali
      FROM pemain
      ${wherePemain}
      ORDER BY terakhir_kali DESC
      LIMIT ?
    `).bind(...bindPemain, limit);

    // 4. Log aktivitas terbaru
    const kondisiAkt = [];
    const bindAkt = [];
    if (sejak) {
      kondisiAkt.push("dibuat_pada >= ?");
      bindAkt.push(sejak);
    }
    if (cari) {
      kondisiAkt.push("(nama LIKE ? OR kota LIKE ? OR kendaraan LIKE ? OR stage LIKE ? OR player_id LIKE ?)");
      const like = `%${cari}%`;
      bindAkt.push(like, like, like, like, like);
    }
    const whereAkt = kondisiAkt.length ? `WHERE ${kondisiAkt.join(" AND ")}` : "";
    const qAktivitas = env.DB.prepare(`
      SELECT
        id, player_id, nama, jenis, stage, kendaraan, diff,
        poin, jarak, kota, negara, perangkat, dibuat_pada
      FROM aktivitas
      ${whereAkt}
      ORDER BY id DESC
      LIMIT 80
    `).bind(...bindAkt);

    // 5. Tren harian 14 hari terakhir (dikelompokkan berdasarkan tanggal WIB UTC+7)
    const qHarian = env.DB.prepare(`
      SELECT
        substr(datetime(dibuat_pada, '+7 hours'), 1, 10) AS tanggal,
        COUNT(DISTINCT player_id) AS pemainUnik,
        SUM(CASE WHEN jenis = 'mulai' THEN 1 ELSE 0 END) AS mulai
      FROM aktivitas
      WHERE dibuat_pada >= ?
      GROUP BY tanggal
      ORDER BY tanggal ASC
    `).bind(sejak14Hari);

    // 6. Top Stage & Top Kendaraan
    const qTopStage = sejak
      ? env.DB.prepare(`
          SELECT stage, COUNT(*) AS jumlah
          FROM aktivitas
          WHERE jenis = 'mulai' AND stage != '' AND dibuat_pada >= ?
          GROUP BY stage
          ORDER BY jumlah DESC
          LIMIT 6
        `).bind(sejak)
      : env.DB.prepare(`
          SELECT stage, COUNT(*) AS jumlah
          FROM aktivitas
          WHERE jenis = 'mulai' AND stage != ''
          GROUP BY stage
          ORDER BY jumlah DESC
          LIMIT 6
        `);

    const qTopKendaraan = sejak
      ? env.DB.prepare(`
          SELECT kendaraan, COUNT(*) AS jumlah
          FROM aktivitas
          WHERE jenis = 'mulai' AND kendaraan != '' AND dibuat_pada >= ?
          GROUP BY kendaraan
          ORDER BY jumlah DESC
          LIMIT 6
        `).bind(sejak)
      : env.DB.prepare(`
          SELECT kendaraan, COUNT(*) AS jumlah
          FROM aktivitas
          WHERE jenis = 'mulai' AND kendaraan != ''
          GROUP BY kendaraan
          ORDER BY jumlah DESC
          LIMIT 6
        `);

    const queries = [qGlobal, qPemain, qAktivitas, qHarian, qTopStage, qTopKendaraan];
    if (qRentang) queries.push(qRentang);

    const hasil = await env.DB.batch(queries);
    const g = (hasil[0].results && hasil[0].results[0]) || {};
    const rRentang = qRentang && hasil[6].results && hasil[6].results[0];

    const totalPemain = Number(g.totalPemainUnik || 0);
    const jumlahHP = Number(g.jumlahHP || 0);
    const jumlahPC = Number(g.jumlahPC || 0);

    return jsonResp({
      rentang,
      diperbarui: new Date().toISOString(),
      ringkasan: {
        totalPemainUnik: totalPemain,
        aktifHariIni: Number(g.aktifHariIni || 0),
        aktif7Hari: Number(g.aktif7Hari || 0),
        totalKunjungan: Number(g.totalKunjungan || 0),
        totalMain: Number(g.totalMain || 0),
        totalFinish: Number(g.totalFinish || 0),
        jumlahHP,
        jumlahPC,
        rentangPemainUnik: rRentang ? Number(rRentang.pemainUnik || 0) : totalPemain,
        rentangMulai: rRentang ? Number(rRentang.mulai || 0) : Number(g.totalMain || 0),
        rentangFinish: rRentang ? Number(rRentang.finish || 0) : Number(g.totalFinish || 0)
      },
      harian: hasil[3].results || [],
      topStage: hasil[4].results || [],
      topKendaraan: hasil[5].results || [],
      pemain: hasil[1].results || [],
      aktivitas: hasil[2].results || []
    });
  } catch (err) {
    console.error("[laporan] D1 error:", err && err.message ? err.message : err);
    return jsonResp({ error: "Gagal membaca database D1." }, 500);
  }
}

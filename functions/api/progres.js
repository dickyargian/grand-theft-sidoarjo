// Cloudflare Pages Function: POST /api/progres
// Menggabungkan (smart merge) dan menyimpan progress pemain ke Cloudflare D1.

import {
  ambilSesiAktif,
  bersihkanProgres,
  gabungProgres,
  jsonResp,
  oauthSiap
} from "../../lib/akun-server.js";

export async function onRequestPost(context) {
  const { request, env } = context;

  if (!oauthSiap(env)) {
    return jsonResp({ ok: false, configured: false }, 503);
  }

  const lenHeader = Number(request.headers.get("content-length") || "0");
  if (lenHeader > 32768) {
    return jsonResp({ ok: false, error: "Payload terlalu besar." }, 413);
  }

  let body;
  try {
    const raw = await request.text();
    if (!raw || raw.length > 32768) {
      return jsonResp({ ok: false, error: "Payload tidak valid." }, 400);
    }
    body = JSON.parse(raw);
  } catch {
    return jsonResp({ ok: false, error: "Format JSON tidak valid." }, 400);
  }

  try {
    const sesi = await ambilSesiAktif(request, env);
    if (!sesi) {
      return jsonResp({ ok: false, error: "Belum masuk akun." }, 401);
    }

    const lokal = bersihkanProgres(body && body.progress);
    const mode = body && body.mode === "merge" ? "merge" : "save";

    const existing = await env.DB.prepare(`
      SELECT data_json, versi
      FROM progres_akun
      WHERE google_sub = ?
      LIMIT 1
    `).bind(sesi.sub).first();

    let cloudLama = {};
    if (existing && existing.data_json) {
      try {
        cloudLama = bersihkanProgres(JSON.parse(existing.data_json));
      } catch {
        cloudLama = {};
      }
    }

    // mode "merge" (saat baru login): koleksi/profil prefer cloud jika sudah ada;
    // mode "save" (saat sedang main/ganti outfit): koleksi/profil prefer lokal terbaru.
    // Progresi numerik (terbuka, poin, bintang, rekor) SELALU mengambil nilai tertinggi.
    const gabungan = gabungProgres(cloudLama, lokal, { preferCloud: mode === "merge" });
    const sekarang = new Date().toISOString();
    const versiBaru = (existing ? Number(existing.versi || 0) : 0) + 1;

    await env.DB.prepare(`
      INSERT INTO progres_akun (google_sub, data_json, versi, diperbarui_pada)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(google_sub) DO UPDATE SET
        data_json = excluded.data_json,
        versi = excluded.versi,
        diperbarui_pada = excluded.diperbarui_pada
    `).bind(sesi.sub, JSON.stringify(gabungan), versiBaru, sekarang).run();

    return jsonResp({
      ok: true,
      progress: gabungan,
      versi: versiBaru,
      updatedAt: sekarang
    });
  } catch {
    return jsonResp({ ok: false, error: "Gagal menyimpan progres." }, 500);
  }
}

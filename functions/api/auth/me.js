// Cloudflare Pages Function: GET /api/auth/me
// Mengecek sesi login aktif dan mengembalikan profil + progress cloud terbaru.

import {
  ambilSesiAktif,
  bersihkanProgres,
  jsonResp,
  oauthSiap
} from "../../../lib/akun-server.js";

export async function onRequestGet(context) {
  const { request, env } = context;

  if (!oauthSiap(env)) {
    return jsonResp({ loggedIn: false, configured: false });
  }

  try {
    const sesi = await ambilSesiAktif(request, env);
    if (!sesi) {
      return jsonResp({ loggedIn: false, configured: true });
    }

    const row = await env.DB.prepare(`
      SELECT data_json, versi, diperbarui_pada
      FROM progres_akun
      WHERE google_sub = ?
      LIMIT 1
    `).bind(sesi.sub).first();

    let progress = null;
    if (row && row.data_json) {
      try {
        progress = bersihkanProgres(JSON.parse(row.data_json));
      } catch {
        progress = null;
      }
    }

    return jsonResp({
      loggedIn: true,
      configured: true,
      user: {
        email: sesi.email,
        nama: sesi.nama,
        foto: sesi.foto
      },
      progress,
      versi: row ? Number(row.versi || 1) : 0,
      updatedAt: row ? row.diperbarui_pada : null
    });
  } catch {
    return jsonResp({ loggedIn: false, configured: true, error: "Gagal memeriksa sesi." }, 500);
  }
}

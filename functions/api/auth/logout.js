// Cloudflare Pages Function: POST /api/auth/logout
// Menghapus sesi aktif di D1 dan membersihkan cookie sesi.

import {
  NAMA_COOKIE_SESI,
  bacaCookie,
  buatCookie,
  isHttps,
  jsonResp,
  pastikanSkemaAkun,
  sha256Hex
} from "../../../lib/akun-server.js";

export async function onRequestPost(context) {
  const { request, env } = context;
  const secure = isHttps(request);

  try {
    const sid = bacaCookie(request, NAMA_COOKIE_SESI);
    if (sid && env && env.DB) {
      await pastikanSkemaAkun(env.DB);
      const hash = await sha256Hex(sid);
      await env.DB.prepare("DELETE FROM sesi_akun WHERE token_hash = ?").bind(hash).run();
    }
  } catch {
    // Tetap bersihkan cookie walau DB sedang gagal
  }

  return jsonResp(
    { ok: true },
    200,
    { "Set-Cookie": buatCookie(NAMA_COOKIE_SESI, "", { maxAge: 0, path: "/", secure }) }
  );
}

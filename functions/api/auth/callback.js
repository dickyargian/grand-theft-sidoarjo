// Cloudflare Pages Function: GET /api/auth/callback
// Memverifikasi state CSRF, menukar authorization code ke Google, membuat sesi D1, dan memasang cookie HttpOnly.

import {
  MASA_SESI_DETIK,
  NAMA_COOKIE_SESI,
  NAMA_COOKIE_STATE,
  bacaCookie,
  bersihTeks,
  buatCookie,
  cocokAman,
  isHttps,
  oauthSiap,
  pastikanSkemaAkun,
  sha256Hex,
  tokenAcakHex
} from "../../../lib/akun-server.js";

function redirectGagal(origin, alasan, secure) {
  const headers = new Headers({
    "Location": `${origin}/?login_err=${encodeURIComponent(alasan)}`,
    "Cache-Control": "no-store, private",
    "X-Robots-Tag": "noindex, nofollow"
  });
  headers.append("Set-Cookie", buatCookie(NAMA_COOKIE_STATE, "", { maxAge: 0, path: "/api/auth", secure }));
  return new Response(null, { status: 302, headers });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const secure = isHttps(request);

  if (!oauthSiap(env)) {
    return redirectGagal(url.origin, "belum_siap", secure);
  }

  const errParam = url.searchParams.get("error");
  if (errParam) {
    return redirectGagal(url.origin, errParam === "access_denied" ? "batal" : "google_tolak", secure);
  }

  const code = (url.searchParams.get("code") || "").trim();
  const stateParam = (url.searchParams.get("state") || "").trim();
  const stateCookie = bacaCookie(request, NAMA_COOKIE_STATE);

  if (!code || !stateParam || !cocokAman(stateParam, stateCookie)) {
    return redirectGagal(url.origin, "state_invalid", secure);
  }

  try {
    const redirectUri = `${url.origin}/api/auth/callback`;
    const form = new URLSearchParams({
      code,
      client_id: String(env.GOOGLE_CLIENT_ID).trim(),
      client_secret: String(env.GOOGLE_CLIENT_SECRET).trim(),
      redirect_uri: redirectUri,
      grant_type: "authorization_code"
    });

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString()
    });
    if (!tokenRes.ok) {
      return redirectGagal(url.origin, "token_gagal", secure);
    }
    const tokenJson = await tokenRes.json();
    const accessToken = tokenJson && tokenJson.access_token;
    if (!accessToken) {
      return redirectGagal(url.origin, "token_kosong", secure);
    }

    const userRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { "Authorization": `Bearer ${accessToken}` }
    });
    if (!userRes.ok) {
      return redirectGagal(url.origin, "profil_gagal", secure);
    }
    const u = await userRes.json();
    const sub = bersihTeks(String(u.sub || ""), 64);
    if (!sub) {
      return redirectGagal(url.origin, "profil_kosong", secure);
    }

    const email = bersihTeks(String(u.email || ""), 120);
    const namaGoogle = bersihTeks(String(u.name || u.given_name || email.split("@")[0] || "Pemain"), 60);
    const foto = typeof u.picture === "string" && /^https:\/\/[^"'<>\s]{8,300}$/.test(u.picture) ? u.picture : "";

    await pastikanSkemaAkun(env.DB);
    const sekarang = new Date().toISOString();
    const kedaluwarsa = new Date(Date.now() + MASA_SESI_DETIK * 1000).toISOString();
    const sid = tokenAcakHex(32);
    const sidHash = await sha256Hex(sid);

    await env.DB.batch([
      env.DB.prepare(`
        INSERT INTO akun (google_sub, email, nama_google, foto, dibuat_pada, login_terakhir)
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(google_sub) DO UPDATE SET
          email = excluded.email,
          nama_google = excluded.nama_google,
          foto = excluded.foto,
          login_terakhir = excluded.login_terakhir
      `).bind(sub, email, namaGoogle, foto, sekarang, sekarang),
      env.DB.prepare(`
        INSERT INTO sesi_akun (token_hash, google_sub, dibuat_pada, kedaluwarsa)
        VALUES (?, ?, ?, ?)
      `).bind(sidHash, sub, sekarang, kedaluwarsa),
      env.DB.prepare("DELETE FROM sesi_akun WHERE kedaluwarsa <= ?").bind(sekarang)
    ]);

    const headers = new Headers({
      "Location": `${url.origin}/?login=1`,
      "Cache-Control": "no-store, private",
      "X-Robots-Tag": "noindex, nofollow"
    });
    headers.append("Set-Cookie", buatCookie(NAMA_COOKIE_STATE, "", { maxAge: 0, path: "/api/auth", secure }));
    headers.append("Set-Cookie", buatCookie(NAMA_COOKIE_SESI, sid, { maxAge: MASA_SESI_DETIK, path: "/", secure }));
    return new Response(null, { status: 302, headers });
  } catch {
    return redirectGagal(url.origin, "server_error", secure);
  }
}

// Cloudflare Pages Function: GET /api/auth/google
// Memulai alur Google OAuth 2.0 Authorization Code Flow dengan proteksi CSRF state cookie.

import {
  NAMA_COOKIE_STATE,
  buatCookie,
  isHttps,
  oauthSiap,
  tokenAcakHex
} from "../../../lib/akun-server.js";

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  if (!oauthSiap(env)) {
    return Response.redirect(`${url.origin}/?login_err=belum_siap`, 302);
  }

  const state = tokenAcakHex(24);
  const redirectUri = `${url.origin}/api/auth/callback`;
  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", String(env.GOOGLE_CLIENT_ID).trim());
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid email profile");
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("prompt", "select_account");

  const cookieState = buatCookie(NAMA_COOKIE_STATE, state, {
    maxAge: 600,
    path: "/api/auth",
    secure: isHttps(request),
    sameSite: "Lax"
  });

  return new Response(null, {
    status: 302,
    headers: {
      "Location": authUrl.toString(),
      "Set-Cookie": cookieState,
      "Cache-Control": "no-store, private",
      "X-Robots-Tag": "noindex, nofollow"
    }
  });
}

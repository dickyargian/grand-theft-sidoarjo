// Cloudflare Pages Function: GET /api/peringkat
// Mengembalikan Papan Peringkat Global (Total Poin, Endless, Per Stage) dari Cloudflare D1.
// Tidak membocorkan email atau google_sub pemain.

import {
  ambilSesiAktif,
  jsonResp,
  pastikanSkemaAkun
} from "../../lib/akun-server.js";
import {
  normalisasiQueryPeringkat,
  susunPeringkat
} from "../../lib/peringkat-server.js";

export async function onRequestGet(context) {
  const { request, env } = context;

  if (!env || !env.DB) {
    return jsonResp({
      configured: false,
      totalPemain: 0,
      items: [],
      saya: null
    });
  }

  const url = new URL(request.url);
  const q = normalisasiQueryPeringkat(url.searchParams);

  try {
    await pastikanSkemaAkun(env.DB);
    const sesi = await ambilSesiAktif(request, env);

    const res = await env.DB.prepare(`
      SELECT p.google_sub, p.data_json, p.diperbarui_pada, a.nama_google, a.foto
      FROM progres_akun p
      JOIN akun a ON a.google_sub = p.google_sub
      ORDER BY p.diperbarui_pada DESC
      LIMIT 1000
    `).all();

    const hasil = susunPeringkat(res && res.results ? res.results : [], {
      ...q,
      currentSub: sesi ? sesi.sub : null
    });

    return jsonResp({
      configured: true,
      loggedIn: Boolean(sesi),
      ...hasil
    });
  } catch {
    return jsonResp({
      configured: true,
      error: "Gagal memuat papan peringkat.",
      totalPemain: 0,
      items: [],
      saya: null
    }, 500);
  }
}

// Generator gambar preview (48x48) untuk setiap item di menu Gayane.
// Dibuat ringan dengan SVG + cache memori agar langsung tampil tanpa unduhan tambahan.
"use strict";

(function () {
  const CACHE = Object.create(null);

  const hex6 = n => "#" + (n >>> 0).toString(16).padStart(6, "0");

  // Palet & gaya tiap Atasan (OUTFIT_LIST)
  const OUTFIT_GAYA = {
    default:         { bg: "#e8f2e8", c1: "#3b8c52", c2: "#f6ead0", tipe: "jaket", sub: "Jaket santai khas Sidoarjo" },
    croptop_kalcer:  { bg: "#f6e8e0", c1: "#d95d39", c2: "#fffaf0", tipe: "crop",  sub: "Atasan crop kalcer kasual" },
    croptop_y2k:     { bg: "#f6e2f2", c1: "#e24b9b", c2: "#38bdf8", tipe: "crop",  sub: "Crop Y2K warna pop cerah" },
    cropped_leather: { bg: "#e4e4e8", c1: "#1f2229", c2: "#c3c8d0", tipe: "biker", sub: "Jaket kulit biker resleting" },
    graphic_tee:     { bg: "#e8ecf4", c1: "#f4f1ea", c2: "#263248", tipe: "tee",   sub: "Kaos oversized grafis depan" },
    flannel_skena:   { bg: "#f4e2e0", c1: "#b3281e", c2: "#1d222b", tipe: "kotak", sub: "Kemeja flanel kotak skena" },
    cardigan_kalcer: { bg: "#efe8dc", c1: "#a67c52", c2: "#f6ead0", tipe: "kardi", sub: "Cardigan rajut hangat" },
    coach_skena:     { bg: "#e2ece8", c1: "#1d4a3a", c2: "#f2c224", tipe: "jaket", sub: "Coach jacket kerah skena" },
    varsity_retro:   { bg: "#e2e8f4", c1: "#1c3b70", c2: "#f4ead5", tipe: "vars",  sub: "Jaket varsity lengan krem" },
    work_denim:      { bg: "#dfe9f4", c1: "#2f5b8f", c2: "#d89f2c", tipe: "jaket", sub: "Jaket denim workwear" },
    gorp_vest:       { bg: "#e5ece2", c1: "#4f6448", c2: "#222629", tipe: "vest",  sub: "Rompi gorpcore banyak saku" },
    tracktop_90:     { bg: "#e4e8f4", c1: "#274c77", c2: "#e63946", tipe: "garis", sub: "Tracktop retro garis lengan" },
    hoodie_boxy:     { bg: "#e8e8ec", c1: "#3c424d", c2: "#e6e2d8", tipe: "hood",  sub: "Hoodie boxy bertudung" },
    haori_slayer:    { bg: "#dff2e6", c1: "#1f9d55", c2: "#141a26", tipe: "slay",  sub: "Haori kotak hijau-hitam" },
    haori_api:       { bg: "#faece0", c1: "#fffaf0", c2: "#e8380d", tipe: "api",   sub: "Haori putih motif lidah api" },
    jubah_shinobi:   { bg: "#eae0e4", c1: "#181a20", c2: "#d62828", tipe: "awan",  sub: "Jubah hitam motif awan merah" },
    jubah_scout:     { bg: "#e2efe2", c1: "#2f6b3c", c2: "#f4f1ea", tipe: "scout", sub: "Jubah hijau lambang sayap" },
    seragam_jp:      { bg: "#e2e8f4", c1: "#1c2d4a", c2: "#d62828", tipe: "jp",    sub: "Seragam sekolah Jepang" },
    techwear_wibu:   { bg: "#e0ecf2", c1: "#1b2029", c2: "#22d3ee", tipe: "tech",  sub: "Jaket cyber aksen neon" }
  };

  const CELANA_GAYA = {
    default:         { c1: "#6b5a42", c2: "#4b3e2d", tipe: "pendek", sub: "Celana kargo pendek santai" },
    cargo_short:     { c1: "#59684a", c2: "#3b4731", tipe: "pendek", sub: "Kargo pendek saku samping" },
    baggy_jorts:     { c1: "#4a6fa5", c2: "#2e4a73", tipe: "pendek", sub: "Jorts denim longgar" },
    hotpants_kalcer: { c1: "#3b66a3", c2: "#1f3e6b", tipe: "mini",   sub: "Denim short kasual" },
    carpenter_short: { c1: "#a6855b", c2: "#735a3a", tipe: "pendek", sub: "Celana pendek carpenter" },
    baggy_jeans:     { c1: "#355c94", c2: "#1e3a63", tipe: "baggy",  sub: "Jeans baggy retro lebar" },
    cargo_panjang:   { c1: "#4d5c46", c2: "#2f3a2a", tipe: "kargo",  sub: "Kargo panjang banyak saku" },
    parachute:       { c1: "#c7c2b6", c2: "#7c776b", tipe: "baggy",  sub: "Celana parasut mengembang" },
    work_chino:      { c1: "#b5966d", c2: "#826948", tipe: "panjang",sub: "Chino krem rapi buat ngopi" },
    trackpants:      { c1: "#1f2430", c2: "#f4f1ea", tipe: "garis",  sub: "Trackpants garis samping" },
    hakama:          { c1: "#1a2033", c2: "#364266", tipe: "hakama", sub: "Hakama lebar gaya samurai" },
    rok_plisket:     { c1: "#243454", c2: "#d62828", tipe: "rok",    sub: "Rok plisket ala sekolah JP" },
    tech_jogger:     { c1: "#1c2026", c2: "#22d3ee", tipe: "jogger", sub: "Jogger gelap tali cyber" },
    celana_shinobi:  { c1: "#252b38", c2: "#d9d4c7", tipe: "jogger", sub: "Celana ninja perban betis" }
  };

  const TAS_GAYA = {
    default:        { c1: "#8a5a32", c2: "#d9a76a", tipe: "sling",  sub: "Sling bag kalcer selempang" },
    kosong:         { c1: "#9d9e9c", c2: "#cf4520", tipe: "kosong", sub: "Punggung polos tanpa tas" },
    totebag_skena:  { c1: "#efe6d0", c2: "#141a26", tipe: "tote",   sub: "Totebag kanvas anak skena" },
    messenger_boxy: { c1: "#2e3642", c2: "#e8b52c", tipe: "mess",   sub: "Tas kurir kotak selempang" },
    daypack_gorp:   { c1: "#3d5e49", c2: "#d97624", tipe: "ransel", sub: "Ransel outdoor gorpcore" },
    skate_back:     { c1: "#d64527", c2: "#ffc83d", tipe: "skate",  sub: "Papan skateboard di punggung" },
    shoulder_90s:   { c1: "#6b3e52", c2: "#e5c3d1", tipe: "sling",  sub: "Shoulder bag gaya 90an" },
    camera_strap:   { c1: "#2a2d34", c2: "#c3c8d0", tipe: "kamera", sub: "Kamera analog gantung leher" },
    itabag_wibu:    { c1: "#e66ca5", c2: "#7dd3fc", tipe: "ita",    sub: "Tas jendela pin anime" },
    katana_single:  { c1: "#1a1f2b", c2: "#e2e8f0", tipe: "kat1",   sub: "1 bilah katana di punggung" },
    katana_dual:    { c1: "#1a1f2b", c2: "#ef4444", tipe: "kat2",   sub: "2 katana menyilang" },
    randoseru:      { c1: "#c82333", c2: "#f5c542", tipe: "rando",  sub: "Tas kotak merah sekolah JP" },
    syal_hero:      { c1: "#dc2626", c2: "#fca5a5", tipe: "syal",   sub: "Syal merah berkibar di angin" }
  };

  const HELM_GAYA = {
    bogo:             { c1: "#f4efe4", c2: "#3b2c20", tipe: "bogo",    sub: "Helm retro kaca cembung" },
    halfface:         { c1: "#263242", c2: "#7dd3fc", tipe: "half",    sub: "Helm half-face harian" },
    fullface:         { c1: "#d62828", c2: "#141a26", tipe: "full",    sub: "Helm full-face balap" },
    cakil_retro:      { c1: "#d99124", c2: "#1f242d", tipe: "cakil",   sub: "Helm cakil klasik cross" },
    aero:             { c1: "#fc4c02", c2: "#1f242d", tipe: "aero",    sub: "Helm sepeda aero ringan" },
    helm_neko:        { c1: "#1d212b", c2: "#f472b6", tipe: "neko",    sub: "Helm full-face telinga kucing" },
    helm_oni:         { c1: "#1a1c24", c2: "#ef4444", tipe: "oni",     sub: "Helm topeng Cyber Oni" },
    cap_kalcer:       { c1: "#244736", c2: "#f6ead0", tipe: "cap",     sub: "Topi baseball kalcer" },
    bucket_hat:       { c1: "#c7b28a", c2: "#5a4a36", tipe: "bucket",  sub: "Bucket hat santai" },
    beanie_skena:     { c1: "#262930", c2: "#d64527", tipe: "beanie",  sub: "Kupluk rajut anak skena" },
    beret_kalcer:     { c1: "#7a2330", c2: "#141a26", tipe: "beret",   sub: "Topi baret estetik" },
    headphone_retro:  { c1: "#d97706", c2: "#262930", tipe: "hp",      sub: "Headphone retro busa oranye" },
    topi_jerami:      { c1: "#e8c468", c2: "#d62828", tipe: "jerami",  sub: "Topi jerami pita merah" },
    headband_shinobi: { c1: "#1e293b", c2: "#cbd5e1", tipe: "shinobi", sub: "Ikat kepala plat besi ninja" },
    bando_neko:       { c1: "#1f242d", c2: "#f9a8d4", tipe: "bando",   sub: "Bando telinga kucing imut" },
    headset_cyber:    { c1: "#1f2430", c2: "#22d3ee", tipe: "cyber",   sub: "Headset gaming lampu cyan" }
  };

  const MOTOR_GAYA = {
    vario:     { c1: "#263142", c2: "#ef4444", tipe: "matic" },
    supra:     { c1: "#1c2430", c2: "#dc2626", tipe: "bebek" },
    drag:      { c1: "#facc15", c2: "#16a34a", tipe: "drag"  },
    aerox:     { c1: "#1d4ed8", c2: "#f59e0b", tipe: "sport" },
    nmax:      { c1: "#334155", c2: "#94a3b8", tipe: "maxi"  },
    pcx:       { c1: "#f1f5f9", c2: "#b45309", tipe: "maxi"  },
    rxking:    { c1: "#b91c1c", c2: "#e2e8f0", tipe: "klasik"},
    vespa_std: { c1: "#eab308", c2: "#f8fafc", tipe: "vespa" },
    vespa_2t:  { c1: "#2e8b7a", c2: "#fef3c7", tipe: "vespa" },
    rb_canyon: { c1: "#ef4444", c2: "#1e293b", tipe: "rb"    },
    rb_fixie:  { c1: "#14b8a6", c2: "#1e293b", tipe: "rb"    },
    mtb:       { c1: "#f97316", c2: "#1e293b", tipe: "mtb"   },
    lari:      { c1: "#ef4444", c2: "#facc15", tipe: "lari"  },
    kalcer:    { c1: "#60a5fa", c2: "#fef08a", tipe: "vespa" },
    herex:     { c1: "#dc2626", c2: "#facc15", tipe: "klasik"},
    aerox_mod: { c1: "#7c3aed", c2: "#facc15", tipe: "sport" },
    nmax_mod:  { c1: "#64748b", c2: "#eab308", tipe: "maxi"  },
    pcx_mod:   { c1: "#f8fafc", c2: "#eab308", tipe: "maxi"  },
    supra_mod: { c1: "#0f766e", c2: "#facc15", tipe: "bebek" },
    selis:     { c1: "#ec4899", c2: "#fde047", tipe: "selis" },
    viar:      { c1: "#1d4ed8", c2: "#38bdf8", tipe: "viar"  },
    cb_celeng: { c1: "#78350f", c2: "#ef4444", tipe: "celeng"}
  };

  function svgWrap(bg, isi) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48">` +
      `<rect width="48" height="48" fill="${bg}"/>${isi}</svg>`;
  }

  function svgOutfit(item) {
    let g = OUTFIT_GAYA[item.id];
    if (!g) {
      const c1 = item.jaket ? hex6(item.jaket) : "#3b8c52";
      const c2 = item.motor ? hex6(item.motor) : "#f6ead0";
      g = { bg: "#efe8da", c1, c2, tipe: "jaket" };
    }
    const s = 'stroke="#141a26" stroke-width="2" stroke-linejoin="round"';
    let body = "";
    if (g.tipe === "crop") {
      body = `<path d="M14 13 L20 11 L24 14 L28 11 L34 13 L41 21 L36 25 L33 21 L33 30 L15 30 L15 21 L12 25 L7 21 Z" fill="${g.c1}" ${s}/>` +
             `<rect x="19" y="19" width="10" height="5" rx="1" fill="${g.c2}"/>`;
    } else if (g.tipe === "vest") {
      body = `<path d="M14 10 L20 9 L24 15 L28 9 L34 10 L35 38 L13 38 Z" fill="${g.c1}" ${s}/>` +
             `<line x1="24" y1="15" x2="24" y2="38" stroke="${g.c2}" stroke-width="2"/>` +
             `<rect x="16" y="21" width="5" height="6" fill="${g.c2}"/><rect x="27" y="21" width="5" height="6" fill="${g.c2}"/>`;
    } else {
      body = `<path d="M14 10 L20 9 L24 13 L28 9 L34 10 L42 19 L37 24 L34 21 L34 39 L14 39 L14 21 L11 24 L6 19 Z" fill="${g.c1}" ${s}/>`;
      if (g.tipe === "slay") {
        body += `<rect x="16" y="15" width="5" height="5" fill="${g.c2}"/><rect x="26" y="15" width="5" height="5" fill="${g.c2}"/>` +
                `<rect x="21" y="20" width="5" height="5" fill="${g.c2}"/><rect x="16" y="25" width="5" height="5" fill="${g.c2}"/>` +
                `<rect x="26" y="25" width="5" height="5" fill="${g.c2}"/><rect x="21" y="30" width="5" height="5" fill="${g.c2}"/>`;
      } else if (g.tipe === "api") {
        body += `<path d="M15 38 L18 30 L21 35 L24 27 L27 35 L30 30 L33 38 Z" fill="${g.c2}"/>` +
                `<path d="M17 38 L20 33 L24 31 L28 33 L31 38 Z" fill="#facc15"/>`;
      } else if (g.tipe === "awan") {
        body += `<ellipse cx="20" cy="24" rx="4" ry="2.6" fill="${g.c2}"/><ellipse cx="28" cy="31" rx="4" ry="2.6" fill="${g.c2}"/>` +
                `<line x1="24" y1="13" x2="24" y2="39" stroke="#4b5563" stroke-width="1.5"/>`;
      } else if (g.tipe === "vars") {
        body += `<path d="M14 10 L6 19 L11 24 L14 21 Z M34 10 L42 19 L37 24 L34 21 Z" fill="${g.c2}" ${s}/>` +
                `<text x="24" y="28" text-anchor="middle" font-size="11" font-weight="bold" fill="${g.c2}">S</text>`;
      } else if (g.tipe === "kotak") {
        body += `<line x1="20" y1="12" x2="20" y2="38" stroke="${g.c2}" stroke-width="2"/><line x1="28" y1="12" x2="28" y2="38" stroke="${g.c2}" stroke-width="2"/>` +
                `<line x1="15" y1="21" x2="33" y2="21" stroke="${g.c2}" stroke-width="2"/><line x1="15" y1="30" x2="33" y2="30" stroke="${g.c2}" stroke-width="2"/>`;
      } else if (g.tipe === "biker") {
        body += `<line x1="27" y1="13" x2="21" y2="38" stroke="${g.c2}" stroke-width="2.5"/>`;
      } else if (g.tipe === "hood") {
        body += `<path d="M18 10 Q24 4 30 10" fill="${g.c1}" ${s}/><line x1="22" y1="14" x2="22" y2="22" stroke="${g.c2}" stroke-width="2"/><line x1="26" y1="14" x2="26" y2="22" stroke="${g.c2}" stroke-width="2"/>`;
      } else if (g.tipe === "jp") {
        body += `<polygon points="20,12 28,12 24,20" fill="#fff"/><polygon points="23,18 25,18 26,26 24,28 22,26" fill="${g.c2}"/>`;
      } else if (g.tipe === "scout") {
        body += `<path d="M19 20 L24 27 L29 20 L24 23 Z" fill="${g.c2}"/><path d="M21 23 L24 30 L27 23" fill="#2563eb"/>`;
      } else if (g.tipe === "tech") {
        body += `<line x1="16" y1="20" x2="32" y2="20" stroke="${g.c2}" stroke-width="2"/><line x1="18" y1="28" x2="30" y2="28" stroke="${g.c2}" stroke-width="2"/>`;
      } else if (g.tipe === "garis") {
        body += `<line x1="15" y1="14" x2="33" y2="14" stroke="${g.c2}" stroke-width="3"/><line x1="15" y1="22" x2="33" y2="22" stroke="#fff" stroke-width="2"/>`;
      } else {
        body += `<line x1="24" y1="13" x2="24" y2="38" stroke="${g.c2}" stroke-width="2"/>`;
      }
    }
    return svgWrap(g.bg, body);
  }

  function svgCelana(item) {
    const g = CELANA_GAYA[item.id] || { c1: "#4a5568", c2: "#2d3748", tipe: "panjang" };
    const s = 'stroke="#141a26" stroke-width="2" stroke-linejoin="round"';
    let body = "";
    if (g.tipe === "rok") {
      body = `<path d="M15 11 L33 11 L38 35 L10 35 Z" fill="${g.c1}" ${s}/>` +
             `<line x1="19" y1="12" x2="17" y2="34" stroke="#141a26" stroke-width="1.5"/>` +
             `<line x1="24" y1="12" x2="24" y2="34" stroke="#141a26" stroke-width="1.5"/>` +
             `<line x1="29" y1="12" x2="31" y2="34" stroke="#141a26" stroke-width="1.5"/>` +
             `<rect x="15" y="10" width="18" height="4" fill="${g.c2}" ${s}/>`;
    } else if (g.tipe === "mini" || g.tipe === "pendek") {
      const yB = g.tipe === "mini" ? 28 : 32;
      body = `<path d="M13 11 L35 11 L37 ${yB} L26 ${yB} L24 22 L22 ${yB} L11 ${yB} Z" fill="${g.c1}" ${s}/>` +
             `<rect x="13" y="11" width="22" height="4" fill="${g.c2}"/>`;
    } else if (g.tipe === "hakama") {
      body = `<path d="M14 9 L34 9 L40 40 L26 40 L24 26 L22 40 L8 40 Z" fill="${g.c1}" ${s}/>` +
             `<line x1="19" y1="11" x2="15" y2="39" stroke="${g.c2}" stroke-width="2"/>` +
             `<line x1="29" y1="11" x2="33" y2="39" stroke="${g.c2}" stroke-width="2"/>`;
    } else {
      const wL = g.tipe === "baggy" ? 10 : 12;
      const wR = g.tipe === "baggy" ? 38 : 36;
      body = `<path d="M14 9 L34 9 L${wR} 40 L26 40 L24 21 L22 40 L${wL} 40 Z" fill="${g.c1}" ${s}/>`;
      if (g.tipe === "garis") {
        body += `<line x1="15" y1="10" x2="${wL + 2}" y2="39" stroke="${g.c2}" stroke-width="2.5"/>` +
                `<line x1="33" y1="10" x2="${wR - 2}" y2="39" stroke="${g.c2}" stroke-width="2.5"/>`;
      } else if (g.tipe === "kargo") {
        body += `<rect x="12" y="21" width="5" height="6" fill="${g.c2}" ${s}/><rect x="31" y="21" width="5" height="6" fill="${g.c2}" ${s}/>`;
      } else if (g.tipe === "jogger") {
        body += `<rect x="12" y="34" width="10" height="5" fill="${g.c2}"/><rect x="26" y="34" width="10" height="5" fill="${g.c2}"/>`;
      }
    }
    return svgWrap("#ece7dc", body);
  }

  function svgTas(item) {
    const g = TAS_GAYA[item.id] || { c1: "#6b5a42", c2: "#d9a76a", tipe: "ransel" };
    const s = 'stroke="#141a26" stroke-width="2" stroke-linejoin="round"';
    let body = "";
    if (g.tipe === "kosong") {
      body = `<circle cx="24" cy="24" r="13" fill="none" stroke="${g.c2}" stroke-width="3"/>` +
             `<line x1="15" y1="15" x2="33" y2="33" stroke="${g.c2}" stroke-width="3"/>`;
    } else if (g.tipe === "kat1") {
      body = `<line x1="11" y1="37" x2="36" y2="12" stroke="${g.c1}" stroke-width="5" stroke-linecap="round"/>` +
             `<line x1="14" y1="34" x2="32" y2="16" stroke="${g.c2}" stroke-width="2"/>` +
             `<line x1="30" y1="12" x2="36" y2="18" stroke="#facc15" stroke-width="3"/>`;
    } else if (g.tipe === "kat2") {
      body = `<line x1="10" y1="37" x2="37" y2="10" stroke="${g.c1}" stroke-width="4.5" stroke-linecap="round"/>` +
             `<line x1="38" y1="37" x2="11" y2="10" stroke="${g.c1}" stroke-width="4.5" stroke-linecap="round"/>` +
             `<line x1="31" y1="10" x2="37" y2="16" stroke="${g.c2}" stroke-width="3"/>` +
             `<line x1="17" y1="10" x2="11" y2="16" stroke="${g.c2}" stroke-width="3"/>`;
    } else if (g.tipe === "skate") {
      body = `<rect x="17" y="7" width="14" height="34" rx="7" fill="${g.c1}" ${s}/>` +
             `<circle cx="15" cy="14" r="3" fill="${g.c2}" ${s}/><circle cx="33" cy="14" r="3" fill="${g.c2}" ${s}/>` +
             `<circle cx="15" cy="34" r="3" fill="${g.c2}" ${s}/><circle cx="33" cy="34" r="3" fill="${g.c2}" ${s}/>`;
    } else if (g.tipe === "kamera") {
      body = `<path d="M13 18 Q24 6 35 18" fill="none" stroke="#141a26" stroke-width="2"/>` +
             `<rect x="10" y="18" width="28" height="19" rx="3" fill="${g.c1}" ${s}/>` +
             `<rect x="14" y="14" width="8" height="4" fill="${g.c2}" ${s}/>` +
             `<circle cx="24" cy="27" r="6" fill="${g.c2}" ${s}/><circle cx="24" cy="27" r="3" fill="#141a26"/>`;
    } else if (g.tipe === "syal") {
      body = `<path d="M12 16 Q24 12 36 16 L34 24 Q24 20 14 24 Z" fill="${g.c1}" ${s}/>` +
             `<path d="M26 21 L39 34 L31 38 L22 23 Z" fill="${g.c1}" ${s}/>` +
             `<line x1="16" y1="19" x2="32" y2="19" stroke="${g.c2}" stroke-width="2"/>`;
    } else if (g.tipe === "tote") {
      body = `<path d="M17 16 Q24 6 31 16" fill="none" stroke="#141a26" stroke-width="2.5"/>` +
             `<rect x="12" y="16" width="24" height="24" fill="${g.c1}" ${s}/>` +
             `<rect x="17" y="22" width="14" height="8" fill="${g.c2}"/>`;
    } else if (g.tipe === "sling" || g.tipe === "mess") {
      body = `<line x1="10" y1="10" x2="38" y2="34" stroke="#141a26" stroke-width="3"/>` +
             `<rect x="12" y="18" width="24" height="17" rx="3" fill="${g.c1}" ${s}/>` +
             `<path d="M12 21 L24 27 L36 21" fill="none" stroke="${g.c2}" stroke-width="2.5"/>`;
    } else {
      body = `<path d="M18 13 Q24 7 30 13" fill="none" stroke="#141a26" stroke-width="2.5"/>` +
             `<rect x="12" y="13" width="24" height="26" rx="4" fill="${g.c1}" ${s}/>` +
             `<rect x="16" y="23" width="16" height="11" rx="2" fill="${g.c2}" ${s}/>`;
      if (g.tipe === "ita") {
        body += `<circle cx="20" cy="28" r="2.2" fill="#facc15"/><circle cx="27" cy="28" r="2.2" fill="#f43f5e"/>`;
      }
    }
    return svgWrap("#e8ecea", body);
  }

  function svgHelm(item) {
    const g = HELM_GAYA[item.id] || { c1: item.warna ? hex6(item.warna) : "#334155", c2: "#141a26", tipe: "half" };
    const s = 'stroke="#141a26" stroke-width="2" stroke-linejoin="round"';
    let body = "";
    if (g.tipe === "bogo" || g.tipe === "half") {
      body = `<path d="M10 27 A14 14 0 0 1 38 27 L38 32 L10 32 Z" fill="${g.c1}" ${s}/>` +
             `<path d="M22 20 L38 20 Q41 25 38 30 L22 30 Z" fill="${g.c2}" ${s}/>`;
    } else if (g.tipe === "full" || g.tipe === "cakil" || g.tipe === "neko" || g.tipe === "oni") {
      if (g.tipe === "neko") {
        body += `<polygon points="14,16 17,6 22,14" fill="${g.c2}" ${s}/><polygon points="26,14 31,6 34,16" fill="${g.c2}" ${s}/>`;
      } else if (g.tipe === "oni") {
        body += `<polygon points="15,15 11,6 20,12" fill="${g.c2}" ${s}/><polygon points="33,15 37,6 28,12" fill="${g.c2}" ${s}/>`;
      }
      body += `<path d="M10 26 A14 14 0 0 1 38 26 L38 36 L26 38 L10 34 Z" fill="${g.c1}" ${s}/>` +
              `<path d="M21 20 L38 21 L37 29 L21 28 Z" fill="${g.c2}" ${s}/>`;
    } else if (g.tipe === "aero") {
      body = `<path d="M8 29 Q14 12 38 19 L40 28 L8 29 Z" fill="${g.c1}" ${s}/>` +
             `<line x1="16" y1="22" x2="26" y2="21" stroke="${g.c2}" stroke-width="2.5"/>`;
    } else if (g.tipe === "cap") {
      body = `<path d="M10 28 A13 12 0 0 1 34 28 Z" fill="${g.c1}" ${s}/>` +
             `<path d="M28 28 L42 29 L40 32 L10 31 Z" fill="${g.c2}" ${s}/>`;
    } else if (g.tipe === "bucket" || g.tipe === "jerami") {
      body = `<path d="M14 26 L16 14 L32 14 L34 26 Z" fill="${g.c1}" ${s}/>` +
             `<ellipse cx="24" cy="27" rx="17" ry="5" fill="${g.c1}" ${s}/>` +
             `<rect x="15" y="21" width="18" height="4" fill="${g.c2}"/>`;
    } else if (g.tipe === "beanie") {
      body = `<path d="M12 31 A12 15 0 0 1 36 31 Z" fill="${g.c1}" ${s}/>` +
             `<rect x="11" y="27" width="26" height="6" rx="2" fill="${g.c2}" ${s}/>`;
    } else if (g.tipe === "beret") {
      body = `<ellipse cx="24" cy="25" rx="16" ry="9" fill="${g.c1}" ${s}/><line x1="24" y1="16" x2="26" y2="12" stroke="#141a26" stroke-width="2.5"/>`;
    } else if (g.tipe === "hp" || g.tipe === "cyber") {
      body = `<path d="M12 28 A12 12 0 0 1 36 28" fill="none" stroke="${g.c1}" stroke-width="4"/>` +
             `<rect x="8" y="24" width="7" height="12" rx="3" fill="${g.c2}" ${s}/>` +
             `<rect x="33" y="24" width="7" height="12" rx="3" fill="${g.c2}" ${s}/>`;
    } else if (g.tipe === "shinobi") {
      body = `<rect x="7" y="19" width="34" height="10" rx="2" fill="${g.c1}" ${s}/>` +
             `<rect x="15" y="20" width="18" height="8" rx="1" fill="${g.c2}" ${s}/>` +
             `<line x1="19" y1="24" x2="29" y2="24" stroke="#141a26" stroke-width="2"/>`;
    } else if (g.tipe === "bando") {
      body = `<path d="M11 33 A13 13 0 0 1 37 33" fill="none" stroke="${g.c1}" stroke-width="3.5"/>` +
             `<polygon points="12,24 15,11 22,20" fill="${g.c2}" ${s}/><polygon points="36,24 33,11 26,20" fill="${g.c2}" ${s}/>`;
    }
    return svgWrap("#e9ecf2", body);
  }

  function svgCat(item) {
    const s = 'stroke="#141a26" stroke-width="2" stroke-linejoin="round"';
    if (!item.warna) {
      return svgWrap("#f3ede0",
        `<rect x="10" y="10" width="14" height="14" fill="#d62828" ${s}/>` +
        `<rect x="24" y="10" width="14" height="14" fill="#1d4ed8" ${s}/>` +
        `<rect x="10" y="24" width="14" height="14" fill="#f2b705" ${s}/>` +
        `<rect x="24" y="24" width="14" height="14" fill="#1b6b4b" ${s}/>`
      );
    }
    const c = hex6(item.warna);
    return svgWrap("#f3ede0",
      `<rect x="15" y="14" width="18" height="25" rx="2" fill="${c}" ${s}/>` +
      `<rect x="19" y="9" width="10" height="5" fill="#e5e7eb" ${s}/>` +
      `<rect x="22" y="6" width="4" height="3" fill="#141a26"/>` +
      `<rect x="18" y="19" width="12" height="7" fill="rgba(255,255,255,.32)"/>`
    );
  }

  function svgMotor(item) {
    const g = MOTOR_GAYA[item.id] || { c1: "#334155", c2: "#f59e0b", tipe: "matic" };
    const s = 'stroke="#141a26" stroke-width="2" stroke-linejoin="round"';
    if (g.tipe === "lari") {
      return svgWrap("#fef2e8",
        `<path d="M9 32 L16 20 L24 23 L31 28 L39 30 L39 35 L9 35 Z" fill="${g.c1}" ${s}/>` +
        `<line x1="12" y1="35" x2="38" y2="35" stroke="#fff" stroke-width="3"/>` +
        `<path d="M8 24 L14 19 L11 26 L17 24" fill="none" stroke="${g.c2}" stroke-width="2.5"/>`
      );
    }
    if (g.tipe === "celeng") {
      return svgWrap("#f5ebe0",
        `<ellipse cx="24" cy="27" rx="13" ry="8" fill="${g.c1}" ${s}/>` +
        `<circle cx="35" cy="24" r="5" fill="${g.c1}" ${s}/>` +
        `<path d="M39 26 L43 23" stroke="#fffaf0" stroke-width="2.5" stroke-linecap="round"/>` +
        `<rect x="18" y="17" width="11" height="5" rx="2" fill="${g.c2}" ${s}/>` +
        `<line x1="15" y1="34" x2="15" y2="40" stroke="#141a26" stroke-width="3"/><line x1="31" y1="34" x2="31" y2="40" stroke="#141a26" stroke-width="3"/>`
      );
    }
    if (g.tipe === "viar") {
      return svgWrap("#e4eff8",
        `<rect x="6" y="19" width="18" height="12" fill="${g.c1}" ${s}/>` +
        `<rect x="9" y="14" width="6" height="6" fill="${g.c2}" ${s}/><rect x="16" y="15" width="5" height="5" fill="#22c55e" ${s}/>` +
        `<path d="M24 31 L34 31 L38 22 L31 19 L24 23 Z" fill="${g.c1}" ${s}/>` +
        `<circle cx="13" cy="34" r="5" fill="#222" ${s}/><circle cx="36" cy="34" r="5" fill="#222" ${s}/>`
      );
    }
    if (g.tipe === "rb" || g.tipe === "mtb") {
      return svgWrap("#edf2f7",
        `<circle cx="13" cy="32" r="7" fill="none" stroke="#141a26" stroke-width="2.5"/>` +
        `<circle cx="35" cy="32" r="7" fill="none" stroke="#141a26" stroke-width="2.5"/>` +
        `<path d="M13 32 L22 20 L33 20 L24 32 Z M33 20 L35 32 M31 15 L36 15" fill="none" stroke="${g.c1}" stroke-width="2.5" stroke-linejoin="round"/>`
      );
    }
    if (g.tipe === "selis") {
      return svgWrap("#fceef5",
        `<circle cx="13" cy="34" r="6" fill="#222" ${s}/><circle cx="35" cy="34" r="6" fill="#222" ${s}/>` +
        `<path d="M13 33 L20 26 L30 26 L33 17" fill="none" stroke="${g.c1}" stroke-width="4" stroke-linecap="round"/>` +
        `<rect x="33" y="15" width="8" height="7" fill="${g.c2}" ${s}/>`
      );
    }
    // Motor (matic / bebek / sport / maxi / vespa / klasik / drag)
    const kursi = g.tipe === "vespa"
      ? `<path d="M10 31 Q11 20 22 23 L29 23 L33 16 L37 18 L34 31 Z" fill="${g.c1}" ${s}/>`
      : `<path d="M9 29 L17 21 L27 21 L34 15 L38 22 L33 30 L16 31 Z" fill="${g.c1}" ${s}/>`;
    return svgWrap("#eceef2",
      `<circle cx="13" cy="33" r="6.5" fill="#1f242d" ${s}/><circle cx="13" cy="33" r="2.5" fill="#cbd5e1"/>` +
      `<circle cx="35" cy="33" r="6.5" fill="#1f242d" ${s}/><circle cx="35" cy="33" r="2.5" fill="#cbd5e1"/>` +
      kursi + `<rect x="19" y="22" width="9" height="4" fill="${g.c2}"/>`
    );
  }

  function svgPreset(item) {
    const oG = OUTFIT_GAYA[item.outfit] || { c1: "#3b8c52", c2: "#f6ead0" };
    const cG = CELANA_GAYA[item.celana] || { c1: "#59684a" };
    const hG = HELM_GAYA[item.helm] || { c1: "#f4efe4" };
    const tG = TAS_GAYA[item.tas] || { c1: "#8a5a32" };
    const s = 'stroke="#141a26" stroke-width="2" stroke-linejoin="round"';
    return svgWrap("#f4efe4",
      `<circle cx="24" cy="12" r="7" fill="${hG.c1}" ${s}/>` +
      `<rect x="14" y="19" width="20" height="14" rx="2" fill="${oG.c1}" ${s}/>` +
      `<rect x="15" y="33" width="8" height="11" fill="${cG.c1}" ${s}/>` +
      `<rect x="25" y="33" width="8" height="11" fill="${cG.c1}" ${s}/>` +
      (item.tas && item.tas !== "kosong" ? `<circle cx="36" cy="25" r="4.5" fill="${tG.c1}" ${s}/>` : "")
    );
  }

  function svgKlakson(item) {
    const pal = {
      bawaan: "#3b82f6", iwaktempek: "#f97316", hihu: "#a855f7", telolet: "#eab308",
      bebek: "#facc15", ayam: "#f59e0b", sapi: "#475569", badut: "#ef4444", strobo: "#2563eb", oink: "#b45309"
    };
    const c = pal[item.id] || "#cf4520";
    const s = 'stroke="#141a26" stroke-width="2" stroke-linejoin="round"';
    return svgWrap("#f5efe2",
      `<path d="M10 21 L22 21 L34 12 L34 36 L22 27 L10 27 Z" fill="${c}" ${s}/>` +
      `<path d="M38 18 Q42 24 38 30" fill="none" stroke="#141a26" stroke-width="2.5" stroke-linecap="round"/>`
    );
  }

  function svgGaya(item) {
    const s = 'stroke="#141a26" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"';
    const c = item.id === "acak" ? "#a855f7" : item.id === "normal" ? "#64748b" : "#cf4520";
    return svgWrap("#f5ece4",
      `<circle cx="24" cy="12" r="5" fill="${c}" stroke="#141a26" stroke-width="2"/>` +
      `<path d="M24 17 L24 29 M13 21 L24 21 L35 17 M24 29 L16 39 M24 29 L33 38" fill="none" ${s}/>`
    );
  }

  function gambar(kategori, item) {
    const key = `${kategori}:${item.id}`;
    if (CACHE[key]) return CACHE[key];
    let svg = "";
    if (kategori === "outfit") svg = svgOutfit(item);
    else if (kategori === "celana") svg = svgCelana(item);
    else if (kategori === "tas") svg = svgTas(item);
    else if (kategori === "helm" || kategori === "topi") svg = svgHelm(item);
    else if (kategori === "cat") svg = svgCat(item);
    else if (kategori === "motor") svg = svgMotor(item);
    else if (kategori === "preset") svg = svgPreset(item);
    else if (kategori === "klakson") svg = svgKlakson(item);
    else svg = svgGaya(item);
    return (CACHE[key] = svg);
  }

  function sub(kategori, item) {
    if (item.ket) return item.ket;
    if (kategori === "outfit") {
      if (OUTFIT_GAYA[item.id]) return OUTFIT_GAYA[item.id].sub;
      return "Warna jaket & motor kustom";
    }
    if (kategori === "celana") return (CELANA_GAYA[item.id] && CELANA_GAYA[item.id].sub) || "Celana kustom 3D";
    if (kategori === "tas") return (TAS_GAYA[item.id] && TAS_GAYA[item.id].sub) || "Aksesoris punggung 3D";
    if (kategori === "helm" || kategori === "topi") return (HELM_GAYA[item.id] && HELM_GAYA[item.id].sub) || "Pelindung kepala 3D";
    if (kategori === "cat") return item.warna ? "Cat bodi kustom" : "Warna bawaan pabrik";
    if (kategori === "motor") return `${Math.round(item.topSpeed * 3.6)} km/j · Handling ${item.bar[3]}%`;
    if (kategori === "preset") {
      const o = typeof OUTFIT_LIST !== "undefined" && OUTFIT_LIST.find(x => x.id === item.outfit);
      const h = typeof HELM_LIST !== "undefined" && HELM_LIST.find(x => x.id === item.helm);
      return [o && o.nama, h && h.nama].filter(Boolean).join(" · ") || "Set gaya siap pakai";
    }
    return "";
  }

  window.PREVIEW_GAYANE = { gambar, sub };
})();

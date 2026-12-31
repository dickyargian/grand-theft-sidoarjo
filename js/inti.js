"use strict";
// ---------- suara ----------
let ac = window._muatAc || null;
function bunyi(frek, lama, tipe="square", keras=.08){
  if (!ac) return;
  const o = ac.createOscillator(), v = ac.createGain();
  o.type = tipe; o.frequency.value = frek;
  v.gain.setValueAtTime(keras, ac.currentTime);
  v.gain.exponentialRampToValueAtTime(.001, ac.currentTime + lama);
  o.connect(v).connect(keluaran()); o.start(); o.stop(ac.currentTime + lama);
}

// ---------- keadaan ----------
const acak = a => a[Math.random()*a.length|0];
let pilihan = +baca("gts.tokoh", 0) === 1 ? 1 : 0;
let terbuka = Math.min(LEVEL.length - 1, Math.max(0, +baca("gts.terbuka", 0) || 0)); // progresi berurutan: rumah Kahuripan → coffeeshop 1..12
const stageTerkunci = lv => { const l = LEVEL[lv]; return !modeEndless && !(l && l.special) && lv > terbuka; };
let level = (() => { const s = Math.max(0, Math.min(LEVEL.length - 1, +baca("gts.level", 0) || 0)); return (LEVEL[s] && LEVEL[s].special) || s <= terbuka ? s : terbuka; })();
const TERIAKAN_PJR = [
  "MAS BERHENTI MAS!!",
  "COK MANDEKO IKI TOL!!",
  "CONGOK WONG IKI!!",
  "HEH MOTOR GAK OLEH MLEBU TOL!!",
  "MINGGIR MAS! KENA TILANG KON!!",
  "STOP MAS!! RODA EMPAT TOK IKI!!",
  "WADUH NEKAT BABLAS TOL JUANDA!!"
];
let modeEndless = false, totalJarakEndless = 0, poinEndless = 0;
let modeKamera = baca("gts.kamera", "3p") === "pov" ? "pov" : "3p";
// waktu = pengali batas waktu untuk kendaraan pelan (gowes 1.35, lari 1.42 sudah otomatis); lebar = lebar badan untuk tabrakan, bawaan .8 m
const MOTOR_PEMAIN = [
  { id:"vario",     nama:"Honda Vario Standar",      ket:"Lincah selap-selip macet, rem pakem",          topSpeed:15.2, aksel:7.6,  rem:29, handling:5.6, tanjak:20, bar:[74, 78, 88, 94] },
  { id:"supra",     nama:"Honda Supra X 125",        ket:"Bebek legendaris, rem & stabilitas mantap",    topSpeed:16.0, aksel:7.2,  rem:30, handling:5.3, tanjak:18, bar:[80, 74, 92, 86] },
  { id:"drag",      nama:"Vario 250cc Drag Modif",   ket:"Ngebut brutal! Rem tipis, handling liar",      topSpeed:19.2, aksel:10.5, rem:20, handling:4.3, tanjak:14, bar:[98, 98, 54, 64] },
  { id:"aerox",     nama:"Yamaha Aerox 155 Sport",   ket:"Seimbang kencang di tanjakan flyover",         topSpeed:17.2, aksel:8.8,  rem:27, handling:5.2, tanjak:16, bar:[88, 86, 82, 84] },
  { id:"nmax",      nama:"Yamaha NMAX 155",          ket:"Maxi scooter bongsor, tarikan VVA berisi",     topSpeed:16.8, aksel:8.4,  rem:28, handling:5.1, tanjak:18, bar:[86, 83, 85, 85] },
  { id:"pcx",       nama:"Honda PCX 160",            ket:"Maxi scooter mewah, halus, paling anteng",     topSpeed:16.4, aksel:8.0,  rem:30, handling:5.2, tanjak:19, bar:[83, 80, 91, 87] },
  { id:"rxking",    nama:"Yamaha RX-King 2-Tak",     ket:"Raja jalanan! Tarikan 2-tak jambak, ngebut",   topSpeed:18.2, aksel:9.8,  rem:24, handling:5.0, tanjak:14, bar:[94, 95, 70, 78] },
  { id:"vespa_std", nama:"Vespa Primavera Sprint",   ket:"Kalcer elegan, nyaman & stabil buat ngopi",    topSpeed:15.0, aksel:7.2,  rem:27, handling:5.4, tanjak:20, bar:[72, 72, 84, 88] },
  { id:"vespa_2t",  nama:"Vespa 150 Klasik 2-Tak",   ket:"Skuter 2-tak klasik, santai berkarakter",      topSpeed:14.6, aksel:6.8,  rem:25, handling:5.1, tanjak:22, bar:[68, 68, 74, 82] },
  { id:"rb_canyon", nama:"Roadbike Canyon Aeroad",   ket:"Gowes aero super ringan, lincah maksimal!",    topSpeed:11.6, aksel:6.2,  rem:32, handling:6.2, tanjak:26, bar:[52, 64, 95, 99], gowes:true },
  { id:"rb_fixie",  nama:"Fixie Inc Peacemaker",     ket:"Gowes kalcer doltrap, gesit selap-selip",      topSpeed:10.8, aksel:5.8,  rem:24, handling:6.0, tanjak:28, bar:[48, 60, 68, 96], gowes:true },
  { id:"mtb",       nama:"MTB Mongoose Tyax",        ket:"Gowes gunung, ban gambot, jagonya tanjakan",   topSpeed:10.6, aksel:6.0,  rem:33, handling:6.1, tanjak:30, bar:[46, 62, 98, 97], gowes:true },
  { id:"lari",      nama:"Lari Kaki",                ket:"Modal sepatu! BOOST = lari ninja, kaki berapi", topSpeed:10.2, aksel:6.6,  rem:34, handling:6.6, tanjak:22, bar:[44, 66, 97, 100], lari:true },
  { id:"kalcer",    nama:"Skuter Kalcer Klasik",     ket:"Santai & stabil buat keliling kota",           topSpeed:14.4, aksel:6.8,  rem:25, handling:5.0, tanjak:22, bar:[65, 68, 72, 78] },
  { id:"herex",     nama:"Honda CB/GL Herex",        ket:"Herex Sidoarjo! Daymaker + Ohlins, blayer brutal!", topSpeed:18.8, aksel:10.2, rem:22, handling:4.6, tanjak:14, bar:[96, 97, 62, 70] },
  { id:"aerox_mod", nama:"Aerox 155 Hedon",          ket:"Modif jari-jari cacing, knalpot VVA brong!",   topSpeed:18.0, aksel:9.4,  rem:26, handling:5.0, tanjak:15, bar:[93, 91, 78, 80] },
  { id:"nmax_mod",  nama:"NMAX 155 Hedon",           ket:"Nardo Grey + velg & Ohlins emas, mberr padat", topSpeed:17.5, aksel:9.0,  rem:28, handling:5.0, tanjak:16, bar:[90, 88, 84, 82] },
  { id:"pcx_mod",   nama:"PCX 160 Proper",           ket:"Pearl White + velg emas sultan, racing adem",  topSpeed:17.1, aksel:8.6,  rem:30, handling:5.2, tanjak:17, bar:[87, 84, 90, 86] },
  { id:"supra_mod", nama:"Supra X 125 Proper",       ket:"Bebek bapak naik kelas! Ohlins & knalpot racing", topSpeed:17.2, aksel:8.6, rem:29, handling:5.4, tanjak:16, bar:[88, 84, 88, 88] },
  { id:"selis",     nama:"Sepeda Listrik Selis",     ket:"Keranjang isi es kopi & sayur! Hening, tiit-tiit", topSpeed:12.2, aksel:8.4, rem:31, handling:6.3, tanjak:24, bar:[56, 82, 94, 98], listrik:true, waktu:1.18 },
  { id:"viar",      nama:"Viar Karya 150 (3 Roda)",  ket:"Angkut galon & gas melon 3kg! Lebar tapi anteng", topSpeed:13.4, aksel:6.4, rem:24, handling:4.2, tanjak:18, bar:[62, 64, 72, 62], viar:true, waktu:1.08, lebar:1.3 },
  { id:"cb_celeng", nama:"CB Celeng (Babi Hutan)",   ket:"Babi hutan pasang tangki CB! Liar & ngebut brutal!", topSpeed:18.6, aksel:10.2, rem:22, handling:4.5, tanjak:13, bar:[96, 98, 60, 68], celeng:true }
];
let motorPilihan = Math.max(0, MOTOR_PEMAIN.findIndex(m => m.id === baca("gts.motor", "vario")));
const motorAktif = () => MOTOR_PEMAIN[motorPilihan] || MOTOR_PEMAIN[0];
const lebarPemain = () => motorAktif().lebar || .8;
const batasX = () => 3.95 - lebarPemain()/2;                    // sisi badan berhenti di tepi aspal
let waktuPilihan = baca("gts.waktu", "auto");
let cuacaAktif = "terang";
let diffPilihan = baca("gts.diff", "umume");
let klaksonAktif = baca("gts.klakson", "bawaan");
const diffAktif = () => DIFF_LIST.find(d => d.id === diffPilihan) || DIFF_LIST[1];

// Semua outfit 3D modular (Atasan, Celana, Tas/Prop, Helm, Topi) & cat gratis, langsung terbuka semua.
const OUTFIT_LIST = [
  { id:"default",         nama:"Kalcer Ori",      jaket:null, motor:null },
  { id:"croptop_kalcer",  nama:"Croptop Kalcer",  jaket:null, motor:null, glb:true, punyaCewe:true },
  { id:"croptop_y2k",     nama:"Croptop Y2K",     jaket:null, motor:null, glb:true, punyaCewe:true },
  { id:"cropped_leather", nama:"Cropped Leather", jaket:null, motor:null, glb:true, punyaCewe:true },
  { id:"graphic_tee",     nama:"Oversized Tee",   jaket:null, motor:null, glb:true, punyaCewe:true },
  { id:"flannel_skena",   nama:"Flanel Skena",    jaket:null, motor:null, glb:true, punyaCewe:true },
  { id:"cardigan_kalcer", nama:"Cardigan Knit",   jaket:null, motor:null, glb:true, punyaCewe:true },
  { id:"coach_skena",     nama:"Coach Skena",     jaket:null, motor:null, glb:true },
  { id:"varsity_retro",   nama:"Varsity Retro",   jaket:null, motor:null, glb:true },
  { id:"work_denim",      nama:"Denim Work",      jaket:null, motor:null, glb:true },
  { id:"gorp_vest",       nama:"Gorpcore Vest",   jaket:null, motor:null, glb:true },
  { id:"tracktop_90",     nama:"Tracktop 90s",    jaket:null, motor:null, glb:true },
  { id:"hoodie_boxy",     nama:"Hoodie Boxy",     jaket:null, motor:null, glb:true },
  { id:"haori_slayer",    nama:"Haori Slayer",    jaket:null, motor:null, glb:true },
  { id:"haori_api",       nama:"Haori Api",       jaket:null, motor:null, glb:true },
  { id:"jubah_shinobi",   nama:"Jubah Shinobi",   jaket:null, motor:null, glb:true },
  { id:"jubah_scout",     nama:"Jubah Scout",     jaket:null, motor:null, glb:true },
  { id:"seragam_jp",      nama:"Seragam Jepang",  jaket:null, motor:null, glb:true },
  { id:"techwear_wibu",   nama:"Techwear Cyber",  jaket:null, motor:null, glb:true },
  { id:"sidoarjo",        nama:"Kuning SDA",      jaket:0xf2c224, motor:0x1f6f54 },
  { id:"juanda",          nama:"Toska",           jaket:0x1c8c84, motor:0xe8e4da },
  { id:"delta",           nama:"Terakota",        jaket:0xc84b31, motor:0x2b2e33 },
  { id:"surabaya",        nama:"Indigo",          jaket:0x23466e, motor:0xd89f2c }
];
let outfitAktif = baca("gts.outfit", "default");

const CELANA_LIST = [
  { id:"default",         nama:"Kargo Pendek" },
  { id:"cargo_short",     nama:"Cargo Short",     glb:true },
  { id:"baggy_jorts",     nama:"Baggy Jorts",     glb:true },
  { id:"hotpants_kalcer", nama:"Denim Short",     glb:true },
  { id:"carpenter_short", nama:"Carpenter Short", glb:true },
  { id:"baggy_jeans",     nama:"Baggy Jeans",     glb:true },
  { id:"cargo_panjang",   nama:"Cargo Panjang",   glb:true },
  { id:"parachute",       nama:"Parachute Pants", glb:true },
  { id:"work_chino",      nama:"Work Chino",      glb:true },
  { id:"trackpants",      nama:"Trackpants 90s",  glb:true },
  { id:"hakama",          nama:"Hakama Samurai",  glb:true },
  { id:"rok_plisket",     nama:"Rok Plisket JP",  glb:true },
  { id:"tech_jogger",     nama:"Tech Jogger",     glb:true },
  { id:"celana_shinobi",  nama:"Celana Shinobi",  glb:true }
];
let celanaAktif = baca("gts.celana", "default");

const TAS_LIST = [
  { id:"default",        nama:"Sling Kalcer" },
  { id:"kosong",         nama:"Tanpa Tas" },
  { id:"totebag_skena",  nama:"Totebag Skena",   glb:true },
  { id:"messenger_boxy", nama:"Messenger Bag",   glb:true },
  { id:"daypack_gorp",   nama:"Daypack Gorp",    glb:true },
  { id:"skate_back",     nama:"Skateboard",      glb:true },
  { id:"shoulder_90s",   nama:"Shoulder 90s",    glb:true },
  { id:"camera_strap",   nama:"Kamera Analog",   glb:true },
  { id:"itabag_wibu",    nama:"Itabag Wibu",     glb:true },
  { id:"katana_single",  nama:"Katana Tunggal",  glb:true },
  { id:"katana_dual",    nama:"Katana Ganda",    glb:true },
  { id:"randoseru",      nama:"Randoseru JP",    glb:true },
  { id:"syal_hero",      nama:"Syal Hero",       glb:true }
];
let tasAktif = baca("gts.tas", "default");

const HELM_LIST = [
  { id:"bogo",             nama:"Helm Bogo",        warna:null,     grup:"helm", glb:true },
  { id:"halfface",         nama:"Half-Face",        warna:0x1f2937, grup:"helm", glb:true },
  { id:"fullface",         nama:"Full-Face",        warna:0xdc2626, grup:"helm", glb:true },
  { id:"cakil_retro",      nama:"Helm Cakil",       warna:null,     grup:"helm", glb:true },
  { id:"aero",             nama:"Aero Gowes",       warna:0xfc4c02, grup:"helm", glb:true },
  { id:"helm_neko",        nama:"Helm Neko Ears",   warna:null,     grup:"helm", glb:true },
  { id:"helm_oni",         nama:"Helm Cyber Oni",   warna:null,     grup:"helm", glb:true },
  { id:"cap_kalcer",       nama:"Cap Kalcer",       warna:null,     grup:"topi", glb:true },
  { id:"bucket_hat",       nama:"Bucket Hat",       warna:null,     grup:"topi", glb:true },
  { id:"beanie_skena",     nama:"Beanie Skena",     warna:null,     grup:"topi", glb:true },
  { id:"beret_kalcer",     nama:"Baret Kalcer",     warna:null,     grup:"topi", glb:true },
  { id:"headphone_retro",  nama:"Headphone Retro",  warna:null,     grup:"topi", glb:true },
  { id:"topi_jerami",      nama:"Topi Jerami",      warna:null,     grup:"topi", glb:true },
  { id:"headband_shinobi", nama:"Headband Shinobi", warna:null,     grup:"topi", glb:true },
  { id:"bando_neko",       nama:"Bando Neko",       warna:null,     grup:"topi", glb:true },
  { id:"headset_cyber",    nama:"Headset Cyber",    warna:null,     grup:"topi", glb:true }
];
let helmAktif = baca("gts.helm", "bogo");

const PRESET_GAYA = [
  { id:"kalcer_ori",    nama:"Kalcer Ori",      outfit:"default",         celana:"default",         tas:"default",        helm:"bogo" },
  { id:"kalcer_crop",   nama:"Kalcer Croptop",  outfit:"croptop_kalcer",  celana:"cargo_short",     tas:"shoulder_90s",   helm:"headphone_retro" },
  { id:"y2k_skena",     nama:"Y2K Skena",       outfit:"croptop_y2k",     celana:"hotpants_kalcer", tas:"camera_strap",   helm:"beret_kalcer" },
  { id:"biker_kalcer",  nama:"Biker Kalcer",    outfit:"cropped_leather", celana:"baggy_jorts",     tas:"totebag_skena",  helm:"cakil_retro" },
  { id:"ngopi_flanel",  nama:"Ngopi Flanel",    outfit:"flannel_skena",   celana:"cargo_short",     tas:"camera_strap",   helm:"cap_kalcer" },
  { id:"skena_gigs",    nama:"Skena Gigs",      outfit:"coach_skena",     celana:"baggy_jeans",     tas:"totebag_skena",  helm:"beanie_skena" },
  { id:"varsity_kopi",  nama:"Varsity Kopi",    outfit:"varsity_retro",   celana:"work_chino",      tas:"messenger_boxy", helm:"cap_kalcer" },
  { id:"gorp_darjo",    nama:"Gorpcore",        outfit:"gorp_vest",       celana:"parachute",       tas:"daypack_gorp",   helm:"bucket_hat" },
  { id:"skater_90",     nama:"Skater 90s",      outfit:"tracktop_90",     celana:"trackpants",      tas:"skate_back",     helm:"cakil_retro" },
  { id:"wibu_slayer",   nama:"Wibu Slayer",     outfit:"haori_slayer",    celana:"hakama",          tas:"katana_single",  helm:"helm_neko" },
  { id:"wibu_api",      nama:"Pilar Api",       outfit:"haori_api",       celana:"hakama",          tas:"katana_dual",    helm:"topi_jerami" },
  { id:"shinobi_akts",  nama:"Shinobi Cloak",   outfit:"jubah_shinobi",   celana:"celana_shinobi",  tas:"kosong",         helm:"headband_shinobi" },
  { id:"scout_corps",   nama:"Scout Corps",     outfit:"jubah_scout",     celana:"cargo_panjang",   tas:"katana_dual",    helm:"bogo" },
  { id:"cyber_itabag",  nama:"Cyber Itabag",    outfit:"techwear_wibu",   celana:"tech_jogger",     tas:"itabag_wibu",    helm:"helm_oni" },
  { id:"siswa_anime",   nama:"Siswa Anime",     outfit:"seragam_jp",      celana:"rok_plisket",     tas:"randoseru",      helm:"bando_neko" },
  { id:"hero_syal",     nama:"Idol Rider",      outfit:"hoodie_boxy",     celana:"cargo_panjang",   tas:"syal_hero",      helm:"headset_cyber" }
];
const CAT_LIST = [
  { id:"ori",    nama:"Cat Ori",      warna:null },
  { id:"merah",  nama:"Merah Darjo",  warna:0xd62828 },
  { id:"hijau",  nama:"Hijau Botol",  warna:0x1b6b4b },
  { id:"biru",   nama:"Biru Kalcer",  warna:0x1d4ed8 },
  { id:"kuning", nama:"Kuning SDA",   warna:0xf2b705 },
  { id:"hitam",  nama:"Hitam Doff",   warna:0x222429 }
];
let catAktif = baca("gts.cat", "ori");
let S, L, pemain = null, ringkasTerakhir = null;
function baru(){
  if (S) S.kendaraan.concat(S.rintangan).forEach(o => bersihkan(o.obj));
  L = LEVEL[level];
  susun(L);
  const df = diffAktif();
  const faktorWaktu = motorAktif().waktu || (motorAktif().lari ? 1.42 : motorAktif().gowes ? 1.35 : 1); // Bonus waktu untuk kendaraan pelan agar semua 12 Stage adil & bisa tamat!
  S = { jalan:false, jeda:false, parkir:false, parkirT:0, fotoFinish:false, gagalMode:null, gagalT:0, kecebur:null, keceburT:0, ciprat:0, saljuSapa:false, blokCuaca:0,
        kejarPolisi:false, jarakPolisi:100, teriakT:0, teriakIdx:0, teriakPolisi:"", teriakSisa:0, ditangkap:false, ditangkapT:0,
        wheelie:0, wheelieT:0, wheeliePoin:0, ...keadaanKombo(), ...keadaanPolisi(), boost: L.special ? 100 : 50, boosting:false, bonusKhas:0, elevGain:0, mElevLalu:0, ugalBerikut:85, ugalPeringatan:null, celetuk:{}, warga:null, wargaLalu:{},
        m:0, x:-1, v:0, waktu:Math.round(L.waktu * df.waktu * faktorWaktu), mood:100, outfit:100, nyelip:0, kebal:0, klakson:0,
        kendaraan:[], rintangan:[], barisBerikut:35, rintBerikut:70, antre:[...(L.awalKendaraan || [])], ontelBerikut:L.ontel ? 30 : Infinity, baksoBerikut:L.bakso ? 165 : Infinity, pesanSisa:0, t:0, pantul:0 };
  gantiPemain();
  isiJalan();
  if (typeof renderRoutePins === "function") renderRoutePins();
}
const modelPemain = [];
const perluGLBMotor = mp => !!(mp && mp.id !== "kalcer" && !mp.lari);
function gantiPemain(){
  const tema = OUTFIT_LIST.find(o => o.id === outfitAktif) || OUTFIT_LIST[0];
  const cl   = CELANA_LIST.find(c => c.id === celanaAktif) || CELANA_LIST[0];
  const ts   = TAS_LIST.find(t => t.id === tasAktif) || TAS_LIST[0];
  const hl   = HELM_LIST.find(h => h.id === helmAktif) || HELM_LIST[0];
  const ct   = CAT_LIST.find(c => c.id === catAktif) || CAT_LIST[0];
  const mp   = motorAktif();
  const glbSiap = !!(window.MOTOR_PEMAIN_GLB && window.MOTOR_PEMAIN_GLB[mp.id]);
  // Lazy-load GLB outfit modular on-demand (hanya 15-80 KB/item!)
  const OGLB = window.OUTFIT_GLB || {};
  const atasanIdGLB = (pilihan === 1 && tema.punyaCewe) ? (tema.id + "_f") : tema.id;
  if (typeof window.muatOutfitGLB === "function"){
    const cekMuat = (slot, item, idOverride) => {
      const idTarget = idOverride || (item && item.id);
      if (item && item.glb && idTarget && !OGLB[slot + ":" + idTarget]){
        window.muatOutfitGLB(slot, idTarget).then(res => {
          if (!res) return;
          const aktifAtasan = (pilihan === 1 && tema.punyaCewe) ? (outfitAktif + "_f") : outfitAktif;
          if ((slot === "atasan" && (aktifAtasan === idTarget || outfitAktif === idTarget)) ||
              (slot === "celana" && celanaAktif === idTarget) ||
              (slot === "tas"    && tasAktif    === idTarget) ||
              (slot === "helm"   && helmAktif   === idTarget)){
            gantiPemain();
          }
        });
      }
    };
    cekMuat("atasan", tema, atasanIdGLB);
    cekMuat("celana", cl);
    cekMuat("tas",    ts);
    cekMuat("helm",   hl);
  }
  // Lazy-load GLB motor pemain on-demand bila belum dimuat ke memori
  if (perluGLBMotor(mp) && !glbSiap && typeof window.muatSatuMotorPemain === "function"){
    window.muatSatuMotorPemain(mp.id).then(hasil => {
      if (motorAktif().id === mp.id){
        if (hasil) gantiPemain();
        if (typeof renderMotor === "function") renderMotor();
      }
    });
    // Jika pratinjau menu sudah tampil, jangan tukar ke skuter cadangan (kalcer) — tahan model lama sampai GLB aslinya siap!
    if (pemain && (!S || !S.jalan)){
      tulisIkon($("gbr"), mp.lari ? "lari" : "geber", mp.lari ? "SIAP!" : mp.celeng ? "NGAMUK!" : "GEBER");
      tulisIkon($("whl"), mp.lari ? "lompat" : "stand", mp.lari ? "LOMPAT" : mp.celeng ? "JENGAT" : "STAND");
      tulisIkon($("tin"), "tin", mp.lari ? "PRIT!" : mp.celeng ? "NGROK!" : mp.listrik ? "TIIT!" : "TIN!");
      if (typeof renderMotor === "function") renderMotor();
      return;
    }
  }
  if (pemain) scene.remove(pemain);
  const base = TOKOH[pilihan];
  const origJ = base.jaket, origR = base.rangka;
  if (tema.jaket !== null) base.jaket = tema.jaket;
  if (tema.motor !== null) base.rangka = tema.motor;
  const oFlag = (OGLB["atasan:" + atasanIdGLB] ? "1" : "0") + (OGLB["celana:" + cl.id] ? "1" : "0") + (OGLB["tas:" + ts.id] ? "1" : "0") + (OGLB["helm:" + hl.id] ? "1" : "0");
  const k = pilihan + "_" + tema.id + "_" + cl.id + "_" + ts.id + "_" + hl.id + "_" + catAktif + "_" + mp.id + "_" + oFlag + (glbSiap ? "_glb" : "_p");
  const kustom = { outfitId:tema.id, celanaId:cl.id, tasId:ts.id, helmId:hl.id, helmWarna:hl.warna, catWarna:ct.warna };
  const m = modelPemain[k] || (modelPemain[k] = PEMAIN_GAYA[pilihan](mp.id, kustom));
  base.jaket = origJ; base.rangka = origR;
  pemain = new THREE.Group(); pemain.add(m); pemain.userData.lampu = m.userData.lampu; pemain.userData.rig = m.userData.rig; scene.add(pemain);
  tulisIkon($("gbr"), mp.lari ? "lari" : "geber", mp.lari ? "SIAP!" : mp.celeng ? "NGAMUK!" : "GEBER");
  tulisIkon($("whl"), mp.lari ? "lompat" : "stand", mp.lari ? "LOMPAT" : mp.celeng ? "JENGAT" : "STAND");
  tulisIkon($("tin"), "tin", mp.lari ? "PRIT!" : mp.celeng ? "NGROK!" : mp.listrik ? "TIIT!" : "TIN!");
}
function pesan(t, gbr=""){ S.pesanSisa = 1.6; tulisIkon($("pesan"), gbr, t); S.pesanId = UCAPAN.teks(t); }
// Warga menyahut: teks "Tokoh: omongan" plus suaranya, setelah `tunda` detik supaya tidak menimpa omongan pengendara
function warga(id, tunda = 0, k = null){
  if (S.wargaLalu[id] !== undefined && S.t - S.wargaLalu[id] < 9) return;
  S.wargaLalu[id] = S.t; S.warga = { id, t:tunda, k, santai:!tunda };
}
function sahutWarga(dt){
  const w = S.warga;
  if (!w || (w.t -= dt) > 0) return;
  if (w.t > -4 && UCAPAN.bicara("dekat")) return;                // tunggu pengendara selesai bicara
  S.warga = null;
  const [, tokoh, teks] = UCAPAN.isi(w.id);
  if (!w.santai || S.pesanSisa <= .3){ S.pesanSisa = 2.2; S.pesanId = w.id; tulisIkon($("pesan"), "", tokoh + ": " + teks); }   // sapaan santai tidak menutupi pesan penting
  UCAPAN.putar(w.id, w.k ? (w.k.x - S.x) / 6 : .3);
}

const ZONA_ISI = [
  {f:0,   jeda:24, isi:1, jenis:["motor","motor","mobil"]},
  {f:.2,  jeda:21, isi:1, jenis:["motor","mobil","angkot"]},
  {f:.4,  jeda:17, isi:2, jenis:["motor","motor","angkot","mobil"]},
  {f:.63, jeda:21, isi:2, jenis:["truk","mobil","motor"]},
  {f:.81, jeda:18, isi:2, jenis:["motor","mobil","angkot","motor"]}
];
const indeksZona = m => ZONA_ISI.reduce((a, z, i) => m >= z.f*L.jarak ? i : a, 0);
const BESAR = {truk:true, bus:true};
const LAJUR = [-2.7, 0, 2.7];                 // tiap baris selalu menyisakan minimal satu lajur
function isiJalan(){
  const df = diffAktif();
  while (S.barisBerikut < S.m + 150 && S.barisBerikut < L.jarak - 40){
    const z = ZONA_ISI[indeksZona(S.barisBerikut)];
    const isi = Math.min(2, z.isi + (Math.random() < Math.min(.9, L.dobel * df.dobel) ? 1 : 0));
    let adaTruk = false;
    const diRuasTol = !!(L.tol && S.barisBerikut >= L.tol.masuk - 18 && S.barisBerikut <= L.tol.keluar + 18);
    const dekatGardu = typeof GARDU_TOL !== "undefined" && GARDU_TOL.some(g => Math.abs(S.barisBerikut - g.m) < 18);
    if (!dekatGardu){
      [...LAJUR].sort(() => Math.random() - .5).slice(0, isi).forEach(lx => {
        let jenis = S.antre.shift() || acak(L.jenis || z.jenis);
        if (diRuasTol && (jenis === "motor" || jenis === "angkot")) jenis = acak(["mobil","mobil","pickup","truk"]);
        if (L.tanpaTruk && jenis === "truk") jenis = "mobil";
        if (BESAR[jenis]){ if (adaTruk) jenis = "mobil"; adaTruk = true; }
        const b = BENTUK[jenis], geser = jenis === "motor" ? Math.random()*1.2 - .6 : Math.random()*.3 - .15;
        const obj = b.buat(); scene.add(obj);
        const vBase = L.laju * df.laju;
        // Mode DARJO NYEL / Stage 5-6: emak-emak sein kiri belok kanan & motor lawan arah (tidak muncul di jalan tol!)
        const lawanArah = !diRuasTol && (df.id === "darjo" || (L.npcTahap || 1) >= 6) && jenis === "motor" && S.barisBerikut > 110 && Math.random() < (df.id === "darjo" ? 0.22 : 0.14);
        const emak = !diRuasTol && !lawanArah && jenis === "motor" && ((df.id === "darjo" && Math.random() < 0.32) || ((L.npcTahap || 1) >= 5 && Math.random() < 0.22) || (df.id === "umume" && Math.random() < 0.08));
        if (emak){
          // Lampu sein kiri kuning menyala sebagai petunjuk visual!
          const sn = bola(obj, M.sein, -0.32, 0.85, 0.25, 0.09);
          sn.userData.sein = true;
        }
        if (lawanArah){
          // Lampu depan putih terang pada motor lawan arah!
          bola(obj, M.sorot, 0, 0.92, -0.95, 0.13);
        }
        const xAwal = emak ? Math.min(-0.8, lx + geser) : (lx + geser);
        S.kendaraan.push({ jenis, obj, m:S.barisBerikut + Math.random()*3, x:xAwal, tx:xAwal, w:b.w, p:b.panjang, v:lawanArah ? -10.5 : vBase, laju:lawanArah ? -10.5 : vBase*(BESAR[jenis] ? 1.3 : .75 + Math.random()*.6), henti:0, lewat:false, emak, emakBelok:false, lawanArah, sapaLawan:false });
      });
    }
    S.barisBerikut += (z.jeda + Math.random()*5) * L.rapat * df.rapat + (adaTruk ? 11 : 0);
  }
  while (S.ontelBerikut < S.m + 150 && S.ontelBerikut < L.jarak - 60){     // sepeda ontel selalu di tepi kiri
    const b = BENTUK.ontel, obj = b.buat(); scene.add(obj);
    S.kendaraan.push({ jenis:"ontel", obj, m:S.ontelBerikut, x:-3.45, tx:-3.45, w:b.w, p:b.panjang, v:2.2, laju:2.2, henti:0, lewat:false });
    S.ontelBerikut += 140 + Math.random()*70;
  }
  while (S.baksoBerikut < S.m + 150 && S.baksoBerikut < L.jarak - 90){     // Gerobak Bakso / Pentol pelan di tepi kiri
    const obj = gerobakBakso(); scene.add(obj);
    S.kendaraan.push({ jenis:"bakso", obj, m:S.baksoBerikut, x:-3.25, tx:-3.25, w:1.15, p:2.4, v:1.5, laju:1.5, henti:0, lewat:false, sapaBakso:false });
    S.baksoBerikut += 340 + Math.random()*140;
  }
  while (S.rintBerikut < S.m + 150 && S.rintBerikut < L.jarak - 60){
    const bolong = Math.random() < (cuacaAktif === "hujan" || cuacaAktif === "gerimis" ? .25 : .6);
    const obj = bolong ? lubang() : genangan(), x = Math.random()*6 - 3;
    scene.add(obj);
    S.rintangan.push({ bolong, obj, m:S.rintBerikut, x, w:bolong?1.3:1.9, kena:false });
    S.rintBerikut += (45 + Math.random()*35) / (L.lubang * df.lubang * (cuacaAktif === "hujan" ? 1.4 : cuacaAktif === "gerimis" ? 1.2 : 1));
  }
}

// ---------- kendali ----------
const KONTROL_HP_LIST = ["zona", "joystick", "panah"];
const KONTROL_PC_LIST = ["standar", "arcade", "satutangan"];
let kontrolHP = baca("gts.kontrolHP", "zona");
if (!KONTROL_HP_LIST.includes(kontrolHP)) kontrolHP = "zona";
let kontrolPC = baca("gts.kontrolPC", "standar");
if (!KONTROL_PC_LIST.includes(kontrolPC)) kontrolPC = "standar";
let kontrolKidal = baca("gts.kontrolKidal", "0") === "1";

const tahan = { kiri:false, kanan:false, rem:false, boost:false, wheelie:false, belokAnalog:0, aktifAnalog:false };
const kunciKey = { kiri:false, kanan:false, rem:false, boost:false, wheelie:false };
const kunciSentuh = { kiri:false, kanan:false, rem:false, boost:false, wheelie:false };
const joyState = { id:null, x:0, y:0, rem:false };
const jari = new Map();

function sinkronTahan(){
  tahan.kiri = kunciKey.kiri || kunciSentuh.kiri;
  tahan.kanan = kunciKey.kanan || kunciSentuh.kanan;
  tahan.rem = kunciKey.rem || kunciSentuh.rem || joyState.rem;
  tahan.boost = kunciKey.boost || kunciSentuh.boost;
  tahan.wheelie = kunciKey.wheelie || kunciSentuh.wheelie;
  tahan.aktifAnalog = joyState.id !== null;
  tahan.belokAnalog = joyState.x;
}
function nilaiBelok(){
  const d = (tahan.kanan?1:0) - (tahan.kiri?1:0);
  return d !== 0 ? d : (tahan.aktifAnalog ? tahan.belokAnalog : 0);
}
function resetJoystick(){
  joyState.id = null; joyState.x = 0; joyState.y = 0; joyState.rem = false;
  if ($("joyKnob")) $("joyKnob").style.transform = "";
  if ($("joyBase")) $("joyBase").classList.remove("remAktif");
  sinkronTahan();
}
function terapkanLayoutKontrolHP(){
  const el = $("aksiHP"); if (!el) return;
  el.classList.remove("mode-zona", "mode-joystick", "mode-panah", "kidal");
  el.classList.add("mode-" + kontrolHP);
  if (kontrolKidal && kontrolHP !== "zona") el.classList.add("kidal");
}
terapkanLayoutKontrolHP();

const zonaSentuh = x => { const rx = x / Math.max(1, innerWidth); return rx < 0.33 ? "kiri" : rx > 0.67 ? "kanan" : "rem"; };
function hitungJari(){
  const s = [...jari.values()];
  kunciSentuh.kiri = s.includes("kiri");
  kunciSentuh.kanan = s.includes("kanan");
  kunciSentuh.rem = s.includes("rem");
  sinkronTahan();
}
// Mode Zona Layar: Kiri (0-33%) = belok kiri, Tengah (33-67%) = REM, Kanan (67-100%) = belok kanan!
$("game").addEventListener("pointerdown", e => {
  if (kontrolHP !== "zona" || !S.jalan || S.jeda) return;
  jari.set(e.pointerId, zonaSentuh(e.clientX));
  hitungJari();
});
// Jari boleh digeser antar zona tanpa diangkat (jeda 3% di batas supaya tidak bolak-balik)
addEventListener("pointermove", e => {
  if (kontrolHP !== "zona") return;
  const lama = jari.get(e.pointerId); if (!lama) return;
  const m = innerWidth * .03, z = zonaSentuh(e.clientX);
  if (z !== lama && zonaSentuh(e.clientX - m) === z && zonaSentuh(e.clientX + m) === z){ jari.set(e.pointerId, z); hitungJari(); }
});
["pointerup","pointercancel"].forEach(n => addEventListener(n, e => { if (jari.delete(e.pointerId)) hitungJari(); }));

// Mode Joystick / Analog Virtual
const _joyBase = $("joyBase"), _joyKnob = $("joyKnob");
function updateJoystick(clientX, clientY){
  if (!_joyBase) return;
  const r = _joyBase.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const maxR = Math.max(24, r.width * 0.36);
  const dx = clientX - cx, dy = clientY - cy;
  const dist = Math.hypot(dx, dy);
  const s = dist > maxR ? maxR / dist : 1;
  if (_joyKnob) _joyKnob.style.transform = `translate(${(dx * s).toFixed(1)}px, ${(dy * s).toFixed(1)}px)`;
  const nx = Math.max(-1, Math.min(1, dx / maxR));
  const ny = Math.max(-1, Math.min(1, dy / maxR));
  const dead = 0.12;
  joyState.x = Math.abs(nx) < dead ? 0 : Math.sign(nx) * ((Math.abs(nx) - dead) / (1 - dead));
  joyState.y = ny;
  joyState.rem = ny > 0.42;
  _joyBase.classList.toggle("remAktif", joyState.rem);
  sinkronTahan();
}
if (_joyBase){
  _joyBase.addEventListener("pointerdown", e => {
    if (kontrolHP !== "joystick" || !S.jalan || S.jeda) return;
    e.preventDefault();
    joyState.id = e.pointerId;
    try { _joyBase.setPointerCapture(e.pointerId); } catch(_){}
    updateJoystick(e.clientX, e.clientY);
  });
  _joyBase.addEventListener("pointermove", e => {
    if (joyState.id !== e.pointerId) return;
    e.preventDefault();
    updateJoystick(e.clientX, e.clientY);
  });
  ["pointerup","pointercancel","lostpointercapture"].forEach(n => _joyBase.addEventListener(n, e => {
    if (joyState.id === e.pointerId) resetJoystick();
  }));
}

// Helper tombol sentuh tahan (Panah Kiri/Kanan, Rem, Boost, Stand)
function ikatTombolTahan(id, kunci){
  const el = $(id); if (!el) return;
  el.addEventListener("pointerdown", e => {
    if (!S.jalan || S.jeda) return;
    e.preventDefault();
    try { el.setPointerCapture(e.pointerId); } catch(_){}
    kunciSentuh[kunci] = true;
    el.classList.add("aktif");
    sinkronTahan();
  });
  ["pointerup","pointercancel","lostpointercapture"].forEach(n => el.addEventListener(n, () => {
    kunciSentuh[kunci] = false;
    el.classList.remove("aktif");
    sinkronTahan();
  }));
}
ikatTombolTahan("btnKiri", "kiri");
ikatTombolTahan("btnKanan", "kanan");
ikatTombolTahan("remBtn", "rem");
ikatTombolTahan("bst", "boost");
ikatTombolTahan("whl", "wheelie");
if ($("tin")) $("tin").addEventListener("pointerdown", e => { e.preventDefault(); klakson(); });
if ($("gbr")) $("gbr").addEventListener("pointerdown", e => { e.preventDefault(); geberKnalpot(); });

// Preset Keyboard PC
const PETA_PC = {
  standar: {
    hold: { ArrowLeft:"kiri", KeyA:"kiri", ArrowRight:"kanan", KeyD:"kanan", ArrowDown:"rem", KeyS:"rem", ArrowUp:"boost", KeyW:"boost", ShiftLeft:"wheelie", ShiftRight:"wheelie" },
    tap:  { Space:"klakson", KeyG:"geber", KeyC:"kamera" }
  },
  arcade: {
    hold: { KeyA:"kiri", ArrowLeft:"kiri", KeyD:"kanan", ArrowRight:"kanan", KeyS:"rem", ArrowDown:"rem", KeyW:"boost", ArrowUp:"boost", KeyL:"wheelie", ShiftLeft:"wheelie", ShiftRight:"wheelie" },
    tap:  { KeyJ:"klakson", Space:"klakson", KeyK:"geber", KeyG:"geber", KeyC:"kamera" }
  },
  satutangan: {
    hold: { KeyA:"kiri", ArrowLeft:"kiri", KeyD:"kanan", ArrowRight:"kanan", KeyS:"rem", ArrowDown:"rem", KeyW:"boost", ArrowUp:"boost", KeyQ:"wheelie", ShiftLeft:"wheelie", ShiftRight:"wheelie" },
    tap:  { Space:"klakson", ControlRight:"klakson", KeyM:"klakson", KeyE:"geber", Slash:"geber", Period:"geber", KeyG:"geber", KeyC:"kamera" }
  }
};
addEventListener("keydown", e => {
  if (S && S.jalan && (e.code === "Escape" || e.code === "KeyP")){
    const mSet = $("modalSetting");
    if (mSet && !mSet.classList.contains("sembunyi")){
      if (e.code === "Escape" && !e.repeat && typeof tutupModal === "function"){ e.preventDefault(); tutupModal(); }
      return;
    }
    e.preventDefault();
    if (!e.repeat && typeof toggleJeda === "function") toggleJeda();
    return;
  }
  if (!S.jalan || S.jeda) return;
  const peta = PETA_PC[kontrolPC] || PETA_PC.standar;
  const aksiHold = peta.hold[e.code];
  if (aksiHold){ kunciKey[aksiHold] = true; sinkronTahan(); e.preventDefault(); }
  const aksiTap = peta.tap[e.code];
  if (aksiTap){
    e.preventDefault();
    if (!e.repeat){
      if (aksiTap === "klakson") klakson();
      else if (aksiTap === "geber") geberKnalpot();
      else if (aksiTap === "kamera" && typeof toggleKamera === "function") toggleKamera();
    }
  }
});
addEventListener("keyup", e => {
  const peta = PETA_PC[kontrolPC] || PETA_PC.standar;
  const aksiHold = peta.hold[e.code];
  if (aksiHold){ kunciKey[aksiHold] = false; sinkronTahan(); }
});
function lepasSemua(){
  jari.clear();
  ["kiri","kanan","rem","boost","wheelie"].forEach(k => { kunciKey[k] = false; kunciSentuh[k] = false; });
  ["btnKiri","btnKanan","remBtn","bst","whl"].forEach(id => { if ($(id)) $(id).classList.remove("aktif"); });
  resetJoystick();
}
addEventListener("blur", lepasSemua);

let waktuGeberLalu = 0;
function geberKnalpot(){
  if (!S.jalan) return;
  const kini = performance.now();
  if (kini - waktuGeberLalu < 520) return;
  waktuGeberLalu = kini;
  const mp = motorAktif();
  if (typeof SUARA !== "undefined") SUARA.geber(mp.id);
  if (mp.lari) pesan("Pemanasan dulu, Rek! Hap hap hap!");
  else if (mp.gowes) pesan("Kring-kring!! Gowes terus!");
  else if (mp.celeng) pesan("NGROOOK!! Celenge ngamuk, Rek!");
  else if (mp.listrik) pesan("TIIT-TIIT! Gak onok knalpote, Rek!");
  else pesan("BREEEM!! Blayer tipis, Rek!");
}

function klakson(){
  if (!S.jalan || S.klakson > 0) return;
  S.klakson = 2.6;
  const mp = motorAktif();
  if (klaksonAktif && klaksonAktif !== "bawaan" && typeof SUARA !== "undefined" && SUARA.klaksonPilihan){
    SUARA.klaksonPilihan(klaksonAktif, mp);
    const infoK = (typeof KLAKSON_LIST !== "undefined" && KLAKSON_LIST.find(x => x.id === klaksonAktif)) || null;
    if (infoK && infoK.pesan) pesan(infoK.pesan);
  } else if (mp.lari){
    if (typeof SUARA !== "undefined" && SUARA.peluit) SUARA.peluit();
    pesan("PRIIIT! Misi, Rek, orang lari!");
  } else if (mp.celeng){
    if (typeof SUARA !== "undefined" && SUARA.suaraBabi) SUARA.suaraBabi(0.48, 1.0);
    pesan("NGROK!! OINK!! Awas CB Celeng ngamuk, Rek!");
  } else if (mp.listrik){
    if (typeof SUARA !== "undefined" && SUARA.klaksonSelis) SUARA.klaksonSelis();
    pesan("TIIT-TIIT! Misi, Bu, sepeda listrik lewat!");
  } else if (mp.gowes){
    if (typeof SUARA !== "undefined" && SUARA.belSepeda) SUARA.belSepeda();
    else bunyi(1900,.14,"sine",.08);
  } else {
    if (typeof SUARA !== "undefined" && SUARA.tin) SUARA.tin();
    else { bunyi(440,.25); bunyi(554,.25); }
  }
  if (typeof TEROP !== "undefined"){
    for (const tp of TEROP){
      if (!tp.sapa && Math.abs(tp.m - S.m) < 22){
        tp.sapa = true; S.bonusKhas += 30; S.mood = Math.min(100, S.mood + 5);
        pesan("Selamat mantenan, Rek! Numpang lewat! +30"); warga("U07", 1.5, { x:tp.sisi*3 });
      }
    }
  }
  if (typeof PAK_OGAH !== "undefined"){
    for (const po of PAK_OGAH){
      if (!po.sapa && Math.abs(po.m - S.m) < 24){
        po.sapa = true; S.bonusKhas += 15; S.mood = Math.min(100, S.mood + 4);
        pesan("Pak Ogah: Terus Mas, losss! +15");
      }
    }
  }
  let kenaBus = false;
  S.kendaraan.forEach(k => {
    const d = k.m - S.m;
    if (k.jenis === "bus" && d > 0 && d < 36) kenaBus = true;
    if (d > 0 && d < 28 && !BESAR[k.jenis] && k.jenis !== "ontel" && !k.lawanArah && Math.abs(k.x - S.x) < (k.w + lebarPemain())/2 + .4){
      const arah = k.x >= S.x ? 1 : -1;
      let tujuan = k.x + arah*1.6;
      if (Math.abs(tujuan) > 4 - k.w/2) tujuan = k.x - arah*1.6;
      k.tx = tujuan;
    }
  });
  if (kenaBus){
    if (typeof SUARA !== "undefined" && SUARA.telolet) SUARA.telolet();
    S.mood = Math.min(100, S.mood + 3);
    pesan("Bocah-bocah: Om, telolet Om! +3 Mood");
  }
}

// ---------- logika ----------
// pemain menempati m-.95 .. m+.95; kendaraan menempati m-.1 (bumper) .. m+panjang
function pisahkan(k, mPemainLama, mKendLama, baru){
  const dariBelakang = mPemainLama + 1.05 <= mKendLama + .25;     // pemain menyundul ekor kendaraan
  const disundul = mKendLama + k.p <= mPemainLama - .7;           // kendaraan menyundul dari belakang
  if (disundul){ k.m = S.m - .95 - k.p; k.v = Math.max(0, S.v); return; }
  if (!dariBelakang){                                              // senggolan samping
    const arah = S.x >= k.x ? 1 : -1, x = k.x + arah*((k.w + lebarPemain())/2 + .01);
    if (Math.abs(x) <= batasX()){ S.x = x; if (baru){ S.pantul = arah*3; S.v = Math.min(S.v, 8); } return; }
  }
  S.m = k.m - 1.05;                                                // tertahan di belakang bumper
  S.v = baru ? -2.5 : Math.min(S.v, k.v);
}
let _simpanSesiT = 0;
function simpanSesi(){
  if (!S || !S.jalan || S.parkir || S.kecebur || modeEndless || S.m < 25 || S.m > L.jarak - 25) return;
  try {
    tulis("gts.sesi", JSON.stringify({
      level, m: Math.round(S.m), x: +S.x.toFixed(2), waktu: Math.ceil(S.waktu),
      mood: Math.round(S.mood), outfit: Math.round(S.outfit), boost: Math.round(S.boost),
      nyelip: S.nyelip, poinNyelip: S.poinNyelip, komboMaks: S.komboMaks, wheeliePoin: S.wheeliePoin, bonusKhas: S.bonusKhas || 0,
      elevGain: Math.round(S.elevGain || 0), t: Math.round(S.t || 0),
      cuaca: cuacaAktif, motor: motorAktif().id, diff: diffPilihan
    }));
  } catch(e){}
}
function hapusSesi(){ try { localStorage.removeItem("gts.sesi"); } catch(e){} }
function bacaSesi(){
  try {
    const d = JSON.parse(baca("gts.sesi", "") || "null");
    if (!d || typeof d.m !== "number" || !LEVEL[d.level] || d.m < 25 || d.m >= LEVEL[d.level].jarak - 20) return null;
    return d;
  } catch(e){ return null; }
}
function bacaBintang(){
  try { return JSON.parse(baca("gts.bintang", "{}") || "{}") || {}; } catch(e){ return {}; }
}
function simpanBintang(lv, b){
  const all = bacaBintang();
  if ((all[lv] || 0) < b){ all[lv] = b; tulis("gts.bintang", JSON.stringify(all)); }
}
function eksporSave(){
  const data = {};
  for (let i = 0; i < localStorage.length; i++){
    const k = localStorage.key(i);
    if (k && k.startsWith("gts.")) data[k] = localStorage.getItem(k);
  }
  return btoa(unescape(encodeURIComponent(JSON.stringify(data))));
}
function imporSave(kode){
  const obj = JSON.parse(decodeURIComponent(escape(atob(kode.trim()))));
  if (!obj || typeof obj !== "object") throw new Error("Format tidak valid");
  Object.entries(obj).forEach(([k, v]) => { if (k.startsWith("gts.")) localStorage.setItem(k, String(v)); });
  location.reload();
}

// Menunggu lampu merah (termasuk antre di belakang mobil) atau palang kereta: hitungan kombo berhenti
function sedangMenunggu(){
  if (KERETA.some(ka => ka.aktif && ka.m > S.m)) return true;
  return S.v < 3 && LAMPU.some(l => { const g = l.m - 2.6 - S.m; return g > 0 && g < 25 && statusLampu(S.t, l.geser).nama !== "hijau"; });
}
// Perjalanan Endless berakhir (kalah, diulang, atau keluar lewat menu): catat jarak & poin sekali saja
function tutupEndless(){
  if (!modeEndless || !S || S.endlessTutup || S.t <= 0) return null;
  S.endlessTutup = true;
  const jarak = totalJarakEndless + Math.max(0, Math.round(S.m)), poin = Math.round((poinEndless + poinAksi(S)) * diffAktif().poin);
  tulis("gts.poin", (+baca("gts.poin", 0) || 0) + poin);
  const rekorBaru = catatRekorEndless(diffPilihan, jarak);
  if (typeof window !== "undefined" && window.AKUN) window.AKUN.sinkronSekarang(true);
  return { jarak, poin, rekorBaru, kombo:S.komboMaks };
}

function maju(dt){
  S.t += dt; S.pesanSisa -= dt; if (S.teriakSisa > 0) S.teriakSisa -= dt; sahutWarga(dt);
  _simpanSesiT += dt;
  if (_simpanSesiT >= 2.5){ _simpanSesiT = 0; simpanSesi(); }
  // Sekuens sinematik DITANGKAP POLISI PJR saat kehabisan jarak/mood di dalam Tol Juanda!
  if (S.ditangkap){
    S.ditangkapT += dt;
    S.v = Math.max(0, S.v - 34 * dt);
    S.m += S.v * dt;
    if (S.ditangkapT >= 2.9){
      const ket = !L.tol ? "KETANGKAP POLISI!\n" + (SEBAB_POLISI[S.polisiSebab] || SEBAB_POLISI.nabrak)[1] : motorAktif().lari
        ? "KETANGKAP PJR TOL JUANDA!\n\"Cok, lari mlebu jalan tol... khusus roda 4 mas!\""
        : "KETANGKAP PJR TOL JUANDA!\n\"Cok, jalan tol khusus roda 4 mas... motoran kok nekat bablas!\"";
      selesai(false, ket, "kecekel");
    }
    return;
  }
  // Sekuens lucu mogok kecebur banjir dalam / nyungsep gunung salju -> langsung gagal setelah animasi 1.9 detik!
  if (S.kecebur){
    S.keceburT += dt;
    S.v = Math.max(0, S.v - 28 * dt);
    S.m += S.v * dt;
    S.ciprat = S.keceburT < 1.1 ? 1.6 : 0;
    if (S.keceburT >= 1.9){
      const alasan = S.kecebur === "banjir"
        ? (motorAktif().lari ? "BYUR! Kelelep" : "BYUR! Motor mogok kecebur") + " banjir dalam!\n\"Cok cok banjir teross...\""
          : (motorAktif().lari ? "BRUK! Nyungsep" : "BRUK! Motor mogok nyungsep") + " gunung salju!\n\"Loh cok kok mudun salju??!\"";
      selesai(false, alasan);
    }
    return;
  }
  // Dialog kaget lucu khas Sidoarjo saat salju turun!
  if (cuacaAktif === "salju" && !S.saljuSapa && S.t > 1.1){
    S.saljuSapa = true;
    pesan("Loh cok kok mudun salju??!");
  }
  // Perubahan cuaca acak otomatis tiap 800 m (dari pool cuaca yang sudah terbuka di stage ini!)
  const blokSekarang = Math.floor(S.m / 800);
  if (blokSekarang > S.blokCuaca && L.cuacaPool && L.cuacaPool.length > 1){
    S.blokCuaca = blokSekarang;
    const opsi = L.cuacaPool.filter(c => c !== cuacaAktif);
    const baruC = opsi[Math.random() * opsi.length | 0] || L.cuacaPool[0];
    if (typeof terapkanCuacaDinamis === "function") terapkanCuacaDinamis(baruC, S.m + 45);
    const sapaC = {
      terang:  "Wis terang maneh, Rek! Gas!",
      gerimis: "Waduh mulai gerimis tipis-tipis...",
      hujan:   "Hujan deres! Cok siap-siap banjir!",
      salju:   "Loh cok kok ujug-ujug mudun salju??!"
    };
    pesan(sapaC[baruC] || "Cuaca berubah!");
  }
  // Sekuens parkir otomatis di halaman coffeeshop samping jalan saat finish!
  if (S.parkir){
    S.parkirT += dt;
    const targetM = L.jarak + 3.5;
    const sisaM = Math.max(0, targetM - S.m);
    const targetV = sisaM > 1.2 ? Math.min(8.5, sisaM * 0.72) : 0;
    S.v += (targetV - S.v) * Math.min(1, dt * 4.5);
    S.m += S.v * dt;
    // Belok halus ke kiri masuk halaman parkir conblock coffeeshop (x = -5.4)
    S.x += (-5.4 - S.x) * Math.min(1, dt * 2.4);
    if (S.parkirT >= 2.6 && S.v < 0.4){ S.v = 0; selesai(true, ""); }
    return;
  }
  S.waktu -= dt; S.kebal -= dt; S.klakson -= dt; majuKombo(S, dt, S.kombo > 0 && sedangMenunggu());
  const mp = motorAktif(), df = diffAktif();
  const dalamBanjirNow = typeof BANJIR !== "undefined" && BANJIR.some(b => S.m >= b.dari && S.m <= b.sampai);
  // BOOST (tahan Panah Atas ↑ / W atau tombol BOOST di HP): +38% top speed & akselerasi ekstra!
  // Tidak terisi sendiri: dapatnya dari nyelip (+25), es teh (+20), dan standing (+5)
  const mauBoost = tahan.boost && !tahan.rem && !dalamBanjirNow && S.boost > (S.boosting ? 1 : 8);
  if (mauBoost){
    S.boosting = true;
    S.boost = Math.max(0, S.boost - 26 * dt);
  } else {
    S.boosting = false;
  }
  const topEfektif = S.boosting ? mp.topSpeed * 1.38 : mp.topSpeed;
  const akselEfektif = S.boosting ? mp.aksel * 2.3 : mp.aksel;
  const target = tahan.rem ? 0 : Math.max(8, Math.min(topEfektif + 2.5, topEfektif - miring(S.m) * mp.tanjak));
  S.v += Math.max(-mp.rem * dt, Math.min(akselEfektif * dt, target - S.v));
  const sebelum = S.m;
  S.m += S.v * dt;
  // Hitung Elevation Gain (untuk mode Strava saat gowes!)
  const elevNow = tinggi(S.m);
  if (elevNow > S.mElevLalu) S.elevGain += (elevNow - S.mElevLalu);
  S.mElevLalu = elevNow;

  // Freestyle WHEELIE / STANDING (tahan Shift atau tombol WHEELIE saat > 22 km/j!)
  const bisaWheelie = tahan.wheelie && !tahan.rem && !dalamBanjirNow && S.v > 6.2;
  const maxW = (mp.id === "drag" || mp.id === "rxking") ? 1.15 : (mp.gowes || mp.lari) ? 1.0 : 0.85;
  S.wheelie += ((bisaWheelie ? maxW : 0) - S.wheelie) * Math.min(1, dt * (bisaWheelie ? 5.5 : 8.5));
  if (S.wheelie > 0.35){
    S.wheelieT += dt;
    if (S.wheelieT >= 0.7){
      const pts = Math.round(25 * df.poin);
      S.wheeliePoin += pts; S.wheelieT = 0;
      S.boost = Math.min(100, S.boost + 5);
      S.mood = Math.min(100, S.mood + 1.5);
      pesan(`${mp.lari ? "LOMPAT-LOMPAT" : "STANDING"} REK!! +${pts}`);
    }
  } else S.wheelieT = 0;

  // Celetukan lokal khas Sidoarjo saat melewati landmark ikonik
  if (L.khusus === "stage1" && S.m > 580 && !S.celetuk.alun){ S.celetuk.alun = true; pesan("Wih Alun-Alun! Bau kupang lontong!"); }
  if (L.khusus === "stage1" && S.m > 1300 && !S.celetuk.fly){ S.celetuk.fly = true; (mp.gowes || mp.lari) ? pesan("Segmen Strava: Flyover Buduran!", "piala") : pesan("Nanjak Flyover Buduran, gas!", "jembatan"); }
  if (L.khusus === "stage6" && S.m > 1100 && !S.celetuk.lap){ S.celetuk.lap = true; pesan("Bau belerang Tanggul Lapindo, Rek!"); }
  if (L.khusus === "tolJuanda" && S.m > 630 && !S.celetuk.tolLayang){ S.celetuk.tolLayang = true; pesan("Naik Tol Layang Tambak Sumur! Gas pol!", "jembatan"); }
  if (L.khusus === "tolJuanda" && S.m > 1190 && !S.celetuk.tolTurun){ S.celetuk.tolTurun = true; pesan("Turunan Exit Pondok Candra di depan!"); }

  // Mekanik Special Stage Tol Juanda: tabrak palang gardu tol (bablas!) -> dikejar Polisi PJR -> turun tol lepas kejaran!
  if (typeof GARDU_TOL !== "undefined" && GARDU_TOL.length){
    for (const g of GARDU_TOL){
      if (g.jebol) g.tJebol += dt;
      if (!g.jebol && sebelum < g.m + 0.6 && S.m >= g.m - 1.0){
        g.jebol = true; g.tJebol = 0;
        S.kebal = Math.max(S.kebal, 1.25);
        if (typeof pemicuSparkle === "function") pemicuSparkle(S.x + belokJalan(g.m), tinggi(g.m) + 1.1, -g.m, 0xffd23f);
        if (typeof SUARA !== "undefined" && SUARA.tabrakPalang) SUARA.tabrakPalang();
        if (g.jenis === "masuk"){
          S.kejarPolisi = true; S.jarakPolisi = 76; S.teriakT = 4.8;
          S.teriakPolisi = "WOY PALANG TOL DITABRAK! MAS BERHENTI MAS!!"; S.teriakSisa = 3.0;
          setTimeout(() => { if (S.kejarPolisi) UCAPAN.teks("WOY PALANG TOL DITABRAK! MAS BERHENTI MAS!!"); }, 1100);
          pesan("BRAK!! BABLAS GARDU TOL JUANDA!!", "waspada");
          if (typeof SUARA !== "undefined" && SUARA.megafon) SUARA.megafon();
        } else {
          S.kejarPolisi = false;
          S.teriakPolisi = ""; S.teriakSisa = 0;
          S.bonusKhas += 150; S.mood = Math.min(100, S.mood + 15);
          if (typeof SUARA !== "undefined" && SUARA.stopSirine) SUARA.stopSirine();
          pesan("FUHH!! LOLOS TEKO PJR, REK! LANGSUNG NGOPI!", "kopi");
        }
      }
    }
  }
  if (!L.tol && majuPolisi(dt, sebelum)) return;
  if (L.tol && S.kejarPolisi){
    // Kecepatan pengejaran PJR diskalakan adil terhadap topSpeed kendaraan pemain agar menantang tapi bisa lolos pakai gas + boost!
    const vPJR = Math.max(8.8, mp.topSpeed * 0.84) * (df.id === "darjo" ? 1.07 : df.id === "cupu" ? 0.90 : 1.0);
    const dJarak = (S.v - vPJR) * 2.5 * dt + (S.boosting ? 7.2 * dt : 0);
    S.jarakPolisi = Math.max(0, Math.min(100, S.jarakPolisi + dJarak));
    S.teriakT -= dt;
    if (S.teriakT <= 0){
      S.teriakPolisi = TERIAKAN_PJR[S.teriakIdx % TERIAKAN_PJR.length];
      S.teriakIdx++; UCAPAN.teks(S.teriakPolisi);
      S.teriakSisa = 2.7;
      S.teriakT = (S.jarakPolisi < 38 ? 3.1 : 4.4) + Math.random() * 1.1;
      if (typeof SUARA !== "undefined" && SUARA.megafon) SUARA.megafon();
    }
    if (S.jarakPolisi <= 0 || S.mood <= 0){
      S.ditangkap = true; S.boosting = false; S.ditangkapT = 0; S.kejarPolisi = false; lepasSemua();
      S.teriakPolisi = "BERHENTI!! TURUN MAS, KENA TILANG PJR!!"; S.teriakSisa = 3.0; UCAPAN.teks(S.teriakPolisi);
      pesan("KETANGKAP PJR TOL JUANDA!!", "waspada");
      if (typeof SUARA !== "undefined"){
        if (SUARA.stopSirine) SUARA.stopSirine();
        if (SUARA.ditangkapPolisi) SUARA.ditangkapPolisi();
      }
      return;
    }
  }

  // Spawn PAJERO / FORTUNER UGAL menyalip kencang dari belakang dengan peringatan spion (tunda saat sedang dikejar PJR di tol!)
  if (S.m > S.ugalBerikut && S.m < L.jarak - 90 && !S.ugalPeringatan && !S.kejarPolisi && !S.ditangkap && !L.tol){
    const lxUgal = acak([-2.5, 0, 2.5]);
    const jenisUgal = (typeof BENTUK !== "undefined" && BENTUK.ugal && BENTUK.ugal.buat) ? "ugal" : "mobil";
    const bU = BENTUK[jenisUgal] || BENTUK.mobil;
    const objU = bU.buat();
    // Lampu strobo merah-biru di grille/atap mobil ugal!
    const stM = bola(objU, M.stroboMerah, -0.45, 1.45, -1.6, 0.14); stM.userData.strobo = 1;
    const stB = bola(objU, M.stroboBiru,  0.45, 1.45, -1.6, 0.14); stB.userData.strobo = 2;
    scene.add(objU);
    const vUgal = Math.max(S.v + 11.5, 27);
    const kUgal = { jenis:"ugal", obj:objU, m:S.m - 48, x:lxUgal, tx:lxUgal, w:2.1, p:4.75, v:vUgal, laju:vUgal, henti:0, lewat:false, ugal:true, namaUgal:Math.random() < .5 ? "PAJERO UGAL" : "FORTUNER UGAL" };
    S.kendaraan.push(kUgal);
    S.ugalPeringatan = { k:kUgal, lajur: lxUgal < -1 ? "KIRI" : lxUgal > 1 ? "KANAN" : "TENGAH", nama:kUgal.namaUgal };
    if (typeof SUARA !== "undefined" && SUARA.totWuk) SUARA.totWuk();
    S.ugalBerikut = S.m + (df.id === "darjo" ? 190 : df.id === "umume" ? 290 : 420) + Math.random() * 110;
  }
  if (S.ugalPeringatan){
    const ku = S.ugalPeringatan.k;
    if (!S.kendaraan.includes(ku) || ku.m > S.m + 10){
      if (ku.m > S.m + 10 && !ku.lewat){ ku.lewat = true; S.mood = Math.min(100, S.mood + 3); pesan(`Wuzzz! ${ku.namaUgal} lewat! +3 Mood`); }
      S.ugalPeringatan = null;
    }
  }
  for (const l of LAMPU){
    const garis = l.m - 2.6;
    const st = statusLampu(S.t, l.geser);
    if (sebelum < garis && S.m >= garis && st.nama === "merah" && !S.kejarPolisi){   // buron boleh nerobos
      const h = langgarPolisi("lampu");
      if (h === "lama") S.mood -= Math.round(15 * df.dmg);
      if (h !== "tegur") pesan("Nerobos lampu merah!");
      bunyi(120,.4,"sawtooth",.15);
    }
    // Bonus tertib berhenti di garis lampu merah hingga hijau!
    if (!l.tertib && S.m < garis && (garis - S.m) < 9 && S.v < 1.2 && st.nama === "merah") l.menunggu = true;
    if (l.menunggu && !l.tertib && st.nama === "hijau"){ l.tertib = true; S.mood = Math.min(100, S.mood + 5); pesan("Tertib lampu merah! +5 Mood"); bunyi(780,.14,"sine",.08); }
  }
  const belok = nilaiBelok();
  // Dorongan sentrifugal halus saat melewati tikungan peta Sidoarjo agar serasa nyata
  const kurva = typeof sudutJalan === "function" ? (sudutJalan(S.m + 4) - sudutJalan(S.m - 4)) : 0;
  S.x = Math.max(-batasX(), Math.min(batasX(), S.x + (belok * mp.handling * Math.min(1, .25 + S.v/10) - kurva * S.v * .18 + S.pantul) * dt));
  S.pantul *= Math.exp(-7*dt);                                   // sisa pentalan dari senggolan

  for (const k of S.kendaraan){
    if (k.ugal){
      // Pajero / Fortuner ugal melesat dari belakang, zig-zag selap-selip menghindari NPC lain & terop tanpa menembus!
      const mLama = k.m;
      let lajuUgal = k.laju;
      // Cek apakah ada kendaraan lain atau terop hajatan di depan lajur mobil ugal
      const terhalangDi = (xCek) => {
        if (typeof TEROP !== "undefined" && TEROP.some(tp => tp.m - k.m > -6 && tp.m - k.m < 24 && Math.abs(xCek - (tp.sisi < 0 ? -1.4 : 1.4)) < 2.8)) return true;
        return S.kendaraan.some(o => o !== k && o.m > k.m - 2.5 && o.m - k.m < k.p + 18 && Math.abs(o.x - xCek) < (o.w + k.w) / 2 + 0.55);
      };
      // Adil ke pemain: begitu tinggal ±1,8 detik dari pemain, mobil ugal tidak boleh lagi pindah ke (atau memotong) lajur pemain
      const jarakP = S.m - k.m;
      const dekatP = jarakP > -12 && jarakP < k.p + 6 + Math.max(0, k.laju - S.v) * 1.8;
      const lebih = (lebarPemain() - .8)/2;                      // Viar lebih lebar: jarak amannya ikut melebar
      const potongP = lx => dekatP && S.x > Math.min(k.x, lx) - 1.8 - lebih && S.x < Math.max(k.x, lx) + 1.8 + lebih;
      // Pemain yang berhenti (lampu merah / palang KA) atau yang sudah pernah kena tidak ditarget lagi: cari lajur lain
      const segan = (k.kenaPemain || S.v < 3) && jarakP > 0;
      if (terhalangDi(k.tx) || (segan && Math.abs(k.tx - S.x) < 1.6 + lebih)){
        const kandidat = LAJUR.filter(lx => !terhalangDi(lx) && (segan ? Math.abs(lx - S.x) > 1.6 + lebih : !potongP(lx)));
        if (kandidat.length){
          k.tx = kandidat.sort((a, b) => Math.abs(a - k.x) - Math.abs(b - k.x))[0];
        }
      }
      // Kalau jarak sangat dekat di depan masih ada NPC di lajur yang sama -> rem dulu supaya TIDAK PERNAH tembus!
      for (const o of S.kendaraan){
        if (o !== k && o.m > k.m && o.m - k.m < k.p + 3.2 && Math.abs(o.x - k.x) < (o.w + k.w) / 2 + 0.25){
          lajuUgal = Math.min(lajuUgal, Math.max(0, o.v));
        }
      }
      if (typeof KERETA !== "undefined"){
        for (const ka of KERETA){
          const jKA = (ka.m - 4.2) - (k.m + k.p);
          if (ka.aktif && jKA >= -1 && jKA < 6) lajuUgal = 0;
        }
      }
      // Tepat di belakang pemain yang tidak boleh ditarget: ikut mengerem, bukan menyeruduk
      const ekorP = (S.m - .95) - (k.m + k.p);
      if (segan && ekorP > -.3 && ekorP < 12 && Math.abs(k.x - S.x) < (k.w + lebarPemain())/2 + .1) lajuUgal = Math.min(lajuUgal, Math.max(0, S.v) + Math.max(0, ekorP - 1.2) * 2);
      k.v = lajuUgal;
      k.m += lajuUgal * dt;
      k.x += Math.max(-8.5 * dt, Math.min(8.5 * dt, k.tx - k.x));
      // Klakson strobo hanya 1x saat baru muncul di belakang; begitu mobil ugal sudah masuk pandangan (dU >= -8), langsung diam!
      const dU = k.m - S.m;
      if (dU >= -8 && !k.klaksonDiam){
        k.klaksonDiam = true;
        if (typeof SUARA !== "undefined" && SUARA.stopTotWuk) SUARA.stopTotWuk();
      }
      if (S.ugalPeringatan && S.ugalPeringatan.k === k){
        S.ugalPeringatan.lajur = k.tx < -1 ? "KIRI" : k.tx > 1 ? "KANAN" : "TENGAH";
      }
      const d = k.m - S.m, sela = Math.abs(k.x - S.x) - (k.w + lebarPemain())/2;
      if (sela < 0 && d < 1.05 && d + k.p > -.95){
        const baru = S.kebal <= 0 && !k.kenaPemain;                // satu mobil ugal hanya bisa melukai sekali
        if (baru){ hangusKombo(S); k.kenaPemain = true; S.mood -= Math.round(28 * df.dmg); S.kebal = 1.6; k.lewat = true; S.wheelie = 0; pesan("Aduh! Kesenggol mobil ugal!"); bunyi(85,.38,"sawtooth",.16); }
        pisahkan(k, sebelum, mLama, baru);
      }
      continue;
    }
    if (k.lawanArah){
      // Motor lawan arah melaju dari depan sambil mengelak dari NPC lain agar tidak menembus!
      const dL = k.m - S.m;
      if (!k.sapaLawan && dL > 12 && dL < 58){ k.sapaLawan = true; pesan("Woi!! Motor lawan arah!"); bunyi(520,.14,"square",.09); }
      const mLama = k.m;
      const terhalangLawan = (xCek) => S.kendaraan.some(o => o !== k && o.m < k.m + 2 && k.m - o.m < (o.p || 4) + 14 && Math.abs(o.x - xCek) < (o.w + k.w) / 2 + 0.45);
      if (terhalangLawan(k.tx)){
        const bebas = LAJUR.filter(lx => !terhalangLawan(lx));
        if (bebas.length) k.tx = bebas.sort((a, b) => Math.abs(a - k.x) - Math.abs(b - k.x))[0];
      }
      k.m += k.laju * dt;
      k.x += Math.max(-6.5 * dt, Math.min(6.5 * dt, k.tx - k.x));
      const d = k.m - S.m, sela = Math.abs(k.x - S.x) - (k.w + lebarPemain())/2;
      if (sela < 0 && d < 1.05 && d + k.p > -.95){
        const baru = S.kebal <= 0;
        if (baru){ hangusKombo(S); S.mood -= Math.round(28 * df.dmg); S.kebal = 1.6; k.lewat = true; if (S.kejarPolisi && !L.tol) S.jarakPolisi -= POLISI.NABRAK; pesan("Aduh! Ketabrak lawan arah!"); bunyi(85,.38,"sawtooth",.16); }
        pisahkan(k, sebelum, mLama, baru);
      }
      continue;
    }
    // Emak-emak sein kiri belok kanan mendadak saat pemain mendekat!
    if (k.emak && !k.emakBelok && (k.m - S.m) > 4 && (k.m - S.m) < 26){
      k.emakBelok = true;
      k.tx = Math.min(3.1, k.x + 2.5);
      pesan("Awas! Sein kiri belok kanan!");
      bunyi(620,.11,"triangle",.07);
    }
    let laju = k.laju;                                   // beda-beda, supaya antrean lampu merah tidak jadi tembok
    if (k.henti > 0){ k.henti -= dt; laju = 0; }
    else if (k.jenis === "angkot" && Math.random() < dt * df.angkot && k.m - S.m > 25){ k.henti = 2; if (k.m - S.m < 60) warga("U05", 0, k); }
    // NPC otomatis pindah ke lajur terbuka saat mendekati Terop Hajatan (tidak menembus tenda!)
    if (typeof TEROP !== "undefined" && k.jenis !== "ontel" && k.jenis !== "bakso"){
      const tpDekat = TEROP.find(tp => tp.m - k.m > -6 && tp.m - k.m < 28);
      if (tpDekat){
        const xAman = tpDekat.sisi < 0 ? 2.65 : -2.65;
        if (Math.abs(k.tx - (tpDekat.sisi < 0 ? -1.4 : 1.4)) < 2.75) k.tx = xAman;
      }
    }
    for (const o of S.kendaraan){
      if (o === k || o.jenis === "ontel" || o.lawanArah) continue;
      if (o.m > k.m && o.m - k.m < k.p + 2.8 && Math.abs(o.x - k.x) < (o.w + k.w) / 2 + 0.15) laju = Math.min(laju, Math.max(0, o.v));
    }
    // beri jarak saat mendahului ontel
    const adaOntel = k.jenis !== "ontel" && k.x < -1.4 && S.kendaraan.some(o => o.jenis === "ontel" && o.m > k.m - 2 && o.m - k.m < k.p + 7);
    if (adaOntel && k.asal === undefined && k.tx < -1.7){ k.asal = k.tx; k.tx = -1.7; }
    else if (!adaOntel && k.asal !== undefined){ k.tx = k.asal; k.asal = undefined; }          // kembali ke lajurnya
    for (const l of LAMPU){
      const jarakGaris = (l.m - 2.6) - (k.m + k.p);
      if (jarakGaris >= 0 && jarakGaris < 1.2 && statusLampu(S.t, l.geser).nama !== "hijau") laju = 0;
    }
    if (typeof KERETA !== "undefined"){
      for (const ka of KERETA){
        const jarakKA = (ka.m - 4.2) - (k.m + k.p);
        if (ka.aktif && jarakKA >= -1 && jarakKA < 5) laju = 0;
      }
    }
    // yang di belakang ikut mengerem, tidak menyeruduk menembus pemain
    const selaEkor = (S.m - .95) - (k.m + k.p);
    if (selaEkor > -.3 && selaEkor < 2.5 && Math.abs(k.x - S.x) < (k.w + lebarPemain())/2) laju = Math.min(laju, Math.max(0, S.v));
    const mLama = k.m;
    k.v = laju; k.m += laju*dt;
    k.x += Math.max(-3*dt, Math.min(3*dt, k.tx - k.x));

    const d = k.m - S.m, sela = Math.abs(k.x - S.x) - (k.w + lebarPemain())/2;
    // Truk "Cumi Darat": terlalu dekat di belakang truk -> asap solar hitam!
    if (k.jenis === "truk" && !k.cumi && d > 0 && d < 8.5 && Math.abs(k.x - S.x) < 1.35){
      k.cumi = true; pesan("Uhuk! Cumi darat, Rek!"); warga("U12", 1.2, k);
    }
    if (k.jenis === "bakso" && !k.sapaBakso && d > 0 && d < 26){
      k.sapaBakso = true;
      if (typeof SUARA !== "undefined" && SUARA.suaraBakso) SUARA.suaraBakso();
      warga("U03", 0, k);
    }
    if (sela < 0 && d < 1.05 && d + k.p > -.95){          // badan bersentuhan: dorong keluar, jangan tembus
      const baru = S.kebal <= 0;
      if (baru){
        const jatuhW = S.wheelie > 0.35; S.wheelie = 0; hangusKombo(S);
        S.kebal = 1.6; k.lewat = true;
        if (S.kejarPolisi) S.jarakPolisi = Math.max(0, S.jarakPolisi - (L.tol ? 18 : POLISI.NABRAK));
        const h = !L.tol && !S.kejarPolisi && catatTabrak(S) ? langgarPolisi("nabrak") : "lama";
        if (h === "lama") S.mood -= Math.round((BESAR[k.jenis] ? 34 : 22) * df.dmg);
        if (h !== "tegur") pesan(jatuhW ? (mp.lari ? "Waduh kesandung pas lompat!" : "Waduh kepeleset standing!") : acak(["Aduh!","Matamu!","Loh loh loh!","Sabar, Rek!"])); bunyi(90,.35,"sawtooth",.15);
        if (k.emak) warga(acak(["U01","U02"]), 1, k); else if (k.jenis === "bakso") warga("U04", 1, k);
      }
      pisahkan(k, sebelum, mLama, baru);
    } else if (!k.lewat && d + k.p < -.9){
      k.lewat = true;
      if (sela >= 0 && sela < .5 && S.v > 7){
        const pamer = S.wheelie > 0.35;
        S.nyelip++; S.mood = Math.min(100, S.mood + (pamer ? 5 : 3));
        S.boost = Math.min(100, S.boost + 25);
        const dapat = tambahKombo(S, sela);
        if (S.kejarPolisi && !L.tol) S.jarakPolisi += POLISI.NYELIP;
        if (pamer) S.wheeliePoin += 40;
        pesan(pamer ? (mp.lari ? "LOMPAT PAMER!! +40" : "PAMER STANDING!! +40") : `${S.komboMepet ? "MEPET!" : "Nyelip mulus!"} +${dapat}`); bunyi(pamer ? 1020 : 880, .14);
        if (k.jenis === "angkot") warga("U06", 1, k); else if (k.jenis === "ontel") warga("U10", 1, k);
      }
    }
  }
  for (const r of S.rintangan){
    if (!r.kena && Math.abs(r.m - S.m) < .9 && Math.abs(r.x - S.x) < r.w/2 + .15){
      r.kena = true;
      if (r.bolong){ S.mood -= Math.round(14 * df.dmg); S.v = Math.min(S.v, 6); pesan("Gronjal!"); bunyi(70,.25,"sawtooth",.14); }
      else if (S.v > 8){ S.outfit = Math.max(0, S.outfit - Math.round(20 * df.dmg)); pesan("Outfit-ku!"); bunyi(200,.3,"triangle",.14); }
    }
  }
  // Efek menerjang ruas BANJIR FULL JALAN (pelan + cipratan kanan-kiri + dialog "Cok cok banjir teross!")
  let kenaBanjir = false;
  for (const b of (typeof BANJIR !== "undefined" ? BANJIR : [])){
    if (S.m >= b.dari && S.m <= b.sampai){
      kenaBanjir = true;
      if (S.v > 8.5) S.v = Math.max(8.2, S.v - 18 * dt);
      S.ciprat = Math.min(1.3, Math.max(0.25, (S.v - 4) / 8));
      if (!b.kena){
        b.kena = true;
        if (S.v > 9.0){ S.outfit = Math.max(0, S.outfit - 12); pesan("Cok cok banjir teross! Cipratan!"); bunyi(180,.28,"triangle",.12); }
        else pesan("Cok cok banjir teross!");
      }
    }
  }
  if (!kenaBanjir) S.ciprat = 0;

  // Obstacle maut cuaca: BANJIR DALAM & GUNUNG SALJU TEBAL
  // Di mode CUPU: hanya melambat & damage ringan; di UMUME & DARJO NYEL: langsung mogok & gagal dengan animasi lucu!
  for (const h of (typeof BAHAYA_CUACA !== "undefined" ? BAHAYA_CUACA : [])){
    if (Math.abs(S.m - h.m) < h.p * 0.45 && Math.abs(S.x - h.x) < h.w * 0.46){
      if (df.id === "cupu"){
        if (!h.kena){
          h.kena = true; S.v = Math.min(S.v, 5.5); S.mood -= 12; S.ciprat = 1.2;
          pesan(h.jenis === "banjir" ? (motorAktif().lari ? "Hampir kelelep!" : "Hampir mogok!") + " Untung mode CUPU!" : "Kesandung salju! Untung mode CUPU!");
          bunyi(160,.25,"triangle",.11);
        }
        continue;
      }
      S.kecebur = h.jenis; S.keceburT = 0; lepasSemua();
      pesan(h.jenis === "banjir" ? (motorAktif().lari ? "BYUR!! Cok cok kelelep!" : "BYUR!! Cok cok mogok kecebur!") : (motorAktif().lari ? "BRUK!! Cok nyungsep salju!" : "BRUK!! Cok mogok nyungsep salju!"));
      if (typeof SUARA !== "undefined" && SUARA.mogok) SUARA.mogok(h.jenis);
      return;
    }
  }
  // Cek Terop Hajatan Manten (tutup 2 lajur, sisakan 1 lajur sempit!)
  if (typeof TEROP !== "undefined"){
    for (const tp of TEROP){
      const d = tp.m - S.m;
      if (!tp.horeg && d > 0 && d < 32){
        tp.horeg = true;
        if (typeof SUARA !== "undefined" && SUARA.suaraHoreg) SUARA.suaraHoreg();
        pesan("Awas terop manten! Minggir ke lajur " + (tp.sisi < 0 ? "KANAN!" : "KIRI!"));
      }
      const xBlok = tp.sisi < 0 ? -1.4 : 1.4;
      if (!tp.kena && Math.abs(d) < 5.2 && Math.abs(S.x - xBlok) < 2.25 + lebarPemain()/2){
        tp.kena = true; hangusKombo(S); S.v = Math.max(2, S.v * .32); S.wheelie = 0;
        S.outfit = Math.max(0, S.outfit - 14); S.mood -= Math.round(18 * df.dmg); S.kebal = 1.4;
        S.pantul = tp.sisi < 0 ? 7.5 : -7.5;
        pesan("Waduh cok, nabrak terop manten! Melu mangan rawon!"); warga("U08", 1.6, { x:tp.sisi*3 });
        bunyi(92, .32, "sawtooth", .14);
      }
    }
  }
  // Cek Lubang Ditanami Pohon Pisang (protes warga Sidoarjo!)
  if (typeof PISANG !== "undefined"){
    for (const ps of PISANG){
      if (!ps.kena && Math.abs(ps.m - S.m) < 1.3 && Math.abs(ps.x - S.x) < .75 + lebarPemain()/2){
        ps.kena = true; hangusKombo(S); S.v *= .48; S.wheelie = 0;
        S.outfit = Math.max(0, S.outfit - 12); S.mood -= Math.round(12 * df.dmg);
        pesan("Waduh! Nabrak wit gedang tengah dalan!");
        bunyi(110, .24, "square", .11);
      }
    }
  }
  // Cek Palang Pintu Kereta Api (wajib ngerem pas sepur lewat!)
  if (typeof KERETA !== "undefined"){
    for (const ka of KERETA){
      const d = ka.m - S.m;
      if (!ka.aktif && !ka.lewat && d < 78 && d > -4){
        ka.aktif = true; ka.fase = 0;
        if (typeof SUARA !== "undefined" && SUARA.suaraKereta) SUARA.suaraKereta();
        pesan("TENG-TENG-TENG! Palang KA turun, REM sek Rek!", "kereta");
      }
      if (ka.aktif){
        ka.fase += dt;
        if (sebelum < ka.m && S.m >= ka.m && !ka.tabrak) langgarPolisi("palang");
        if (ka.fase > 1.8 && !ka.bunyi){ ka.bunyi = true; if (typeof SUARA !== "undefined" && SUARA.suaraKereta) SUARA.suaraKereta(); }
        if (ka.fase >= 4.6){ ka.aktif = false; ka.lewat = true; pesan("Sepur wis lewat, gas terus Rek!"); }
        if (d > 2 && d < 14 && S.v < 1.4 && !ka.bonus){
          ka.bonus = true; S.mood = Math.min(100, S.mood + 10); S.bonusKhas += 25;
          pesan("Sepur lewat sek, sabar Rek! +10 Mood");
        }
        if (Math.abs(d) < 2.1 && ka.fase > 0.7 && ka.fase < 4.2 && S.kebal <= 0){
          ka.tabrak = true; S.m = ka.m - 3.6; S.v = 0; S.kebal = 1.5; hangusKombo(S); S.wheelie = 0;
          S.mood -= Math.round(24 * df.dmg); S.outfit = Math.max(0, S.outfit - 12);
          pesan("Awas sepur, Rek! Ojo nerobos palang!"); warga("U09", 1.6);
          bunyi(80, .38, "sawtooth", .16);
        }
      }
    }
  }
  // Cek Pickup di Jalan: Es Teh Jumbo (Mood +15) & Kanebo/Jas Hujan (Outfit +20)
  if (typeof PICKUP_JALAN !== "undefined"){
    for (const pk of PICKUP_JALAN){
      if (!pk.ambil && Math.abs(pk.m - S.m) < 1.8 && Math.abs(pk.x - S.x) < 1.15){
        pk.ambil = true;
        pk.obj.visible = false;
        pk.obj.userData.hilang = true;
        if (pk.obj.parent) pk.obj.parent.remove(pk.obj);
        if (typeof pemicuSparkle === "function") pemicuSparkle(pk.x + belokJalan(pk.m), tinggi(pk.m, true) + 0.9, -pk.m, pk.jenis === "esteh" ? 0xffd23f : 0x38bdf8);
        if (pk.jenis === "esteh"){ S.mood = Math.min(100, S.mood + 15); S.boost = Math.min(100, (S.boost || 0) + 20); pesan("Es Teh Jumbo Rp3.000! Segerrr +15 Mood!", "esteh"); }
        else { S.outfit = Math.min(100, S.outfit + 20); pesan("Kanebo & Jas Hujan! Outfit kering +20!", "kanebo"); }
        if (typeof SUARA !== "undefined" && SUARA.suaraPickup) SUARA.suaraPickup();
      }
    }
  }
  const sisa = a => a.filter(o => { if (o.ugal ? (o.m - S.m > -55 && o.m - S.m < 145) : (o.m + (o.p || 0) - S.m > -9)) return true; bersihkan(o.obj); return false; });
  S.kendaraan = sisa(S.kendaraan); S.rintangan = sisa(S.rintangan);
  isiJalan();

  if (!modeEndless && S.m >= L.jarak - 18){
    S.parkir = true; S.parkirT = 0; lepasSemua();
    pesan("Sampai di " + L.kedai + "! Parkir dulu...");
    if (S.kejarPolisi) lolosPolisi();
    return;
  }
  if (S.m >= L.jarak){
    if (modeEndless){
      const buron = S.kejarPolisi; if (buron) lolosPolisi();
      totalJarakEndless += Math.round(L.jarak); poinEndless += poinAksi(S);
      level = (level + 1) % LEVEL.length;
      const { kombo, komboT, komboMaks, boost, outfit, polisiJeda, polisiTegur } = S, mood = Math.min(100, S.mood + 18);
      baru(); S.jalan = true; Object.assign(S, { mood, outfit, boost, kombo, komboT, komboMaks, polisiJeda, polisiTegur }); panaskan();
      pesan((buron ? "LOLOS TEKO POLISI! " : "") + "Lanjut → " + LEVEL[level].kedai + "!");
      return;
    }
    selesai(true, "");
  }
  else if (S.mood <= 0 && S.kejarPolisi && !L.tol) return;            // ditangkap di frame berikutnya
  else if (S.mood <= 0) selesai(false, modeEndless ? `Endless berhenti di ${totalJarakEndless + Math.round(S.m)} m!` : "Mood habis. Pulang saja, ngopi sachet.");
  else if (!modeEndless && S.waktu <= 0) selesai(false, L.kedai + " keburu tutup.");
}

function gambarJalurStrava(ctx, pts, x0, y0, w, h, tebal = 6.5){
  if (!pts || pts.length < 2) return;
  ctx.save();
  ctx.beginPath();
  pts.forEach(([px, py], i) => {
    const x = x0 + px * w, y = y0 + py * h;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = "#fc4c02";
  ctx.lineWidth = tebal;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();
}

function selesai(sampai, alasan, tipeGagal = "apesss"){
  const modeKalah = sampai ? null : (tipeGagal === "kecekel" ? "kecekel" : "apesss");
  S.jalan = false; S.parkir = false; S.kejarPolisi = false;
  S.ditangkap = modeKalah === "kecekel";
  if (S.ditangkap) S.ditangkapT = Math.max(S.ditangkapT || 0, 1.5);
  S.fotoFinish = !!sampai;
  S.gagalMode = modeKalah;
  S.gagalT = 0;
  hapusSesi(); lepasSemua();
  if (typeof BGM !== "undefined"){ BGM.perbarui(false, false, false, false, !!sampai); BGM.fanfare(!!sampai); }
  if (!sampai) UCAPAN.kalah(alasan);
  if (typeof SUARA !== "undefined" && SUARA.stopSirine) SUARA.stopSirine();
  // Minggirkan NPC di sekitar pemain supaya karakter (finish / ndlosor / kecekel pakpol) terlihat penuh
  if (S.kendaraan && S.kendaraan.length){
    S.kendaraan.forEach(k => {
      if (Math.abs(k.m - S.m) < 42){
        const sisi = k.x >= S.x ? 1 : -1;
        k.x = sisi * 6.8; k.tx = k.x;
      }
    });
  }
  ["aksiHP","hud"].forEach(i => { if ($(i)) $(i).classList.add("sembunyi"); });
  const nama = baca("gts.nama", "") || "Rek", akhir = !!L.special, tamat = level === JUMLAH_STAGE - 1;
  const endless = tutupEndless();
  let isi = alasan;
  if (endless){
    if (!alasan.startsWith("Endless")) isi += `\nEndless berhenti di ${endless.jarak} m!`;
    isi += `\n${endless.rekorBaru ? "REKOR BARU!" : `Rekor: ${rekorEndless(diffPilihan)} m`}${teksKombo(endless.kombo)} · +${endless.poin} Poin`;
  }
  const hasilEl = $("hasil");
  if (sampai){
    const df = diffAktif(), mp = motorAktif(), isGowes = !!mp.gowes;
    const bintang = 1 + (S.mood >= 50) + (S.outfit >= 80);
    simpanBintang(level, bintang);
    const poin = Math.round((Math.round(S.waktu)*5 + poinAksi(S) + Math.max(0, Math.round(S.mood)) + Math.round(S.outfit) + level*50) * df.poin);
    tulis("gts.poin", (+baca("gts.poin", 0) || 0) + poin);
    const rekorLama = rekorStage(diffPilihan, level), rekorBaru = catatRekorStage(diffPilihan, level, poin, S.komboMaks, mp.id);
    if ($("stRekor")){
      $("stRekor").classList.toggle("baru", rekorBaru);
      $("stRekor").textContent = `${rekorBaru ? "REKOR BARU! " : ""}${angka(poin)} Poin${rekorLama ? ` · Rekor ${rekorBaru ? "lama " : ""}${angka(rekorLama.poin)}` : ""}${teksKombo(S.komboMaks)}`;
    }
    const baruTerbuka = !akhir && !tamat && level + 1 > terbuka;
    if (!akhir && !L.special){ terbuka = Math.max(terbuka, level+1); tulis("gts.terbuka", terbuka); tulis("gts.level", level+1); }
    if (typeof window !== "undefined" && window.AKUN) window.AKUN.sinkronSekarang(true);
    // Hitung metrik Strava realistis berbasis Google Maps Sidoarjo (Jarak km, Kec. Rata-rata, Waktu m:d, Kenaikan Elevasi!)
    const ps = (typeof PETA_STRAVA !== "undefined" && PETA_STRAVA[level]) || { km:5.42, elev:24, pts:[[.15,.85],[.5,.5],[.85,.15]] };
    const rasioCepat = Math.max(0.72, Math.min(1.28, (L.jarak / Math.max(25, S.t || 60)) / (mp.topSpeed * 0.72)));
    const avgKmj = +((mp.lari ? 12.5 : isGowes ? 23.5 : Math.min(48, mp.topSpeed * 1.95)) * rasioCepat).toFixed(1);
    const totalDtk = Math.max(120, Math.round((ps.km / Math.max(8, avgKmj)) * 3600));
    const mnt = Math.floor(totalDtk / 60), dtk = totalDtk % 60;
    const elevTotal = Math.max(ps.elev, Math.round(ps.elev + (S.elevGain || 0) * 0.6));
    const jarakTxt = ps.km.toFixed(2).replace(".", ",") + " km";
    const waktuTxt = `${mnt}m ${String(dtk).padStart(2,"0")}d`;
    const avgTxt   = avgKmj.toFixed(1).replace(".", ",") + " km/j";
    const elevTxt  = elevTotal + " m";
    ringkasTerakhir = { nama, stage:namaStage(level), kedai:L.kedai, rute:L.rute, motor:mp.nama, gowes:isGowes, jarakTxt, waktuTxt, avgTxt, elevTxt, pts:ps.pts, bintang, poin, diff:df.nama };

    // Posisikan kendaraan & pemain rapi di depan coffeeshop untuk sesi foto Strava!
    S.m = L.jarak + 2.8; S.x = -4.6; S.v = 0;

    if (hasilEl){ hasilEl.classList.remove("gtaMode","apesss","kecekel"); hasilEl.classList.add("stravaMode"); }
    if ($("stJarak")) $("stJarak").textContent = jarakTxt;
    if ($("stWaktu")) $("stWaktu").textContent = waktuTxt;
    if ($("stAvg"))   $("stAvg").textContent   = avgTxt;
    if ($("stElev"))  $("stElev").textContent  = elevTxt;
    const rcv = $("stravaRouteCv");
    if (rcv){
      const rctx = rcv.getContext("2d");
      rctx.clearRect(0, 0, rcv.width, rcv.height);
      gambarJalurStrava(rctx, ps.pts, 14, 10, rcv.width - 28, rcv.height - 20, 7.5);
    }
    if ($("stRingkas")){
      const bukaTxt = tamat ? ` · COMING SOON` : "";
      $("stRingkas").innerHTML = `${ikon("kopi")} ${L.kedai} · ${amankan(nama)} · ${bintangIkon(bintang)} · +${poin} Poin · ${mp.nama}${bukaTxt}`;
    }
    if ($("stLanjut")) $("stLanjut").classList.toggle("sembunyi", akhir);
    if (!akhir) tulisIkon($("stLanjut"), baruTerbuka ? "terbuka" : "", `${tamat ? "Stage Spesial" : "Stage " + (level + 2)}: ${LEVEL[level + 1].kedai}`);
    $("hasil").classList.remove("sembunyi");
    if ($("stLanjut") && !akhir) $("stLanjut").focus();
    if (typeof ANALITIK !== "undefined") ANALITIK.catat("finish", {
      nama: baca("gts.nama", ""),
      stage: `${namaStage(level)}: ${L.kedai}`,
      kendaraan: mp.nama,
      diff: df.nama,
      poin,
      jarak: Math.round(L.jarak)
    });
  } else {
    ringkasTerakhir = null;
    if (hasilEl){
      hasilEl.classList.remove("stravaMode","apesss","kecekel");
      hasilEl.classList.add("gtaMode", modeKalah);
    }
    $("judul").textContent = modeKalah === "kecekel" ? "KECEKEL PAKPOL" : "APESSS";
    $("rincian").textContent = isi;
    $("hasil").classList.remove("sembunyi");
    $("lagi").focus();
    if (typeof ANALITIK !== "undefined") ANALITIK.catat("gagal", {
      nama: baca("gts.nama", ""),
      stage: `${namaStage(level)}: ${L.kedai}`,
      kendaraan: motorAktif().nama,
      diff: diffAktif().nama,
      poin: endless ? endless.poin : 0,
      jarak: Math.round(S.m)
    });
  }
}

function unduhKartuFoto(){
  if (!ringkasTerakhir) return;
  const r = ringkasTerakhir, cv = document.createElement("canvas");
  cv.width = 720; cv.height = 1280; // Rasio 9:16 IG Story / Strava Photo!
  const ctx = cv.getContext("2d");
  // Render 1 frame segar agar canvas 3D tercapture tajam, lalu crop-fill penuh ke 720x1280!
  try {
    if (typeof gambar === "function") gambar(performance.now());
    renderer.render(scene, camera);
    const src = renderer.domElement, sw = src.width, sh = src.height;
    const scale = Math.max(720 / sw, 1280 / sh);
    const dw = sw * scale, dh = sh * scale;
    ctx.imageSmoothingEnabled = modeGrafis !== "pixel";
    ctx.drawImage(src, (720 - dw) / 2, (1280 - dh) / 2, dw, dh);
  } catch(e){ ctx.fillStyle = "#1c2430"; ctx.fillRect(0, 0, 720, 1280); }
  // Gradasi lembut atas & bawah supaya teks putih Strava super kebaca
  const gr = ctx.createLinearGradient(0, 0, 0, 1280);
  gr.addColorStop(0, "rgba(10,16,28,0.42)"); gr.addColorStop(0.42, "rgba(10,16,28,0.08)");
  gr.addColorStop(0.75, "rgba(10,16,28,0)"); gr.addColorStop(1, "rgba(10,16,28,0.52)");
  ctx.fillStyle = gr; ctx.fillRect(0, 0, 720, 1280);
  // Teks Overlay Strava Estetik di atas tengah langit (persis referensi!)
  ctx.save();
  ctx.textAlign = "center"; ctx.fillStyle = "#ffffff";
  ctx.shadowColor = "rgba(0,0,0,0.55)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 3;
  ctx.font = "29px 'Jersey 10', system-ui, sans-serif"; ctx.fillText("Jarak", 360, 118);
  ctx.font = "75px 'Jersey 10', system-ui, sans-serif"; ctx.fillText(r.jarakTxt, 360, 180);
  ctx.font = "29px 'Jersey 10', system-ui, sans-serif"; ctx.fillText("Waktu", 360, 238);
  ctx.font = "70px 'Jersey 10', system-ui, sans-serif"; ctx.fillText(r.waktuTxt, 360, 296);
  ctx.font = "26px 'Jersey 10', system-ui, sans-serif"; ctx.fillText("Kec. Rata-rata", 225, 354); ctx.fillText("Kenaikan Elev", 495, 354);
  ctx.font = "49px 'Jersey 10', system-ui, sans-serif"; ctx.fillText(r.avgTxt, 225, 398); ctx.fillText(r.elevTxt, 495, 398);
  // Gambar jalur jalan oranye Google Maps
  gambarJalurStrava(ctx, r.pts, 220, 424, 280, 156, 12);
  ctx.font = "47px 'Jersey 10', system-ui, sans-serif";
  ctx.fillText("S T R A V A", 360, 622);
  // Watermark estetik di pojok kiri bawah
  ctx.textAlign = "left";
  ctx.font = "29px 'Jersey 10', system-ui, sans-serif"; gambarIkon(ctx, "kopi", 52, 1198, 32); ctx.fillText(`${r.kedai} · ${r.stage}`, 76, 1206);
  ctx.font = "23px 'Jersey 10', system-ui, sans-serif"; ctx.fillStyle = "rgba(255,255,255,0.88)";
  ctx.fillText(`@${r.nama} · ${r.motor} · #GrandTheftSidoarjo`, 36, 1238);
  ctx.restore();
  const a = document.createElement("a");
  a.download = `Strava_GTS_Stage${r.stage}_${r.kedai.replace(/\s+/g,"_")}.png`;
  a.href = cv.toDataURL("image/png"); a.click();
}

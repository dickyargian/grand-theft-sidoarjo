"use strict";
const $ = id => document.getElementById(id);
if (!window.THREE){ $("gagalMuat").classList.remove("sembunyi"); $("menu").classList.add("sembunyi"); $("muat").remove(); throw new Error("three.js tidak termuat"); }

function baca(k, awal){ try { return localStorage.getItem(k) ?? awal; } catch(e){ return awal; } }
function tulis(k, v){
  try { localStorage.setItem(k, v); } catch(e){}
  if (typeof window !== "undefined" && window.AKUN && typeof window.AKUN.tandaiUbah === "function"){
    window.AKUN.tandaiUbah(k);
  }
}

// ---------- 12 Stage Berantai Berbasis Realita Sidoarjo (Rumah Kahuripan → 12 Coffeeshop) ----------
const LEVEL = [
  {kedai:"Kopi Delta", rute:"Rumah Kahuripan → Alun-Alun → Buduran", jarak:1800, waktu:180, rapat:1.08, dobel:0, lubang:.8, laju:5.4, latar:"kota", suasana:"pagi", waktuStage:"pagi",
   khusus:"stage1", lampu:[210,455,868,1235], npcTahap:1, cuacaPool:["terang"],
   terop:[], kereta:[], pisang:[], pakOgah:[680], bakso:true,
   unlockInfo:"Stage 2 (Teras Sawah) · Terop Hajatan & Lubang Pohon Pisang!",
   tikungan:[{dari:150,sampai:390,dx:24},{dari:450,sampai:760,dx:-20},{dari:830,sampai:1080,dx:22},{dari:1100,sampai:1280,dx:-14},{dari:1310,sampai:1710,dx:18}],
   awalKendaraan:["angkot","pickup","motor","mobil","motor","mobil","pickup"], jenis:["motor","motor","motor","mobil","mobil","angkot","angkot","pickup","pickup"], ontel:true,
   elevasi:[{dari:1285,sampai:1735,h:5.5,jembatan:true}],
   median:m => { const t = (a, b) => Math.max(0, Math.min(1, (m-a)/(b-a))); return 5.5 - 4.4*t(400,440) - .9*t(1250,1285) + .9*t(1735,1770); },
   segmen:[[0,"Rumah Kahuripan"],[430,"Alun-Alun Sidoarjo"],[820,"Jl. Jenggolo"],[1090,"Jenggolo Utara"],[1285,"Flyover Buduran"]],
   zona:["Rumah Kahuripan","Alun-Alun Sidoarjo","Jl. Jenggolo","Jenggolo Utara","Flyover Buduran"]},

  {kedai:"Teras Sawah", rute:"Kopi Delta → Sukodono → Masangan Wetan", jarak:1650, waktu:132, rapat:.98, dobel:.14, lubang:1.6, laju:4.7, latar:"sawah", suasana:"siang", waktuStage:"siang",
   khusus:"stage2", ontel:true, lampu:[340,980], npcTahap:2, cuacaPool:["terang","gerimis"],
   terop:[{m:540,sisi:-1},{m:1210,sisi:1}], kereta:[], pisang:[260,790,1360], pakOgah:[680], bakso:true,
   unlockInfo:"Stage 3 (Kopi Meva Sawah) · Palang Pintu Kereta Api Krian!",
   tikungan:[{dari:130,sampai:410,dx:-26},{dari:480,sampai:820,dx:28},{dari:900,sampai:1260,dx:-22},{dari:1300,sampai:1540,dx:16}],
   segmen:[[0,"Sukodono"],[380,"Jl. Raya Bangsri"],[720,"Pasar Sukodono"],[1050,"Masangan Wetan"],[1380,"Sawah Masangan"]],
   zona:["Sukodono","Jl. Raya Bangsri","Pasar Sukodono","Masangan Wetan","Sawah Masangan"]},

  {kedai:"Kopi Meva Sawah", rute:"Masangan Wetan → Barengkrajan → Krian", jarak:1700, waktu:138, rapat:.94, dobel:.2, lubang:1.5, laju:4.8, latar:"sawah", suasana:"siang", waktuStage:"siang",
   ontel:true, lampu:[360,1180], npcTahap:2, cuacaPool:["terang","gerimis","hujan"],
   terop:[{m:1320,sisi:-1}], kereta:[760], pisang:[490,1040], pakOgah:[940], bakso:true,
   unlockInfo:"Stage 4 (mBlara Taman) · Banjir Jembatan Trosobo & Arteri!",
   tikungan:[{dari:180,sampai:520,dx:16},{dari:840,sampai:1160,dx:-18},{dari:1240,sampai:1560,dx:14}],
   segmen:[[0,"Masangan Barat"],[380,"Barengkrajan"],[700,"Perlintasan KA Krian"],[1020,"Pasar Krian"],[1360,"Sawah Krian"]],
   zona:["Masangan Barat","Barengkrajan","Perlintasan KA Krian","Pasar Krian","Sawah Krian"]},

  {kedai:"mBlara Taman", rute:"Krian → Jembatan Trosobo → Sepanjang", jarak:1750, waktu:140, rapat:.92, dobel:.24, lubang:1.6, laju:4.9, latar:"pabrik", suasana:"sore", waktuStage:"sore",
   ontel:true, lampu:[440,1220], npcTahap:3, cuacaPool:["gerimis","hujan"],
   terop:[], kereta:[], pisang:[310,960], pakOgah:[1080], bakso:true,
   elevasi:[{dari:580,sampai:900,h:4.2,jembatan:true}],
   unlockInfo:"Stage 5 (Senja Tambak) · Wisata Mangrove & Pesawat Juanda!",
   tikungan:[{dari:160,sampai:460,dx:10},{dari:960,sampai:1360,dx:-16}],
   segmen:[[0,"Arteri Trosobo"],[560,"Jembatan Trosobo"],[920,"Sambibulu · Taman"],[1240,"Gilang · Kletek"],[1480,"Sepanjang"]],
   zona:["Arteri Trosobo","Jembatan Trosobo","Sambibulu · Taman","Gilang · Kletek","Sepanjang"]},

  {kedai:"Senja Tambak", rute:"Sepanjang → Betro → Sedati → Kalanganyar", jarak:1750, waktu:138, rapat:.92, dobel:.25, lubang:1.6, laju:4.8, latar:"tambak", suasana:"sore", waktuStage:"sore",
   khusus:"stage3", ontel:true, lampu:[480,1080], npcTahap:3, cuacaPool:["terang","gerimis","hujan"],
   terop:[{m:820,sisi:1}], kereta:[], pisang:[1280], pakOgah:[640], bakso:true, pesawat:true,
   unlockInfo:"Stage 6 (Kopi Indische Waru) · Padatnya Waru & Tropodo!",
   tikungan:[{dari:160,sampai:480,dx:25},{dari:560,sampai:960,dx:-28},{dari:1060,sampai:1520,dx:22}],
   segmen:[[0,"Betro · Sedati"],[420,"Monumen Juanda"],[800,"Kampung Kerupuk"],[1140,"Tambak Bandeng"],[1450,"Mangrove Kalanganyar"]],
   zona:["Betro · Sedati","Monumen Juanda","Kampung Kerupuk","Tambak Bandeng","Mangrove Kalanganyar"]},

  {kedai:"Kopi Indische Waru", rute:"Kalanganyar → Tropodo → Tambaksawah → Waru", jarak:1800, waktu:142, rapat:.88, dobel:.30, lubang:1.5, laju:4.6, latar:"kota", suasana:"sore", waktuStage:"sore",
   ontel:true, lampu:[360,880,1360], npcTahap:4, cuacaPool:["terang","gerimis","hujan"],
   terop:[{m:620,sisi:-1}], kereta:[], pisang:[1120], pakOgah:[500,1240], bakso:true, pesawat:true,
   unlockInfo:"Stage 7 (Lantai Dua Aloha) · Flyover Aloha & Palang KA Gedangan!",
   tikungan:[{dari:150,sampai:480,dx:-22},{dari:540,sampai:920,dx:24},{dari:1040,sampai:1480,dx:-18}],
   segmen:[[0,"Tambaksawah"],[420,"Perumahan Tropodo"],[820,"Jl. Brigjen Katamso"],[1200,"Pasar Waru"],[1520,"Waru Kota"]],
   zona:["Tambaksawah","Perumahan Tropodo","Jl. Brigjen Katamso","Pasar Waru","Waru Kota"]},

  {kedai:"Lantai Dua Aloha", rute:"Waru → Bungurasih → Flyover Aloha → Gedangan", jarak:1900, waktu:148, rapat:.87, dobel:.34, lubang:1.5, laju:4.5, latar:"kota", suasana:"senja", waktuStage:"senja",
   khusus:"stage5", lampu:[360,1480], npcTahap:4, cuacaPool:["gerimis","hujan"],
   terop:[], kereta:[1280], pisang:[], pakOgah:[960], bakso:false, pesawat:true,
   elevasi:[{dari:480,sampai:940,h:6.0,jembatan:true}],
   unlockInfo:"Stage 8 (Ruangtuju Kota) · GOR Delta & Bawah Tol Lippo Malam!",
   tikungan:[{dari:140,sampai:420,dx:-14},{dari:480,sampai:940,dx:34},{dari:1020,sampai:1520,dx:-6}],
   segmen:[[0,"Terminal Bungurasih"],[480,"Flyover Aloha"],[960,"Bottleneck Gedangan"],[1220,"Perlintasan KA Gedangan"],[1540,"Sruni · Gedangan"]],
   zona:["Terminal Bungurasih","Flyover Aloha","Bottleneck Gedangan","Perlintasan KA Gedangan","Sruni · Gedangan"]},

  {kedai:"Ruangtuju Kota", rute:"Gedangan → GOR Delta → Bawah Tol Lippo → Sidokare", jarak:1850, waktu:146, rapat:.88, dobel:.34, lubang:1.6, laju:4.5, latar:"kota", suasana:"malam", waktuStage:"malam",
   lampu:[380,920,1420], npcTahap:5, cuacaPool:["terang","gerimis","hujan"],
   terop:[{m:1140,sisi:1}], kereta:[], pisang:[720], pakOgah:[560], bakso:true, landmarkBaru:[{jenis:"gorDelta",m:520}],
   unlockInfo:"Stage 9 (Kopi Lingkar) · Viral Lubang Pohon Pisang Lingkar Timur!",
   tikungan:[{dari:180,sampai:520,dx:18},{dari:680,sampai:1060,dx:-22},{dari:1180,sampai:1580,dx:16}],
   segmen:[[0,"Jl. Pahlawan"],[440,"Stadion GOR Delta"],[840,"Bawah Tol Lippo"],[1180,"Sungai Afvoer Sidokare"],[1520,"Sidokare"]],
   zona:["Jl. Pahlawan","Stadion GOR Delta","Bawah Tol Lippo","Sungai Afvoer Sidokare","Sidokare"]},

  {kedai:"Kopi Lingkar", rute:"Sidokare → Bluru Kidul → Jalan Lingkar Timur", jarak:1950, waktu:148, rapat:.86, dobel:.36, lubang:2.3, laju:5.1, latar:"pabrik", suasana:"malam", waktuStage:"malam",
   lampu:[280], npcTahap:5, cuacaPool:["gerimis","hujan"],
   terop:[], kereta:[], pisang:[460,820,1180,1520], pakOgah:[], bakso:false,
   unlockInfo:"Stage 10 (Ndalem Porong) · PG Candi & Sentra Tas Tanggulangin!",
   tikungan:[{dari:220,sampai:600,dx:8},{dari:1200,sampai:1680,dx:-10}],
   segmen:[[0,"Bluru Kidul"],[420,"Lingkar Timur Utara"],[860,"Zona Lubang Viral"],[1280,"Jalur Truk Tonase"],[1620,"Lingkar Timur Selatan"]],
   zona:["Bluru Kidul","Lingkar Timur Utara","Zona Lubang Viral","Jalur Truk Tonase","Lingkar Timur Selatan"]},

  {kedai:"Ndalem Porong", rute:"Lingkar Timur → PG Candi → Tanggulangin → Porong", jarak:1950, waktu:150, rapat:.86, dobel:.38, lubang:1.8, laju:4.7, latar:"kota", suasana:"malam", waktuStage:"malam",
   lampu:[420,1080], npcTahap:5, cuacaPool:["gerimis","hujan"],
   terop:[{m:1380,sisi:-1}], kereta:[760], pisang:[580,1560], pakOgah:[940], bakso:true,
   landmarkBaru:[{jenis:"pgCandi",m:340},{jenis:"intako",m:1160}],
   unlockInfo:"Stage 11 (Rel Sebelah) · Arteri Porong Lebar & PG Tulangan!",
   tikungan:[{dari:160,sampai:460,dx:-12},{dari:880,sampai:1260,dx:22},{dari:1380,sampai:1720,dx:-16}],
   segmen:[[0,"Pabrik Gula Candi"],[420,"Kedungbanteng Banjir"],[720,"Rel KA Tanggulangin"],[1100,"Sentra Tas INTAKO"],[1540,"Porong Kota"]],
   zona:["Pabrik Gula Candi","Kedungbanteng Banjir","Rel KA Tanggulangin","Sentra Tas INTAKO","Porong Kota"]},

  {kedai:"Rel Sebelah", rute:"Porong → Arteri Porong → PG Tulangan", jarak:2000, waktu:150, rapat:.85, dobel:.40, lubang:1.6, laju:5.3, latar:"pabrik", suasana:"senja", waktuStage:"senja",
   khusus:"stage4", lampu:[1360], npcTahap:6, cuacaPool:["terang","gerimis","hujan"],
   terop:[{m:1640,sisi:1}], kereta:[], pisang:[1480], pakOgah:[1220], bakso:false,
   elevasi:[{dari:300,sampai:640,h:5.0,jembatan:true}],
   landmarkBaru:[{jenis:"pgTulangan",m:1520}],
   unlockInfo:"Stage 12 FINAL (Kopi Begadang) · Boss Stage Tanggul Lapindo & Plot Twist Salju!",
   tikungan:[{dari:200,sampai:900,dx:6},{dari:1120,sampai:1680,dx:-26}],
   segmen:[[0,"Arteri Baru Porong"],[420,"Jalur Bus AKAP"],[880,"Lurus Panjang Arteri"],[1280,"Belokan Tulangan"],[1540,"Pabrik Gula Tulangan"]],
   zona:["Arteri Baru Porong","Jalur Bus AKAP","Lurus Panjang Arteri","Belokan Tulangan","Pabrik Gula Tulangan"]},

  {kedai:"Kopi Begadang", rute:"Tulangan → Tanggul Lapindo → Alun-Alun Final", jarak:2150, waktu:165, rapat:.82, dobel:.42, lubang:2.1, laju:4.9, latar:"pabrik", suasana:"malam", waktuStage:"malam",
   khusus:"stage6", lampu:[580,960,1540], npcTahap:6, cuacaPool:["hujan","salju"],
   terop:[{m:720,sisi:-1}], kereta:[1320], pisang:[520,1740], pakOgah:[1120], bakso:true,
   elevasi:[{dari:140,sampai:460,h:4.8,jembatan:true}],
   unlockInfo:"Stage berikutnya coming soon! Bebas keliling di Mode Endless!",
   tikungan:[{dari:160,sampai:560,dx:28},{dari:680,sampai:1180,dx:-32},{dari:1360,sampai:1900,dx:26}],
   segmen:[[0,"Tanggul Lapindo"],[480,"Zona Lumpur Malam"],[980,"Rel KA Porong"],[1440,"Jl. Diponegoro"],[1820,"Finis Alun-Alun"]],
   zona:["Tanggul Lapindo","Zona Lumpur Malam","Rel KA Porong","Jl. Diponegoro","Finis Alun-Alun"]},

  {kedai:"Titik Koma Pondok Candra", rute:"SPECIAL · Tol Juanda (Nge-Loss!) → Tol Layang Tambak Sumur → Exit Pondok Candra", jarak:2050, waktu:155, rapat:1.06, dobel:.28, lubang:.25, laju:6.3, latar:"kota", suasana:"sore", waktuStage:"sore",
   khusus:"tolJuanda", special:true, tol:{ masuk:210, keluar:1520 }, lampu:[], npcTahap:4, cuacaPool:["terang"],
   terop:[], kereta:[], pisang:[], pakOgah:[], bakso:false, pesawat:true, ontel:false,
   jenis:["mobil","mobil","mobil","pickup","truk","bus"],
   elevasi:[{dari:620,sampai:1160,h:6.2,jembatan:true}],
   unlockInfo:"SPECIAL STAGE! Nge-loss bablas Tol Juanda dikejar PJR sampai Exit Pondok Candra!",
   tikungan:[{dari:220,sampai:580,dx:-16},{dari:620,sampai:1160,dx:28},{dari:1180,sampai:1520,dx:-20},{dari:1560,sampai:1920,dx:14}],
   segmen:[[0,"Akses Bandara Juanda"],[210,"GT Juanda · Tol Darat"],[620,"Tol Layang Tambak Sumur"],[1160,"Turunan Tol Darat"],[1520,"Exit GT Pondok Candra"],[1640,"Arteri Pondok Candra"]],
   zona:["Akses Bandara Juanda","Tol Darat Juanda","Tol Layang Tambak Sumur","Turunan Pondok Candra","Arteri Pondok Candra"]}
];
const JUMLAH_STAGE = LEVEL.filter(l => !l.special).length;       // stage tol (special) tidak ikut dihitung
const namaStage = lv => LEVEL[lv].special ? "Stage Spesial" : `Stage ${lv+1}/${JUMLAH_STAGE}`;
const SUASANA = {
  pagi:  {atas:0x64a8e4, bawah:0xfce8c4, sinar:0xffe4ad, kuat:1.18, hemi:.76, paparan:1.06, rumput:0x608a38, kabut:[55,215], lampu:false, hujan:false},
  sore:  {atas:0x4b5896, bawah:0xffa96b, sinar:0xffb878, kuat:1.12, hemi:.56, paparan:1.04, rumput:0x597832, kabut:[55,210], lampu:false, hujan:false},
  siang: {atas:0x4f94e2, bawah:0xefe6d1, sinar:0xffe8ba, kuat:1.30, hemi:.74, paparan:1.05, rumput:0x5b8234, kabut:[62,235], lampu:false, hujan:false},
  senja: {atas:0x3b3a6e, bawah:0xff8d5c, sinar:0xff9d63, kuat:1.0,  hemi:.45, paparan:1.02, rumput:0x4f682d, kabut:[50,200], lampu:false, hujan:false},
  terik: {atas:0x6fa6d6, bawah:0xf3e6c4, sinar:0xffffff, kuat:1.35, hemi:.65, paparan:1.08, rumput:0x628636, kabut:[65,240], lampu:false, hujan:false},
  hujan: {atas:0x4a535f, bawah:0x9aa3ab, sinar:0xc8d0da, kuat:.55,  hemi:.70, paparan:.98,  rumput:0x4a6930, kabut:[32,140], lampu:false, hujan:true},
  malam: {atas:0x060c1f, bawah:0x1b2747, sinar:0x8ea8e0, kuat:.52,  hemi:.58, paparan:1.12, rumput:0x2d4022, kabut:[34,145], lampu:true,  hujan:false}
};
const WAKTU_LIST = [
  { id:"auto",  nama:"Auto (Stage)" },
  { id:"pagi",  nama:"Pagi" },
  { id:"siang", nama:"Siang" },
  { id:"sore",  nama:"Sore" },
  { id:"malam", nama:"Malam" }
];
const CUACA_LIST = [
  { id:"terang",  nama:"Terang" },
  { id:"gerimis", nama:"Gerimis" },
  { id:"hujan",   nama:"Banjir" },
  { id:"salju",   nama:"Salju" }
];
const DIFF_LIST = [
  { id:"cupu",  nama:"CUPU",       ket:"Lega santai, waktu panjang, banjir/salju nggak bikin langsung mogok",   rapat:1.65, dobel:0.30, lubang:0.50, laju:0.80, waktu:1.45, dmg:0.55, angkot:0.03, poin:1.0  },
  { id:"umume", nama:"UMUME",      ket:"Rame pas & nyaman ala Sidoarjo (1.25x Poin)",                           rapat:1.40, dobel:0.50, lubang:0.70, laju:0.92, waktu:1.36, dmg:0.62, angkot:0.04, poin:1.25 },
  { id:"darjo", nama:"DARJO NYEL", ket:"Macet pol, emak sein kiri belok kanan & lawan arah! (2x Poin)",          rapat:0.95, dobel:1.20, lubang:1.25, laju:1.06, waktu:0.98, dmg:1.15, angkot:0.12, poin:2.0  }
];

// Referensi bentuk jalur Google Maps nyata + jarak km & elevasi realistis tiap Stage 1..12 (untuk Strava Finish Overlay!)
const PETA_STRAVA = [
  { km:5.42,  elev:24, pts:[[.14,.86],[.38,.82],[.46,.68],[.42,.52],[.54,.44],[.58,.26],[.74,.14]] }, // 1: Kahuripan -> Alun-Alun -> Buduran
  { km:7.85,  elev:18, pts:[[.84,.84],[.68,.76],[.52,.78],[.40,.58],[.28,.46],[.34,.28],[.18,.16]] }, // 2: Sukodono -> Masangan Wetan
  { km:9.60,  elev:32, pts:[[.86,.44],[.70,.48],[.54,.42],[.42,.56],[.26,.54],[.14,.42]] },            // 3: Masangan -> Barengkrajan -> Krian
  { km:11.20, elev:42, pts:[[.14,.78],[.30,.68],[.46,.58],[.56,.46],[.72,.34],[.86,.18]] },            // 4: Krian -> Jembatan Trosobo -> Sepanjang
  { km:10.45, elev:16, pts:[[.16,.24],[.34,.28],[.48,.42],[.64,.48],[.74,.64],[.86,.78]] },            // 5: Sepanjang -> Betro -> Sedati -> Kalanganyar
  { km:8.30,  elev:22, pts:[[.82,.82],[.72,.64],[.54,.62],[.46,.42],[.32,.36],[.22,.16]] },            // 6: Kalanganyar -> Tropodo -> Waru
  { km:6.75,  elev:38, pts:[[.36,.14],[.44,.32],[.62,.40],[.54,.54],[.46,.70],[.44,.86]] },            // 7: Waru -> Flyover Aloha -> Gedangan
  { km:7.40,  elev:26, pts:[[.52,.14],[.50,.36],[.38,.52],[.32,.66],[.46,.78],[.64,.84]] },            // 8: Gedangan -> GOR Delta -> Lippo -> Sidokare
  { km:8.90,  elev:15, pts:[[.36,.14],[.52,.22],[.58,.44],[.60,.66],[.56,.86]] },                      // 9: Sidokare -> Bluru -> Lingkar Timur
  { km:10.80, elev:29, pts:[[.54,.14],[.52,.34],[.42,.50],[.48,.66],[.44,.86]] },                      // 10: PG Candi -> Tanggulangin -> Porong
  { km:9.40,  elev:34, pts:[[.78,.78],[.66,.60],[.52,.44],[.36,.46],[.18,.38]] },                      // 11: Arteri Porong -> PG Tulangan
  { km:13.50, elev:54, pts:[[.22,.76],[.48,.84],[.76,.74],[.82,.48],[.68,.24],[.42,.18],[.24,.40],[.34,.66]] }, // 12: Grand Loop Lapindo -> Alun-Alun
  { km:8.65,  elev:34, pts:[[.78,.86],[.66,.72],[.50,.58],[.46,.42],[.60,.28],[.42,.16]] }                        // 13: SPECIAL Tol Juanda -> Tol Layang Tambak Sumur -> Pondok Candra
];

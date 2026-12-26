"use strict";
// Tata letak Stage 1: koridor modular BARAT / TENGAH / TIMUR, pemain melaju Selatan → Utara.
// BARAT = kiri layar (x < -4), TENGAH = jalan dan median, TIMUR = seberang lajur lawan (ikut bergeser sesuai lebar median).
// Untuk arah sebaliknya nanti cukup menukar sisi BARAT dan TIMUR serta membalik urutan m.
const baris = (dari, sampai, jarak, f) => { for (let m=dari, i=0; m<=sampai; m+=jarak, i++) f(m, i); };
const BARAT = (obj, x, m) => taruh(obj, x, m);
const TENGAH = (obj, m, dx=0) => taruh(obj, 4.31 + geser(m)/2 + dx, m);
const TIMUR = (obj, x, m) => taruh(obj, x + geser(m), m, Math.PI);          // x dihitung untuk median sempit

const RUKO_MODERN = [[0xf2f0ea,0x2b2e33],[0xefe4ce,0x1f6f54],[0x45484e,0xe6a82e],[0x4f8f8a,0xf2f0ea],[0xdce3d6,0x8a5a34]];
const NAMA_RUKO = ["KOPI PAGI","APOTEK SEHAT","LAUNDRY KILAT","BARBER REK","FOTOKOPI JAYA","SOTO CAK NO","DISTRO SIDA","PET SHOP","BAKSO PAK DI","PONSEL MURAH"];
function rukoAcak(i, modern){
  const k = (modern ? "modern" : "ruko") + (i%10);
  return dariCetakan(k, () => {
    const [d, a] = modern ? RUKO_MODERN[i%5] : [[0xefe4ce,0x1f6f54],[0xdce3d6,0xc84b31],[0xe7c8ba,0x2a5d9c],[0xefe4ce,0xe6a82e],[0xe7c8ba,0x1f6f54]][i%5];
    const g = ruko({l:6.4 + (i%3)*.6, lantai:modern ? 2 + (i%2) : 1 + (i%3 !== 0), dinding:d, aksen:a, atap:modern ? "datar" : "genteng", nama:NAMA_RUKO[i%10], kaca:modern || i%2 === 0, toko:i%3 !== 2});
    if (modern) for (let z=-2.4; z<=2.4; z+=.3) kotak(g, W(0xf4f4f0), 2.5, 5.0, z, .08, 1.7, .05);       // kisi aluminium
    return g;
  });
}
const propAcak = (x, m) => BARAT(PROP_WARUNG[Math.random()*PROP_WARUNG.length|0](), x, m);
const pohonJalan = (x, m, s=1.15) => { const p = pohon(); p.scale.setScalar(s); return BARAT(p, x, m); };

function segmenKahuripan(){
  // TENGAH: gerbang sayap baja, median lebar berpalem, kanal kecil, lampu lengan ganda
  TENGAH(sayapBaja(), 62).rotation.y = Math.PI/2;
  baris(8, 396, 12, (m, i) => {
    if (Math.abs(m-62) < 8) return;
    if (m > 250 && m < 300){ const g = new THREE.Group(); kotak(g, W(0x4f8a99,.08,.8), 0,.12,0, 3,.03,12).castShadow = false; [-1.55,1.55].forEach(x => kotak(g, W(0x8d8a82), x,.16,0, .2,.14,12)); TENGAH(g, m); }
    else { TENGAH(palem(3.2 + (i%3)*.4), m, (i%2 ? .9 : -.9)); TENGAH(semak(i%2 ? DAUN_TERANG : DAUN_SEDANG, .42), m+6); }
    if (i%2) TENGAH(lampuGanda(), m+3);
  });
  // BARAT
  BARAT(hurufKahuripan(), -8.4, 58);
  BARAT(masjidBaiturrahman(), -19, 90);
  BARAT(ashton(), -21, 140);
  baris(178, 402, 8.6, (m, i) => { BARAT(rukoAcak(i, true), -12.6, m); if (i%3 === 1) BARAT(potTanaman(), -7.6, m); });
  baris(14, 398, 17, (m) => { if (m < 48 || m > 70) pohonJalan(-8.8, m, 1.3); });
  baris(12, 166, 23, m => { if (m < 40 || m > 76) BARAT(rukoAcak(m|0, false), -14, m); });
  // TIMUR
  baris(12, 100, 13, (m, i) => { TIMUR(bambu(), 12.4 + (i%2), m); if (i%2) TIMUR(rukoAcak(i+2, false), 17, m+5); else { const k = pohon(); k.scale.setScalar(.75); TIMUR(k, 14.5, m+6); } });
  TIMUR(apartemen(), 27, 168);
  TIMUR(warung("ALFA-MUDA", 0xc7272d), 15, 215); TIMUR(ruko({l:7, lantai:2, dinding:0x45484e, aksen:0xe6a82e, atap:"datar", nama:"GAS FITNESS"}), 15, 232); TIMUR(ruko({l:6, lantai:2, dinding:0xe7c8ba, aksen:0x6e3a8a, nama:"STUDIO MUSIK NADA"}), 15, 247);
  baris(264, 400, 9, (m, i) => { TIMUR(rukoAcak(i+4, i%3 === 0), 16, m); if (i%2) TIMUR(pohon(), 11.8, m+4); });
}

function segmenAlunAlun(){
  // TENGAH: median sempit, bronjong, pot kubus, patung daun, palem sagu, pohon bunga kuning, lampu Y
  baris(446, 812, 7, (m, i) => {
    const isi = [bronjong, patungDaun, () => semak(DAUN_SEDANG, .36), () => palem(1.5), bronjong, patungDaun][i%6]();
    TENGAH(isi, m);
    if (i%6 === 3){ const p = pohonBaru([DAUN_SEDANG, DAUN_KUNING, DAUN_KUNING2]); p.scale.setScalar(.55); TENGAH(p, m+3.5); }
    if (i%4 === 0) TENGAH(lampuGanda(0x9aa0a4), m+3.5);
  });
  // BARAT: alun-alun tanpa pagar tinggi
  baris(440, 806, 6, m => BARAT(trotoarAlun(), -4.6, m));
  baris(470, 800, 24, m => BARAT(pilarJayandaru(), -6.5, m));
  baris(476, 788, 6, (m, i) => { if (i%4 !== 0 && !(m > 590 && m < 630)) BARAT(plantAlun(), -6.7, m); });
  [482, 488, 700].forEach(m => BARAT(barrier(), -5.4, m));
  BARAT(lapangan(120), -22, 540); BARAT(lapangan(120), -22, 660);
  BARAT(jayandaru(), -17, 610);
  BARAT(joglo(14, 11, 0x6a4128), -34, 612);
  [[-28,500],[-14,520],[-30,545],[-13,665],[-29,690],[-14,715]].forEach(([x,m]) => BARAT(beringin(), x, m));
  BARAT(masjidAgung(), -30, 668);
  BARAT(pendopoDelta(), -20, 750);
  BARAT(rsDKT(), -15, 793);
  BARAT(rambuBulat("P"), -5.4, 520); BARAT(papanPinggir("#1f57a5", ["SEPANJANG SISI","TIMUR ALUN-ALUN"]), -7.4, 526);
  // TIMUR
  TIMUR(bankCuan(), 15, 468);
  baris(486, 570, 9, (m, i) => TIMUR(rukoAcak(i+1, false), 15, m));
  TIMUR(warungAlas(), 14, 594); TIMUR(rumahKodim(), 14, 614);
  baris(632, 686, 9, (m, i) => TIMUR(ruko({l:8, lantai:3, dinding:0xb6b9bc, aksen:0x6c7076, atap:"datar", nama:NAMA_RUKO[i%10]}), 17, m));
  TIMUR(hartonox(), 15, 718); TIMUR(bankSendiri(), 15, 742);
  baris(756, 810, 9, (m, i) => TIMUR(rukoAcak(i+6, false), 16, m));
  baris(455, 800, 26, m => { if (Math.abs(m-718) > 20) TIMUR(pohon(), 11.4, m); });
}

function segmenJenggolo(){
  // TENGAH: kanal → kubus batik dan bunga kuning → JPO → pagar oranye-emas
  baris(826, 850, 6, m => { TENGAH(pagarLaser(), m, -.2); const g = new THREE.Group(); [0,1,2,3].forEach(i => kotak(g, i%2 ? W(0x24262a) : W(0xf2c22a), 0,.28,-i*.4, .5,.4,.4)); if (m === 826) TENGAH(g, 822); });
  baris(884, 1118, 8, (m, i) => {
    TENGAH(i%3 === 2 ? semak(DAUN_KUNING2, .4) : kubusBatik(), m);
    if (i%3 === 1){ const p = pohonBaru([DAUN_SEDANG, DAUN_KUNING, DAUN_KUNING2]); p.scale.setScalar(.8); TENGAH(p, m+4); }
  });
  TENGAH(rppjMedian(), 1000);
  taruh(jpo(11.3 + geser(1150)), 0, 1150);
  baris(1166, 1280, 6, m => TENGAH(pagarEmas(), m));
  // BARAT
  baris(824, 854, 6, m => BARAT(pagarLaser(), -6.3, m));
  BARAT(billboard(["AYAM GEPREK","SAMBAL NAMPOL"], "#c7272d", "#ffe14d"), -8, 846);
  BARAT(mitraSepuluh(), -15.5, 896);
  BARAT(storeIjo(), -12.6, 946); BARAT(bumiSejahtera(), -12.8, 972);
  BARAT(ruko({l:7, lantai:2, dinding:0xf4f0e6, aksen:0xd0202a, nama:"INDO-WARUNG"}), -12.6, 1000);
  BARAT(ruko({l:6, lantai:2, dinding:0xf2e6ec, aksen:0xb4165e, nama:"BOLDER"}), -12.6, 1018);
  BARAT(gapura("PERUM GRIYA ASRI"), -8.6, 1042);
  BARAT(hondar(), -13, 1068);
  baris(1084, 1130, 9, (m, i) => BARAT(warung(["WARUNG BU SRI","KUPANG LONTONG","ES DEGAN","TAMBAL BAN","SOTO LAMONGAN","RAWON SETAN"][i%6], [0x1f6f54,0xc84b31,0xb7791f][i%3]), -10.5, m));
  BARAT(klinikNgopi(), -13, 1146); baris(1166, 1262, 9, (m, i) => BARAT(rukoAcak(i+3, i%2 === 0), -13, m));
  baris(866, 1270, 11, (m, i) => { if (m > 1138 && m < 1162) return; propAcak(-7.3, m); if (i%2) propAcak(-8.6, m+5); });
  baris(906, 1250, 36, m => { if (Math.abs(m-1042) > 12) pohonJalan(-8.8, m+4, .95); });
  baris(832, 1268, 22, m => { const g = new THREE.Group(); batang(g, W(0xa7a49c), [0,0,0], [0,8,0], .15); kotak(g, M.hitam, 0,7.5,0, 1.3,.1,.1); [-.55,-.2,.2,.55].forEach((x,i) => batang(g, M.hitam, [x,7.55 - (i%2)*.5,0], [x,7.55 - (i%2)*.5,-22], .012)); BARAT(g, -6.1, m); });
  // TIMUR
  baris(826, 876, 6, (m, i) => { TIMUR(pagarBesi(0x1f5f5c), 11.4, m); if (i%2 === 0){ TIMUR(rukoAcak(i+7, false), 17, m); TIMUR(pisang(), 13, m+4); } });
  TIMUR(azkoi(), 16, 908); TIMUR(spbu(), 15, 948);
  TIMUR(ruko({l:12, d:5, lantai:2, dinding:0xf4f2ea, aksen:0x1f8a4c, atap:"datar", nama:"SUPER LOKAL"}), 17, 978);
  TIMUR(gapura("JL. JENGGOLO II", 0xc0603e), 12.4, 1022);
  TIMUR(faveIn(), 15.5, 1056);
  TIMUR(rukoAcak(2, false), 16, 1078); TIMUR(rukoAcak(5, false), 16, 1088);
  TIMUR(bankSantuy(), 16, 1104); TIMUR(sareSare(), 16, 1124);
  baris(1172, 1196, 9, (m, i) => TIMUR(rukoAcak(i+8, false), 16, m));
  baris(1210, 1246, 6, m => TIMUR(tembok(0xcfccc0, 0x8d8a80), 11.6, m));
  baris(1256, 1280, 6, m => TIMUR(tembok(0x2a5d9c, 0xf4f4ee), 11.6, m));
  [[20,1240],[36,1246],[22,1274],[38,1280]].forEach(([x,m]) => TIMUR(menaraStadion(), x, m));
  TIMUR(ruko({l:14, d:5, lantai:2, dinding:0xf4f2ea, aksen:0x2e7d4f, nama:"STADION GELORA DELTA"}), 18, 1266);
}

function rppjMedian(){
  const g = new THREE.Group();
  batang(g, TIANG, [0,0,0], [0,6.6,0], .2); batang(g, TIANG, [0,6.2,0], [-5.6,6.2,0], .09);
  papan(g, ["↑ SURABAYA · WARU","↑ BUDURAN","← MUSEUM MPU TANTULAR"], -3.2,5.35,.16, 4.4,1.9, "#0f6b3a", "#fff", 0);
  return g;
}

function segmenBuduran(L){
  const fly = L.elevasi[0];
  // TENGAH: dek, pagar pengaman, pilar
  baris(fly.dari+3, fly.sampai-3, 6, (m, i) => {
    const obj = gabung(ruasFlyover(11.1 + geser(m), i%5 === 2));
    obj.position.set(belokJalan(m), tinggi(m), -m);
    obj.rotation.set(Math.atan(miring(m)), -sudutJalan(m), 0, "YXZ");
    dunia.add(obj); pemandangan.push({obj, m});
    TENGAH(kotakKecil(), m).position.y = tinggi(m);
  });
  baris(fly.dari+42, fly.sampai-36, 30, m => taruh(pilarFlyover(tinggi(m) - .75, 17.5), 0, m));
  // BARAT: frontage dua lajur di bawah, lalu Museum Negeri Mpu Tantular
  const jalanBawah = new THREE.Group();
  kotak(jalanBawah, W(0x4a4d53,.95), 0,.0,0, 5.6,.03,40).castShadow = false;
  for (let z=-18; z<20; z+=6) kotak(jalanBawah, W(0xe4e2d8), 0,.025,z, .1,.01,2.6).castShadow = false;
  baris(1300, 1740, 40, m => taruh(gabung(jalanBawah.clone()), -10.6, m));
  baris(1300, 1340, 18, m => BARAT(rambuBulat("✕"), -7.4, m));
  baris(1340, 1356, 6, m => BARAT(tembokMuseum(), -15.2, m));
  BARAT(candiBentar(), -15.6, 1366);
  [1356.5, 1375.5].forEach(m => BARAT(cemara(), -14.6, m));
  BARAT(papanMuseum(), -14.6, 1386);
  baris(1396, 1462, 6, m => BARAT(tembokMuseum(), -15.2, m));
  [[-23,1362,9,8],[-27,1394,12,10],[-22,1424,8,7],[-30,1448,10,9]].forEach(([x,m,l,p]) => BARAT(joglo(l, p, 0x9a4a30, 0xb5583a), x, m));
  BARAT(payungPKL(0x1f6f54), -14, 1406); BARAT(payungPKL(0xc84b31), -14, 1414);
  baris(1348, 1470, 9, (m, i) => { if (Math.abs(m-1366) > 14 && Math.abs(m-1386) > 8){ const s = semak(DAUN_GELAP, .5); BARAT(s, -14, m); } if (i%2) BARAT(beringin(), -38, m); });
  baris(1474, 1730, 11, (m, i) => { BARAT(rukoAcak(i, false), -17.5, m); if (i%2) pohonJalan(-14, m+5, .9); });
  // TIMUR: rel kereta tepat di sebelah flyover, frontage, lalu SMK berpagar biru
  baris(1300, 1740, 40, m => TIMUR(relKereta(40), 14.5, m));
  baris(1302, 1738, 6, m => TIMUR(pagarBesi(0x5a3b28, 6, .8), 16.8, m));
  baris(1310, 1720, 19, (m, i) => TIMUR(i%3 ? pohon() : pisang(), 18.4, m));
  const bawahTimur = new THREE.Group(); kotak(bawahTimur, W(0x4a4d53,.95), 0,0,0, 5,.03,40).castShadow = false;
  baris(1300, 1740, 40, m => TIMUR(bawahTimur.clone(), 22, m));
  TIMUR(smk(), 31, 1440); TIMUR(smk(), 31, 1480);
  baris(1320, 1410, 12, (m, i) => TIMUR(rukoAcak(i+5, false), 29, m));
  baris(1510, 1730, 11, (m, i) => TIMUR(rukoAcak(i+1, false), 29, m));
}
function kotakKecil(){ const g = new THREE.Group(); kotak(g, W(0xe8b92e,.6), -.16,.18,0, .05,.02,6).castShadow = false; return g; }

function bangunStage1(L){
  segmenKahuripan();
  segmenAlunAlun();
  segmenJenggolo();
  segmenBuduran(L);
  // ujung: deretan warung menuju coffeeshop
  baris(1748, 1788, 10, (m, i) => { BARAT(warung(["ES DEGAN","WARUNG BU SRI","PENTOL GILA","KUPANG LONTONG","GORENGAN"][i%5]), -10.8, m); TIMUR(rukoAcak(i, false), 16, m); });
  baris(1746, 1786, 13, m => propAcak(-7.2, m));
  baris(1800, 1930, 9, (m, i) => { if (i%2) BARAT(rukoAcak(i, false), -13, m+6); TIMUR(pohon(), 13, m); });
  // rambu petunjuk dan peringatan
  taruh(rppj(["↑ Sidoarjo Kota","Porong · Malang"], ["Tol Sidoarjo","↰ Surabaya"]), 0, 112);
  taruh(rppj(["↑ Alun-Alun","Sidoarjo"], ["→ Stadion","→ Lingkar Timur"]), 0, 404);
  BARAT(rambuKuning(["AWAS","PENYEBERANG"]), -5.5, 440);
  BARAT(rambuKuning(["JALAN","BERLUBANG"]), -5.5, 1096);
  BARAT(rambuKuning(["ADA","JPO"]), -5.5, 1120);
}

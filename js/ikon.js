"use strict";
// ---------- ikon pixel gambar sendiri (pengganti emoji) ----------
// Tiap huruf = satu pixel. Garis tepi gelap ditambahkan otomatis, jadi cukup menggambar isinya (maks 14x14).
const WARNA_IKON = { k:"#141a26", w:"#fff6e0", g:"#aab4bf", G:"#5b6675", r:"#dc4a3c", R:"#8c2433", o:"#f07a2c", y:"#ffc83d", Y:"#fff0a0",
  b:"#3f86d8", B:"#234a8c", c:"#9fd8f2", t:"#2fa596", T:"#17655f", n:"#96603a", N:"#5e3a22", e:"#5fb44c", E:"#2f6e35", p:"#f3b8a0" };
const GAMBAR_IKON = {
  // tombol aksi
  boost:`...gg...|..gGGg..|...GG...|.bbbbbb.|bccbbbbB|bcbbyybB|bbbyybbB|bbyyyybB|bbbbyybB|bbbyybbB|bbbybbbB|bbbbbbbB|.bBBBBB.`,
  geber:`.........o..o.|.gggggg.oyo...|ggwwwwggoyyoo.|GgggggggyYYyyo|.GgggggGyYYYyo|..GGGGGGoyyoo.|..GG....oyo.o.|.GG......o....|GG............`,
  stand:`..........GGG.|.........GkwkG|.ww.....rGwgwG|.wwk...rrGkwkG|..tt..rrr.GGG.|..ttttrr......|..tt.rrr......|.NNNrrrg......|.GGGrrgg......|GkwkGgg.......|GwgwG.........|GkwkG.........|.GGG..........`,
  tin:`........yy....|......yyyy..w.|NN.yyyyyyy.w..|NNyYYYYYyy..ww|NNyyyyyyyy....|NN.oooooooo.ww|......oooo.w..|........oo..w.`,
  // kendaraan
  motor:`.....ww.......|....wwwk......|.....tt...k...|....tttttkk...|.NNNttrrrrr...|.rrrbbrrrr.r..|.GGGrggrr.GGG.|GkwkGggg.GkwkG|GwgwGgg..GwgwG|GkwkG....GkwkG|.GGG......GGG.`,
  sepeda:`.....ww.......|....wwwk......|.....oo...k...|....ooooo.k...|...NN.o.rrr...|....r.b..rr...|.GGGrrbrr.GGG.|G...Gr.r.G.r.G|G.r.Grgr.G.r.G|G...G....G...G|.GGG......GGG.`,
  lari:`........www...|.......wwwwk..|........pp....|pwtttttttt....|......ttttt...|.....ttt.pp...|.....bbb......|o..bbb.bbb....|yob.......bb..|oyyr......bb..|.oo.......rrr.`,
  lompat:`.p...ww...p...|..p.wwww.p....|...t.pp.t.....|...tttttt.....|....tttt......|....tttt......|....bbbb......|...bb..bb.....|...b....b.....|...rr...rr....|..............|..gg.gg.gg....`,
  // HUD & kontrol
  suara:`.....w........|....ww...c....|...www....c...|wwwwww..c..c..|wwwwww...c.c..|ggwwww...c.c..|ggggww..c..c..|...ggg....c...|....gg...c....|.....g........`,
  musik:`......bbbbbbb.|......bcccccb.|......bb....b.|......bb....b.|......bb....b.|..yyyybb.yyyy.|.yyyyybb.yyyyy|.yyyyybb.yyyyy|..yyyy....yyyy`,
  bisu:`.....w........|....ww........|...www.r...r..|wwwwww..r.r...|wwwwww...r....|ggwwww..r.r...|ggggww.r...r..|...ggg........|....gg........|.....g........`,
  kamera:`.ggg..ggg.....|gGkGggGkGg....|.ggg..ggg.....|wwwwwwwwww..g.|wwwwwwwwwwggg.|wwrrwwwwwwggg.|wwrrwwwwwwggg.|gggggggggg.gg.|gggggggggg..g.`,
  pov:`.....gggg.....|....gwwwwg....|....gwrwwg....|....gwwrwg....|cc...gggg...cc|NNNgggGGgggNNN|NNN..gGGg..NNN|......GG......|......GG......`,
  jeda:`kkk...kkk|kkk...kkk|kkk...kkk|kkk...kkk|kkk...kkk|kkk...kkk|kkk...kkk|kkk...kkk|kkk...kkk`,
  lanjut:`ww......|wwww....|wwwwww..|wwwwwwww|wwwwwwww|wwwwww..|gggg....|gg......`,
  ulang:`.....oo.....|..tttooo....|.ttttoooo...|ttt..ooo....|tt...oo.....|tt.......tt.|tt.......tt.|ttt.....ttt.|.ttttttttt..|..ttttttt...|....TTT.....`,
  tutup:`kk....kk|kkk..kkk|.kkkkkk.|..kkkk..|..kkkk..|.kkkkkk.|kkk..kkk|kk....kk`,
  kiri:`....kk|...kkk|..kkk.|.kkk..|kkk...|kkk...|.kkk..|..kkk.|...kkk|....kk`,
  kanan:`kk....|kkk...|.kkk..|..kkk.|...kkk|...kkk|..kkk.|.kkk..|kkk...|kk....`,
  waspada:`......yy......|......yy......|.....yyyy.....|.....ykky.....|....yykkyy....|....yykkyy....|...yyykkyyy...|...yyyyyyyy...|..yyyykkyyyy..|..oooookkooo..`,
  // menu
  garasi:`.......gg..|......gg..g|......gg.gg|......ggggg|.....ggggg.|....gwg....|...gwg.....|..gwg......|.gwg.......|ggg........|gg.........`,
  setelan:`.....ggg.....|..gg.ggg.gg..|..ggggggggg..|...ggwwwgg...|gggww...wwggg|gggw.....wggg|gggww...wwggg|...ggwwwgg...|..ggggggggg..|..gg.ggg.gg..|.....ggg.....`,
  kontrol:`..gggg..gggg..|.gggggggggggg.|.ggwggggggrgg.|ggwwwggggygegg|gggwggggggbggg|gggggggggggggg|gggg......gggg|GGG........GGG|.G..........G.`,
  grafis:`wwwwwwwwwwww|wccccccccccw|wcyycccccccw|wcyycccceccw|wcccceceeecw|wcceeeeeeeew|weeeeeeeeeew|wwwwwwwwwwww`,
  endless:`..ooo....ooo..|.ooooo..ooooo.|oo...oooo...oo|oo....oo....oo|oo....oo....oo|oo...oooo...oo|.RRRRR..RRRRR.|..RRR....RRR..`,
  gembok:`..gggg..|.gg..gg.|.g....g.|.g....g.|yyyyyyyy|yyyyyyyy|yyykkyyy|yyykkyyy|oyykkyyo|oooooooo`,
  terbuka:`.....gggg.|....gg..gg|....g....g|....g.....|yyyyyyyy..|yyyyyyyy..|yyykkyyy..|yyykkyyy..|oyykkyyo..|oooooooo..`,
  bintang:`.....y.....|....yyy....|....yyy....|yyyyYyyyyyy|.yyYyyyyyy.|..yyyyyyy..|..yyyyyyy..|.yyyyoyyyy.|.yyo...oyy.|.o.......o.`,
  foto:`....www.......|.r.wwwwwwwwww.|wwwwwwwwwwwwww|wwwwwGGGGwwwyw|wwwwGccbbGwwww|GGGGGcbbbGGGGG|GGGGGbbbBGGGGG|wwwwGbbBBGwwww|wwwwwGGGGwwwww|gggggggggggggg`,
  simpan:`bbwwwwwwbb.|bbwwwGwwbbb|bbwwwGwwbbb|bbwwwwwwbbb|bbbbbbbbbbb|bbbbbbbbbbb|bwwwwwwwwwb|bwGGGGGGGwb|bwwwwwwwwwb|bwGGGGGwwwb|BwwwwwwwwwB`,
  muat:`....ee....|....ee....|....ee....|..eeeeee..|...eeee...|....ee....|w........w|w........w|wwwwwwwwww|gggggggggg`,
  pasang:`GGGGGGGG|GccccccG|GcceeccG|GcceeccG|GeeeeeeG|GceeeecG|GcceeccG|GccccccG|GccccccG|GGGwwGGG|GGGGGGGG`,
  bagikan:`....bb....|...bbbb...|..bbbbbb..|....bb....|ww..bb..ww|w...bb...w|w...bb...w|w........w|w........w|wwwwwwwwww`,
  centang:`.......ee|......eee|e....eee.|ee..eee..|eeeeee...|.eeee....|..ee.....`,
  silang:`rr....rr|rrr..rrr|.rrrrrr.|..rrrr..|..rrrr..|.rrrrrr.|rrr..rrr|RR....RR`,
  // tempat & kejadian
  rumah:`......rr......|....rrrrrr....|...rrrrrrrr...|..rrrRRRRrrr..|.rrrRRRRRRrrr.|rrwwwwwwwwwwrr|..wwwwwwwwww..|..wbbwwwNNww..|..wbbwwwNNww..|..wwwwwwNNww..|..ggggggNNgg..`,
  kopi:`...g..g......|..g..g.......|...g..g......|.............|wwwwwwwwww...|NNNNNNNNNNww.|wwwwwwwwww.w.|wwwwwwwwww.w.|wwwwwwwwwww..|.wwwwwwwwg...|..gggggggg...`,
  lokasi:`..rrrr..|.rrrrrr.|rrrwwrrr|rrwwwwrr|rrrwwrrr|.rrrrrr.|.RrrrrR.|..RrrR..|...RR...|...RR...`,
  kereta:`...wwwwww...|.rrrrrrrrrr.|rrccccccccrr|rrccccccccrr|rrbbbbbbbbrr|rrrrrrrrrrrr|wwwwwwwwwwww|ryyrrrrrryyr|rrrrrrrrrrrr|.GGGGGGGGGG.|..G......G..`,
  terop:`.....rr.....|....rrrr....|...rwrrwr...|..rrwrrwrr..|.rrwwrrwwrr.|rrrwwrrwwrrr|r.ww.rr.ww.r|.g........g.|.g........g.|.g........g.|.g........g.`,
  jembatan:`....gggggg....|..gggggggggg..|gggwwggwwggggg|gggggggggggggg|GG.GG....GG.GG|...GG....GG...|...GG....GG...|...GG....GG...`,
  piala:`yyyyyyyyyyyy|y.yYyyyyyy.y|y.yYyyyyyy.y|yyyYyyyyyyyy|...yyyyyy...|....yyyy....|.....oo.....|.....oo.....|...NNNNNN...|...NNNNNN...`,
  esteh:`......r..|.....r...|wwwwwwwww|.ccoccoc.|.oooocoo.|.oocoooo.|.oooooco.|..oooooo.|..nnnnnn.|..nnnnn..`,
  kanebo:`..yyyyyyyyyy|.yYyyoyyyyyy|yyyyyyyyoyyo|yyoyyyyyyyyo|yyyyyoyyyyo.|ooooooooooo.|............|..c....c....|.......c....`,
  // cuaca
  terang:`.....y.....|.y...y...y.|..y.....y..|....yyy....|...yyYyy...|yy.yYYyy.yy|...yyyyy...|....yyy....|..y.....y..|.y...y...y.|.....y.....`,
  berawan:`.....wwww.....|...wwwwwwww...|..wwwwwwwwww..|.wwwwwwwwwwww.|wwwwwwwwwwwwwg|gggggggggggggg|.GGGGGGGGGGGG.`,
  malam:`....yyyy......|..yyYYYY..Y...|.yyYYY........|yyYY..........|yyYY......Y...|yyYY..........|yyYYY.........|.yyYYYY..y....|..yyyyyyy.....|....yyyy......`,
  berawanMalam:`.......yyy....|......yyYY....|....wwyyY.....|..wwwwwwww....|.wwwwwwwwww...|wwwwwwwwwwwwg.|ggggggggggggg.|.GGGGGGGGGGG..`,
  gerimis:`.......yyy...|......yyYyy..|...wwwwyyyy..|.wwwwwwwyy...|wwwwwwwwwww..|ggggggggggg..|.............|..c...c...c..|.c...c...c...`,
  hujan:`....gggg.....|..gggggggg...|.ggggggggggg.|ggggggggggggg|GGGGGGGGGGGGG|.............|..b..b..b..b.|.b..b..b..b..|.............|...b..b..b...|..b..b..b....`,
  salju:`.....c.....|...c.c.c...|....ccc....|.c...c...c.|..c.cwc.c..|ccccwwwcccc|..c.cwc.c..|.c...c...c.|....ccc....|...c.c.c...|.....c.....`
};
GAMBAR_IKON.kosong = GAMBAR_IKON.bintang.replace(/[yYo]/g, "G");
const KANVAS_IKON = {};
(function(){
  let css = "";
  for (const nama in GAMBAR_IKON){
    const baris = GAMBAR_IKON[nama].split("|"), l = Math.max(...baris.map(b => b.length)), t = baris.length;
    const cv = document.createElement("canvas"); cv.width = cv.height = 16;
    const x = cv.getContext("2d"), ox = Math.floor((16 - l)/2), oy = Math.floor((16 - t)/2);
    const isi = (i, j) => { const h = baris[j - oy] && baris[j - oy][i - ox]; return h && h !== "." ? h : null; };
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++){
      const h = isi(i, j), tepi = !h && (isi(i-1,j) || isi(i+1,j) || isi(i,j-1) || isi(i,j+1));
      if (h || tepi){ x.fillStyle = WARNA_IKON[h || "k"]; x.fillRect(i, j, 1, 1); }
    }
    KANVAS_IKON[nama] = cv;
    css += `.ik[data-i="${nama}"]{background-image:url(${cv.toDataURL()})}\n`;
  }
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();
const amankan = t => String(t).replace(/[&<>"]/g, c => "&#" + c.charCodeAt(0) + ";");
const ikon = nama => `<i class="ik" data-i="${nama}" aria-hidden="true"></i>`;
const bintangIkon = n => `<span class="bintang" role="img" aria-label="${n} dari 3 bintang">${ikon("bintang").repeat(n)}${ikon("kosong").repeat(3 - n)}</span>`;
// Isi elemen dengan ikon + teks. HUD memanggil ini tiap frame, jadi DOM hanya disentuh kalau isinya berubah.
function tulisIkon(el, nama, teks){
  if (!el) return;
  const kunci = nama + "|" + teks; if (el._isi === kunci) return;
  el._isi = kunci; el.innerHTML = (nama ? ikon(nama) : "") + (teks ? `<span>${amankan(teks)}</span>` : "");
}
function gambarIkon(ctx, nama, x, y, uk=16){
  const halus = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  ctx.drawImage(KANVAS_IKON[nama], Math.round(x - uk/2), Math.round(y - uk/2), uk, uk); ctx.imageSmoothingEnabled = halus;
}

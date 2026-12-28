"use strict";
// ---------- Mesin Audio Akustik Nyata (Non-Looping, Ramah Telinga, 4-Fase Gas!) ----------
// Menggantikan loop MP3 1-detik yang repetitif & sawtooth kasar dengan model akustik pembakaran nyata:
// 1. Custom PeriodicWave (spektrum harmonik Fourier tiap karakter mesin: 4-Tak Matic, Racing Mberr, Bebek, 2-Tak Kolong, Vespa 2T)
// 2. 4 Fase Gas Realistis: Idle (pelan) -> Buka Gas (ngebass bertenaga) -> Konstan (rileks adem) -> Tutup Gas/Rem (engine brake + pop)
// 3. Organic Micro-Jitter (tidak ada 2 siklus pembakaran yang identik -> nol rasa "ngeloop"!)
// 4. Sepeda Gowes: hening & adem saat mengayuh (desir ban halus), klik freehub mekanis lembut HANYA saat ngerem/coasting!
// 5. Pajero/Fortuner Ugal Diesel: suara knalpot turbo-diesel Doppler pass-by berbasis jarak (keras pas nyalip, lalu menghilang!)

// (Menggunakan global `ac` & `bunyi` yang dideklarasikan di js/inti.js)

// Spektrum harmonik Fourier (real=0, imag=amplitudo harmonik 1..12) untuk karakter suara alami tanpa dengung kasar
const SPEKTRUM_MESIN = {
  matic_std:  [0, 1.0, 0.58, 0.28, 0.16, 0.08, 0.04, 0.02, 0.01],                // Bulat halus, rendah, tidak cempreng
  matic_maxi: [0, 1.0, 0.74, 0.40, 0.25, 0.14, 0.08, 0.045, 0.02],               // Maxi scooter VVA: berisi & padat, masih sopan
  matic_race: [0, 1.0, 0.85, 0.52, 0.34, 0.22, 0.14, 0.09, 0.05, 0.03],          // Ngebas dalam mberr khas knalpot racing
  drag_brong: [0, 0.9, 1.0,  0.78, 0.56, 0.42, 0.30, 0.20, 0.14, 0.09, 0.05],    // Garang terbuka bore-up
  bebek_4t:   [0, 1.0, 0.65, 0.45, 0.28, 0.16, 0.09, 0.05, 0.02],                // Ketukan 4-tak 1 silinder tegas
  duatak_rx:  [0, 0.55, 1.0, 0.82, 0.64, 0.50, 0.36, 0.24, 0.15, 0.09, 0.05],    // Garing nyaring khas pipa kolong 2-tak
  duatak_vsp:   [0, 0.85, 0.78, 0.52, 0.32, 0.18, 0.10, 0.05, 0.02],               // Hangat berkarakter khas Vespa 2T
  herex_blayer: [0, 0.85, 1.0,  0.86, 0.68, 0.52, 0.36, 0.24, 0.16, 0.10, 0.06],   // Padat mbrebet 4-tak long-stroke Herex!
  niaga_ohv:    [0, 1.0,  0.84, 0.58, 0.38, 0.24, 0.14, 0.08, 0.04],               // Berat bertenaga 150cc OHV Viar Karya
  listrik_ev:   [0, 1.0,  0.22, 0.08, 0.03],                                       // Dengung motor listrik halus hening
  diesel_suv:   [0, 1.0,  0.92, 0.64, 0.46, 0.30, 0.18, 0.12, 0.07, 0.04]          // Geraman berat turbo-diesel 4 silinder
};

const PROFIL_SUARA = {
  vario:     { nama:"Knalpot Matic Standar",      spek:"matic_std",  transmisi:"cvt",      idleHz:34, maxHz:96,  subMul:0.5, subGain:0.42, lpIdle:240, lpCruise:580,  lpLoad:1200, peakHz:165, peakGain:4.8, noiseHz:420,  noiseVol:0.036, vol:0.19, backfire:0.0  },
  kalcer:    { nama:"Knalpot Skuter Kalcer",      spek:"matic_std",  transmisi:"cvt",      idleHz:31, maxHz:88,  subMul:0.5, subGain:0.45, lpIdle:220, lpCruise:540,  lpLoad:1080, peakHz:150, peakGain:4.2, noiseHz:380,  noiseVol:0.032, vol:0.18, backfire:0.0  },
  vespa_std: { nama:"Knalpot Vespa 4-Tak Halus",  spek:"matic_std",  transmisi:"cvt",      idleHz:32, maxHz:92,  subMul:0.5, subGain:0.44, lpIdle:230, lpCruise:560,  lpLoad:1120, peakHz:160, peakGain:4.5, noiseHz:400,  noiseVol:0.032, vol:0.18, backfire:0.0  },
  aerox:     { nama:"Knalpot Racing Matic Mberr", spek:"matic_race", transmisi:"cvt_vva",  idleHz:36, maxHz:116, subMul:0.5, subGain:0.58, lpIdle:310, lpCruise:800,  lpLoad:1800, peakHz:135, peakGain:7.0, noiseHz:560,  noiseVol:0.048, vol:0.27, backfire:0.42 },
  nmax:      { nama:"Knalpot Maxi VVA Berisi",    spek:"matic_maxi", transmisi:"cvt_vva",  idleHz:35, maxHz:108, subMul:0.5, subGain:0.50, lpIdle:265, lpCruise:680,  lpLoad:1480, peakHz:148, peakGain:5.8, noiseHz:470,  noiseVol:0.040, vol:0.20, backfire:0.0  },
  pcx:       { nama:"Knalpot Maxi eSP+ Halus",    spek:"matic_std",  transmisi:"cvt",      idleHz:29, maxHz:94,  subMul:0.5, subGain:0.54, lpIdle:205, lpCruise:500,  lpLoad:1040, peakHz:118, peakGain:5.2, noiseHz:350,  noiseVol:0.027, vol:0.19, backfire:0.0  },
  drag:      { nama:"Knalpot Racing Drag 250cc",  spek:"drag_brong", transmisi:"cvt_drag", idleHz:44, maxHz:152, subMul:0.5, subGain:0.52, lpIdle:420, lpCruise:1150, lpLoad:2350, peakHz:240, peakGain:7.5, noiseHz:880,  noiseVol:0.058, vol:0.29, backfire:0.82 },
  supra:     { nama:"Knalpot Bebek 4-Tak (4 Gigi)", spek:"bebek_4t", transmisi:"gigi",     idleHz:33, maxHz:124, subMul:0.5, subGain:0.46, lpIdle:270, lpCruise:740,  lpLoad:1560, peakHz:210, peakGain:5.4, noiseHz:520,  noiseVol:0.042, vol:0.20, backfire:0.12, gigi:[0, 6.2, 11.4, 16.5, 23] },
  rxking:    { nama:"Knalpot 2-Tak RX-King (5 Gigi)", spek:"duatak_rx", transmisi:"gigi",  idleHz:52, maxHz:215, subMul:0.5, subGain:0.24, lpIdle:520, lpCruise:1450, lpLoad:2950, peakHz:640, peakGain:6.8, noiseHz:1450, noiseVol:0.056, vol:0.24, backfire:0.35, gigi:[0, 5.8, 10.6, 15.4, 20.2, 26] },
  vespa_2t:  { nama:"Knalpot 2-Tak Vespa Klasik", spek:"duatak_vsp", transmisi:"gigi",     idleHz:40, maxHz:145, subMul:0.5, subGain:0.36, lpIdle:340, lpCruise:920,  lpLoad:1850, peakHz:390, peakGain:5.8, noiseHz:820,  noiseVol:0.045, vol:0.20, backfire:0.18, gigi:[0, 7.5, 13.8, 21] },
  rb_canyon: { nama:"Freehub Roadbike (Adem)",    spek:"matic_std",  transmisi:"sepeda",   idleHz:30, maxHz:40,  subMul:0.5, subGain:0.0,  lpIdle:200, lpCruise:400,  lpLoad:600,  peakHz:200, peakGain:0.0, noiseHz:500,  noiseVol:0.022, vol:0.045, backfire:0.0, freehub:1 },
  rb_fixie:  { nama:"Doltrap Fixie (Senyap)",     spek:"matic_std",  transmisi:"sepeda",   idleHz:30, maxHz:40,  subMul:0.5, subGain:0.0,  lpIdle:200, lpCruise:400,  lpLoad:600,  peakHz:200, peakGain:0.0, noiseHz:450,  noiseVol:0.018, vol:0.040, backfire:0.0 },
  mtb:       { nama:"Ban Tahu & Freehub MTB",     spek:"matic_std",  transmisi:"sepeda",   idleHz:30, maxHz:40,  subMul:0.5, subGain:0.0,  lpIdle:200, lpCruise:400,  lpLoad:600,  peakHz:200, peakGain:0.0, noiseHz:300,  noiseVol:0.030, vol:0.060, backfire:0.0, freehub:.72, banTahu:true },
  herex:     { nama:"Knalpot Herex Blayer (5 Gigi)", spek:"herex_blayer", transmisi:"gigi", idleHz:38, maxHz:156, subMul:0.5, subGain:0.54, lpIdle:380, lpCruise:1060, lpLoad:2300, peakHz:265, peakGain:7.4, noiseHz:780,  noiseVol:0.056, vol:0.28, backfire:0.80, gigi:[0, 5.6, 10.4, 15.2, 20.0, 26] },
  aerox_mod: { nama:"Knalpot Racing VVA Brong",   spek:"drag_brong", transmisi:"cvt_vva",  idleHz:40, maxHz:134, subMul:0.5, subGain:0.58, lpIdle:360, lpCruise:960,  lpLoad:2100, peakHz:185, peakGain:7.4, noiseHz:700,  noiseVol:0.054, vol:0.28, backfire:0.65 },
  nmax_mod:  { nama:"Knalpot Bobokan Mberr",      spek:"matic_race", transmisi:"cvt_vva",  idleHz:35, maxHz:114, subMul:0.5, subGain:0.60, lpIdle:300, lpCruise:780,  lpLoad:1760, peakHz:132, peakGain:6.8, noiseHz:540,  noiseVol:0.046, vol:0.26, backfire:0.46 },
  pcx_mod:   { nama:"Knalpot Racing Proper",      spek:"matic_race", transmisi:"cvt",      idleHz:32, maxHz:104, subMul:0.5, subGain:0.56, lpIdle:265, lpCruise:700,  lpLoad:1560, peakHz:128, peakGain:6.2, noiseHz:480,  noiseVol:0.040, vol:0.24, backfire:0.32 },
  supra_mod: { nama:"Knalpot Racing Bebek (4 Gigi)", spek:"herex_blayer", transmisi:"gigi", idleHz:36, maxHz:138, subMul:0.5, subGain:0.48, lpIdle:320, lpCruise:880,  lpLoad:1900, peakHz:235, peakGain:6.6, noiseHz:640,  noiseVol:0.048, vol:0.25, backfire:0.42, gigi:[0, 6.2, 11.4, 16.5, 23] },
  selis:     { nama:"Motor Listrik Hening",       spek:"listrik_ev", transmisi:"listrik",  idleHz:90, maxHz:420, subMul:0.5, subGain:0.0,  lpIdle:350, lpCruise:900,  lpLoad:1400, peakHz:320, peakGain:2.0, noiseHz:500,  noiseVol:0.012, vol:0.065, backfire:0.0 },
  viar:      { nama:"Mesin Viar 150cc OHV (5 Gigi)", spek:"niaga_ohv", transmisi:"gigi",   idleHz:28, maxHz:98,  subMul:0.5, subGain:0.62, lpIdle:240, lpCruise:640,  lpLoad:1360, peakHz:145, peakGain:5.8, noiseHz:440,  noiseVol:0.045, vol:0.23, backfire:0.06, gigi:[0, 4.8, 8.8, 12.6, 16.5, 21] },
  cb_celeng: { nama:"Derap Kaki Babi Hutan",      spek:"matic_std",  transmisi:"celeng",   idleHz:30, maxHz:40,  subMul:0.5, subGain:0.0,  lpIdle:200, lpCruise:400,  lpLoad:600,  peakHz:200, peakGain:0.0, noiseHz:300,  noiseVol:0.0,   vol:0.0,   backfire:0.0 },
  lari:      { nama:"Derap Sepatu",               spek:"matic_std",  transmisi:"lari",     idleHz:30, maxHz:40,  subMul:0.5, subGain:0.0,  lpIdle:200, lpCruise:400,  lpLoad:600,  peakHz:200, peakGain:0.0, noiseHz:300,  noiseVol:0.0,   vol:0.0,   backfire:0.0 }
};

// Lapisan "serak": bunyi dasar knalpot (34-200 Hz) hampir tidak keluar dari speaker HP, jadi harmonik 400-3000 Hz ditambahkan
// lewat saturasi. [keras, batas atas Hz]: disetel dari ukuran lewat tiruan speaker HP; racing paling keras.
const SERAK = {
  vario:[1.5,1500], kalcer:[1.75,1400], vespa_std:[1.5,1450], pcx:[1.45,1400], nmax:[1.5,1700], supra:[1.35,1900],
  vespa_2t:[.85,2300], aerox:[1.9,2300], rxking:[1,3200], drag:[1.45,2800],
  herex:[1.75,3000], aerox_mod:[2.0,2700], nmax_mod:[1.85,2200], pcx_mod:[1.7,1950], supra_mod:[1.65,2400], viar:[1.45,1550]
};
let KURVA_SERAK = null;
function buatSerak(ctx, id){
  const [keras, atas] = SERAK[id] || [0, 1500];
  if (!KURVA_SERAK) KURVA_SERAK = Float32Array.from({ length:1024 }, (_, i) => Math.tanh((i / 511.5 - 1) * 4));
  const ws = ctx.createWaveShaper(), hp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
  ws.curve = KURVA_SERAK; hp.type = "highpass"; hp.frequency.value = 380; lp.type = "lowpass"; lp.frequency.value = atas; lp.Q.value = .5; g.gain.value = keras;
  ws.connect(hp).connect(lp).connect(g);
  return { masuk:ws, lp, g };
}

// Semua suara lewat satu pembatas supaya knalpot, klakson, dan omongan yang berbarengan tidak pecah
let PEMBATAS = null;
function keluaran(){
  if (PEMBATAS && PEMBATAS.context === ac) return PEMBATAS;
  const c = ac.createDynamicsCompressor(), g = ac.createGain();
  c.threshold.value = -8; c.knee.value = 8; c.ratio.value = 12; c.attack.value = .002; c.release.value = .12;
  g.gain.value = .72;                                       // menetralkan penguatan otomatis bawaan kompresor
  c.connect(g).connect(ac.destination);
  return PEMBATAS = c;
}

function buatPinkNoise(ctx, dur = 3) {
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + w * 0.0555179;
    b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.96900 * b2 + w * 0.1538520;
    b3 = 0.86650 * b3 + w * 0.3104856;
    b4 = 0.55000 * b4 + w * 0.5329522;
    b5 = -0.7616 * b5 - w * 0.0168980;
    d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
    b6 = w * 0.115926;
  }
  return buf;
}

function buatWave(ctx, namaSpek) {
  const arr = SPEKTRUM_MESIN[namaSpek] || SPEKTRUM_MESIN.matic_std;
  const real = new Float32Array(arr.length);
  const imag = new Float32Array(arr);
  return ctx.createPeriodicWave(real, imag, { disableNormalization: false });
}

// Daftar pilihan suara klakson (tab Klakson di menu Gayane)
const KLAKSON_LIST = [
  { id:"bawaan",     nama:"Bawaan Kendaraan", ket:"Suara klakson asli tiap kendaraan (motor, bel sepeda, peluit, selis, celeng).", pesan:"" },
  { id:"iwaktempek", nama:"Iwak Tempek!",     ket:"Rekaman viral 'Iwak tempek!' — bikin satu jalanan langsung noleh.", pesan:"IWAK TEMPEK!!" },
  { id:"hihu",       nama:"Hihu!",            ket:"Suara klakson nyentrik 'Hihu!' andalan warga Sidoarjo.", pesan:"HIHUUU!!" },
  { id:"telolet",    nama:"Telolet Basuri",   ket:"Klakson bus Basuri 6 nada, bikin bocil pinggir jalan sorak!", pesan:"TELOLET BASURI!! Om, telolet Om!" },
  { id:"bebek",      nama:"Bebek Karet",      ket:"Kwek-kwek! Klakson bebek karet mainan yang imut tapi bikin kaget.", pesan:"KWEK KWEK! Misi, Rek!" },
  { id:"ayam",       nama:"Ayam Karet",       ket:"Suara mainan ayam karet melengking turun paling nyebelin.", pesan:"KUUU-AAAK!! Minggir, Rek!" },
  { id:"sapi",       nama:"Klakson Sapi",     ket:"Mooooo! Klakson truk pantura bersuara sapi melenguh.", pesan:"MOOOOO!! Awas lewat!" },
  { id:"badut",      nama:"Terompet Badut",   ket:"Honk-honk! Dua tiupan terompet badut kocak.", pesan:"HONK-HONK! Permisi!" },
  { id:"strobo",     nama:"Tot-Wuk Patwal",   ket:"Klakson strobo mobil ugal — balas nge-dim di jalanan!", pesan:"TOT-WUK!! Minggir semua!" },
  { id:"oink",       nama:"Babi Ngamuk",      ket:"Ngrok oink ala CB Celeng, bisa dipasang di kendaraan apa saja!", pesan:"NGROK!! OINK!! Awas minggir!" }
];

const SUARA = {
  bisu: baca("gts.bisu", "0") === "1",
  motorId: "vario",
  rig: null,
  dieselRig: null,
  klaksonUgalBuf: null,
  klaksonUgalMuat: false,
  klaksonMotorBuf: null,
  klaksonMotorMuat: false,
  celengOinkBuf: null,
  celengDerapBuf: null,
  klaksonSelisBuf: null,
  khususMuat: false,
  celengDerapRig: null,
  pinkBuf: null,
  waveCache: {},
  gigiAktif: 1,
  vLalu: 0,
  rpmHalus: 0,
  bebanHalus: 0.2,
  waktuLetup: 0,
  waktuKlikHub: 0,
  apiNyala: 0,
  geberSampai: 0,
  geberPuncak: 0,

  aktif() {
    if (this.bisu) return false;
    try {
      if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      return true;
    } catch (e) { return false; }
  },

  ambilPink() {
    if (!this.pinkBuf && ac) this.pinkBuf = buatPinkNoise(ac, 3);
    return this.pinkBuf;
  },

  ambilWave(namaSpek) {
    if (!ac) return null;
    if (!this.waveCache[namaSpek]) this.waveCache[namaSpek] = buatWave(ac, namaSpek);
    return this.waveCache[namaSpek];
  },

  mulaiMesin(motorId) {
    if (motorId) this.motorId = motorId;
    if (!this.aktif()) return;
    if (this.rig) {
      this.setMotor(this.motorId);
      return;
    }
    try {
      const p = PROFIL_SUARA[this.motorId] || PROFIL_SUARA.vario;
      // 2 osilator pembakaran (fundamental + sub-bass) dengan PeriodicWave hangat
      const osc1 = ac.createOscillator();
      const osc2 = ac.createOscillator(); // harmonik detik kedua sedikit detune agar organik & penuh
      const oscSub = ac.createOscillator();
      const g2 = ac.createGain();
      const subGain = ac.createGain();
      const filtPeak = ac.createBiquadFilter();
      const filtLP = ac.createBiquadFilter();
      const noiseSrc = ac.createBufferSource();
      const noiseFilt = ac.createBiquadFilter();
      const noiseGain = ac.createGain();
      const comp = ac.createDynamicsCompressor();
      const master = ac.createGain();

      const wv = this.ambilWave(p.spek);
      osc1.setPeriodicWave(wv); osc1.frequency.value = p.idleHz;
      osc2.setPeriodicWave(wv); osc2.frequency.value = p.idleHz * 1.006;
      g2.gain.value = 0.28;
      oscSub.type = "sine"; oscSub.frequency.value = p.idleHz * p.subMul;
      subGain.gain.value = p.subGain;

      filtPeak.type = "peaking";
      filtPeak.frequency.value = p.peakHz; filtPeak.Q.value = 1.4; filtPeak.gain.value = p.peakGain;
      filtLP.type = "lowpass";
      filtLP.frequency.value = p.lpIdle; filtLP.Q.value = 0.85;

      noiseSrc.buffer = this.ambilPink(); noiseSrc.loop = true;
      noiseFilt.type = "bandpass"; noiseFilt.frequency.value = p.noiseHz; noiseFilt.Q.value = 1.1;
      noiseGain.gain.value = 0.0001;

      comp.threshold.value = -16; comp.knee.value = 18; comp.ratio.value = 4;
      master.gain.value = 0.0001;

      osc1.connect(filtPeak);
      osc2.connect(g2).connect(filtPeak);
      oscSub.connect(subGain).connect(filtPeak);
      filtPeak.connect(filtLP).connect(comp).connect(master);
      const serak = buatSerak(ac, this.motorId);
      filtPeak.connect(serak.masuk); serak.g.connect(master);
      noiseSrc.connect(noiseFilt).connect(noiseGain).connect(master);
      master.connect(keluaran());

      osc1.start(); osc2.start(); oscSub.start(); noiseSrc.start();
      this.rig = { osc1, osc2, oscSub, g2, subGain, filtPeak, filtLP, noiseFilt, noiseGain, serak, master };
      this.siapkanDiesel();
      this.muatKlaksonUgal();
      this.muatKlaksonMotor();
      this.muatSuaraKhusus();
    } catch (e) {}
  },

  muatSuaraKhusus() {
    if (this.khususMuat || !ac) return;
    this.khususMuat = true;
    const muat = (path, key) => fetch(path)
      .then(r => r.ok ? r.arrayBuffer() : null)
      .then(ab => ab ? ac.decodeAudioData(ab) : null)
      .then(buf => { if (buf) this[key] = buf; })
      .catch(() => {});
    muat("aset/suara/celeng_oink.mp3", "celengOinkBuf");
    muat("aset/suara/celeng_derap.mp3", "celengDerapBuf");
    muat("aset/suara/klakson_selis.mp3", "klaksonSelisBuf");
  },

  suaraBabi(vol = 0.42, rate = 1.0) {
    if (!this.aktif() || !ac) return;
    if (!this.celengOinkBuf) this.muatSuaraKhusus();
    if (this.celengOinkBuf) {
      try {
        const src = ac.createBufferSource(), g = ac.createGain();
        src.buffer = this.celengOinkBuf;
        src.playbackRate.value = rate * (0.94 + Math.random() * 0.14);
        g.gain.value = vol;
        src.connect(g).connect(keluaran());
        src.start();
        return;
      } catch (e) {}
    }
    // Fallback sintetis suara babi hutan
    try {
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(280, t + 0.16); o.frequency.exponentialRampToValueAtTime(110, t + 0.34);
      g.gain.setValueAtTime(0.14, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      o.connect(g).connect(keluaran()); o.start(t); o.stop(t + 0.38);
    } catch (e) {}
  },

  klaksonSelis() {
    if (!this.aktif() || !ac) return;
    if (!this.klaksonSelisBuf) this.muatSuaraKhusus();
    if (this.klaksonSelisBuf) {
      try {
        const src = ac.createBufferSource(), g = ac.createGain();
        src.buffer = this.klaksonSelisBuf;
        g.gain.value = 0.28;
        src.connect(g).connect(keluaran());
        src.start();
        return;
      } catch (e) {}
    }
    [0, 150].forEach(ms => setTimeout(() => { try { bunyi(1420, 0.11, "square", 0.07); } catch (e) {} }, ms));
  },

  updateDerapCeleng(v, aktif, boost = false) {
    if (!ac) return;
    const t = ac.currentTime;
    if (!aktif || this.bisu || v < 0.7) {
      if (this.celengDerapRig) this.celengDerapRig.g.gain.setTargetAtTime(0.0001, t, 0.06);
      return;
    }
    if (!this.celengDerapBuf) {
      this.muatSuaraKhusus();
      // Fallback ritmis kuku celeng saat buffer masih diunduh
      const langkah = typeof S !== "undefined" && S ? Math.floor(S.m / 0.85) : 0;
      if (langkah !== this.langkahLalu) { this.tapak(0.65); this.langkahLalu = langkah; }
      return;
    }
    if (!this.celengDerapRig) {
      try {
        const src = ac.createBufferSource(), g = ac.createGain();
        src.buffer = this.celengDerapBuf; src.loop = true;
        g.gain.value = 0.0001;
        src.connect(g).connect(keluaran());
        src.start();
        this.celengDerapRig = { src, g };
      } catch (e) { return; }
    }
    const sp = Math.min(1.25, v / 15.5);
    this.celengDerapRig.src.playbackRate.setTargetAtTime(0.75 + sp * 0.88 + (boost ? 0.24 : 0), t, 0.08);
    this.celengDerapRig.g.gain.setTargetAtTime(Math.min(0.46, 0.16 + sp * 0.24 + (boost ? 0.06 : 0)), t, 0.06);
  },

  muatKlaksonUgal() {
    if (this.klaksonUgalBuf || this.klaksonUgalMuat || !ac) return;
    this.klaksonUgalMuat = true;
    fetch("aset/suara/klakson_ugal.mp3")
      .then(r => r.ok ? r.arrayBuffer() : null)
      .then(ab => ab ? ac.decodeAudioData(ab) : null)
      .then(buf => { if (buf) this.klaksonUgalBuf = buf; })
      .catch(() => {});
  },

  muatKlaksonMotor() {
    if (this.klaksonMotorBuf || this.klaksonMotorMuat || !ac) return;
    this.klaksonMotorMuat = true;
    fetch("aset/suara/klakson_motor.wav")
      .then(r => r.ok ? r.arrayBuffer() : null)
      .then(ab => ab ? ac.decodeAudioData(ab) : null)
      .then(buf => { if (buf) this.klaksonMotorBuf = buf; })
      .catch(() => {});
  },

  // Rig terpisah untuk suara Turbo-Diesel Pajero/Fortuner Ugal (hanya berbunyi saat mendekat/menyalip - Doppler pass-by!)
  siapkanDiesel() {
    if (this.dieselRig || !ac) return;
    try {
      const oscD = ac.createOscillator();
      const oscSub = ac.createOscillator();
      const oscTurbo = ac.createOscillator(); // siulan turbo tipis khas Pajero/Fortuner diesel!
      const gSub = ac.createGain();
      const gTurbo = ac.createGain();
      const lp = ac.createBiquadFilter();
      const nSrc = ac.createBufferSource();
      const nFlt = ac.createBiquadFilter();
      const nG = ac.createGain();
      const master = ac.createGain();

      oscD.setPeriodicWave(this.ambilWave("diesel_suv"));
      oscD.frequency.value = 54;
      oscSub.type = "sine"; oscSub.frequency.value = 27; gSub.gain.value = 0.72;
      oscTurbo.type = "sine"; oscTurbo.frequency.value = 1950; gTurbo.gain.value = 0.025;
      lp.type = "lowpass"; lp.frequency.value = 480; lp.Q.value = 1.0;

      nSrc.buffer = this.ambilPink(); nSrc.loop = true;
      nFlt.type = "bandpass"; nFlt.frequency.value = 260; nFlt.Q.value = 1.2; nG.gain.value = 0.14;
      master.gain.value = 0.0001;

      oscD.connect(lp); oscSub.connect(gSub).connect(lp);
      oscTurbo.connect(gTurbo).connect(master);
      lp.connect(master);
      nSrc.connect(nFlt).connect(nG).connect(master);
      master.connect(keluaran());

      oscD.start(); oscSub.start(); oscTurbo.start(); nSrc.start();
      this.dieselRig = { oscD, oscSub, oscTurbo, gTurbo, lp, master };
    } catch (e) {}
  },

  // Update suara diesel berbasis jarak relatif (d = k.m - S.m): Doppler naik saat datang dari belakang, turun saat menjauh ke depan!
  updateDiesel(d, aktif) {
    if (!this.dieselRig || !ac) return;
    const t = ac.currentTime, dr = this.dieselRig;
    if (!aktif || this.bisu || Math.abs(d) > 36) {
      dr.master.gain.setTargetAtTime(0.0001, t, 0.09);
      return;
    }
    // Kedekatan 0..1 (puncak tepat saat sejajar menyalip pemain di d ≈ 0!)
    const dekat = Math.max(0, 1 - Math.abs(d) / 34);
    const vol = Math.pow(dekat, 1.55) * 0.21;
    // Efek Doppler nyata: sedikit lebih tinggi saat mendekat dari belakang (d < 0), turun berat saat menjauh ke depan (d > 0)
    const doppler = d < 0 ? 1.12 : 0.90;
    const jitter = 1 + Math.sin(t * 27) * 0.014;
    const baseHz = 56 * doppler * jitter;
    dr.oscD.frequency.setTargetAtTime(baseHz, t, 0.06);
    dr.oscSub.frequency.setTargetAtTime(baseHz * 0.5, t, 0.06);
    dr.oscTurbo.frequency.setTargetAtTime((1650 + dekat * 720) * doppler, t, 0.07);
    dr.gTurbo.gain.setTargetAtTime(0.018 * dekat, t, 0.07);
    dr.lp.frequency.setTargetAtTime(320 + dekat * 620, t, 0.06);
    dr.master.gain.setTargetAtTime(vol, t, 0.05);
  },

  setMotor(motorId) {
    if (!motorId || !PROFIL_SUARA[motorId]) return;
    this.motorId = motorId;
    if (!this.rig || !ac) return;
    const p = PROFIL_SUARA[motorId], t = ac.currentTime, r = this.rig;
    const wv = this.ambilWave(p.spek);
    r.osc1.setPeriodicWave(wv);
    r.osc2.setPeriodicWave(wv);
    r.subGain.gain.setTargetAtTime(p.subGain, t, 0.06);
    r.filtPeak.frequency.setTargetAtTime(p.peakHz, t, 0.06);
    r.filtPeak.gain.setTargetAtTime(p.peakGain, t, 0.06);
    r.noiseFilt.frequency.setTargetAtTime(p.noiseHz, t, 0.06);
    r.serak.g.gain.setTargetAtTime((SERAK[motorId] || [0])[0], t, 0.06);
  },

  hitungRpm(v, p) {
    const absV = Math.max(0, Math.abs(v));
    if (p.transmisi === "gigi" && p.gigi) {
      let g = 1;
      for (let i = 1; i < p.gigi.length - 1; i++) if (absV >= p.gigi[i]) g = i + 1;
      this.gigiAktif = g;
      const lo = p.gigi[g - 1], hi = p.gigi[g];
      const frac = Math.min(1, Math.max(0, (absV - lo) / Math.max(0.5, hi - lo)));
      return g === 1 ? frac * 0.88 : 0.36 + frac * 0.64;
    }
    if (p.transmisi === "cvt_drag") return Math.min(1, Math.pow(absV / 25.5, 0.72));
    if (p.transmisi === "cvt_vva") return Math.min(1, (absV / 23.5) * 0.86 + (absV > 15 ? (absV - 15) * 0.018 : 0));
    return Math.min(1, Math.pow(absV / 21.0, 0.84));
  },

  // Letupan knalpot racing (decel pop / backfire lembut & berkarakter, tidak memekakkan)
  letup(intensitas = 0.7) {
    if (!this.aktif() || !ac) return;
    const t = ac.currentTime;
    this.apiNyala = performance.now() + 180;
    try {
      const src = ac.createBufferSource(); src.buffer = this.ambilPink();
      const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 340 + Math.random() * 220; bp.Q.value = 1.4;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.2 * intensitas, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.11);
      src.connect(bp).connect(g).connect(keluaran());
      src.start(t, Math.random() * 1.5, 0.13);

      const th = ac.createOscillator(), tg = ac.createGain();
      th.type = "triangle";
      th.frequency.setValueAtTime(125, t); th.frequency.exponentialRampToValueAtTime(42, t + 0.085);
      tg.gain.setValueAtTime(0.16 * intensitas, t); tg.gain.exponentialRampToValueAtTime(0.0008, t + 0.09);
      th.connect(tg).connect(keluaran()); th.start(t); th.stop(t + 0.095);
    } catch (e) {}
  },

  // Klik mekanis freehub sepeda halus (HANYA saat coasting / mengerem, bukan saat mengayuh!)
  klikFreehub(vol = 0.016, nada = 1) {
    if (!ac || this.bisu) return;
    const t = ac.currentTime;
    try {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime((2400 + Math.random() * 280) * nada, t);
      o.frequency.exponentialRampToValueAtTime(1100 * nada, t + 0.014);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.016);
      o.connect(g).connect(keluaran());
      o.start(t); o.stop(t + 0.018);
    } catch (e) {}
  },

  // Satu langkah kaki: hentakan rendah + gesekan sol
  tapak(kuat = 1, tunda = 0) {
    if (!ac || this.bisu) return;
    const t = ac.currentTime + tunda, acak = .9 + Math.random() * .25;
    try {
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.setValueAtTime(135 * acak, t); o.frequency.exponentialRampToValueAtTime(52, t + 0.07);
      g.gain.setValueAtTime(0.16 * kuat, t); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.085);
      o.connect(g).connect(keluaran()); o.start(t); o.stop(t + 0.09);
      const n = ac.createBufferSource(), f = ac.createBiquadFilter(), h = ac.createGain();
      n.buffer = this.ambilPink(); f.type = "bandpass"; f.frequency.value = 1150 * acak; f.Q.value = 0.8;
      h.gain.setValueAtTime(0.13 * kuat, t); h.gain.exponentialRampToValueAtTime(0.0008, t + 0.05);
      n.connect(f).connect(h).connect(keluaran()); n.start(t, Math.random() * 2, 0.06);
    } catch (e) {}
  },
  // Kobaran api di kaki saat lari ninja (dibuat sekali, volumenya mengikuti BOOST)
  kobar(nyala) {
    if (!ac || (!this.apiRig && !nyala)) return;
    if (!this.apiRig) {
      const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      n.buffer = this.ambilPink(); n.loop = true; f.type = "bandpass"; f.frequency.value = 420; f.Q.value = 0.5; g.gain.value = 0.0001;
      n.connect(f).connect(g).connect(keluaran()); n.start(); this.apiRig = { f, g };
    }
    const t = ac.currentTime;
    this.apiRig.g.gain.setTargetAtTime(nyala ? 0.2 + Math.random() * 0.09 : 0.0001, t, nyala ? 0.05 : 0.09);
    this.apiRig.f.frequency.setTargetAtTime(nyala ? 380 + Math.random() * 260 : 300, t, 0.05);
  },
  peluit() {
    if (!this.aktif() || !ac) return;
    const t = ac.currentTime;
    try {
      const o = ac.createOscillator(), lfo = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain();
      o.type = "square"; o.frequency.value = 2350; lfo.frequency.value = 32; lg.gain.value = 170; lfo.connect(lg).connect(o.frequency);
      g.gain.setValueAtTime(0.0008, t); g.gain.linearRampToValueAtTime(0.05, t + 0.02); g.gain.setValueAtTime(0.05, t + 0.34); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.44);
      o.connect(g).connect(keluaran()); o.start(t); lfo.start(t); o.stop(t + 0.46); lfo.stop(t + 0.46);
    } catch (e) {}
  },

  // Fitur GEBER / BLAYER (tombol G saat main atau tombol 🔊 Geber di menu): hentakan gas singkat yang responsif & nyata!
  geber(motorId) {
    if (motorId) this.motorId = motorId;
    if (!this.aktif() || !ac) return;
    const p = PROFIL_SUARA[this.motorId] || PROFIL_SUARA.vario;
    if (p.transmisi === "sepeda") { this.belSepeda(); return; }
    if (p.transmisi === "lari") { for (let i = 0; i < 6; i++) this.tapak(0.8 + i * 0.05, i * (0.17 - i * 0.012)); return; }
    if (p.transmisi === "celeng") { this.suaraBabi(0.48, 1.05); return; }
    if (p.transmisi === "listrik") { this.klaksonSelis(); return; }
    const nowMs = performance.now();
    this.geberSampai = nowMs + 720;
    this.geberPuncak = nowMs + 240;
    this.apiNyala = nowMs + 360;
    // Jika sedang di menu (rig mesin belum menyala), mainkan 1 tarikan geber bersih
    if (!this.rig || (typeof S !== "undefined" && S && !S.jalan)) {
      try {
        const t = ac.currentTime;
        const osc1 = ac.createOscillator(), oscSub = ac.createOscillator();
        const subG = ac.createGain(), pk = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), out = ac.createGain();
        osc1.setPeriodicWave(this.ambilWave(p.spek));
        oscSub.type = "sine"; subG.gain.value = p.subGain;
        pk.type = "peaking"; pk.frequency.value = p.peakHz; pk.Q.value = 1.4; pk.gain.value = p.peakGain;
        lp.type = "lowpass"; lp.Q.value = 0.9;
        const puncakHz = p.idleHz + (p.maxHz - p.idleHz) * 0.88;
        osc1.frequency.setValueAtTime(p.idleHz * 1.05, t);
        osc1.frequency.exponentialRampToValueAtTime(puncakHz, t + 0.24);
        osc1.frequency.exponentialRampToValueAtTime(p.idleHz * 1.04, t + 0.78);
        oscSub.frequency.setValueAtTime(p.idleHz * p.subMul, t);
        oscSub.frequency.exponentialRampToValueAtTime(puncakHz * p.subMul, t + 0.24);
        oscSub.frequency.exponentialRampToValueAtTime(p.idleHz * p.subMul, t + 0.78);
        lp.frequency.setValueAtTime(p.lpIdle * 1.2, t);
        lp.frequency.exponentialRampToValueAtTime(p.lpLoad * 1.12, t + 0.24);
        lp.frequency.exponentialRampToValueAtTime(p.lpIdle, t + 0.78);
        out.gain.setValueAtTime(0.001, t);
        out.gain.linearRampToValueAtTime(p.vol * 1.45, t + 0.12);
        out.gain.setValueAtTime(p.vol * 1.28, t + 0.28);
        out.gain.exponentialRampToValueAtTime(0.0008, t + 0.82);
        osc1.connect(pk); oscSub.connect(subG).connect(pk);
        pk.connect(lp).connect(out).connect(keluaran());
        const serak = buatSerak(ac, this.motorId); pk.connect(serak.masuk); serak.g.connect(out);
        osc1.start(t); oscSub.start(t); osc1.stop(t + 0.85); oscSub.stop(t + 0.85);
      } catch (e) {}
    }
    if (p.backfire >= 0.3) setTimeout(() => this.letup(p.backfire * 0.85), 320);
  },

  // Update real-time 4-Fase Gas: Idle -> Buka Gas (akselerasi/boost) -> Konstan (adem rileks) -> Tutup Gas (rem/engine brake)!
  updateMesin(v, jalan, rem = false, motorId = null, wheelie = 0) {
    if (motorId && motorId !== this.motorId) this.setMotor(motorId);
    if (!this.rig || !ac) return;
    const t = ac.currentTime, r = this.rig, nowMs = performance.now();
    const p = PROFIL_SUARA[this.motorId] || PROFIL_SUARA.vario;
    const kobaran = p.transmisi === "lari" && jalan && !this.bisu && typeof S !== "undefined" && S && S.boosting;
    this.kobar(kobaran);
    if (!jalan || this.bisu) {
      r.master.gain.setTargetAtTime(0.0001, t, 0.08);
      r.noiseGain.gain.setTargetAtTime(0.0001, t, 0.08);
      if (this.dieselRig) this.dieselRig.master.gain.setTargetAtTime(0.0001, t, 0.08);
      if (this.celengDerapRig) this.celengDerapRig.g.gain.setTargetAtTime(0.0001, t, 0.06);
      if (this.klaksonUgalAktif) this.stopTotWuk();
      this.vLalu = v;
      return;
    }

    // Mode CB Celeng: mesin mati, diganti audio asli derap kaki babi hutan lari mengikuti kecepatan!
    if (p.transmisi === "celeng") {
      r.master.gain.setTargetAtTime(0.0001, t, 0.05);
      r.noiseGain.gain.setTargetAtTime(0.0001, t, 0.05);
      const boostAktif = typeof S !== "undefined" && S && S.boosting;
      this.updateDerapCeleng(v, true, boostAktif);
      this.vLalu = v;
      return;
    } else if (this.celengDerapRig) {
      this.celengDerapRig.g.gain.setTargetAtTime(0.0001, t, 0.06);
    }

    // Mode Motor / Sepeda Listrik (Selis): hening saat diam, dengung motor listrik lembut saat melaju!
    if (p.transmisi === "listrik") {
      const sp = Math.min(1, Math.max(0, v / 14));
      const fEv = 110 + sp * 360 + (typeof S !== "undefined" && S && S.boosting ? 75 : 0);
      r.osc1.frequency.setTargetAtTime(fEv, t, 0.06);
      r.osc2.frequency.setTargetAtTime(fEv * 2.01, t, 0.06);
      r.g2.gain.setTargetAtTime(0.14 * sp, t, 0.06);
      r.subGain.gain.setTargetAtTime(0.0001, t, 0.05);
      r.filtLP.frequency.setTargetAtTime(420 + sp * 980, t, 0.06);
      r.noiseFilt.frequency.setTargetAtTime(360 + sp * 420, t, 0.08);
      r.noiseGain.gain.setTargetAtTime(v > 0.8 ? 0.008 + sp * 0.012 : 0.0001, t, 0.08);
      r.master.gain.setTargetAtTime(v > 0.6 ? (0.018 + sp * 0.048) : 0.0001, t, 0.06);
      this.vLalu = v;
      return;
    }

    // Mode lari: mesin diam, tiap setengah putaran kaki terdengar satu langkah
    if (p.transmisi === "lari") {
      r.master.gain.setTargetAtTime(0.0001, t, 0.05);
      const langkah = typeof S !== "undefined" && S ? Math.floor(S.m / 1.65) : 0;
      if (langkah !== this.langkahLalu && v > 0.8 && !(wheelie > 0.95)) this.tapak(kobaran ? 0.75 : 1);
      this.langkahLalu = langkah; this.vLalu = v;
      return;
    }

    // Mode Sepeda Gowes: Hening & nyaman saat mengayuh, klik freehub halus HANYA saat ngerem/coasting!
    if (p.transmisi === "sepeda") {
      const sp = Math.min(1, Math.max(0, v / 16));
      const tahu = p.banTahu;                                  // kembangan ban MTB berdengung mengikuti laju
      r.master.gain.setTargetAtTime(v > 1.2 ? (tahu ? 0.018 + sp * 0.03 : 0.015) : 0.0001, t, 0.08);
      r.osc1.frequency.setTargetAtTime(tahu ? 24 + v * 7.5 : 28, t, 0.1);
      r.subGain.gain.setTargetAtTime(0.0001, t, 0.06);
      r.g2.gain.setTargetAtTime(0.0001, t, 0.06);
      r.filtLP.frequency.setTargetAtTime(tahu ? 340 : 160, t, 0.1);
      // Desir ban & angin super pelan (tidak bikin pusing)
      r.noiseFilt.frequency.setTargetAtTime(tahu ? 210 + sp * 300 : 320 + sp * 460, t, 0.08);
      r.noiseGain.gain.setTargetAtTime(v > 1.2 ? (0.008 + sp * 0.014) * (tahu ? 1.6 : 1) : 0.0001, t, 0.08);
      // Freehub jangkrik halus hanya saat mengerem/coasting (bukan Fixie doltrap!)
      if (p.freehub && rem && v > 2.5) {
        const jedaMs = Math.max(48, 130 - v * 4.5) / p.freehub;
        if (nowMs - this.waktuKlikHub > jedaMs) {
          this.waktuKlikHub = nowMs;
          this.klikFreehub(0.014 + sp * 0.01, p.freehub);
        }
      }
      this.vLalu = v;
      return;
    }

    // Deteksi 4 Fase Gas Motor Nyata!
    const dv = v - this.vLalu;
    const sedangGeber = nowMs < this.geberSampai;
    const boostAktif = typeof S !== "undefined" && S && S.boosting;
    const bukaGas = !rem && (dv > 0.035 || boostAktif || wheelie > 0.25 || sedangGeber);
    const tutupGas = rem || dv < -0.05;
    const diam = v < 0.8 && !sedangGeber;

    // Target Beban Mesin (Load 0..1): Buka Gas = tinggi & bertenaga; Konstan = rileks adem; Tutup Gas = turun rendah!
    let targetLoad = diam ? 0.12 : sedangGeber ? 1.0 : tutupGas ? 0.14 : bukaGas ? (boostAktif ? 1.0 : 0.78) : 0.36;
    this.bebanHalus += (targetLoad - this.bebanHalus) * 0.12;

    // Target RPM mulus + hentakan jika sedang Geber
    let targetRpm = this.hitungRpm(v, p) + (boostAktif ? 0.18 : 0) + wheelie * 0.16;
    if (sedangGeber) {
      const fG = nowMs < this.geberPuncak ? 1.0 : Math.max(0.25, (this.geberSampai - nowMs) / 480);
      targetRpm = Math.max(targetRpm, 0.35 + fG * 0.68);
    }
    this.rpmHalus += (Math.min(1.16, targetRpm) - this.rpmHalus) * (sedangGeber ? 0.24 : 0.14);

    // Organic Micro-Jitter (kombinasi 3 frekuensi tak selaras -> nol pola ngeloop!)
    const jitter = 1 + Math.sin(t * 17.3) * 0.007 + Math.sin(t * 31.7) * 0.005 + Math.sin(t * 7.1) * 0.006;
    const freq = (p.idleHz + (p.maxHz - p.idleHz) * this.rpmHalus) * jitter;

    // Filter LP mengikuti beban gas: pas jalan konstan suara adem bulat, pas buka gas/boost raungan terbuka!
    const lpTarget = diam
      ? p.lpIdle
      : p.lpCruise + (p.lpLoad - p.lpCruise) * this.bebanHalus;
    const volTarget = p.vol * (diam ? 0.38 : (0.48 + this.bebanHalus * 0.56 + this.rpmHalus * 0.24));

    r.osc1.frequency.setTargetAtTime(freq, t, 0.045);
    r.osc2.frequency.setTargetAtTime(freq * (1.005 + this.bebanHalus * 0.004), t, 0.045);
    r.oscSub.frequency.setTargetAtTime(freq * p.subMul, t, 0.045);
    r.g2.gain.setTargetAtTime(0.18 + this.bebanHalus * 0.22, t, 0.06);
    r.subGain.gain.setTargetAtTime(p.subGain * (0.75 + this.bebanHalus * 0.4), t, 0.06);
    r.filtLP.frequency.setTargetAtTime(lpTarget, t, 0.06);
    r.noiseFilt.frequency.setTargetAtTime(p.noiseHz * (0.85 + this.rpmHalus * 0.55), t, 0.06);
    r.noiseGain.gain.setTargetAtTime(p.noiseVol * (0.3 + this.bebanHalus * 0.9), t, 0.06);
    const sr = SERAK[this.motorId];
    if (sr) r.serak.lp.frequency.setTargetAtTime(sr[1] * (0.7 + this.bebanHalus * 0.4), t, 0.06);
    // Knalpot mengalah sebentar saat ada yang bicara supaya omongannya jelas
    const mengalah = typeof UCAPAN !== "undefined" && (UCAPAN.bicara("dekat") || UCAPAN.bicara("warga")) ? 0.55 : 1;
    r.master.gain.setTargetAtTime(volTarget * mengalah, t, mengalah < 1 ? 0.05 : 0.12);

    // Letupan halus khas knalpot racing saat tutup gas / rem dari kecepatan tinggi
    if (p.backfire > 0.15 && tutupGas && v > 10 && (t - this.waktuLetup) > (0.45 + Math.random() * 0.35)) {
      if (Math.random() < p.backfire * 0.7) {
        this.letup(p.backfire * 0.75);
        this.waktuLetup = t;
      }
    }
    this.vLalu = v;
  },

  palang() {
    if (!this.aktif()) return;
    [880, 740].forEach((f, i) => setTimeout(() => { try { bunyi(f, 0.14, "sine", 0.05); } catch (e) {} }, i * 160));
  },
  belSepeda() {
    if (!this.aktif() || !ac) return;
    const t = ac.currentTime;
    [0, 0.14].forEach(d => {
      try {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = "sine"; o.frequency.setValueAtTime(1960, t + d);
        g.gain.setValueAtTime(0.075, t + d); g.gain.exponentialRampToValueAtTime(0.0008, t + d + 0.17);
        o.connect(g).connect(keluaran()); o.start(t + d); o.stop(t + d + 0.19);
      } catch (e) {}
    });
  },
  telolet() {
    if (!this.aktif()) return;
    [[523,0],[659,120],[784,240],[659,360],[784,480],[1046,620]].forEach(([f, ms]) => {
      setTimeout(() => { try { bunyi(f, 0.14, "triangle", 0.07); } catch (e) {} }, ms);
    });
  },
  // Tombol TIN!: rekaman klakson motor asli (desibel setara knalpot)
  tin() {
    if (!this.aktif() || !ac) return;
    if (!this.klaksonMotorBuf) { this.muatKlaksonMotor(); bunyi(520, .22, "square", .11); bunyi(1036, .22, "square", .11); return; }
    const src = ac.createBufferSource(), g = ac.createGain();
    src.buffer = this.klaksonMotorBuf;
    g.gain.value = 0.22;
    src.connect(g).connect(keluaran());
    src.start();
  },
  klaksonCache: {},
  putarBerkasKlakson(url, vol = 0.65) {
    if (!this.aktif() || !ac) return;
    const hit = this.klaksonCache[url];
    if (hit && hit.buf) {
      try {
        const src = ac.createBufferSource(), g = ac.createGain();
        src.buffer = hit.buf;
        g.gain.value = vol;
        src.connect(g).connect(keluaran());
        src.start();
        return;
      } catch (e) {}
    }
    // Putar langsung lewat HTMLAudio pada klik pertama selagi buffer didecode agar langsung berbunyi
    try { const a = new Audio(url); a.volume = Math.min(1, vol + 0.2); a.play().catch(() => {}); } catch (e) {}
    if (!hit) {
      this.klaksonCache[url] = { muat: true, buf: null };
      fetch(url)
        .then(r => r.ok ? r.arrayBuffer() : null)
        .then(ab => ab && ac ? ac.decodeAudioData(ab).catch(() => null) : null)
        .then(buf => { if (buf) this.klaksonCache[url].buf = buf; })
        .catch(() => {});
    }
  },
  klaksonBebek() {
    if (!this.aktif() || !ac) return;
    [0, 0.19].forEach(dt => {
      const t = ac.currentTime + dt;
      const o = ac.createOscillator(), bp = ac.createBiquadFilter(), g = ac.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(520, t);
      o.frequency.exponentialRampToValueAtTime(340, t + 0.13);
      bp.type = "bandpass"; bp.Q.value = 5.5;
      bp.frequency.setValueAtTime(1650, t);
      bp.frequency.exponentialRampToValueAtTime(880, t + 0.13);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.32, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      o.connect(bp).connect(g).connect(keluaran());
      o.start(t); o.stop(t + 0.16);
    });
  },
  klaksonAyam() {
    if (!this.aktif() || !ac) return;
    const t = ac.currentTime;
    const o = ac.createOscillator(), lfo = ac.createOscillator(), lfoG = ac.createGain();
    const bp = ac.createBiquadFilter(), g = ac.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(760, t);
    o.frequency.linearRampToValueAtTime(980, t + 0.12);
    o.frequency.exponentialRampToValueAtTime(290, t + 0.72);
    lfo.frequency.value = 28; lfoG.gain.value = 32;
    lfo.connect(lfoG).connect(o.frequency);
    bp.type = "bandpass"; bp.Q.value = 3.8;
    bp.frequency.setValueAtTime(1850, t);
    bp.frequency.exponentialRampToValueAtTime(720, t + 0.72);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.28, t + 0.05);
    g.gain.setValueAtTime(0.25, t + 0.50);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.76);
    o.connect(bp).connect(g).connect(keluaran());
    o.start(t); lfo.start(t); o.stop(t + 0.78); lfo.stop(t + 0.78);
  },
  klaksonSapi() {
    if (!this.aktif() || !ac) return;
    const t = ac.currentTime;
    const o = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(145, t);
    o.frequency.linearRampToValueAtTime(168, t + 0.22);
    o.frequency.exponentialRampToValueAtTime(108, t + 0.82);
    lp.type = "bandpass"; lp.Q.value = 3.2;
    lp.frequency.setValueAtTime(340, t);
    lp.frequency.linearRampToValueAtTime(680, t + 0.25);
    lp.frequency.exponentialRampToValueAtTime(310, t + 0.82);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.38, t + 0.08);
    g.gain.setValueAtTime(0.32, t + 0.58);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
    o.connect(lp).connect(g).connect(keluaran());
    o.start(t); o.stop(t + 0.88);
  },
  klaksonBadut() {
    if (!this.aktif() || !ac) return;
    [[0, 466, 0.14], [0.18, 523, 0.20]].forEach(([dt, f, dur]) => {
      const t = ac.currentTime + dt;
      [1, 1.49, 2.02].forEach((mul, idx) => {
        const o = ac.createOscillator(), bp = ac.createBiquadFilter(), g = ac.createGain();
        o.type = "sawtooth";
        o.frequency.setValueAtTime(f * mul * 0.96, t);
        o.frequency.linearRampToValueAtTime(f * mul, t + 0.04);
        bp.type = "bandpass"; bp.frequency.value = 1250; bp.Q.value = 2.4;
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.16 / (idx + 1), t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        o.connect(bp).connect(g).connect(keluaran());
        o.start(t); o.stop(t + dur + 0.02);
      });
    });
  },
  klaksonBasuri() {
    if (!this.aktif() || !ac) return;
    // Melodi klakson Basuri 6 nada khas bus pariwisata Jawa Timur
    const nada = [[587,0,.11],[659,.11,.11],[784,.22,.14],[659,.37,.11],[784,.48,.12],[880,.60,.24]];
    nada.forEach(([f, dt, dur]) => {
      const t = ac.currentTime + dt;
      const o1 = ac.createOscillator(), o2 = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain();
      o1.type = "sawtooth"; o2.type = "square";
      o1.frequency.setValueAtTime(f, t); o2.frequency.setValueAtTime(f * 1.006, t);
      lp.type = "lowpass"; lp.frequency.value = 2200;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o1.connect(lp); o2.connect(lp); lp.connect(g).connect(keluaran());
      o1.start(t); o2.start(t); o1.stop(t + dur + 0.02); o2.stop(t + dur + 0.02);
    });
  },
  klaksonPilihan(id, mp) {
    if (!this.aktif()) return;
    if (id === "iwaktempek") { this.putarBerkasKlakson("aset/suara/loading_tap.mp3?v=71", 0.72); return; }
    if (id === "hihu")       { this.putarBerkasKlakson("aset/suara/klakson_hihu.mp3?v=72", 0.72); return; }
    if (id === "telolet")    { this.klaksonBasuri(); return; }
    if (id === "bebek")      { this.klaksonBebek(); return; }
    if (id === "ayam")       { this.klaksonAyam(); return; }
    if (id === "sapi")       { this.klaksonSapi(); return; }
    if (id === "badut")      { this.klaksonBadut(); return; }
    if (id === "strobo")     { this.totWuk(); return; }
    if (id === "oink")       { this.putarBerkasKlakson("aset/suara/celeng_oink.mp3", 0.68); return; }
    // Bawaan kendaraan
    if (mp && mp.lari)         { this.peluit(); return; }
    if (mp && mp.celeng)       { this.suaraBabi(0.48, 1.0); return; }
    if (mp && mp.listrik)      { this.klaksonSelis(); return; }
    if (mp && mp.gowes)        { this.belSepeda(); return; }
    this.tin();
  },
  klaksonUgalAktif: null,
  stopTotWuk() {
    const a = this.klaksonUgalAktif;
    if (!a || !ac) return;
    this.klaksonUgalAktif = null;
    try {
      const t = ac.currentTime;
      a.g.gain.cancelScheduledValues(t);
      a.g.gain.setTargetAtTime(0.0001, t, 0.04);
      a.src.stop(t + 0.18);
    } catch (e) {}
  },
  totWuk() {
    if (!this.aktif() || !ac) return;
    this.stopTotWuk();
    if (!this.klaksonUgalBuf) this.muatKlaksonUgal();
    if (this.klaksonUgalBuf) {
      try {
        const src = ac.createBufferSource(), g = ac.createGain();
        src.buffer = this.klaksonUgalBuf;
        g.gain.value = 0.13; // sedikit di bawah knalpot standar di speaker HP: peringatan, bukan suara utama
        src.connect(g).connect(keluaran());
        const ref = { src, g };
        this.klaksonUgalAktif = ref;
        src.onended = () => { if (this.klaksonUgalAktif === ref) this.klaksonUgalAktif = null; };
        src.start();
        return;
      } catch (e) {}
    }
    [[680,0,.12],[680,145,.12],[500,310,.14],[780,470,.16]].forEach(([f, ms, d]) => {
      setTimeout(() => { try { bunyi(f, d, "sawtooth", 0.08); } catch (e) {} }, ms);
    });
  },
  mogok(jenis) {
    if (!this.aktif() || !ac) return;
    const t = ac.currentTime;
    try {
      const src = ac.createBufferSource(); src.buffer = this.ambilPink();
      const bp = ac.createBiquadFilter(); bp.type = "bandpass";
      bp.frequency.setValueAtTime(jenis === "banjir" ? 520 : 220, t);
      bp.frequency.exponentialRampToValueAtTime(120, t + 0.45);
      const g = ac.createGain(); g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      src.connect(bp).connect(g).connect(keluaran()); src.start(t); src.stop(t + 0.6);
      [0, 0.22, 0.46].forEach((d, i) => setTimeout(() => { try { bunyi(115 - i * 24, 0.16, "triangle", 0.08); } catch (e) {} }, d * 1000));
    } catch (e) {}
  },
  suaraKereta() {
    if (!this.aktif()) return;
    [0, 340, 680].forEach(ms => setTimeout(() => { try { bunyi(980, 0.16, "triangle", 0.08); bunyi(1470, 0.12, "sine", 0.04); } catch (e) {} }, ms));
  },
  suaraHoreg() {
    if (!this.aktif()) return;
    [0, 210, 420, 630].forEach((ms, i) => setTimeout(() => { try { bunyi(i % 2 ? 72 : 56, 0.15, "sine", 0.10); } catch (e) {} }, ms));
  },
  suaraBakso() {
    if (!this.aktif()) return;
    [0, 170, 340].forEach(ms => setTimeout(() => { try { bunyi(1960, 0.07, "sine", 0.05); } catch (e) {} }, ms));
  },
  suaraPickup() {
    if (!this.aktif()) return;
    [587, 880, 1175].forEach((f, i) => setTimeout(() => { try { bunyi(f, 0.11, "sine", 0.07); } catch (e) {} }, i * 75));
  },
  sirineRig: null,
  buatSirine() {
    if (this.sirineRig || !ac) return;
    try {
      const osc = ac.createOscillator(), bp = ac.createBiquadFilter(), g = ac.createGain();
      osc.type = "triangle"; osc.frequency.value = 680;
      bp.type = "bandpass"; bp.frequency.value = 920; bp.Q.value = 2.2;
      g.gain.value = 0.0001;
      osc.connect(bp).connect(g).connect(keluaran());
      osc.start();
      this.sirineRig = { osc, bp, g, fase: 0, lastMs: performance.now() };
    } catch (e) {}
  },
  updateSirine(aktif, intensitas = 0.4) {
    if (!aktif || !this.aktif() || !ac) { this.stopSirine(); return; }
    if (!this.sirineRig) this.buatSirine();
    const sr = this.sirineRig;
    if (!sr) return;
    const now = performance.now();
    const dt = Math.min(0.06, Math.max(0, (now - sr.lastMs) / 1000)); sr.lastMs = now;
    const k = Math.max(0, Math.min(1, intensitas));
    const speed = 1.35 + k * 2.1;
    sr.fase = (sr.fase + dt * speed) % 1;
    // Pola wail/yelp PJR lembut (tidak menenggelamkan knalpot)
    const sweep = 0.5 - 0.5 * Math.cos(sr.fase * Math.PI * 2);
    const freq = 610 + sweep * (340 + k * 140);
    const t = ac.currentTime;
    sr.osc.frequency.setTargetAtTime(freq, t, 0.03);
    sr.g.gain.setTargetAtTime(0.028 + k * 0.065, t, 0.06);
  },
  stopSirine() {
    const sr = this.sirineRig;
    if (!sr || !ac) return;
    try { sr.g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.05); } catch (e) {}
  },
  tabrakPalang() {
    if (!this.aktif() || !ac) return;
    try {
      const t = ac.currentTime;
      const src = ac.createBufferSource(); src.buffer = this.ambilPink();
      const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.setValueAtTime(980, t); bp.Q.value = 1.4;
      const g = ac.createGain(); g.gain.setValueAtTime(0.24, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      src.connect(bp).connect(g).connect(keluaran()); src.start(t); src.stop(t + 0.30);
      bunyi(160, 0.16, "sawtooth", 0.14);
      setTimeout(() => { try { bunyi(420, 0.12, "square", 0.09); } catch (e) {} }, 55);
    } catch (e) {}
  },
  megafon() {
    if (!this.aktif() || !ac) return;
    try {
      bunyi(1240, 0.07, "square", 0.045);
      setTimeout(() => { try { bunyi(860, 0.09, "square", 0.04); } catch (e) {} }, 85);
    } catch (e) {}
  },
  ditangkapPolisi() {
    if (!this.aktif() || !ac) return;
    try {
      const t = ac.currentTime;
      const src = ac.createBufferSource(); src.buffer = this.ambilPink();
      const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.setValueAtTime(1600, t); bp.frequency.exponentialRampToValueAtTime(620, t + 0.55);
      const g = ac.createGain(); g.gain.setValueAtTime(0.14, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.60);
      src.connect(bp).connect(g).connect(keluaran()); src.start(t); src.stop(t + 0.62);
      [[960, 0, .14], [640, 160, .14], [960, 340, .18], [640, 540, .24]].forEach(([f, ms, d]) => {
        setTimeout(() => { try { bunyi(f, d, "triangle", 0.09); } catch (e) {} }, ms);
      });
    } catch (e) {}
  },
  toggle() {
    this.bisu = !this.bisu;
    tulis("gts.bisu", this.bisu ? "1" : "0");
    if (this.bisu && ac) UCAPAN.hentiSemua();
    if (this.rig && ac) this.rig.master.gain.setTargetAtTime(this.bisu ? 0.0001 : 0.025, ac.currentTime, 0.05);
    if (this.dieselRig && ac) this.dieselRig.master.gain.setTargetAtTime(0.0001, ac.currentTime, 0.05);
    if (this.celengDerapRig && ac) this.celengDerapRig.g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.05);
    if (this.sirineRig && ac) this.sirineRig.g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.05);
    if (typeof BGM !== "undefined"){
      if (!this.bisu && BGM.nyala) BGM.jalankan(); else BGM.perbaruiGain();
    }
    return this.bisu;
  }
};

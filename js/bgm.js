"use strict";
// ---------- BGM 16-Bit Dinamis (Web Audio, 0 KB aset eksternal) ----------
// 3 suasana musik otomatis:
//   - "menu"  : Sore Ngopi di Sidoarjo (102 BPM, chill tropical lo-fi arcade)
//   - "jalan" : Nyelip Macet Gas Pol!  (134 BPM, upbeat 16-bit OutRun funk + kilau saat BOOST)
//   - "kejar" : Kejaran Polisi PJR     (154 BPM, tegang & cepat)
// Fitur: lookahead scheduler stabil, auto-ducking saat tokoh berbicara (UCAPAN),
//        otomatis redup saat jeda, hening saat tab tersembunyi, dan sinkron dengan tombol bisu.

const BGM = (() => {
  let nyala = baca("gts.bgm", "1") !== "0";
  let mode = "menu";          // "menu" | "jalan" | "kejar"
  let mulaiJalan = false;
  let timer = 0;
  let langkah = 0;
  let waktuBerikut = 0;
  let bus = null;             // { masuk, lp, vol, duck }
  let noiseBuf = null;
  let boostAktif = false;
  let jedaAktif = false;
  let finishAktif = false;

  const midiHz = m => 440 * Math.pow(2, (m - 69) / 12);

  // ===== KOMPOSISI 16-BIT (tiap langkah = 1/16 beat, 64 langkah = 4 bar) =====
  // 1. MENU — "Sore Ngopi" (102 BPM, F Mayor / Dm7 hangat bernuansa tropis)
  const MENU_BASS = [
    41,0,0,0, 0,0,41,0, 45,0,0,0, 48,0,0,0,
    43,0,0,0, 0,0,43,0, 47,0,0,0, 50,0,48,0,
    40,0,0,0, 0,0,40,0, 43,0,0,0, 47,0,0,0,
    45,0,0,0, 0,0,45,0, 48,0,0,0, 43,0,45,0
  ];
  const MENU_CHORD = [
    [53,57,60,64], [55,59,62,64], [52,55,59,62], [57,60,64,67]
  ];
  const MENU_LEAD = [
    69,0,72,0, 74,0,0,72, 69,0,67,0, 65,0,0,0,
    67,0,69,0, 71,0,0,69, 67,0,64,0, 62,0,0,0,
    64,0,67,0, 71,0,0,69, 67,0,64,0, 62,0,64,0,
    69,0,72,0, 76,0,74,0, 72,0,69,0, 67,0,0,0
  ];

  // 2. JALAN — "Nyelip Macet" (134 BPM, Am -> F -> C -> G, funky arcade highway!)
  const JALAN_BASS = [
    45,0,45,0, 0,48,0,45, 52,0,48,0, 45,0,43,0,
    41,0,41,0, 0,45,0,41, 48,0,45,0, 41,0,43,0,
    48,0,48,0, 0,52,0,48, 55,0,52,0, 48,0,47,0,
    43,0,43,0, 0,47,0,43, 50,0,47,0, 43,45,47,0
  ];
  const JALAN_CHORD = [
    [57,60,64], [53,57,60], [60,64,67], [55,59,62]
  ];
  const JALAN_LEAD = [
    72,0,76,0, 79,0,76,74, 72,0,69,0, 72,0,0,0,
    69,0,72,0, 76,0,74,72, 69,0,65,0, 69,0,0,0,
    72,0,74,0, 76,0,79,0,  81,0,79,76, 74,0,72,0,
    74,0,76,0, 79,0,76,74, 71,0,74,0, 76,0,0,0
  ];
  const JALAN_LEAD2 = [
    81,0,79,0, 76,0,74,72, 76,0,79,0, 81,0,0,0,
    77,0,76,0, 72,0,74,76, 77,0,76,0, 72,0,0,0,
    79,0,76,0, 72,0,74,76, 79,0,81,0, 84,0,0,0,
    83,0,79,0, 76,0,74,71, 74,0,76,0, 79,0,0,0
  ];

  // 3. KEJAR — "Kejaran PJR" (154 BPM, E minor tegang & memacu adrenalin)
  const KEJAR_BASS = [
    40,40,0,40, 43,0,40,0, 45,0,43,0, 42,0,40,0,
    40,40,0,40, 47,0,45,0, 43,0,42,0, 40,0,38,0,
    36,36,0,36, 40,0,36,0, 43,0,40,0, 38,0,36,0,
    38,38,0,38, 42,0,45,0, 47,0,45,0, 42,43,45,47
  ];
  const KEJAR_CHORD = [
    [52,55,59], [52,55,62], [48,52,55], [50,54,59]
  ];
  const KEJAR_LEAD = [
    76,0,79,0, 76,75,76,0, 79,0,83,0, 79,0,76,0,
    74,0,76,0, 79,0,76,0,  74,0,71,0, 74,0,0,0,
    72,0,76,0, 79,0,76,72, 74,0,76,0, 79,0,0,0,
    83,0,81,0, 79,0,76,74, 76,0,79,0, 83,0,0,0
  ];

  function buatNoise(ctx) {
    const len = Math.floor(ctx.sampleRate * 0.25);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  function pastikanBus() {
    if (!ac) return null;
    if (bus && bus.ctx === ac) return bus;
    const masuk = ac.createGain();
    const lp = ac.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 3000;
    lp.Q.value = 0.7;
    const duck = ac.createGain();
    duck.gain.value = 1;
    const vol = ac.createGain();
    vol.gain.value = 0.0001;
    masuk.connect(lp).connect(duck).connect(vol).connect(keluaran());
    noiseBuf = buatNoise(ac);
    bus = { ctx: ac, masuk, lp, duck, vol };
    return bus;
  }

  function nada(t, freq, dur, jenis, gainVal, detune = 0) {
    if (!bus || !freq) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = jenis;
    o.frequency.setValueAtTime(freq, t);
    if (detune) o.detune.setValueAtTime(detune, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.03, dur));
    o.connect(g).connect(bus.masuk);
    o.start(t);
    o.stop(t + Math.max(0.04, dur) + 0.015);
  }

  function kick(t, kuat = 0.34) {
    if (!bus) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(135, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.09);
    g.gain.setValueAtTime(kuat, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g).connect(bus.masuk);
    o.start(t); o.stop(t + 0.13);
  }

  function snare(t, kuat = 0.13) {
    if (!bus || !noiseBuf) return;
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const hp = ac.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 1100;
    const g = ac.createGain();
    g.gain.setValueAtTime(kuat, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
    s.connect(hp).connect(g).connect(bus.masuk);
    s.start(t); s.stop(t + 0.095);
    nada(t, 195, 0.055, "triangle", kuat * 0.65);
  }

  function hat(t, kuat = 0.05, panjang = 0.035) {
    if (!bus || !noiseBuf) return;
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const hp = ac.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 5200;
    const g = ac.createGain();
    g.gain.setValueAtTime(kuat, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + panjang);
    s.connect(hp).connect(g).connect(bus.masuk);
    s.start(t); s.stop(t + panjang + 0.01);
  }

  function bpmAktif() {
    if (mode === "kejar") return 154;
    if (mode === "jalan") return boostAktif ? 142 : 134;
    return 102;
  }

  function jadwalLangkah(s, t, dur16) {
    const idx = s % 64;
    const bar = (idx >> 4) & 3;
    const beat = idx & 15;
    const putaran2 = ((s >> 6) & 1) === 1;

    if (mode === "menu") {
      // Chill lo-fi 16-bit
      const b = MENU_BASS[idx];
      if (b) nada(t, midiHz(b), dur16 * 3.2, "triangle", 0.24);
      if (beat === 0 || beat === 6 || beat === 12) {
        const ch = MENU_CHORD[bar];
        const k = beat === 0 ? 0.065 : 0.045;
        ch.forEach((n, i) => nada(t + i * 0.008, midiHz(n), dur16 * 3.4, "triangle", k));
      }
      const l = MENU_LEAD[idx];
      if (l) {
        nada(t, midiHz(l), dur16 * 1.9, "square", 0.058, 3);
        nada(t, midiHz(l), dur16 * 2.1, "triangle", 0.055, -3);
      }
      if (beat === 0 || beat === 10) kick(t, 0.24);
      if (beat === 4 || beat === 12) snare(t, 0.075);
      if (beat % 2 === 0) hat(t, beat % 4 === 2 ? 0.036 : 0.02, 0.03);
      return;
    }

    if (mode === "kejar") {
      // High-tension PJR chase!
      const b = KEJAR_BASS[idx];
      if (b) {
        nada(t, midiHz(b), dur16 * 1.15, "sawtooth", 0.16);
        nada(t, midiHz(b), dur16 * 1.35, "triangle", 0.22);
      }
      const ch = KEJAR_CHORD[bar];
      // Arpeggio cepat tiap langkah genap
      if (beat % 2 === 0) {
        const arp = ch[(beat >> 1) % ch.length] + (beat >= 8 ? 12 : 0);
        nada(t, midiHz(arp), dur16 * 1.2, "square", 0.055);
      }
      const l = KEJAR_LEAD[idx];
      if (l) nada(t, midiHz(l), dur16 * 1.6, "square", 0.088, 5);
      if (beat === 0 || beat === 4 || beat === 8 || beat === 10 || beat === 12) kick(t, 0.34);
      if (beat === 4 || beat === 12 || (beat === 15 && bar === 3)) snare(t, 0.15);
      hat(t, beat % 2 === 0 ? 0.045 : 0.032, 0.025);
      return;
    }

    // Mode "jalan" — Upbeat 16-bit OutRun Sidoarjo Funk
    const b = JALAN_BASS[idx];
    if (b) {
      nada(t, midiHz(b), dur16 * 1.5, "triangle", 0.27);
      nada(t, midiHz(b + 12), dur16 * 0.7, "square", 0.045);
    }
    const ch = JALAN_CHORD[bar];
    if (beat % 2 === 0) {
      const arp = ch[(beat >> 1) % ch.length] + (boostAktif && beat >= 8 ? 12 : 0);
      nada(t, midiHz(arp), dur16 * 1.15, "triangle", 0.068);
    }
    const mel = putaran2 ? JALAN_LEAD2 : JALAN_LEAD;
    const l = mel[idx];
    if (l) {
      nada(t, midiHz(l), dur16 * 1.7, "square", 0.072, 4);
      if (boostAktif) nada(t, midiHz(l + 12), dur16 * 0.9, "triangle", 0.038);
    }
    if (beat === 0 || beat === 6 || beat === 8 || beat === 14) kick(t, 0.30);
    if (beat === 4 || beat === 12) snare(t, 0.125);
    if (beat % 2 === 0) hat(t, beat % 4 === 2 ? 0.05 : 0.028, beat % 4 === 2 ? 0.045 : 0.025);
  }

  function perbaruiGain() {
    if (!bus || !ac) return;
    const t = ac.currentTime;
    const bisuTotal = (typeof SUARA !== "undefined" && SUARA.bisu) || !nyala || document.hidden;
    const base = finishAktif ? 0.54
      : mode === "menu" ? 0.46
      : mode === "kejar" ? 0.33
      : 0.28;
    const targetVol = bisuTotal ? 0.0001 : (jedaAktif ? base * 0.34 : base);
    bus.vol.gain.setTargetAtTime(targetVol, t, bisuTotal ? 0.04 : 0.12);

    // Auto-ducking lembut saat ada suara omongan tokoh (UCAPAN)
    const adaSuara = typeof UCAPAN !== "undefined" && (UCAPAN.bicara("dekat") || UCAPAN.bicara("warga"));
    bus.duck.gain.setTargetAtTime(adaSuara ? 0.30 : 1.0, t, adaSuara ? 0.05 : 0.18);

    // Filter sedikit lebih terbuka saat BOOST, finish, atau kejaran polisi
    const cutoff = mode === "kejar" ? 3800 : finishAktif ? 3200 : (mode === "jalan" && boostAktif ? 3500 : mode === "menu" ? 2600 : 2900);
    bus.lp.frequency.setTargetAtTime(cutoff, t, 0.15);
  }

  function detak() {
    if (!mulaiJalan) return;
    if (!ac || ac.state !== "running" || document.hidden || !nyala || (typeof SUARA !== "undefined" && SUARA.bisu)) {
      perbaruiGain();
      return;
    }
    if (!pastikanBus()) return;
    perbaruiGain();

    const dur16 = 60 / bpmAktif() / 4;
    if (waktuBerikut < ac.currentTime - 0.15) waktuBerikut = ac.currentTime + 0.04;
    while (waktuBerikut < ac.currentTime + 0.13) {
      jadwalLangkah(langkah, waktuBerikut, dur16);
      langkah++;
      waktuBerikut += dur16;
    }
  }

  function jalankan() {
    if (!nyala || (typeof SUARA !== "undefined" && SUARA.bisu)) return;
    if (typeof SUARA !== "undefined" && !SUARA.aktif()) return;
    if (!ac) return;
    pastikanBus();
    if (!mulaiJalan) {
      mulaiJalan = true;
      waktuBerikut = ac.currentTime + 0.05;
      if (!timer) timer = setInterval(detak, 40);
    }
    perbaruiGain();
  }

  function setMode(baru) {
    if (baru !== "menu" && baru !== "jalan" && baru !== "kejar") return;
    if (mode !== baru) {
      mode = baru;
      // Mulai dari awal bar terdekat agar transisi musikal pas
      langkah = 0;
      perbaruiGain();
    }
  }

  function fanfare(menang) {
    if (!nyala || (typeof SUARA !== "undefined" && SUARA.bisu) || !ac) return;
    if (!pastikanBus()) return;
    const t = ac.currentTime + 0.04;
    if (menang) {
      // Fanfare 16-bit ceria & lantang saat sampai coffeeshop
      [[60,0,.16],[64,.11,.16],[67,.22,.16],[72,.34,.48],[76,.34,.48]].forEach(([m, dt, d]) => {
        nada(t + dt, midiHz(m), d, "square", 0.16);
        nada(t + dt, midiHz(m), d + 0.05, "triangle", 0.18);
      });
    } else {
      // Kadens turun singkat saat gagal ngopi
      [[62,0,.18],[60,.16,.18],[57,.32,.40]].forEach(([m, dt, d]) => {
        nada(t + dt, midiHz(m), d, "triangle", 0.16);
      });
    }
  }

  function perbarui(jalan, jeda, kejar, boost, finish) {
    const j = !!jeda, b = !!boost, f = !!finish;
    const target = !jalan ? "menu" : (kejar ? "kejar" : "jalan");
    const berubah = (j !== jedaAktif) || (b !== boostAktif) || (f !== finishAktif) || (target !== mode);
    jedaAktif = j;
    boostAktif = b;
    finishAktif = f;
    if (target !== mode) setMode(target);
    else if (berubah) perbaruiGain();
  }

  function toggle() {
    nyala = !nyala;
    tulis("gts.bgm", nyala ? "1" : "0");
    if (nyala) jalankan(); else perbaruiGain();
    return nyala;
  }

  // Buka kunci Web Audio otomatis pada sentuhan/klik/tombol pertama pengguna
  function siapkan() {
    if (window._muatDitekan) jalankan();
    const buka = () => {
      jalankan();
      if (ac && ac.state === "running") {
        window.removeEventListener("pointerdown", buka, true);
        window.removeEventListener("keydown", buka, true);
      }
    };
    window.addEventListener("pointerdown", buka, { capture: true, passive: true });
    window.addEventListener("keydown", buka, { capture: true, passive: true });
    document.addEventListener("visibilitychange", () => {
      perbaruiGain();
      if (!document.hidden && ac) waktuBerikut = ac.currentTime + 0.06;
    });
  }

  return {
    get nyala() { return nyala; },
    get mode() { return mode; },
    siapkan,
    jalankan,
    setMode,
    perbarui,
    perbaruiGain,
    fanfare,
    toggle
  };
})();

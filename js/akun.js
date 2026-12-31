// Sistem Akun Google OAuth & Cloud Save (Cloudflare Pages Functions + D1)
// Pemain bebas main sebagai Tamu; saat masuk Google, progress lokal otomatis digabung ke cloud.
"use strict";

(function () {
  const KUNCI_PROGRES = [
    "gts.terbuka",
    "gts.level",
    "gts.poin",
    "gts.bintang",
    "gts.rekor",
    "gts.nama",
    "gts.tokoh",
    "gts.motor",
    "gts.outfit",
    "gts.celana",
    "gts.tas",
    "gts.helm",
    "gts.cat",
    "gts.klakson",
    "gts.gayaMotor",
    "gts.gayaGowes",
    "gts.gayaLari"
  ];
  const SET_KUNCI = new Set(KUNCI_PROGRES);

  const PESAN_ERR = {
    belum_siap: "Login Google belum aktif di server ini. Progres tetap tersimpan di perangkat.",
    batal: "Login Google dibatalkan. Kamu tetap bisa main di Mode Tamu.",
    google_tolak: "Google menolak permintaan login. Coba lagi sebentar.",
    state_invalid: "Sesi login kedaluwarsa. Silakan coba masuk lagi.",
    token_gagal: "Gagal menghubungkan ke Google. Periksa koneksi lalu coba lagi.",
    token_kosong: "Respons Google tidak lengkap. Coba lagi.",
    profil_gagal: "Gagal membaca profil Google. Coba lagi.",
    profil_kosong: "Profil Google tidak valid.",
    server_error: "Server sedang sibuk. Progres tetap aman di perangkat."
  };

  const state = {
    siap: false,
    configured: true,
    loggedIn: false,
    user: null,
    status: "tamu", // tamu | memeriksa | menyinkronkan | tersimpan | offline | belum_siap
    pesan: "",
    terakhirSync: null,
    perluSync: false
  };

  let _sedangTerapkan = false;
  let _timerSync = 0;
  let _sedangSync = false;

  function ambilProgresLokal() {
    const out = {};
    for (const k of KUNCI_PROGRES) {
      try {
        const v = localStorage.getItem(k);
        if (v !== null && v !== undefined) out[k] = v;
      } catch (_) {}
    }
    return out;
  }

  function terapkanKeStateGame(data) {
    if (!data || typeof data !== "object") return false;
    let adaUbah = false;
    _sedangTerapkan = true;
    try {
      for (const k of KUNCI_PROGRES) {
        if (!(k in data)) continue;
        const val = String(data[k]);
        let lama = null;
        try { lama = localStorage.getItem(k); } catch (_) {}
        if (lama !== val) {
          try { localStorage.setItem(k, val); } catch (_) {}
          adaUbah = true;
        }
      }
    } finally {
      _sedangTerapkan = false;
    }

    if (!adaUbah) return false;

    // Segarkan variabel runtime game agar langsung terlihat di menu & showroom tanpa reload paksa
    try {
      if (typeof LEVEL !== "undefined") {
        if (typeof terbuka !== "undefined") {
          terbuka = Math.min(LEVEL.length - 1, Math.max(0, +baca("gts.terbuka", 0) || 0));
        }
        if (typeof level !== "undefined") {
          const s = Math.max(0, Math.min(LEVEL.length - 1, +baca("gts.level", 0) || 0));
          level = (LEVEL[s] && LEVEL[s].special) || s <= terbuka ? s : terbuka;
        }
      }
      if (typeof pilihan !== "undefined") pilihan = +baca("gts.tokoh", 0) === 1 ? 1 : 0;
      if (typeof MOTOR_PEMAIN !== "undefined" && typeof motorPilihan !== "undefined") {
        motorPilihan = Math.max(0, MOTOR_PEMAIN.findIndex(m => m.id === baca("gts.motor", "vario")));
      }
      if (typeof outfitAktif !== "undefined") outfitAktif = baca("gts.outfit", "default");
      if (typeof celanaAktif !== "undefined") celanaAktif = baca("gts.celana", "default");
      if (typeof tasAktif !== "undefined") tasAktif = baca("gts.tas", "default");
      if (typeof helmAktif !== "undefined") helmAktif = baca("gts.helm", "bogo");
      if (typeof catAktif !== "undefined") catAktif = baca("gts.cat", "ori");
      if (typeof klaksonAktif !== "undefined") klaksonAktif = baca("gts.klakson", "bawaan");

      const elNama = typeof $ === "function" ? $("nama") : document.getElementById("nama");
      if (elNama && document.activeElement !== elNama) {
        elNama.value = baca("gts.nama", "");
      }

      if (typeof S === "undefined" || !S || !S.jalan) {
        if (typeof gantiPemain === "function") gantiPemain();
        if (typeof tampilMenu === "function") tampilMenu();
        if (typeof renderToko === "function") renderToko();
      }
    } catch (_) {}

    return true;
  }

  function formatJam(iso) {
    if (!iso) return "";
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return "";
      return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    } catch (_) {
      return "";
    }
  }

  function perbaruiUI() {
    const elNama = document.getElementById("akunNama");
    const elStatus = document.getElementById("akunStatus");
    const elFoto = document.getElementById("akunFoto");
    const btnMasuk = document.getElementById("btnMasukGoogle");
    const btnKeluar = document.getElementById("btnAkunKeluar");

    const setInfo = document.getElementById("settingAkunInfo");
    const btnSetMasuk = document.getElementById("btnSettingMasukGoogle");
    const rowSetAksi = document.getElementById("settingAkunAksi");
    const elSetStatus = document.getElementById("statusAkun");

    if (state.loggedIn && state.user) {
      const namaTampil = state.user.nama || state.user.email || "Akun Google";
      if (elNama) elNama.textContent = namaTampil;
      if (elFoto) {
        if (state.user.foto) {
          elFoto.src = state.user.foto;
          elFoto.classList.remove("sembunyi");
        } else {
          elFoto.classList.add("sembunyi");
        }
      }
      if (btnMasuk) btnMasuk.classList.add("sembunyi");
      if (btnKeluar) btnKeluar.classList.remove("sembunyi");

      let ket = "Tersimpan di Cloud";
      if (state.status === "menyinkronkan") ket = "Menyinkronkan...";
      else if (state.status === "offline") ket = "Offline · tersimpan lokal";
      else if (state.terakhirSync) ket = `Cloud aktif · ${formatJam(state.terakhirSync)}`;
      if (elStatus) elStatus.textContent = ket;

      if (setInfo) {
        setInfo.textContent = `${namaTampil}${state.user.email ? " (" + state.user.email + ")" : ""} — ${ket}`;
      }
      if (btnSetMasuk) btnSetMasuk.classList.add("sembunyi");
      if (rowSetAksi) rowSetAksi.classList.remove("sembunyi");
    } else {
      if (elNama) elNama.textContent = "Mode Tamu";
      if (elFoto) elFoto.classList.add("sembunyi");
      if (btnKeluar) btnKeluar.classList.add("sembunyi");
      if (btnMasuk) {
        btnMasuk.classList.remove("sembunyi");
        btnMasuk.disabled = state.status === "memeriksa";
      }

      let ket = "Masuk Google agar progres aman";
      if (state.status === "memeriksa") ket = "Memeriksa akun...";
      else if (!state.configured) ket = "Progres tersimpan di perangkat ini";
      else if (state.status === "offline") ket = "Offline · progres tersimpan lokal";
      if (elStatus) elStatus.textContent = ket;

      if (setInfo) {
        setInfo.textContent = state.configured
          ? "Belum masuk. Masuk Google agar stage, poin, rekor, dan koleksi Gayane ikut pindah ke HP atau PC lain."
          : "Mode lokal aktif. Login Google akan otomatis bekerja setelah dipasang di Cloudflare Pages.";
      }
      if (btnSetMasuk) {
        btnSetMasuk.classList.remove("sembunyi");
        btnSetMasuk.disabled = state.status === "memeriksa";
      }
      if (rowSetAksi) rowSetAksi.classList.add("sembunyi");
    }

    if (elSetStatus) {
      elSetStatus.textContent = state.pesan || "";
    }
  }

  async function kirimProgres(mode, segera) {
    if (!state.loggedIn || !state.configured) return false;
    if (_sedangSync && !segera) {
      state.perluSync = true;
      return false;
    }

    _sedangSync = true;
    state.perluSync = false;
    state.status = "menyinkronkan";
    perbaruiUI();

    try {
      const res = await fetch("/api/progres", {
        method: "POST",
        credentials: "same-origin",
        keepalive: Boolean(segera),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: mode === "merge" ? "merge" : "save",
          progress: ambilProgresLokal()
        })
      });

      if (res.status === 401) {
        state.loggedIn = false;
        state.user = null;
        state.status = "tamu";
        state.pesan = "Sesi akun berakhir. Silakan masuk Google lagi.";
        perbaruiUI();
        return false;
      }

      if (!res.ok) throw new Error("http_" + res.status);
      const data = await res.json();
      if (data && data.ok && data.progress) {
        terapkanKeStateGame(data.progress);
        state.terakhirSync = data.updatedAt || new Date().toISOString();
        state.status = "tersimpan";
        if (mode === "merge") {
          state.pesan = "Progres lokal dan cloud berhasil disinkronkan.";
        }
        perbaruiUI();
        return true;
      }
      throw new Error("respon_invalid");
    } catch (_) {
      state.status = "offline";
      state.perluSync = true;
      perbaruiUI();
      return false;
    } finally {
      _sedangSync = false;
      if (state.perluSync && state.loggedIn && navigator.onLine !== false) {
        clearTimeout(_timerSync);
        _timerSync = setTimeout(() => kirimProgres("save", false), 3000);
      }
    }
  }

  function tandaiUbah(kunci) {
    if (_sedangTerapkan || !SET_KUNCI.has(kunci)) return;
    if (!state.loggedIn || !state.configured) return;
    state.perluSync = true;
    clearTimeout(_timerSync);
    _timerSync = setTimeout(() => {
      kirimProgres("save", false);
    }, 2200);
  }

  function sinkronSekarang(segera = false) {
    if (!state.loggedIn || !state.configured) return Promise.resolve(false);
    clearTimeout(_timerSync);
    return kirimProgres("save", segera);
  }

  function bacaNotifUrl() {
    try {
      const url = new URL(location.href);
      const loginOk = url.searchParams.get("login");
      const loginErr = url.searchParams.get("login_err");
      if (!loginOk && !loginErr) return;

      if (loginErr) {
        state.pesan = PESAN_ERR[loginErr] || "Login Google belum berhasil. Coba lagi.";
      } else if (loginOk === "1") {
        state.pesan = "Berhasil masuk dengan akun Google!";
      }

      url.searchParams.delete("login");
      url.searchParams.delete("login_err");
      const bersih = url.pathname + (url.search ? url.search : "") + url.hash;
      history.replaceState(null, "", bersih);
    } catch (_) {}
  }

  async function cekStatus() {
    bacaNotifUrl();
    state.status = "memeriksa";
    perbaruiUI();

    try {
      const res = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store"
      });
      if (!res.ok) {
        // Misal di server statis lokal (python -m http.server) yang tidak punya /api/*
        state.configured = false;
        state.loggedIn = false;
        state.status = "belum_siap";
        state.siap = true;
        perbaruiUI();
        return;
      }

      const data = await res.json();
      state.configured = data.configured !== false;
      state.siap = true;

      if (data.loggedIn && data.user) {
        state.loggedIn = true;
        state.user = data.user;
        state.terakhirSync = data.updatedAt || null;

        // Jika pemain belum pernah isi nama lokal maupun cloud, bantu isi dengan nama depan Google (maks 12 huruf)
        const namaLokal = (baca("gts.nama", "") || "").trim();
        const namaCloud = data.progress && data.progress["gts.nama"] ? String(data.progress["gts.nama"]).trim() : "";
        if (!namaLokal && !namaCloud && data.user.nama) {
          const namaDepan = data.user.nama.split(/\s+/)[0].slice(0, 12);
          if (namaDepan) {
            _sedangTerapkan = true;
            try { localStorage.setItem("gts.nama", namaDepan); } catch (_) {}
            _sedangTerapkan = false;
          }
        }

        // Gabungkan progress lokal (tamu) + cloud agar tidak ada yang hilang
        await kirimProgres("merge", false);
      } else {
        state.loggedIn = false;
        state.user = null;
        state.status = state.configured ? "tamu" : "belum_siap";
        perbaruiUI();
      }
    } catch (_) {
      state.loggedIn = false;
      state.status = "offline";
      state.siap = true;
      perbaruiUI();
    }
  }

  function masukGoogle() {
    if (!state.configured) {
      state.pesan = PESAN_ERR.belum_siap;
      perbaruiUI();
      const elStatus = document.getElementById("akunStatus");
      if (elStatus) elStatus.textContent = "Aktif saat online di Cloudflare";
      return;
    }
    location.href = "/api/auth/google";
  }

  async function keluar() {
    clearTimeout(_timerSync);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin"
      });
    } catch (_) {}
    state.loggedIn = false;
    state.user = null;
    state.status = state.configured ? "tamu" : "belum_siap";
    state.pesan = "Berhasil keluar akun. Progres di perangkat ini tetap tersimpan.";
    perbaruiUI();
  }

  function pasangEventUI() {
    const btnMasuk = document.getElementById("btnMasukGoogle");
    const btnKeluar = document.getElementById("btnAkunKeluar");
    const btnSetMasuk = document.getElementById("btnSettingMasukGoogle");
    const btnSetSync = document.getElementById("btnSettingSyncAkun");
    const btnSetKeluar = document.getElementById("btnSettingKeluarAkun");

    if (btnMasuk) btnMasuk.addEventListener("click", masukGoogle);
    if (btnSetMasuk) btnSetMasuk.addEventListener("click", masukGoogle);
    if (btnKeluar) btnKeluar.addEventListener("click", keluar);
    if (btnSetKeluar) btnSetKeluar.addEventListener("click", keluar);
    if (btnSetSync) {
      btnSetSync.addEventListener("click", async () => {
        state.pesan = "Menyinkronkan progres...";
        perbaruiUI();
        const ok = await sinkronSekarang(false);
        state.pesan = ok
          ? "Progres berhasil disinkronkan ke akun Google."
          : "Gagal menyinkronkan. Periksa koneksi internet.";
        perbaruiUI();
      });
    }

    window.addEventListener("online", () => {
      if (state.loggedIn && state.perluSync) sinkronSekarang(false);
    });
  }

  window.AKUN = {
    KUNCI_PROGRES,
    state,
    ambilProgresLokal,
    tandaiUbah,
    sinkronSekarang,
    cekStatus,
    masukGoogle,
    keluar
  };

  pasangEventUI();
  cekStatus();
})();

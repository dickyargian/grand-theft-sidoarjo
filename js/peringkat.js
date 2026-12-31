// Papan Peringkat Global Sidoarjo (Leaderboard Real-Time dari Cloudflare D1)
"use strict";

(function () {
  const st = {
    tab: "poin",     // poin | endless | stage
    diff: "umume",   // cupu | umume | darjo
    stage: 0,
    terbuka: false,
    reqId: 0
  };

  function el(id) {
    return document.getElementById(id);
  }

  function namaMotor(id) {
    if (!id) return "Vario";
    if (typeof MOTOR_PEMAIN !== "undefined") {
      const m = MOTOR_PEMAIN.find(x => x.id === id);
      if (m && m.nama) return m.nama;
    }
    return id;
  }

  function labelStage(idx) {
    if (typeof LEVEL !== "undefined" && LEVEL[idx]) {
      const L = LEVEL[idx];
      const prefix = L.special ? "Stage Spesial" : `Stage ${idx + 1}`;
      return `${prefix} · ${L.kedai}`;
    }
    return `Stage ${idx + 1}`;
  }

  function formatAngka(n) {
    const v = Math.max(0, Math.round(Number(n) || 0));
    return v.toLocaleString("id-ID");
  }

  function formatNilai(item, tab) {
    if (tab === "endless") {
      const m = Math.max(0, Math.round(Number(item.nilai) || 0));
      return m >= 1000 ? `${(m / 1000).toFixed(2).replace(".", ",")} km` : `${formatAngka(m)} m`;
    }
    return `${formatAngka(item.nilai)} Poin`;
  }

  function formatSub(item, tab) {
    const parts = [namaMotor(item.motor)];
    if (tab === "poin" && item.terbuka > 0) {
      parts.push(`Stage ${Math.min(12, item.terbuka + 1)}`);
    } else if (tab === "stage" && item.kombo > 1) {
      parts.push(`Kombo x${item.kombo}`);
    }
    return parts.join(" · ");
  }

  function buatBaris(item, tab) {
    const row = document.createElement("div");
    row.className = "lbRow" + (item.adalahSaya ? " saya" : "") + (item.rank <= 3 ? ` top${item.rank}` : "");

    const rank = document.createElement("div");
    rank.className = "lbRank";
    rank.textContent = `#${item.rank}`;

    let avatar;
    if (item.foto) {
      avatar = document.createElement("img");
      avatar.className = "lbFoto";
      avatar.src = item.foto;
      avatar.alt = "";
      avatar.referrerPolicy = "no-referrer";
      avatar.loading = "lazy";
    } else {
      avatar = document.createElement("div");
      avatar.className = "lbInisial";
      avatar.textContent = (item.nama || "P").slice(0, 1).toUpperCase();
    }

    const info = document.createElement("div");
    info.className = "lbInfo";
    const nm = document.createElement("div");
    nm.className = "lbNama";
    nm.textContent = item.nama + (item.adalahSaya ? " (Kamu)" : "");
    const sub = document.createElement("div");
    sub.className = "lbSub";
    sub.textContent = formatSub(item, tab);
    info.append(nm, sub);

    const val = document.createElement("div");
    val.className = "lbNilai";
    val.textContent = formatNilai(item, tab);

    row.append(rank, avatar, info, val);
    return row;
  }

  function perbaruiKontrol() {
    ["poin", "endless", "stage"].forEach(t => {
      const b = el("lbtab_" + t);
      if (b) b.setAttribute("aria-selected", String(st.tab === t));
    });

    const diffRow = el("lbDiffRow");
    if (diffRow) diffRow.classList.toggle("sembunyi", st.tab === "poin");

    ["cupu", "umume", "darjo"].forEach(d => {
      const b = el("lbdf_" + d);
      if (b) b.setAttribute("aria-pressed", String(st.diff === d));
    });

    const stRow = el("lbStageRow");
    if (stRow) stRow.classList.toggle("sembunyi", st.tab !== "stage");
    const stInfo = el("lbStageNama");
    if (stInfo) stInfo.textContent = labelStage(st.stage);
  }

  function renderSaya(data) {
    const box = el("peringkatSaya");
    if (!box) return;
    box.innerHTML = "";

    const loggedIn = Boolean(data && data.loggedIn) || Boolean(window.AKUN && window.AKUN.state && window.AKUN.state.loggedIn);
    if (!loggedIn) {
      const p = document.createElement("div");
      p.className = "lbSayaTeks";
      p.textContent = "Masuk Google agar skor & namamu tampil di Papan Peringkat.";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "akunBtn";
      btn.textContent = "Masuk";
      btn.onclick = () => {
        tutup();
        if (window.AKUN) window.AKUN.masukGoogle();
      };
      box.append(p, btn);
      return;
    }

    if (data && data.saya) {
      const p = document.createElement("div");
      p.className = "lbSayaTeks";
      p.textContent = `Peringkatmu: #${data.saya.rank} dari ${formatAngka(data.totalPemain)} pemain · ${formatNilai(data.saya, st.tab)}`;
      box.append(p);
    } else {
      const p = document.createElement("div");
      p.className = "lbSayaTeks";
      p.textContent = st.tab === "poin"
        ? "Mainkan 1 stage dulu supaya poinmu masuk peringkat!"
        : "Belum ada rekor di kategori ini. Gas main untuk masuk peringkat!";
      box.append(p);
    }
  }

  async function muatPeringkat() {
    const daftar = el("daftarPeringkat");
    if (!daftar) return;
    const rid = ++st.reqId;
    perbaruiKontrol();
    daftar.innerHTML = '<div class="lbKosong">Memuat papan peringkat...</div>';

    const params = new URLSearchParams({
      tab: st.tab,
      diff: st.diff,
      stage: String(st.stage),
      limit: "20"
    });

    try {
      const res = await fetch("/api/peringkat?" + params.toString(), {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store"
      });
      if (rid !== st.reqId) return;

      if (!res.ok) {
        daftar.innerHTML = '<div class="lbKosong">Papan peringkat aktif saat online di Cloudflare Pages.</div>';
        renderSaya({ loggedIn: false });
        return;
      }

      const data = await res.json();
      if (rid !== st.reqId) return;

      if (data.configured === false) {
        daftar.innerHTML = '<div class="lbKosong">Database peringkat belum terhubung di server ini.</div>';
        renderSaya({ loggedIn: false });
        return;
      }

      daftar.innerHTML = "";
      if (!data.items || data.items.length === 0) {
        daftar.innerHTML = '<div class="lbKosong">Belum ada pemain di kategori ini. Jadilah yang pertama!</div>';
      } else {
        const frag = document.createDocumentFragment();
        for (const item of data.items) frag.appendChild(buatBaris(item, st.tab));
        daftar.appendChild(frag);
      }
      renderSaya(data);
    } catch (_) {
      if (rid !== st.reqId) return;
      daftar.innerHTML = '<div class="lbKosong">Gagal memuat peringkat. Periksa koneksi internetmu.</div>';
      renderSaya({ loggedIn: false });
    }
  }

  function buka() {
    const m = el("modalPeringkat");
    if (!m) return;
    if (typeof tutupModal === "function") tutupModal();
    if (typeof tutupGayane === "function") tutupGayane();
    if (typeof tutupCaraMain === "function") tutupCaraMain();

    if (typeof diffPilihan !== "undefined" && ["cupu", "umume", "darjo"].includes(diffPilihan)) {
      st.diff = diffPilihan;
    }
    if (typeof level !== "undefined" && Number.isFinite(level)) {
      st.stage = Math.max(0, level);
    }

    st.terbuka = true;
    m.classList.remove("sembunyi");
    const menu = el("menu");
    if (menu) menu.classList.add("tertutup");
    muatPeringkat();
  }

  function tutup() {
    const m = el("modalPeringkat");
    if (!m || m.classList.contains("sembunyi")) return;
    st.terbuka = false;
    m.classList.add("sembunyi");
    const menu = el("menu");
    if (menu) menu.classList.remove("tertutup");
  }

  function pasangEvent() {
    const btnBuka = el("btnPeringkat");
    const btnTutup = el("tutupPeringkat");
    const modal = el("modalPeringkat");

    if (btnBuka) btnBuka.addEventListener("click", buka);
    if (btnTutup) btnTutup.addEventListener("click", tutup);
    if (modal) {
      modal.addEventListener("click", e => {
        if (e.target === modal) tutup();
      });
    }

    ["poin", "endless", "stage"].forEach(t => {
      const b = el("lbtab_" + t);
      if (b) b.addEventListener("click", () => { st.tab = t; muatPeringkat(); });
    });

    ["cupu", "umume", "darjo"].forEach(d => {
      const b = el("lbdf_" + d);
      if (b) b.addEventListener("click", () => { st.diff = d; muatPeringkat(); });
    });

    const prevSt = el("lbStageKurang");
    const nextSt = el("lbStageTambah");
    const totalStage = () => (typeof LEVEL !== "undefined" && LEVEL.length ? LEVEL.length : 12);
    if (prevSt) prevSt.addEventListener("click", () => {
      const n = totalStage();
      st.stage = (st.stage - 1 + n) % n;
      muatPeringkat();
    });
    if (nextSt) nextSt.addEventListener("click", () => {
      const n = totalStage();
      st.stage = (st.stage + 1) % n;
      muatPeringkat();
    });

    const btnRefresh = el("lbRefresh");
    if (btnRefresh) btnRefresh.addEventListener("click", muatPeringkat);

    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && st.terbuka) tutup();
    });
  }

  window.PERINGKAT = { buka, tutup, muatPeringkat };
  pasangEvent();
})();

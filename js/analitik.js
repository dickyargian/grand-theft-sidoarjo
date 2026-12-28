"use strict";
// Pencatat statistik pemain privat (senyap di latar belakang, tidak pernah mengganggu permainan).
const ANALITIK = (() => {
  const KUNCI_UID = "gts.uid";
  const KUNCI_SESI = "gts.sesiCatat";

  function buatId() {
    try {
      if (crypto && crypto.randomUUID) return crypto.randomUUID().replace(/-/g, "").slice(0, 20);
    } catch (_) {}
    return "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
  }

  function ambilPid() {
    try {
      let id = localStorage.getItem(KUNCI_UID);
      if (!id || id.length < 8) {
        id = buatId();
        localStorage.setItem(KUNCI_UID, id);
      }
      return id;
    } catch (_) {
      return "anon_" + Math.random().toString(36).slice(2, 12);
    }
  }

  function aktif() {
    const h = location.hostname;
    if (location.protocol === "file:") return false;
    if ((h === "localhost" || h === "127.0.0.1") && !location.search.includes("ujiAnalitik=1")) return false;
    return true;
  }

  function perangkat() {
    return (matchMedia && matchMedia("(pointer: coarse)").matches) || innerWidth < 760 ? "HP" : "PC";
  }

  function kirim(jenis, detail = {}) {
    if (!aktif()) return;
    let nama = "";
    try { nama = (localStorage.getItem("gts.nama") || "").trim().slice(0, 24); } catch (_) {}
    const payload = {
      pid: ambilPid(),
      nama: detail.nama != null ? String(detail.nama).trim().slice(0, 24) : nama,
      jenis,
      stage: detail.stage ? String(detail.stage).slice(0, 48) : "",
      kendaraan: detail.kendaraan ? String(detail.kendaraan).slice(0, 40) : "",
      diff: detail.diff ? String(detail.diff).slice(0, 16) : "",
      poin: Number(detail.poin) || 0,
      jarak: Number(detail.jarak) || 0,
      perangkat: perangkat()
    };
    try {
      fetch("/api/catat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true
      }).catch(() => {});
    } catch (_) {}
  }

  function catatBuka() {
    try {
      if (sessionStorage.getItem(KUNCI_SESI)) return;
      sessionStorage.setItem(KUNCI_SESI, "1");
    } catch (_) {}
    kirim("buka");
  }

  return { buka: catatBuka, catat: kirim };
})();

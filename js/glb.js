"use strict";
// Pemuat model 3D .glb/.gltf (mendukung single model maupun array multi-varian per kategori!).
// Contoh manifest.json:
//   "mobil": [ { "file": "sketchfab/avanza.glb", "panjang": 4.3 }, { "file": "sketchfab/brio.glb", "panjang": 3.8 } ]
//   "bus": { "file": "bus_transjatim.glb", "panjang": 8.8 }
// Mendukung variasi warna per-spawn, deteksi lampu rem, normalisasi ukuran/posisi/bayangan kontak,
// pengendara ontel, serta fallback aman ke model prosedural js/model.js.
(function(){
  if (!window.THREE || !THREE.GLTFLoader) return;
  const loader = new THREE.GLTFLoader();
  const DEFAULT_PANJANG = { motor:1.9, mobil:4.1, angkot:3.98, truk:5.9, bus:8.8, pickup:4.2, ontel:1.8 };

  function normalisasi(gltfScene, cfg){
    const akar = new THREE.Group();
    const isi = gltfScene;
    // Ubah SkinnedMesh menjadi Mesh statis agar master.clone(true) di Three.js r128 tidak merusak skeleton & bikin kendaraan tak terlihat!
    const gantiSkinned = [];
    isi.traverse(o => { if (o.isSkinnedMesh) gantiSkinned.push(o); });
    for (const sk of gantiSkinned){
      const geo = sk.geometry.clone();
      geo.deleteAttribute("skinIndex"); geo.deleteAttribute("skinWeight");
      const mStatis = new THREE.Mesh(geo, sk.material);
      mStatis.name = sk.name;
      mStatis.position.copy(sk.position); mStatis.quaternion.copy(sk.quaternion); mStatis.scale.copy(sk.scale);
      if (sk.parent){ sk.parent.add(mStatis); sk.parent.remove(sk); }
    }
    isi.rotation.y = (cfg.putarY || 0) * Math.PI / 180;
    isi.traverse(o => {
      if (!o.isMesh) return;
      // NPC sudah memiliki bayangan kontak halus (bayang()); matikan castShadow high-poly agar FPS 2-3x lebih ngebut!
      o.castShadow = false;
      o.receiveShadow = true;
      o.userData.tetap = true;
      if (o.material && o.material.isMeshStandardMaterial){
        o.material.envMapIntensity = cfg.env ?? 1.1;
      }
    });
    const box = new THREE.Box3().setFromObject(isi);
    const size = box.getSize(new THREE.Vector3());
    // Jika panjang X lebih besar dari Z (model Sketchfab menghadap samping), putar otomatis 90 derajat!
    if (cfg.putarY === undefined && size.x > size.z * 1.35){
      isi.rotation.y += Math.PI * 0.5;
    }
    const boxR = new THREE.Box3().setFromObject(isi);
    const sizeR = boxR.getSize(new THREE.Vector3());
    const targetP = cfg.panjang || DEFAULT_PANJANG[cfg.jenis] || 4.0;
    const skala = cfg.skala || (targetP / Math.max(.001, sizeR.z));
    isi.scale.setScalar(skala);
    const box2 = new THREE.Box3().setFromObject(isi);
    const center = box2.getCenter(new THREE.Vector3());
    isi.position.x -= center.x;
    isi.position.y -= box2.min.y;
    isi.position.z -= box2.max.z;
    akar.add(isi);
    const shadowW = (box2.max.x - box2.min.x) * 1.15;
    const shadowD = (box2.max.z - box2.min.z) * 1.08;
    bayang(akar, 0, -shadowD/2, shadowW, shadowD);
    akar.userData = { jadi:true, glb:true, lampu:[] };
    return akar;
  }

  function buatVarianWarna(master, cfg){
    const mapMat = new Map();
    const hexBaru = cfg.warnaAcak && cfg.warnaAcak.length
      ? cfg.warnaAcak[Math.random() * cfg.warnaAcak.length | 0]
      : null;
    const targetNama = (cfg.namaMatWarna || "").toLowerCase();
    const klon = master.clone(true);
    const lampu = [];
    klon.traverse(o => {
      if (!o.isMesh || !o.material) return;
      const nm = (o.material.name || "").toLowerCase();
      if (nm.includes("taillight")){
        o.material = M.rem;
        lampu.push(o);
        return;
      }
      if (hexBaru !== null && targetNama && nm.includes(targetNama)){
        let mBaru = mapMat.get(o.material);
        if (!mBaru){
          mBaru = o.material.clone();
          mBaru.color.setHex(hexBaru).convertSRGBToLinear();
          mapMat.set(o.material, mBaru);
        }
        o.material = mBaru;
      }
    });
    klon.userData = { jadi:true, glb:true, lampu };
    return klon;
  }

  function pasangPengendaraOntel(akar){
    const orang = new THREE.Group();
    const baju = tekstil(0x9a5a2e), sarung = tekstil(0x2e4a63), kulit = M.kulit, caping = bahan(0xd9b56a, .9);
    [-1, 1].forEach(s => {
      batang(orang, sarung, [s*.09,.99,-.62], [s*.14,.72,-.98], .075);
      batang(orang, sarung, [s*.14,.72,-.98], [s*.13,.42 + (s>0 ? .11 : 0),-.82], .052);
      bola(orang, M.hitam, s*.13,.38 + (s>0 ? .11 : 0),-.85, .06,.045,.11);
      batang(orang, baju, [s*.19,1.4,-.82], [s*.28,1.2,-1.0], .05);
      batang(orang, kulit, [s*.28,1.2,-1.0], [s*.27,1.09,-1.16], .037);
    });
    batang(orang, baju, [0,1.0,-.64], [0,1.4,-.82], .17);
    bola(orang, sarung, 0,.99,-.62, .17,.11,.13);
    bola(orang, kulit, 0,1.62,-.9, .12,.13,.12);
    pasang(orang, GEO_CAPING, caping, 0,1.78,-.9, .36,.2,.36);
    akar.add(orang);
  }

  const POOL_GLB = {};

  function pasangDaftarKeBentuk(jenis){
    const daftarSiap = POOL_GLB[jenis];
    if (typeof BENTUK === "undefined" || !daftarSiap || !daftarSiap.length) return;
    if (!BENTUK[jenis]) BENTUK[jenis] = { w: 2.1, panjang: 4.8, buat: () => new THREE.Group() };
    BENTUK[jenis].buat = () => {
      const tahapAktif = (typeof L !== "undefined" && L && L.npcTahap) || 6;
      const cocok = daftarSiap.filter(([, c]) => (c.tahap || 1) <= tahapAktif);
      const pool = cocok.length ? cocok : daftarSiap;
      const [master, cfg] = pool[Math.random() * pool.length | 0];
      const klon = buatVarianWarna(master, cfg);
      if (jenis === "ontel" && cfg.pengendaraOntel) pasangPengendaraOntel(klon);
      if (jenis === "motor" && cfg.pengendaraMotor && typeof pengendara === "function" && typeof BAJU_LAIN !== "undefined"){
        const b = BAJU_LAIN[Math.random() * BAJU_LAIN.length | 0];
        const org = pengendara(b[0], b[1], b[2], b[3]);
        org.position.set(0, cfg.tinggiOrang ?? -0.02, cfg.zOrang ?? -0.92);
        klon.add(org);
      }
      if (cfg.pelat !== false && jenis !== "ontel"){
        plat(klon, platBerikut(), 0, cfg.pelatY ?? .62, cfg.pelatZ ?? .04, cfg.pelatW ?? .42, !!cfg.pelatKuning);
      }
      return klon;
    };
  }

  function muatSatu(jenis, cfg){
    const file = typeof cfg === "string" ? cfg : cfg.file;
    if (!file) return Promise.resolve(null);
    const opsi = typeof cfg === "string" ? { file, jenis } : { ...cfg, jenis };
    return new Promise(resolve => {
      loader.load("aset/model/" + file, gltf => {
        const master = normalisasi(gltf.scene, opsi);
        (POOL_GLB[jenis] = POOL_GLB[jenis] || []).push([master, opsi]);
        pasangDaftarKeBentuk(jenis);
        console.info("[GLB] AKTIF:", jenis, "<-", file, "(total varian:", POOL_GLB[jenis].length + ")");
        resolve([master, opsi]);
      }, undefined, err => {
        console.warn("[GLB] Gagal memuat", file, err);
        resolve(null);
      });
    });
  }

  window.muatModelGLB = function(){
    return fetch("aset/model/manifest.json", { cache:"no-store" })
      .then(r => r.ok ? r.json() : {})
      .then(manifest => {
        const semua = Object.entries(manifest).flatMap(([jenis, val]) => (Array.isArray(val) ? val : [val]).map(v => [jenis, v]));
        let siap = 0;
        return Promise.all(semua.map(([jenis, v]) => muatSatu(jenis, v).then(h => { if (window.kemajuanGLB) window.kemajuanGLB(++siap / semua.length); return h; })));
      })
      .catch(() => []);
  };

  window.MOTOR_PEMAIN_GLB = {};
  const DAFTAR_MOTOR_PEMAIN = [
    { id:"vario",     file:"sketchfab/vario_psx_style_-_han66st.glb?v=2",   panjang:1.92, putarY:180 },
    { id:"supra",     file:"sketchfab/honda_supra_x_125.glb",               panjang:1.94, putarY:0 },
    { id:"drag",      file:"sketchfab/honda_vario_led_old_250cc_dragspec.glb?v=2", panjang:2.08, putarY:0 },
    { id:"aerox",     file:"sketchfab/yamaha_aerox_155.glb?v=2",                panjang:1.98, putarY:0 },
    { id:"rxking",    file:"sketchfab/yamaha_rx_king.glb?v=2",              panjang:1.98, putarY:0 },
    { id:"vespa_std", file:"sketchfab/vespa_primavera_sprint.glb?v=2",          panjang:1.88, putarY:180, luruskan:{ sudut:-9, y:1.03, z:-.27, dari:.94, sampai:.985, depan:-.08 } },
    { id:"vespa_2t",  file:"sketchfab/vespa_150_2t.glb",                    panjang:1.82, putarY:180 },
    { id:"rb_canyon", file:"sketchfab/roadbike_canyon_aeroad.glb",          panjang:1.74, putarY:0 },
    { id:"rb_fixie",  file:"sketchfab/roadbike_fixie_peacemaker.glb",       panjang:1.72, putarY:180 },
    { id:"pcx",       file:"sketchfab/honda_pcx_160.glb",                   panjang:1.94, putarY:90 },
    { id:"nmax",      file:"sketchfab/yamaha_nmax_155.glb",                 panjang:1.96, putarY:0 },
    { id:"mtb",       file:"sketchfab/mtb_mongoose_tyax.glb",               panjang:1.84, putarY:-90 }
  ];

  // Model yang diparkir dengan stang berbelok: putar balik bagian di atas leher kemudi pada sumbu kemudinya (miring 27 derajat)
  function luruskanStang(isi, c){
    isi.updateMatrixWorld(true);
    const sumbu = new THREE.Vector3(0, .891, .454), pusat = new THREE.Vector3(0, c.y, c.z), v = new THREE.Vector3(), sudut = c.sudut*Math.PI/180;
    isi.traverse(o => {
      if (!o.isMesh) return;
      const pos = o.geometry.attributes.position, balik = o.matrixWorld.clone().invert();
      for (let i = 0; i < pos.count; i++){
        v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
        if (v.y <= c.dari || v.z > c.depan) continue;
        const bobot = Math.min(1, (v.y - c.dari)/(c.sampai - c.dari));
        v.sub(pusat).applyAxisAngle(sumbu, sudut*bobot).add(pusat).applyMatrix4(balik);
        pos.setXYZ(i, v.x, v.y, v.z);
      }
      pos.needsUpdate = true;
    });
  }

  const sedangMuatMotor = {};
  window.statusMotorGLB = {};
  window.muatSatuMotorPemain = function(id){
    if (!id || id === "kalcer" || id === "lari") return Promise.resolve(null);
    if (window.MOTOR_PEMAIN_GLB[id]){ window.statusMotorGLB[id] = "siap"; return Promise.resolve(window.MOTOR_PEMAIN_GLB[id]); }
    if (sedangMuatMotor[id]) return sedangMuatMotor[id];
    const cfg = DAFTAR_MOTOR_PEMAIN.find(x => x.id === id);
    if (!cfg) return Promise.resolve(null);
    window.statusMotorGLB[id] = "muat";
    const unduh = (sisaUlang) => new Promise(resolve => {
      loader.load("aset/model/" + cfg.file, gltf => {
        const akar = new THREE.Group();
        const isi = gltf.scene;
        isi.rotation.y = (cfg.putarY || 0) * Math.PI / 180;
        isi.traverse(o => {
          if (!o.isMesh) return;
          o.castShadow = true; o.receiveShadow = true; o.userData.tetap = true;
          if (o.material && o.material.isMeshStandardMaterial) o.material.envMapIntensity = 1.15;
        });
        const box = new THREE.Box3().setFromObject(isi);
        const size = box.getSize(new THREE.Vector3());
        const skala = cfg.panjang / Math.max(.001, size.z);
        isi.scale.setScalar(skala);
        const box2 = new THREE.Box3().setFromObject(isi);
        const center = box2.getCenter(new THREE.Vector3());
        isi.position.x -= center.x;
        isi.position.y -= box2.min.y;
        isi.position.z -= center.z;
        akar.add(isi);
        if (cfg.luruskan) luruskanStang(akar, cfg.luruskan);
        window.MOTOR_PEMAIN_GLB[cfg.id] = akar;
        window.statusMotorGLB[cfg.id] = "siap";
        delete sedangMuatMotor[cfg.id];
        console.info("[GLB] Motor pemain siap (lazy):", cfg.id, "<-", cfg.file);
        resolve(akar);
      }, undefined, err => {
        if (sisaUlang > 0){
          console.warn("[GLB] Ulangi muat motor pemain:", cfg.file);
          setTimeout(() => unduh(sisaUlang - 1).then(resolve), 500);
          return;
        }
        console.warn("[GLB] Gagal muat motor pemain:", cfg.file, err);
        window.statusMotorGLB[cfg.id] = "gagal";
        delete sedangMuatMotor[cfg.id];
        resolve(null);
      });
    });
    sedangMuatMotor[id] = unduh(1);
    return sedangMuatMotor[id];
  };

  // Prioritaskan motor pemain aktif lebih dulu sebelum 20+ model NPC agar langsung siap tampil & tidak mengantre jaringan!
  const motorAwalId = (typeof baca === "function" ? baca("gts.motor", "vario") : "vario") || "vario";
  window.siapGLB = window.muatSatuMotorPemain(motorAwalId).then(() => window.muatModelGLB());
})();

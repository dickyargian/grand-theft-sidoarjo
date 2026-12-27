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
  const halamanSiap = new Promise(r => document.readyState === "loading" ? addEventListener("DOMContentLoaded", r, { once:true }) : r());
  const DEFAULT_PANJANG = { motor:1.9, mobil:4.1, angkot:3.98, truk:5.9, bus:8.8, pickup:4.2, ontel:1.8 };

  // ---------- gabung mesh per bahan ----------
  // Model Sketchfab sering pecah jadi 60-120 mesh. Tiap mesh = satu perintah gambar, jadi disatukan sekali saat dimuat.
  const PETA_BAHAN = ["map","normalMap","roughnessMap","metalnessMap","emissiveMap","aoMap","alphaMap","lightMap","bumpMap","clearcoatMap","clearcoatNormalMap","clearcoatRoughnessMap","transmissionMap"];
  const bulat = v => Math.round((v || 0)*10)/10, matTitik = {};
  // Bahan polos buram: warnanya bisa pindah ke warna titik, sehingga semua warna cukup satu bahan
  const bahanPolos = m => m.isMeshStandardMaterial && !m.transparent && m.opacity >= 1 && !m.alphaTest && !m.flatShading && !(m.transmission > 0)
    && !(m.emissive.getHex() && m.emissiveIntensity) && !PETA_BAHAN.some(k => m[k]);
  function kunciBahan(m, golongan){
    const w = c => c ? c.toArray().map(v => v.toFixed(4)).join() : "";
    return [golongan, m.type, w(m.color), w(m.emissive), m.emissiveIntensity, m.roughness, m.metalness, m.clearcoat, m.clearcoatRoughness, m.transmission, m.opacity, m.transparent, m.alphaTest,
      m.side, m.depthWrite, m.vertexColors, m.flatShading, m.envMapIntensity, m.normalScale ? m.normalScale.toArray().join() : "", ...PETA_BAHAN.map(k => m[k] ? m[k].uuid : "")].join("|");
  }
  // golongan(nama): bahan bergolongan sama boleh disatukan; hasil "" = boleh ikut warna titik. Bahan yang masih dicari lewat namanya tetap terpisah.
  function satukan(akar, golongan){
    akar.updateMatrixWorld(true);
    const balik = akar.matrixWorld.clone().invert(), kelompok = new Map(), mesh = [];
    akar.traverse(o => { if (o.isMesh) mesh.push(o); });
    for (const o of mesh){
      const m = o.material, geo = o.geometry;
      if (!m || Array.isArray(m) || !geo.attributes.position || !geo.attributes.normal || o.isInstancedMesh || Object.keys(geo.morphAttributes).length) continue;
      const gol = golongan((m.name || "").toLowerCase()), polos = gol === "" && bahanPolos(m);
      const kunci = (polos ? ["titik", bulat(m.roughness), bulat(m.metalness), bulat(m.clearcoat), m.side, m.envMapIntensity].join("|") : kunciBahan(m, gol)) + "|" + o.castShadow + o.receiveShadow + o.renderOrder;
      let k = kelompok.get(kunci); if (!k) kelompok.set(kunci, k = { polos, m, isi:[], kunci });
      k.isi.push(o);
    }
    kelompok.forEach(k => {
      if (k.isi.length < 2 && !k.polos) return;
      let mat = k.m;
      if (k.polos){
        mat = matTitik[k.kunci];
        if (!mat){
          const fisik = bulat(k.m.clearcoat) > 0;
          mat = matTitik[k.kunci] = new (fisik ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)({ color:0xffffff, roughness:bulat(k.m.roughness), metalness:bulat(k.m.metalness), side:k.m.side, vertexColors:true, envMapIntensity:k.m.envMapIntensity });
          if (fisik){ mat.clearcoat = bulat(k.m.clearcoat); mat.clearcoatRoughness = k.m.clearcoatRoughness; }
        }
      }
      const pakaiUv = PETA_BAHAN.some(p => mat[p]), pakaiUv2 = !!(mat.aoMap || mat.lightMap);
      let nV = 0, nI = 0;
      for (const o of k.isi){ const g = o.geometry; nV += g.attributes.position.count; nI += g.index ? g.index.count : g.attributes.position.count; }
      const pos = new Float32Array(nV*3), nor = new Float32Array(nV*3), uv = pakaiUv ? new Float32Array(nV*2) : null, uv2 = pakaiUv2 ? new Float32Array(nV*2) : null;
      const war = mat.vertexColors ? new Float32Array(nV*3) : null, idx = nV > 65535 ? new Uint32Array(nI) : new Uint16Array(nI);
      const v = new THREE.Vector3(), mm = new THREE.Matrix4(), nm = new THREE.Matrix3(); let a = 0, b = 0;
      for (const o of k.isi){
        const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, U2 = g.attributes.uv2 || U, C = o.material.vertexColors ? g.attributes.color : null, n = P.count, c = o.material.color;
        mm.multiplyMatrices(balik, o.matrixWorld); nm.getNormalMatrix(mm);
        for (let i = 0; i < n; i++){
          const j = a + i;
          v.fromBufferAttribute(P, i).applyMatrix4(mm); pos[j*3] = v.x; pos[j*3+1] = v.y; pos[j*3+2] = v.z;
          v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor[j*3] = v.x; nor[j*3+1] = v.y; nor[j*3+2] = v.z;
          if (uv && U){ uv[j*2] = U.getX(i); uv[j*2+1] = U.getY(i); }
          if (uv2 && U2){ uv2[j*2] = U2.getX(i); uv2[j*2+1] = U2.getY(i); }
          if (war){
            const r = C ? C.getX(i) : 1, h = C ? C.getY(i) : 1, l = C ? C.getZ(i) : 1;
            war[j*3] = k.polos ? r*c.r : r; war[j*3+1] = k.polos ? h*c.g : h; war[j*3+2] = k.polos ? l*c.b : l;
          }
        }
        const cermin = mm.determinant() < 0, jml = g.index ? g.index.count : n;      // skala negatif: urutan titik dibalik supaya sisi depannya tetap benar
        for (let i = 0; i < jml; i += 3) for (let t = 0; t < 3; t++){ const s = i + (cermin ? 2 - t : t); idx[b++] = a + (g.index ? g.index.getX(s) : s); }
        a += n;
      }
      const g = new THREE.BufferGeometry(); g.setIndex(new THREE.BufferAttribute(idx, 1));
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
      if (uv) g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      if (uv2) g.setAttribute("uv2", new THREE.BufferAttribute(uv2, 2));
      if (war) g.setAttribute("color", new THREE.BufferAttribute(war, 3));
      const o0 = k.isi[0], hasil = new THREE.Mesh(g, mat);
      hasil.castShadow = o0.castShadow; hasil.receiveShadow = o0.receiveShadow; hasil.renderOrder = o0.renderOrder; hasil.userData.tetap = true;
      k.isi.forEach(o => { o.parent.remove(o); if (!GEO_SHARED.has(o.geometry)) o.geometry.dispose(); });
      akar.add(hasil);
    });
    // buang wadah kosong supaya clone() ringan
    const kosong = o => { [...o.children].forEach(kosong); if (o !== akar && !o.children.length && !o.isMesh && !o.isLight) o.parent.remove(o); };
    kosong(akar);
    akar.traverse(o => { if (o.isMesh) o.userData.tetap = true; });      // dipakai bersama semua salinan: jangan dibuang saat satu kendaraan hilang
    return akar;
  }

  // Model dengan puluhan tekstur kecil (Alphard: 72): warna dasarnya dirangkum ke satu lembar supaya mesh-nya bisa disatukan
  function rangkumTekstur(akar){
    const PETAK = 128, SISI = 1024, KOLOM = SISI/PETAK, petak = new Map(), bahanAtlas = {};
    const cv = document.createElement("canvas"); cv.width = cv.height = SISI; const x = cv.getContext("2d");
    const kecil = document.createElement("canvas"); kecil.width = kecil.height = 8; const xk = kecil.getContext("2d", {willReadFrequently:true});
    const rataRata = (t, kanal) => { xk.drawImage(t.image, 0, 0, 8, 8); const d = xk.getImageData(0, 0, 8, 8).data; let j = 0; for (let i = kanal; i < 256; i += 4) j += d[i]; return j/64/255; };
    const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding; tex.flipY = false;
    const mesh = []; akar.traverse(o => { if (o.isMesh) mesh.push(o); });
    for (const o of mesh){
      const m = o.material, U = o.geometry.attributes.uv;
      if (Array.isArray(m) || !m.isMeshStandardMaterial || (m.map && (!m.map.image || !U)) || m.transparent || m.alphaTest || m.vertexColors || m.emissiveMap || m.emissive.getHex() || /taillight/i.test(m.name)) continue;
      // uv digeser bulat ke 0..1; tekstur yang diulang berkali-kali di bagian kecil cukup diwakili warna rata-ratanya
      const n = o.geometry.attributes.position.count, batas = [1e9, -1e9, 1e9, -1e9];
      if (m.map) for (let i = 0; i < n; i++){ const u = U.getX(i), v = U.getY(i); batas[0] = Math.min(batas[0], u); batas[1] = Math.max(batas[1], u); batas[2] = Math.min(batas[2], v); batas[3] = Math.max(batas[3], v); }
      const gu = Math.floor(batas[0] + .01), gv = Math.floor(batas[2] + .01), pas = m.map && batas[1] - gu < 1.01 && batas[3] - gv < 1.01, sering = !m.map || Math.max(batas[1] - batas[0], batas[3] - batas[2]) > 2.5;
      if (!pas && !sering) continue;
      const kunci = (m.map ? m.map.uuid : "") + m.color.getHexString() + pas; let p = petak.get(kunci);
      if (p === undefined){
        if (petak.size >= KOLOM*KOLOM) continue;
        p = petak.size; petak.set(kunci, p);
        const px = (p % KOLOM)*PETAK, py = Math.floor(p/KOLOM)*PETAK;
        if (pas){ x.drawImage(m.map.image, px, py, PETAK, PETAK); x.drawImage(m.map.image, px + 4, py + 4, PETAK - 8, PETAK - 8); }         // tepi 4 px agar warna petak tetangga tidak bocor
        else { x.fillStyle = m.map ? "rgb(" + [0,1,2].map(k => Math.round(rataRata(m.map, k)*255)).join() + ")" : "#fff"; x.fillRect(px, py, PETAK, PETAK); }
        x.globalCompositeOperation = "multiply"; x.fillStyle = "#" + m.color.clone().convertLinearToSRGB().getHexString(); x.fillRect(px, py, PETAK, PETAK); x.globalCompositeOperation = "source-over";
      }
      const g = o.geometry = o.geometry.clone(), uv = new Float32Array(n*2), px = (p % KOLOM)*PETAK + 4, py = Math.floor(p/KOLOM)*PETAK + 4, jepit = v => Math.max(0, Math.min(1, v));
      for (let i = 0; i < n; i++){ uv[i*2] = (px + (pas ? jepit(U.getX(i) - gu) : .5)*(PETAK - 8))/SISI; uv[i*2+1] = (py + (pas ? jepit(U.getY(i) - gv) : .5)*(PETAK - 8))/SISI; }
      g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      const kasar = Math.round(m.roughness*(m.roughnessMap ? rataRata(m.roughnessMap, 1) : 1)*4)/4, logam = Math.round(m.metalness*(m.metalnessMap ? rataRata(m.metalnessMap, 2) : 1)*4)/4, kb = [kasar, logam, m.side].join();
      o.material = bahanAtlas[kb] || (bahanAtlas[kb] = new THREE.MeshStandardMaterial({ map:tex, roughness:kasar, metalness:logam, side:m.side, envMapIntensity:m.envMapIntensity }));
    }
    tex.needsUpdate = true;
  }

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
    if (cfg.jenis === "ontel" && cfg.pengendaraOntel) pasangPengendaraOntel(akar);
    const cari = (cfg.namaMatWarna || "").toLowerCase();
    if (cfg.atlas) rangkumTekstur(akar);
    satukan(akar, nm => nm.includes("taillight") ? "rem" : cari && nm.includes(cari) ? "cat" : "");
    bayang(akar, 0, -shadowD/2, shadowW, shadowD);
    akar.userData = { jadi:true, glb:true, lampu:[] };
    return akar;
  }

  const matWarna = {};                                       // bahan per warna dipakai bersama, bukan dibuat tiap kendaraan muncul
  function buatVarianWarna(master, cfg, warna){
    const hexBaru = cfg.warnaAcak && cfg.warnaAcak.length
      ? warna ?? cfg.warnaAcak[Math.random() * cfg.warnaAcak.length | 0]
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
        const kunci = o.material.uuid + hexBaru;
        let mBaru = matWarna[kunci];
        if (!mBaru){
          mBaru = matWarna[kunci] = o.material.clone();
          mBaru.color.setHex(hexBaru).convertSRGBToLinear();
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

  const POOL_GLB = {}, orangJadi = [];
  function cetakOrang(i, buat){
    if (!orangJadi[i]) orangJadi[i] = satukan(buat(), () => "");
    return orangJadi[i].clone(true);
  }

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
      if (jenis === "motor" && cfg.pengendaraMotor && typeof pengendara === "function" && typeof BAJU_LAIN !== "undefined"){
        const i = Math.random() * BAJU_LAIN.length | 0, b = BAJU_LAIN[i];
        const org = cetakOrang(i, () => pengendara(b[0], b[1], b[2], b[3]));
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
      const gagal = err => { console.warn("[GLB] Gagal memuat", file, err); resolve(null); };
      loader.load("aset/model/" + file, gltf => halamanSiap.then(() => {
        const master = normalisasi(gltf.scene, opsi);
        (POOL_GLB[jenis] = POOL_GLB[jenis] || []).push([master, opsi]);
        pasangDaftarKeBentuk(jenis);
        console.info("[GLB] AKTIF:", jenis, "<-", file, "(total varian:", POOL_GLB[jenis].length + ")");
        resolve([master, opsi]);
      }).catch(gagal), undefined, gagal);
    });
  }

  // ---------- model dimuat per stage ----------
  let manifes = null; const diambil = new Map(), beres = new Set();
  const bacaManifes = () => fetch("aset/model/manifest.json", { cache:"no-store" }).then(r => r.ok ? r.json() : {}).then(m => manifes = m);
  function jenisStage(L){
    const j = new Set([...(L.jenis || ZONA_ISI.flatMap(z => z.jenis)), ...(L.awalKendaraan || []), "mobil"]);
    if (L.tol){ j.add("pickup"); j.add("truk"); } else j.add("ugal");
    if (L.ontel) j.add("ontel");
    if (L.tanpaTruk) j.delete("truk");
    return j;
  }
  function modelPerlu(L){                                    // L kosong = semua model (mode Endless)
    const jenis = L && jenisStage(L), hasil = [];
    Object.entries(manifes).forEach(([j, v]) => {
      if (jenis && !jenis.has(j)) return;
      const semua = Array.isArray(v) ? v : [v], tahap = x => x.tahap || 1, batas = L ? Math.max(L.npcTahap || 6, Math.min(...semua.map(tahap))) : 99;
      semua.forEach(x => { if (tahap(x) <= batas) hasil.push([j, x, j + "|" + (x.file || x)]); });
    });
    return hasil;
  }
  window.siapkanGLB = (L, kemajuan) => halamanSiap.then(() => manifes || bacaManifes()).then(() => {
    const daftar = modelPerlu(L); let n = 0;
    return Promise.all(daftar.map(([j, x, kunci]) => {
      if (!diambil.has(kunci)) diambil.set(kunci, muatSatu(j, x).then(h => { h ? beres.add(kunci) : diambil.delete(kunci); return h; }));
      return diambil.get(kunci).then(h => { if (kemajuan) kemajuan(++n/daftar.length); return h; });
    }));
  }).catch(() => []);
  window.glbLengkap = L => !!manifes && modelPerlu(L).every(([,, kunci]) => beres.has(kunci));
  // Satu contoh dari tiap model, tiap warna, dan tiap pengendara, untuk pemanasan sebelum main
  window.contohGLB = function(L){
    const hasil = [];
    if (manifes) modelPerlu(L).forEach(([j, x]) => {
      const ada = (POOL_GLB[j] || []).find(([, c]) => c.file === (x.file || x)); if (!ada) return;
      (ada[1].warnaAcak && ada[1].warnaAcak.length ? ada[1].warnaAcak : [null]).forEach(w => hasil.push(buatVarianWarna(ada[0], ada[1], w)));
    });
    BAJU_LAIN.forEach((b, i) => hasil.push(cetakOrang(i, () => pengendara(b[0], b[1], b[2], b[3]))));
    return hasil;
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
    { id:"mtb",       file:"sketchfab/mtb_mongoose_tyax.glb",               panjang:1.84, putarY:-90 },
    { id:"herex",     file:"sketchfab/cb_herex.glb",                        panjang:1.98, putarY:0 },
    { id:"aerox_mod", file:"sketchfab/aerox_155_hedon.glb",                 panjang:1.98, putarY:0 },
    { id:"nmax_mod",  file:"sketchfab/nmax_155_hedon.glb",                  panjang:1.96, putarY:0 },
    { id:"pcx_mod",   file:"sketchfab/pcx_160_proper.glb",                  panjang:1.94, putarY:0 },
    { id:"supra_mod", file:"sketchfab/supra_125_proper.glb",                panjang:1.94, putarY:0 },
    { id:"selis",     file:"sketchfab/selis_listrik.glb",                   panjang:1.56, putarY:0 },
    { id:"viar",      file:"sketchfab/viar_karya_150.glb",                  panjang:2.76, putarY:0 },
    { id:"cb_celeng", file:"sketchfab/cb_celeng.glb",                       panjang:1.92, putarY:0, animasiKaki:true }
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
      const gagal = err => {
        if (sisaUlang > 0){
          console.warn("[GLB] Ulangi muat motor pemain:", cfg.file);
          setTimeout(() => unduh(sisaUlang - 1).then(resolve), 500);
          return;
        }
        console.warn("[GLB] Gagal muat motor pemain:", cfg.file, err);
        window.statusMotorGLB[cfg.id] = "gagal";
        delete sedangMuatMotor[cfg.id];
        resolve(null);
      };
      // Unduhan bisa selesai sebelum skrip lain termuat, padahal pengolahannya memakai isi js/dunia.js: tunggu halaman siap dulu
      loader.load("aset/model/" + cfg.file, gltf => halamanSiap.then(() => {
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
        // Cat motor pemain diganti berdasarkan nama bahan (js/karakter.js), jadi hanya bahan kembar bergolongan sama yang disatukan.
        // Khusus kendaraan berkaki animasi (CB Celeng), pertahankan sub-mesh kaki terpisah agar pivot sendi tetap hidup!
        if (!cfg.animasiKaki){
          satukan(akar, nm => "p:" + (/^cat_/.test(nm) ? "cat_" : "") + ["taillight","tire","ban","wheel","glass","light","chrome","seat","jok"].filter(k => nm.includes(k)).join());
        }
        window.MOTOR_PEMAIN_GLB[cfg.id] = akar;
        window.statusMotorGLB[cfg.id] = "siap";
        delete sedangMuatMotor[cfg.id];
        console.info("[GLB] Motor pemain siap (lazy):", cfg.id, "<-", cfg.file);
        resolve(akar);
      }).catch(gagal), undefined, gagal);
    });
    sedangMuatMotor[id] = unduh(1);
    return sedangMuatMotor[id];
  };

  // ---------- Pemuat Modular Outfit 3D Pemain (lazy on-demand, ultra-ringan) ----------
  window.OUTFIT_GLB = {};
  let manifestOutfitP = null;
  const sedangMuatOutfit = {};

  function ambilManifestOutfit(){
    if (!manifestOutfitP){
      manifestOutfitP = fetch("aset/model/outfit/manifest_outfit.json", { cache:"no-store" })
        .then(r => r.ok ? r.json() : {})
        .catch(() => ({}));
    }
    return manifestOutfitP;
  }

  window.muatOutfitGLB = function(slot, id){
    if (!slot || !id || id === "default" || id === "kosong") return Promise.resolve(null);
    const key = slot + ":" + id;
    if (window.OUTFIT_GLB[key]) return Promise.resolve(window.OUTFIT_GLB[key]);
    if (sedangMuatOutfit[key]) return sedangMuatOutfit[key];
    sedangMuatOutfit[key] = ambilManifestOutfit().then(man => {
      const rel = man && man[slot] && man[slot][id];
      if (!rel){ delete sedangMuatOutfit[key]; return null; }
      return new Promise(resolve => {
        const gagal = err => { console.warn("[GLB] Gagal muat outfit:", key, rel, err); delete sedangMuatOutfit[key]; resolve(null); };
        loader.load("aset/model/" + rel, gltf => halamanSiap.then(() => {
          const root = gltf.scene;
          root.traverse(o => {
            if (!o.isMesh) return;
            o.castShadow = !(o.material && o.material.transparent);
            o.receiveShadow = true;
            o.userData.tetap = true;
            if (o.material && o.material.isMeshStandardMaterial){
              o.material.envMapIntensity = 1.12;
            }
          });
          satukan(root, nm => "o:" + nm);
          window.OUTFIT_GLB[key] = root;
          delete sedangMuatOutfit[key];
          console.info("[GLB] Outfit siap:", key, "<-", rel);
          resolve(root);
        }).catch(gagal), undefined, gagal);
      });
    });
    return sedangMuatOutfit[key];
  };

  window.siapkanOutfitPemain = function(cfg){
    if (!cfg) return Promise.resolve([]);
    const tugas = [];
    if (cfg.atasan) tugas.push(window.muatOutfitGLB("atasan", cfg.atasan));
    if (cfg.celana) tugas.push(window.muatOutfitGLB("celana", cfg.celana));
    if (cfg.tas)    tugas.push(window.muatOutfitGLB("tas", cfg.tas));
    if (cfg.helm)   tugas.push(window.muatOutfitGLB("helm", cfg.helm));
    return Promise.all(tugas);
  };

  // Prioritaskan motor + outfit pemain aktif lebih dulu sebelum model NPC stage ini agar langsung siap tampil & tidak mengantre jaringan!
  const motorAwalId = (typeof baca === "function" ? baca("gts.motor", "vario") : "vario") || "vario";
  const tokohAwalCewe = typeof baca === "function" && +baca("gts.tokoh", 0) === 1;
  const outfitAwalId = typeof baca === "function" ? baca("gts.outfit", "default") : "default";
  const outfitAwalCfg = typeof baca === "function" ? {
    atasan: tokohAwalCewe && /^(croptop_kalcer|croptop_y2k|cropped_leather|graphic_tee|flannel_skena|cardigan_kalcer)$/.test(outfitAwalId) ? (outfitAwalId + "_f") : outfitAwalId,
    celana: baca("gts.celana", "default"),
    tas:    baca("gts.tas", "default"),
    helm:   baca("gts.helm", "bogo")
  } : null;
  window.siapGLB = Promise.all([
    window.muatSatuMotorPemain(motorAwalId),
    window.siapkanOutfitPemain(outfitAwalCfg)
  ]).then(() => halamanSiap).then(() => window.siapkanGLB(LEVEL[level], n => { if (window.kemajuanGLB) window.kemajuanGLB(n); }));
})();

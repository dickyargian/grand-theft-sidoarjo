"use strict";
// ---------- gaya gambar PIXEL: adegan 3D dirender, dikecilkan, dibatasi palet, diberi garis tepi ----------
// Alur: render lebih besar (SS) -> rata-rata ke resolusi pixel -> tajamkan -> garis tepi dari kedalaman -> dither tipis -> palet.
(function(){
  if (!PIXEL_BISA) return;
  const PALET = (
    "0d1420 1a212c 2a303a 3a4049 4c5159 5f6369 73767a 888a8b 9d9e9c b3b3ae c9c8c1 dedcd3 f1eee4 ffffff " +   // netral: aspal, tembok
    "0a1230 14204a 16283f 1f3d63 2d578c 4074ad 5c93c4 84b3d6 aecfe3 d3e6ec 6f86a0 8fa3b5 b9c6d0 " +          // biru: langit, malam, awan
    "12302f 1f4a48 356b63 5b9183 3f8f4f 6fbf6a 98d694 " +                                                     // toska & hijau jaket
    "101c18 16291a 22401f 335a26 4a752d 659238 84ad45 a7c75a cbdc7c e6eda8 " +                               // hijau: pohon, sawah
    "241812 3d291d 5a3e2b 7a573c 9a7452 b99470 d4b592 ead5b6 " +                                             // cokelat: tanah, paving
    "8a5a14 c08a1e e8b52c f7d667 fcecaa b4501e dd7630 f2a05c f9c79a " +                                      // kuning & oranye: angkot, senja
    "2e0f1c 541a2a 7f2433 ad3436 d3504a e88678 f3b8a0 " +                                                    // merah & kulit
    "1d1836 3d2b55 6b4c86 a583b5 d6b4cf"                                                                      // ungu: malam, senja
  ).split(" ").map(h => [0,2,4].map(i => parseInt(h.substr(i, 2), 16)));
  // Tabel cari warna 32x32x32 dihitung sekali di awal, supaya HP cukup satu kali baca tekstur per pixel
  const N = 32, lut = new Uint8Array(N*N*N*4);
  for (let b = 0; b < N; b++) for (let g = 0; g < N; g++) for (let r = 0; r < N; r++){
    const R = r*255/31, G = g*255/31, B = b*255/31; let m = 1e9, k = PALET[0];
    for (const p of PALET){ const x = p[0]-R, y = p[1]-G, z = p[2]-B, s = x*x*.3 + y*y*.5 + z*z*.2; if (s < m){ m = s; k = p; } }
    const o = (g*N*N + b*N + r)*4; lut[o] = k[0]; lut[o+1] = k[1]; lut[o+2] = k[2]; lut[o+3] = 255;
  }
  const texLut = new THREE.DataTexture(lut, N*N, N, THREE.RGBAFormat);
  texLut.minFilter = texLut.magFilter = THREE.NearestFilter; texLut.needsUpdate = true;

  // SS=1.0 di HP & 1.25 di desktop: hemat 2.2x-5.7x fillrate GPU tanpa mengurangi ketajaman palet & garis tepi pixel!
  const SS = matchMedia("(pointer: coarse)").matches ? 1 : 1.25;
  const rt = new THREE.WebGLRenderTarget(4, 4, {minFilter:THREE.LinearFilter, magFilter:THREE.LinearFilter});
  rt.texture.encoding = THREE.sRGBEncoding;
  rt.depthTexture = new THREE.DepthTexture(4, 4); rt.depthTexture.type = THREE.UnsignedIntType;
  const mat = new THREE.ShaderMaterial({
    toneMapped:false, depthTest:false, depthWrite:false,
    uniforms:{ t:{value:rt.texture}, d:{value:rt.depthTexture}, lut:{value:texLut}, px:{value:new THREE.Vector2()}, n:{value:.1}, f:{value:600} },
    vertexShader:"varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }",
    fragmentShader:`
      varying vec2 u; uniform sampler2D t, d, lut; uniform vec2 px; uniform float n, f;
      float z(vec2 o){ float r = texture2D(d, u + o*px).x; return n*f/(f - r*(f - n)); }
      vec3 w(vec2 o){ return texture2D(t, u + o*px).rgb; }
      float b2(vec2 a){ a = floor(a); return fract(a.x/2. + a.y*a.y*.75); }
      float b4(vec2 a){ return b2(.5*a)*.25 + b2(a); }
      void main(){
        vec3 c = w(vec2(0.));
        vec3 r = (w(vec2(1.,0.)) + w(vec2(-1.,0.)) + w(vec2(0.,1.)) + w(vec2(0.,-1.)))*.25;
        c += clamp((c - r)*.5, -.12, .12);                                            // tajamkan
        float l = dot(c, vec3(.3,.59,.11));
        c = mix(vec3(l), c, 1.22); c = (c - .5)*1.08 + .5;
        c += mix(vec3(-.012,.004,.025), vec3(.018,.01,-.02), smoothstep(.15,.8,l));   // bayangan dingin, cahaya hangat
        float z0 = z(vec2(0.));
        float e = max(max(z(vec2(1.,0.)), z(vec2(-1.,0.))), max(z(vec2(0.,1.)), z(vec2(0.,-1.)))) - z0;
        c *= 1. - .55*step(.07*z0 + .12, e)*(1. - smoothstep(18., 45., z0));          // garis tepi, hanya objek dekat
        c += (b4(gl_FragCoord.xy) - .47)*.04;                                         // dither tipis
        vec3 i = floor(clamp(c, 0., 1.)*31. + .5);
        gl_FragColor = vec4(texture2D(lut, vec2((i.b*32. + i.r + .5)/1024., (i.g + .5)/32.)).rgb, 1.);
      }`
  });
  const layar = new THREE.Scene(), kam = new THREE.Camera();
  const bidang = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); bidang.frustumCulled = false; layar.add(bidang);

  const renderAsli = renderer.render.bind(renderer);
  renderer.render = (s, c) => {
    if (modeGrafis !== "pixel" || s !== scene || renderer.getRenderTarget()) return renderAsli(s, c);
    const lebar = renderer.domElement.width, tinggiPx = renderer.domElement.height;
    const W = Math.round(lebar*SS), H = Math.round(tinggiPx*SS);
    if (rt.width !== W || rt.height !== H) rt.setSize(W, H);
    mat.uniforms.px.value.set(1/lebar, 1/tinggiPx); mat.uniforms.n.value = c.near; mat.uniforms.f.value = c.far;
    renderer.setRenderTarget(rt); renderAsli(s, c);
    renderer.setRenderTarget(null); renderAsli(layar, kam);
  };
})();

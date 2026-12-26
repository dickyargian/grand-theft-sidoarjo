"""Rapikan material model Sketchfab sebelum diringankan (alat/ringan.mjs).
Pakai: python3 -I alat/siapkan.py <pcx|nmax|mtb> asli.glb keluar.glb [plat.png]
Nama material dibaca game: "cat_*" = bagian yang ikut warna cat, "taillight" = lampu rem."""
import json, math, struct, sys
P = lambda r,g,b,m,k,a=1,e=None: dict(c=[r,g,b,a], m=m, k=k, e=e)
BAHAN = {
 "pcx": {
  "cat_bodi":(P(.03,.045,.11,.4,.29), "Body"),
  "plastik_hitam":(P(.013,.013,.014,0,.68), "plasticos preto_fosco Material.002 Material.003 Material.004 borracha"),
  "plastik_coklat":(P(.22,.14,.08,0,.45), "plastic_marrom"), "jok":(P(.2,.13,.06,0,.55), "banco"),
  "wheel_hitam":(P(.012,.012,.013,.3,.45), "preto_metalico preto_metalico_2"), "tire":(P(.022,.022,.023,0,.8), "borracha.001"),
  "chrome":(P(.7,.7,.72,1,.25), "aluminio Metal Material Material.007 FarolPCX PiscaAlertaPCX PCX_AZUL-Lateral motor.003"),
  "glass":(P(.9,.95,1,.2,.05,.22), "Material.005 Material.009 tranparente"), "glass_visor":(P(.02,.02,.025,0,.12,.4), "bolha"),
  "taillight":(P(.62,.01,.01,.1,.25), "LanternaPCX lanterna parte_escura_lanterna")},
 "nmax": {
  "cat_bodi":(P(.016,.017,.02,.45,.32), "Mesh_0111.rip"),
  "plastik_hitam":(P(.018,.018,.019,0,.72), "Mesh_0048.rip Material.005 Mesh_0100.rip Mesh_0067.rip Mesh_0053.rip Mesh_0050.rip Mesh_0049.rip Mesh_0035.rip Mesh_0034.rip Mesh_0033.rip Mesh_0031.rip Mesh_0029.rip Material.017 Mesh_0027.rip Material.027 Mesh_0020.rip Mesh_0019.rip Material.018 material material_49 Mesh_0081.rip Mesh_0060.rip"),
  "jok":(P(.014,.014,.015,0,.6), "Mesh_0093.rip"),
  "hitam_metal":(P(.03,.03,.032,.7,.35), "Mesh_0102.rip Material.023 Mesh_0095.rip Mesh_0090.rip Mesh_0082.rip Mesh_0078.rip Mesh_0059.rip Mesh_0045.rip Mesh_0018.rip Mesh_0025.rip"),
  "wheel":(P(.34,.34,.36,.9,.38), "Mesh_0047.rip Mesh_0092.rip.001"),
  "chrome":(P(.55,.55,.57,1,.32), "Mesh_0098.rip Mesh_0094.rip Mesh_0088.rip Mesh_0076.rip Material.014 Mesh_0051.rip Mesh_0026.rip mat0.005 Material.010 Material.008"),
  "layar_glass":(P(.01,.012,.015,.6,.1), "Material.015"),
  "glass":(P(.85,.92,1,.2,.05,.3), "Material.001 Material.003"), "glass_visor":(P(.03,.035,.04,0,.12,.42), "Material.002"),
  "taillight":(P(.62,.01,.01,.1,.25), "Material.012"), "tire":(None, "Material.020 Material.026 Material.004 Material.007")},
}
BUANG = {"pcx":"logo", "nmax":"Mesh_0075.rip"}   # lambang di atas plat, standar tengah + samping
jenis, src, dst = sys.argv[1:4]
b = open(src,'rb').read(); n = struct.unpack('<I',b[12:16])[0]; j = json.loads(b[20:20+n]); isi = b[28+n:]
nama = [m.get('name') for m in j['materials']]; peta = {}
for g,(p,daftar) in BAHAN.get(jenis, {}).items():
    ids = [nama.index(x) for x in daftar.split()]; m = j['materials'][ids[0]]; m['name'] = g
    if p:
        ds = m.get('doubleSided', True); m.clear(); m.update(name=g, doubleSided=ds, pbrMetallicRoughness=dict(baseColorFactor=p['c'], metallicFactor=p['m'], roughnessFactor=p['k']))
        if p['c'][3] < 1: m['alphaMode'] = 'BLEND'
    for i in ids: peta[i] = ids[0]
buang = {nama.index(x) for x in BUANG.get(jenis, '').split()}
sisa = [x for i,x in enumerate(nama) if i not in peta and i not in buang]; print('material dibiarkan:', sisa)
for m in j['meshes']:
    m['primitives'] = [p for p in m['primitives'] if p.get('material') not in buang]
    for p in m['primitives']: p['material'] = peta.get(p.get('material'), p.get('material'))
for k in [i for i,m in enumerate(j['meshes']) if not m['primitives']]:
    for nd in j['nodes']:
        if nd.get('mesh') == k: del nd['mesh']
if len(sys.argv) > 4:
    m = j['materials'][next(i for i,x in enumerate(nama) if x and x.startswith('Placa'))]; m['name'] = 'plat_nomor'
    t = j['textures'][m['pbrMetallicRoughness']['baseColorTexture']['index']]['source']; g = open(sys.argv[4],'rb').read()
    isi += b'\0'*(-len(isi)%4); j['bufferViews'].append(dict(buffer=0, byteOffset=len(isi), byteLength=len(g))); isi += g
    j['images'][t] = dict(mimeType='image/jpeg', name='plat', bufferView=len(j['bufferViews'])-1); m['pbrMetallicRoughness'].update(metallicFactor=0, roughnessFactor=.6)
# betulkan bentuk: NMAX tercermin (knalpot di kiri) dan menungging 1,45 derajat; MTB gepeng ke samping
BENTUK = {'nmax':dict(scale=[-1,1,1], rotation=[math.sin(math.radians(.725)),0,0,math.cos(math.radians(.725))]), 'mtb':dict(scale=[1,1,1.32])}
if jenis in BENTUK:
    sc = j['scenes'][j.get('scene',0)]; j['nodes'].append(dict(children=sc['nodes'], **BENTUK[jenis])); sc['nodes'] = [len(j['nodes'])-1]
for k in ('extensionsUsed','extensionsRequired','animations'): j.pop(k, None)
for m in j['materials']: m.pop('extensions', None)
isi += b'\0'*(-len(isi)%4); j['buffers'] = [dict(byteLength=len(isi))]
J = json.dumps(j, separators=(',',':')).encode(); J += b' '*(-len(J)%4)
open(dst,'wb').write(b'glTF'+struct.pack('<II',2,28+len(J)+len(isi))+struct.pack('<I',len(J))+b'JSON'+J+struct.pack('<I',len(isi))+b'BIN\0'+isi)

import json,struct,subprocess,sys,os
src,dst,uk=sys.argv[1:4]
b=open(src,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); bn=b[28+n:]
data=[bn[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']] for v in j['bufferViews']]; d=os.path.dirname(dst)
for i,im in enumerate(j['images']):
    p=f'{d}/g{i}.png'; q=f'{d}/g{i}.jpg'; open(p,'wb').write(data[im['bufferView']])
    subprocess.run(['sips','-Z',uk,'-s','format','jpeg','-s','formatOptions','86',p,'--out',q],check=True,stdout=subprocess.DEVNULL)
    data[im['bufferView']]=open(q,'rb').read(); im['mimeType']='image/jpeg'; print(i,im.get('name'),len(data[im['bufferView']]))
o=b''
for v,x in zip(j['bufferViews'],data):
    o+=b'\0'*(-len(o)%4); v['byteOffset']=len(o); v['byteLength']=len(x); o+=x
o+=b'\0'*(-len(o)%4); j['buffers']=[{'byteLength':len(o)}]; J=json.dumps(j,separators=(',',':')).encode(); J+=b' '*(-len(J)%4)
open(dst,'wb').write(b'glTF'+struct.pack('<II',2,28+len(J)+len(o))+struct.pack('<I',len(J))+b'JSON'+J+struct.pack('<I',len(o))+b'BIN\0'+o); print(j['materials'])

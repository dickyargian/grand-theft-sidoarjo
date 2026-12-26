import fs from 'fs';
const [,,src,dst,TARGET,npc]=process.argv; const target=+TARGET, isNpc=npc==='npc';
const b=fs.readFileSync(src), n=b.readUInt32LE(12), J=JSON.parse(b.subarray(20,20+n)), bin=b.subarray(20+n+8);
const NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}, CT={5120:[Int8Array,1,127],5121:[Uint8Array,1,255],5122:[Int16Array,2,32767],5123:[Uint16Array,2,65535],5125:[Uint32Array,4,1],5126:[Float32Array,4,1]};
function acc(i){const a=J.accessors[i],v=J.bufferViews[a.bufferView],k=NC[a.type],[T,s,nm]=CT[a.componentType],st=v.byteStride||k*s,o=(v.byteOffset||0)+(a.byteOffset||0),dv=new DataView(bin.buffer,bin.byteOffset+o),out=new Float64Array(a.count*k);
 const g={5120:'getInt8',5121:'getUint8',5122:'getInt16',5123:'getUint16',5125:'getUint32',5126:'getFloat32'}[a.componentType];
 for(let r=0;r<a.count;r++)for(let c=0;c<k;c++)out[r*k+c]=dv[g](r*st+c*s,true)/(a.normalized?nm:1); return {d:out,k,n:a.count};}
const mul=(a,b)=>{const o=Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
const loc=N=>{if(N.matrix)return N.matrix;const [x,y,z,w]=N.rotation||[0,0,0,1],s=N.scale||[1,1,1],t=N.translation||[0,0,0];return[(1-2*(y*y+z*z))*s[0],2*(x*y+z*w)*s[0],2*(x*z-y*w)*s[0],0,2*(x*y-z*w)*s[1],(1-2*(x*x+z*z))*s[1],2*(y*z+x*w)*s[1],0,2*(x*z+y*w)*s[2],2*(y*z-x*w)*s[2],(1-2*(x*x+y*y))*s[2],0,...t,1]};
const mats=J.materials||[{}]; const hasTex=m=>/"index":/.test(JSON.stringify(m)); const useAO=m=>!!m.occlusionTexture;
const groups=new Map(); // key -> {mat,color,tex}
function grp(mi){const m=mats[mi]||{},p=m.pbrMetallicRoughness||{},tex=hasTex(m);
 if(isNpc&&!tex&&!/taillight/i.test(m.name||'')&&(m.alphaMode||'OPAQUE')==='OPAQUE'&&!(m.emissiveFactor||[0]).some(x=>x>0)){
  const me=(p.metallicFactor??1)>.5?1:0,ro=Math.round((p.roughnessFactor??1)*3)/3,k=`vc${me}_${ro.toFixed(2)}_${m.doubleSided?1:0}`;
  if(!groups.has(k))groups.set(k,{key:k,mat:{name:'gabung_'+k,doubleSided:!!m.doubleSided,pbrMetallicRoughness:{metallicFactor:me?.9:0,roughnessFactor:ro}},color:true,tex:false}); return groups.get(k);}
 const k='m'+mi; if(!groups.has(k))groups.set(k,{key:k,mat:m,color:false,tex,ao:useAO(m)}); return groups.get(k);}
// kumpulkan
const P=[],A=[],F=[]; const pid=new Map(); let min=[1e9,1e9,1e9],max=[-1e9,-1e9,-1e9]; const raw=[];
(function visit(list,M){for(const i of list){const N=J.nodes[i],W=mul(M,loc(N)); if(N.mesh!==undefined)for(const pr of J.meshes[N.mesh].primitives){ if((pr.mode??4)!==4)continue; raw.push([pr,W]);} if(N.children)visit(N.children,W);}})(J.scenes[J.scene||0].nodes,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
let tri0=0;
const tmp=raw.map(([pr,W])=>{const p=acc(pr.attributes.POSITION),q=new Float64Array(p.n*3);for(let i=0;i<p.n;i++){const x=p.d[i*3],y=p.d[i*3+1],z=p.d[i*3+2];for(let r=0;r<3;r++){const v=W[r]*x+W[4+r]*y+W[8+r]*z+W[12+r];q[i*3+r]=v;min[r]=Math.min(min[r],v);max[r]=Math.max(max[r],v);}}return q;});
const diag=Math.hypot(max[0]-min[0],max[1]-min[1],max[2]-min[2]), eps=diag*2e-5;
raw.forEach(([pr,W],ri)=>{const g=grp(pr.material),q=tmp[ri],cnt=q.length/3; g.id??=[...groups.values()].indexOf(g);
 const nn=pr.attributes.NORMAL!==undefined?acc(pr.attributes.NORMAL).d:null, uv=g.tex&&pr.attributes.TEXCOORD_0!==undefined?acc(pr.attributes.TEXCOORD_0).d:null, uv1=g.ao&&pr.attributes.TEXCOORD_1!==undefined?acc(pr.attributes.TEXCOORD_1).d:null;
 let vc=null,vk=0; if(pr.attributes.COLOR_0!==undefined){const c=acc(pr.attributes.COLOR_0); if(c.d.some(x=>x<.985)){vc=c.d;vk=c.k;g.vcol=true;}}
 const bc=((mats[pr.material]||{}).pbrMetallicRoughness||{}).baseColorFactor||[1,1,1,1];
 const a=W[0],bb=W[4],c=W[8],d=W[1],e=W[5],f=W[9],gg=W[2],h=W[6],i2=W[10],det=a*(e*i2-f*h)-bb*(d*i2-f*gg)+c*(d*h-e*gg);
 const C=[e*i2-f*h,-(d*i2-f*gg),d*h-e*gg,-(bb*i2-c*h),a*i2-c*gg,-(a*h-bb*gg),bb*f-c*e,-(a*f-c*d),a*e-bb*d].map(x=>x*Math.sign(det)); // cofactor
 const map=new Int32Array(cnt); const am=new Map();
 for(let i=0;i<cnt;i++){const x=q[i*3],y=q[i*3+1],z=q[i*3+2],k=g.id+'|'+Math.round(x/eps)+'|'+Math.round(y/eps)+'|'+Math.round(z/eps);let id=pid.get(k);if(id===undefined){id=P.length;pid.set(k,id);P.push([x,y,z]);}
  let N=[0,0,0]; if(nn){const u=nn[i*3],v=nn[i*3+1],w=nn[i*3+2];N=[C[0]*u+C[3-3+1]*v+C[2]*w,0,0]; N=[C[0]*u+C[1]*v+C[2]*w,C[3]*u+C[4]*v+C[5]*w,C[6]*u+C[7]*v+C[8]*w];const L=Math.hypot(...N)||1;N=N.map(x=>x/L);}
  const col=g.color?bc.slice(0,3).map((x,j)=>x*(vc?vc[i*vk+j]:1)):vc?[vc[i*vk],vc[i*vk+1],vc[i*vk+2]]:null;
  A.push({p:id,n:N,uv:uv?[uv[i*2],uv[i*2+1]]:null,uv1:uv1?[uv1[i*2],uv1[i*2+1]]:null,c:col}); map[i]=A.length-1;}
 const ix=pr.indices!==undefined?acc(pr.indices).d:Float64Array.from({length:cnt},(_,i)=>i);
 for(let i=0;i+2<ix.length;i+=3){let t=[map[ix[i]],map[ix[i+1]],map[ix[i+2]]]; if(det<0)t=[t[0],t[2],t[1]]; tri0++; const [u,v,w]=t.map(x=>A[x].p); if(u===v||v===w||u===w)continue; F.push({a:t,g:g.id,live:true});}
});
// normal kosong -> normal muka
for(const f of F){const [p,q,r]=f.a.map(i=>P[A[i].p]);const u=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],v=[r[0]-p[0],r[1]-p[1],r[2]-p[2]];const m=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const L=Math.hypot(...m);f.ar=L/2;f.n=L?m.map(x=>x/L):[0,0,0];for(const i of f.a)if(!A[i].n.some(Boolean))A[i].n=f.n;}
// QEM
const nv=P.length,Q=Array.from({length:nv},()=>new Float64Array(10)),VF=Array.from({length:nv},()=>new Set()),ver=new Int32Array(nv),dead=new Uint8Array(nv);
const addQ=(q,[a,b,c],d,w)=>{q[0]+=w*a*a;q[1]+=w*a*b;q[2]+=w*a*c;q[3]+=w*a*d;q[4]+=w*b*b;q[5]+=w*b*c;q[6]+=w*b*d;q[7]+=w*c*c;q[8]+=w*c*d;q[9]+=w*d*d};
const edge=new Map(); const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
F.forEach((f,fi)=>{const v=f.a.map(i=>A[i].p);f.v=v;const d=-dot(f.n,P[v[0]]);for(const x of v){VF[x].add(fi);addQ(Q[x],f.n,d,f.ar);}for(let i=0;i<3;i++){const a=v[i],b=v[(i+1)%3],k=a<b?a*nv+b:b*nv+a;const e=edge.get(k);if(e)e.c++;else edge.set(k,{c:1,f:fi,a,b});}});
for(const e of edge.values())if(e.c===1){const f=F[e.f],p=P[e.a],q=P[e.b],u=[q[0]-p[0],q[1]-p[1],q[2]-p[2]];const m=[u[1]*f.n[2]-u[2]*f.n[1],u[2]*f.n[0]-u[0]*f.n[2],u[0]*f.n[1]-u[1]*f.n[0]],L=Math.hypot(...m);if(!L)continue;const N=m.map(x=>x/L),w=dot(u,u)*3;for(const x of [e.a,e.b])addQ(Q[x],N,-dot(N,p),w);}
const seam=new Uint8Array(nv);{const s=new Map();for(const a of A)if(a.uv){const k=a.uv.map(x=>x.toFixed(4)).join();const o=s.get(a.p);if(o===undefined)s.set(a.p,k);else if(o!==k)seam[a.p]=1;}}
const err=(q,[x,y,z])=>q[0]*x*x+2*q[1]*x*y+2*q[2]*x*z+2*q[3]*x+q[4]*y*y+2*q[5]*y*z+2*q[6]*y+q[7]*z*z+2*q[8]*z+q[9];
const H=[];const push=e=>{let i=H.length;H.push(e);while(i){const p=(i-1)>>1;if(H[p][0]<=e[0])break;H[i]=H[p];i=p;}H[i]=e;};const pop=()=>{const t=H[0],e=H.pop();if(H.length){let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[c][0]>=e[0])break;H[i]=H[c];i=c;}H[i]=e;}return t;};
const cand=(u,v)=>{if(seam[u]&&!seam[v])return;const l=P[u],m=P[v],d2=(l[0]-m[0])**2+(l[1]-m[1])**2+(l[2]-m[2])**2;push([Math.max(0,err(Q[u],m)+err(Q[v],m))+d2*diag*diag*1e-9,u,v,ver[u],ver[v]]);};
for(const e of edge.values()){cand(e.a,e.b);cand(e.b,e.a);} edge.clear();
let live=F.length,last=0;
while(live>target&&H.length){const [c,u,v,a,b2]=pop();if(dead[u]||dead[v]||ver[u]!==a||ver[v]!==b2)continue;
 let ok=true,rm=0;const pv=P[v];for(const fi of VF[u]){const f=F[fi];if(f.v.includes(v)){rm++;continue;}const [p,q,r]=f.v.map(x=>x===u?pv:P[x]),s=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],t=[r[0]-p[0],r[1]-p[1],r[2]-p[2]],m=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]],L=Math.hypot(...m);if(L<1e-14||dot(m,f.n)/L<.35){ok=false;break;}f.nn=m.map(x=>x/L);}
 if(!ok||!rm)continue; const wedge=[...new Set([...VF[v]].flatMap(fi=>F[fi].a.filter(i=>A[i].p===v)))];
 const nb=new Set();for(const fi of VF[u])for(const x of F[fi].v)if(x!==u&&x!==v)nb.add(x);
 for(const fi of [...VF[u]]){const f=F[fi];if(f.v.includes(v)){f.live=false;live--;for(const x of f.v)VF[x].delete(fi);continue;}
  const k=f.v.indexOf(u),o=A[f.a[k]];let bi=wedge[0],bs=1e9;for(const w of wedge){const z=A[w];let s=1-dot(z.n,o.n);if(o.uv&&z.uv)s+=4*Math.hypot(o.uv[0]-z.uv[0],o.uv[1]-z.uv[1]);if(o.c&&z.c)s+=8*Math.hypot(o.c[0]-z.c[0],o.c[1]-z.c[1],o.c[2]-z.c[2]);if(s<bs){bs=s;bi=w;}}
  if(o.c&&A[bi].c&&Math.hypot(o.c[0]-A[bi].c[0],o.c[1]-A[bi].c[1],o.c[2]-A[bi].c[2])>.02||1-dot(A[bi].n,o.n)>.35){A.push({...A[bi],n:1-dot(A[bi].n,o.n)>.35?o.n:A[bi].n,c:o.c});bi=A.length-1;}
  f.a[k]=bi;f.v[k]=v;f.n=f.nn;VF[v].add(fi);}
 for(let i=0;i<10;i++)Q[v][i]+=Q[u][i];dead[u]=1;ver[v]++;last=c; const nb2=new Set();for(const fi of VF[v])for(const x of F[fi].v)if(x!==v)nb2.add(x);for(const x of nb2){cand(v,x);cand(x,v);}
}
// tulis
const out={asset:{version:'2.0',generator:'ringan.mjs',...(J.asset.copyright?{copyright:J.asset.copyright}:{}),...(J.asset.extras?{extras:J.asset.extras}:{})},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],materials:[],accessors:[],bufferViews:[],buffers:[{}]};const chunks=[];let off=0;
const bv=(buf,t)=>{const pad=(4-off%4)%4;if(pad){chunks.push(Buffer.alloc(pad));off+=pad;}out.bufferViews.push({buffer:0,byteOffset:off,byteLength:buf.length,...(t?{target:t}:{})});chunks.push(buf);off+=buf.length;return out.bufferViews.length-1;};
const B=t=>Buffer.from(t.buffer,t.byteOffset,t.byteLength);let tv=0;
const G=[...groups.values()];for(const g of G){const fs_=F.filter(f=>f.live&&f.g===g.id);if(!fs_.length)continue;const m=new Map(),vs=[],ix=[];for(const f of fs_)for(const i of f.a){const a=A[i],k=a.p+'|'+a.n.map(x=>x.toFixed(2))+'|'+(a.uv||'')+'|'+(a.c?a.c.map(x=>x.toFixed(2)):'');let o=m.get(k);if(o===undefined){o=vs.length;m.set(k,o);vs.push(a);}ix.push(o);}tv+=vs.length;
 const pos=new Float32Array(vs.flatMap(a=>P[a.p])),nor=new Float32Array(vs.flatMap(a=>a.n)),mn=[0,1,2].map(k=>{let r=1e9;for(let i=k;i<pos.length;i+=3)r=Math.min(r,pos[i]);return r}),mx=[0,1,2].map(k=>{let r=-1e9;for(let i=k;i<pos.length;i+=3)r=Math.max(r,pos[i]);return r});
 const ac=(t,type,ct,count,ex={},tg=34962)=>{out.accessors.push({bufferView:bv(B(t),tg),componentType:ct,count,type,...ex});return out.accessors.length-1;};
 const at={POSITION:ac(pos,'VEC3',5126,vs.length,{min:mn,max:mx}),NORMAL:ac(nor,'VEC3',5126,vs.length)};
 if(vs[0].uv)at.TEXCOORD_0=ac(new Float32Array(vs.flatMap(a=>a.uv||[0,0])),'VEC2',5126,vs.length);
 if(vs[0].uv1)at.TEXCOORD_1=ac(new Float32Array(vs.flatMap(a=>a.uv1||[0,0])),'VEC2',5126,vs.length);
 if(g.color||g.vcol)at.COLOR_0=ac(new Float32Array(vs.flatMap(a=>a.c||[1,1,1])),'VEC3',5126,vs.length);
 const I=vs.length>65535?new Uint32Array(ix):new Uint16Array(ix),ii=ac(I,'SCALAR',vs.length>65535?5125:5123,ix.length,{},34963);
 out.materials.push(JSON.parse(JSON.stringify(g.mat)));out.meshes.push({name:g.mat.name,primitives:[{attributes:at,indices:ii,material:out.materials.length-1}]});out.nodes.push({mesh:out.meshes.length-1,name:g.mat.name});out.scenes[0].nodes.push(out.nodes.length-1);}
// tekstur yang masih dipakai
if(J.textures){const tm=new Map(),im=new Map();out.textures=[];out.images=[];out.samplers=J.samplers;const fix=o=>{if(!o||typeof o!=='object')return;for(const k in o){const v=o[k];if(v&&typeof v==='object'){if(/texture$/i.test(k)&&typeof v.index==='number'){if(!tm.has(v.index)){const t={...J.textures[v.index]};if(!im.has(t.source)){const s=J.images[t.source],w=J.bufferViews[s.bufferView];im.set(t.source,out.images.length);out.images.push({mimeType:s.mimeType,name:s.name,bufferView:bv(Buffer.from(bin.subarray(w.byteOffset||0,(w.byteOffset||0)+w.byteLength)))});}t.source=im.get(t.source);tm.set(v.index,out.textures.length);out.textures.push(t);}v.index=tm.get(v.index);}fix(v);}}};fix(out.materials);if(!out.textures.length){delete out.textures;delete out.images;delete out.samplers;}else if(!out.samplers)delete out.samplers;}
if(J.extensionsUsed)out.extensionsUsed=J.extensionsUsed;
while(off%4){chunks.push(Buffer.alloc(1));off++;}out.buffers[0].byteLength=off;let js=Buffer.from(JSON.stringify(out));js=Buffer.concat([js,Buffer.alloc((4-js.length%4)%4,32)]);const hd=Buffer.alloc(20),h2=Buffer.alloc(8);hd.write('glTF',0);hd.writeUInt32LE(2,4);hd.writeUInt32LE(28+js.length+off,8);hd.writeUInt32LE(js.length,12);hd.write('JSON',16);h2.writeUInt32LE(off,0);h2.write('BIN\0',4);
fs.writeFileSync(dst,Buffer.concat([hd,js,h2,...chunks]));
console.log(`${dst.split('/').pop()}: ${tri0} -> ${live} segitiga, ${raw.length} -> ${out.meshes.length} mesh, ${(b.length/1e6).toFixed(1)} -> ${((28+js.length+off)/1e6).toFixed(2)} MB, galat ~${(Math.sqrt(last)/diag*100).toFixed(3)}%`);

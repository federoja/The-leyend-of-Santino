// Ejecutar desde Santino con Node 24+ y sharp instalado.
// node herramientas/restaurar.mjs <carpeta con GLB originales> <salida>
import {fs,sharp,names,read,raster,parse} from './atlas.mjs'
import path from 'node:path'
import assert from 'node:assert/strict'
const [src,dst,...only]=process.argv.slice(2)
assert(src&&dst&&path.resolve(src)!==path.resolve(dst))
fs.mkdirSync(dst,{recursive:true})
const clamp=(a,b=0,c=1)=>Math.min(c,Math.max(a,b))
const fade=(x,a,b)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
// Las coordenadas de pintura se miden sobre la malla en reposo, en alturas de personaje.
function pintar(id,buf,i,x,y,z,mask){
 const X=Math.abs(x),r=buf[i],g=buf[i+1],b=buf[i+2]
 function color(q,a=1,relieve=.25){
  const luz=clamp((r+g+b)/(q[0]+q[1]+q[2]),.74,1.22)
  for(let h=0;h<3;h++)buf[i+h]=clamp(Math.round(buf[i+h]*(1-a)+a*q[h]*(1+relieve*(luz-1))),0,255)
 }
 const piel=[242,157,104]
 if(id==='santino_r'){
  if(y>.796&&X>.112&&z<.138)color([82,44,22],fade(y,.796,.839)*fade(X,.112,.131)*fade(z,.138,.096),.28)
  if(y>.34&&y<.61&&X>.174){
   const t=X+.16*(y-.51)
   const cenefa=Math.abs(t-.266)
   const borde=Math.abs(t-.302)
   color([46,75,121],fade(X,.174,.215),.63)
   if(t>.26)color([34,55,94],fade(t,.26,.27),.32)
   if(cenefa<.008)color([218,160,84],fade(cenefa,.008,.004),.25)
   if(borde<.004)color([233,176,94],fade(borde,.004,.001),.2)
   if(t>.303)color(piel,fade(t,.303,.309),.55)
  }
  if(y<.145&&r>153&&g>114)color([115,71,37],.9)
  // Broche de la mochila y ribete sobre la solapa.
  if(z<-.145&&y>.28&&y<.545&&X<.145&&r>g*1.7){
    let line=Math.abs(y-(.426+.72*x*x))
    if(line<.003&&X<.102)color([255,159,86],.78*fade(line,.003,.001)*fade(X,.102,.079))
  }
 }
 if(id==='papa_r'&&y>.52&&y<.702&&X>.135){
  let t=X+.21*(y-.605)
  color([26,44,87],fade(X,.135,.17),.6)
  if(t>.19)color([37,66,114],fade(t,.19,.196))
  if(t>.211)color(piel,fade(t,.211,.218),.51)
  if(x>.325&&Math.abs(t-.36)<.012)color([79,46,30],fade(Math.abs(t-.36),.012,.008))
 }
 if(id==='tio_r'){
  if(x<-.228&&y>.53&&y<.666)color([242,159,105],fade(-x,.228,.255),.45)
  if(x>.18&&x<.287&&y>.405&&y<.631&&r>g*1.23&&r>120&&z>-.05)color(piel,.77,.52)
  const limite=.783+1.6*x*x+Math.max(0,z-.01)*.75
  if(z<.099&&y>limite&&y<1.01&&r>65&&X<.135){
   const t=fade(y,limite,limite+.127)
   color([61,34,22],t*fade(z,.099,.057)*fade(X,.135,.108),.27)
  }
 }
 if(id==='chico_anteojos_r'&&y>.49&&r>125&&g>40&&((mask[i]>90&&b<110)||(y>.855&&b<117)||(z<.025&&y>.513&&b<88))){
  const t=clamp((r+g*.45-210)/108)
  color([205+15*t,86+15*t,26+7*t],.98,.13)
 }
 if(id==='chico_rubio_r'&&y>.29&&y<.607&&X>.23){
  let t=X+.18*(y-.485)
  color([184,29,19],fade(X,.23,.29),.55)
  if(t>.285)color([151,28,23],fade(t,.285,.296),.6)
  if(t>.312)color(piel,fade(t,.312,.319),.56)
 }
 if(id==='ramiro_r'&&X<.134&&y>.285&&y<.554&&z>.023&&b>r&&b>90){
  const zona=fade(y,.285,.307)*fade(y,.554,.536)*fade(X,.134,.104)
  const claro=fade(Math.abs(X-.059),.024,.019)
  const numero=fade(X,.036,.026)*fade(y,.402,.416)*fade(y,.49,.478)
  color([43,151,215],zona*(1-numero),.38)
  color([249,246,239],zona*claro,.26)
 }
 if(id==='ramiro_r'&&X>.17&&y>.412&&y<.601){
  color([31,145,219],fade(X,.17,.183),.44)
  color(piel,fade(X,.186,.194),.58)
 }
 if(id==='chico_gorra_r'&&x>.095&&y>.452&&y<.601){
  color([204,31,13],fade(x,.095,.11),.38)
  color(piel,fade(x,.166,.174),.48)
 }
 if(['chico_guardapolvo_r','tobias_r','chica_guardapolvo_r','chica_anteojos_r'].includes(id)&&X>.169&&y>.42&&y<.601&&z>.005&&r<174){
   color([239,232,235],fade(X,.169,.225)*fade(z,.005,.046),.47)
 }
}
function pack({j,v,o,bin},jpeg){
 const len=v.byteLength,pad=(len-jpeg.length)&3,delta=jpeg.length+pad-len
 const payload=Buffer.concat([bin.subarray(0,o),jpeg,Buffer.alloc(pad),bin.subarray(o+len)])
 for(const view of j.bufferViews)for(const ref of [view,view.extensions?.EXT_meshopt_compression]){
  if(ref&&(ref.buffer??0)===0&&ref.byteOffset>o)ref.byteOffset+=delta
 }
 v.byteLength=jpeg.length;j.buffers[0].byteLength+=delta
 const json=Buffer.from(JSON.stringify(j)),js=Buffer.concat([json,Buffer.alloc((-json.length)&3,32)])
 const head=Buffer.alloc(20),chunk=Buffer.alloc(8)
 head.write('glTF');head.writeUInt32LE(2,4);head.writeUInt32LE(28+js.length+payload.length,8)
 head.writeUInt32LE(js.length,12);head.write('JSON',16);chunk.writeUInt32LE(payload.length);chunk.write('BIN',4)
 return Buffer.concat([head,js,chunk,payload])
}
// Colores próximos dentro de la misma superficie. El umbral protege ojos, dibujos y bordados.
function limpiar(data,id){
 const {meshes,N,rgb}=data,P=N*N,used=new Uint8Array(P),out=Buffer.from(rgb),edges=new Map(),pares=[]
 for(const {points,uv,idx} of meshes){
  const coords=uv.map(([u,v])=>[u*N-.5,v*N-.5])
  let bottom=Infinity,top=-Infinity
  for(const [,y] of points){bottom=Math.min(bottom,y);top=Math.max(top,y)}
  const h=top-bottom,keys=points.map(p=>p.map(v=>Math.round(v*100000)).join('/'))
  edges.clear()
  function lado(i,j,k){
   if(keys[i]>keys[j])[i,j]=[j,i]
   const key=keys[i]+'|'+keys[j],prev=edges.get(key),a=coords[i],b=coords[j],c=coords[k]
   if(!prev){edges.set(key,[a,b,c]);return}
   edges.delete(key)
   if(Math.hypot(prev[0][0]-a[0],prev[0][1]-a[1])+Math.hypot(prev[1][0]-b[0],prev[1][1]-b[1])>3)pares.push([prev,[a,b,c]])
  }
  for(let t=0;t<idx.length;t+=3){
   const i=idx[t],j=idx[t+1],k=idx[t+2],a=points[i],b=points[j],c=points[k]
   lado(i,j,k);lado(j,k,i);lado(k,i,j)
   raster(coords[i],coords[j],coords[k],N,(r,u,v,w)=>{
    used[r]=1
    if(id.endsWith('_r'))pintar(id,out,r*3,-(u*a[2]+v*b[2]+w*c[2])/h,(u*a[1]+v*b[1]+w*c[1]-bottom)/h,(u*a[0]+v*b[0]+w*c[0])/h,data.mask)
   })
  }
 }
 const base=Buffer.from(out)
 for(let i=N+1;i<P-N-1;i++){
  if(!used[i]||i%N===0||i%N===N-1)continue
  const p=i*3;let R=0,G=0,B=0,count=0,near=0
  for(let dy=-N;dy<=N;dy+=N)for(let dx=-1;dx<=1;dx++){
   let j=i+dx+dy
   if(j===i||!used[j])continue
   let q=j*3,d=Math.abs(base[p]-base[q])+Math.abs(base[p+1]-base[q+1])+Math.abs(base[p+2]-base[q+2])
   if(d<74){R+=base[q];G+=base[q+1];B+=base[q+2];count++}
   if(d<32)near++
  }
  if(count>=3){
   const f=near>4?.42:.24
   out[p]=Math.round(base[p]*(1-f)+f*R/count);out[p+1]=Math.round(base[p+1]*(1-f)+f*G/count);out[p+2]=Math.round(base[p+2]*(1-f)+f*B/count)
  }
 }
 // Un mismo borde de la malla puede estar en dos zonas alejadas del atlas.
 let uniones=0
 for(let par of pares){
  const L=Math.max(...par.map(([a,b])=>Math.hypot(b[0]-a[0],b[1]-a[1])))
  function punto([a,b,c],t,s){
   let x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t
   const f=Math.min(.45,s/Math.max(.01,Math.hypot(c[0]-x,c[1]-y)))
   return Math.round(y+(c[1]-y)*f)*N+Math.round(x+(c[0]-x)*f)
  }
  for(let d=.5;d<L;d++)for(let s of [.45,1.45]){
   let a=punto(par[0],d/L,s),b=punto(par[1],d/L,s)
   if(!used[a]||!used[b])continue
   a*=3;b*=3
   const gap=Math.max(...[0,1,2].map(k=>Math.abs(out[a+k]-out[b+k])))
   if(gap>57||gap<3)continue
   const w=(s<1?.38:.17)*fade(gap,57,30)
   for(let k=0;k<3;k++){let dif=Math.round((out[a+k]-out[b+k])*w);out[a+k]-=dif;out[b+k]+=dif}
   uniones++
  }
 }
 // Extender solo fuera de las islas para que las versiones reducidas no arrastren el fondo.
 let fringe=[]
 for(let i=0;i<P;i++)if(!used[i]&&(used[i-1]||used[i+1]||used[i-N]||used[i+N])){fringe.push(i);used[i]=2}
 for(let pass=0;pass<8;pass++){
  const next=[]
  for(let i of fringe){
   let r=0,g=0,b=0,n=0
   for(const j of [i-1,i+1,i-N,i+N]){
    if(j<0||j>=P||Math.abs(i%N-j%N)>1)continue
    if(used[j]===1){r+=out[j*3];g+=out[j*3+1];b+=out[j*3+2];n++}
    else if(!used[j]){used[j]=2;next.push(j)}
   }
   if(n){out[i*3]=Math.round(r/n);out[i*3+1]=Math.round(g/n);out[i*3+2]=Math.round(b/n)}
  }
  for(const i of fringe)used[i]=1
  fringe=next
 }
 return {out,uniones}
}
for(const name of only.length?only:names){
 const input=path.join(src,name),output=path.join(dst,name),data=await read(input)
 const {N,j}=data
 assert(j.images.length===1&&j.images[0].mimeType==='image/jpeg')
 if(name==='chico_anteojos_r.glb')data.mask=await sharp('vista-previa/modelos/chico_anteojos_mascara.png').resize(N,N).raw().toBuffer()
 const {out,uniones}=limpiar(data,path.parse(name).name)
 const jpg=await sharp(out,{raw:{width:N,height:N,channels:3}}).jpeg({quality:89,chromaSubsampling:'4:4:4',mozjpeg:true}).toBuffer()
 const buf=pack(data,jpg)
 assert(parse(buf).jpg.equals(jpg));fs.writeFileSync(output,buf)
 const check=await read(output)
 assert.deepEqual(data.meshes,check.meshes)
 console.log(name,N,uniones,buf.length)
}


// node herramientas/limpiar-kira.mjs. Conserva textura, UV y normales de las dos calidades.
// Suelda por posición sólo para medir conectividad. Las costuras UV se mantienen al exportar.
import fs from 'node:fs'
import {MeshoptDecoder} from '../vendor/three-r187/examples/jsm/libs/meshopt_decoder.module.js'
await MeshoptDecoder.ready
function u32(x){const a=Buffer.alloc(4);a.writeUInt32LE(x);return a}
for(const quality of ['','_m']){
 const url=new URL('../vista-previa/modelos/kira_tripo'+quality+'.glb',import.meta.url)
 const b=fs.readFileSync(url),end=20+b.readUInt32LE(12),bin=b.subarray(end+8)
 const j=JSON.parse(b.subarray(20,end)),a=j.accessors,views=j.bufferViews
 const compressed=i=>views[a[i].bufferView].extensions?.EXT_meshopt_compression
 const tri=compressed(3)
 if(!tri) continue
 if(tri.mode!=='TRIANGLES'||tri.byteStride!==2||compressed(0).byteStride!==12||bin.length-tri.byteOffset-tri.byteLength>3)throw Error('El modelo cambió')
 function decode(i,type){
   const v=compressed(i),dst=new Uint8Array(v.count*v.byteStride)
   MeshoptDecoder.decodeGltfBuffer(dst,v.count,v.byteStride,bin.subarray(v.byteOffset,v.byteOffset+v.byteLength),v.mode,v.filter)
   return new type(dst.buffer)
 }
 const xyz=decode(0,Float32Array),index=decode(3,Uint16Array),parents=[],seen=new Map()
 for(let i=0;i<a[0].count;i++){
   const key=xyz.subarray(i*3,i*3+3).join(',')
   if(!seen.has(key)) seen.set(key,i)
   parents.push(seen.get(key))
 }
 function root(i){while(i!==parents[i]){parents[i]=parents[parents[i]];i=parents[i]}return i}
 for(let i=0;i<index.length;i+=3){
   const k=root(index[i])
   parents[root(index[i+1])]=k
   parents[root(index[i+2])]=k
 }
 const groups=new Map()
 for(const i of index){const k=root(i);groups.set(k,(groups.get(k)||0)+1)}
 const main=[...groups].sort((a,b)=>b[1]-a[1])[0][0]
 const clean=index.filter(i=>root(i)===main)
 console.log('Kira'+quality,groups.size,'partes,',index.length/3,'→',clean.length/3,'triángulos')
 if(groups.size!==5||clean.length<.8*index.length)throw Error('Comprobar componentes')
 const v=views[a[3].bufferView]
 j.buffers[1].byteLength=v.byteOffset
 delete v.extensions
 Object.assign(v,{buffer:0,byteOffset:tri.byteOffset,byteLength:clean.byteLength})
 a[3].count=clean.length
 const data=Buffer.concat([bin.subarray(0,v.byteOffset),Buffer.from(clean.buffer),Buffer.alloc(clean.byteLength%4)])
 j.buffers[0].byteLength=data.length
 let meta=Buffer.from(JSON.stringify(j))
 meta=Buffer.concat([meta,Buffer.alloc((4-meta.length%4)%4,32)])
 fs.writeFileSync(url,Buffer.concat([b.subarray(0,8),u32(28+meta.length+data.length),u32(meta.length),Buffer.from('JSON'),meta,u32(data.length),b.subarray(end+4,end+8),data]))
}

import fs from 'node:fs'
import {registerHooks} from 'node:module'
registerHooks({resolve(s,c,next){return next(s==='three'?new URL('../vendor/three-r187/build/three.module.js',import.meta.url).href:s,c)}})
const T=await import('three'),{GLTFLoader}=await import('../vendor/three-r187/examples/jsm/loaders/GLTFLoader.js'),{MeshoptDecoder}=await import('../vendor/three-r187/examples/jsm/libs/meshopt_decoder.module.js')
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
import {createRequire} from 'node:module'
const sharp=createRequire(import.meta.url)('sharp')
export {sharp,fs}
export const dir='vista-previa/modelos/'
export const names=fs.readdirSync(dir).filter(x=>/(_r|_j|_j_m|_tripo|_tripo_m)\.glb$/.test(x)&&x!=='santino_tripo.glb')
export function parse(b){
 const end=20+b.readUInt32LE(12), j=JSON.parse(b.subarray(20,end)),bin=b.subarray(end+8)
 const v=j.bufferViews[j.images[0].bufferView],o=v.byteOffset||0
 return {j,bin,v,o,end,jpg:bin.subarray(o,o+v.byteLength)}
}
export async function read(file){
 const b=fs.readFileSync(file),data=parse(b),{end,j,jpg}=data
 const doc=structuredClone(j)
 doc.materials=[{}];for(const m of doc.meshes)for(const p of m.primitives)p.material=0
 const json=Buffer.from(JSON.stringify(doc))
 if(json.length>end-20)throw Error(file)
 b.fill(32,20,end);json.copy(b,20)
 const scene=(await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')).scene
 scene.updateMatrixWorld(true)
 const meshes=[]
 scene.traverse(m=>{
 if(!m.isMesh)return
 const g=m.geometry, points=[],uv=[]
 for(let i=0;i<g.attributes.position.count;i++){
 points.push(m.getVertexPosition(i,new T.Vector3()).applyMatrix4(m.matrixWorld).toArray())
 uv.push(new T.Vector2().fromBufferAttribute(g.attributes.uv,i).toArray())
 }
 meshes.push({points,uv,idx:g.index?.array||points.map((_,i)=>i)})
 })
 const {data:rgb,info}=await sharp(jpg).removeAlpha().raw().toBuffer({resolveWithObject:true})
 if(info.width!==info.height||info.channels!==3)throw Error(file)
 return {...data,meshes,rgb,N:info.width}
}
export function raster(a,b,c,W,fn){
 const [x,y]=a,dx=b[0]-x,dy=b[1]-y,ex=c[0]-x,ey=c[1]-y,D=dx*ey-ex*dy
 if(Math.abs(D)<1e-9)return
 const x0=Math.max(0,Math.ceil(Math.min(x,b[0],c[0]))),x1=Math.min(W-1,Math.floor(Math.max(x,b[0],c[0])))
 const y0=Math.max(0,Math.ceil(Math.min(y,b[1],c[1]))),y1=Math.min(W-1,Math.floor(Math.max(y,b[1],c[1])))
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
 const u=((i-x)*ey-(j-y)*ex)/D,v=((j-y)*dx-(i-x)*dy)/D
 if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)fn(j*W+i,1-u-v,u,v)
 }
}


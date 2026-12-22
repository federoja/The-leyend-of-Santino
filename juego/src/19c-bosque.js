// Bosque de las Letras. La partida sigue usando las cinco vocales originales.
// Los adornos son independientes de la lógica y se pueden omitir si falla el GLB.
const BOSQUE=await (async()=>{
  const cerca=new THREE.Group();scene.add(cerca);
  const azar=mulberry32(172), puntos=[], senales=[], coronas=[];
  const color=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:0x29182e});
  acabado(color);
  const viva=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:0x1c1520,emissiveIntensity:.8});
  // Algo de luz propia, del mismo color que cada vértice, conserva las
  // ilustraciones legibles a la sombra sin aplanar sus volúmenes.
  viva.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace("#include <opaque_fragment>",
      "outgoingLight = mix(outgoingLight, diffuseColor.rgb, .51);\n#include <opaque_fragment>");
  };
  let piezas;
  try{
    piezas=(await loader.loadAsync("bosque.glb")).scene;
  }catch(e){console.warn("Bosque sin adornos",e);}
  const modelo=id=>piezas?.getObjectByName(id)?.geometry;
  function pieza(id,x,z,giro,radio,mat=color,alto=hT(x,z)){
    const geo=modelo(id);if(!geo)return;
    const m=new THREE.Mesh(geo,mat);m.position.set(x,alto,z);m.rotation.y=giro;
    m.receiveShadow=mat===color;m.castShadow=true;cerca.add(m);
    if(radio)colisiones.push({x,z,r:radio});
    return m;
  }
  const [bx,bz,ba]=BIBLIO;
  const arbol=pieza("biblioteca",bx,bz,ba,3.8);
  if(arbol)for(let i=0;i<4;i++){
    const a=ba+i*Math.PI/2;
    puntos.push([bx+4.3*Math.sin(a),arbol.position.y+5.85,bz+4.3*Math.cos(a),1.95]);
  }
  const puenteYaw=Math.atan2(PUENTE.a[0]-PUENTE.b[0],PUENTE.a[1]-PUENTE.b[1]);
  const arco=pieza("portico",...PUENTE.b,puenteYaw,0,color,PUENTE.y);
  if(arco) for(const s of [-1,1]){
    const lado=(r,h,z)=>new THREE.Vector3(r*s,h,z).applyAxisAngle(new THREE.Vector3(0,1,0),puenteYaw).add(arco.position);
    const p=lado(2.63,0,0);
    colisiones.push({x:p.x,z:p.z,r:.76});
    puntos.push([...lado(1.94,3.09,.35).toArray(),1.35]);
  }
  pieza("atril",-139.8,-215.1,1.36,1.22);
  for(const o of acto2.letras){
    const a=Math.atan2(o.x-o.sx,o.z-o.sz);
    pieza("cuento_"+o.l,o.sx,o.sz,a,1.79,viva,hT(o.sx,o.sz)+.079);
    const halo=new THREE.Mesh(new THREE.RingGeometry(1.071,1.15,40),new THREE.MeshBasicMaterial({color:o.col,side:THREE.DoubleSide}));
halo.position.set(o.x,suelo(o.x,o.z)+.074,o.z);

    const n=new THREE.Vector3(hT(o.x-.5,o.z)-hT(o.x+.5,o.z),1,hT(o.x,o.z-.5)-hT(o.x,o.z+.5)).normalize();
    halo.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),n);
    cerca.add(halo);coronas.push({o,halo});
  }
  // Un solo lote por tipo de objeto. Los postes se interrumpen en las zonas de encuentro.
  function lote(id,lista,mat){
    const geo=modelo(id);if(!geo||!lista.length)return;
    const m=new THREE.InstancedMesh(geo,mat,lista.length),d=new THREE.Object3D();
    lista.forEach(([x,y,z,a,k],i)=>{
      d.position.set(x,y,z);d.rotation.y=a;d.scale.setScalar(k);
      d.updateMatrix();m.setMatrixAt(i,d.matrix);
    });
    m.receiveShadow=true;cerca.add(m);
  }
  const hongos=[];
  LIBROS.forEach((tramo,num)=>{
    const curva=new THREE.CatmullRomCurve3(tramo.map(([x,z])=>new THREE.Vector3(x,0,z))),L=curva.getLength();
    let i=0;
    for(let d=3;d<L-1;d+=num===0?8.6:3.4){
      const k=d/L,p=curva.getPointAt(k),t=curva.getTangentAt(k);
      const s=(i++%2?-1:1)*(2.07+azar()*.52),x=p.x+t.z*s,z=p.z-t.x*s;
      const dist=(a,b)=>Math.hypot(x-a,z-b);
      if(hT(x,z)<-6.36||dist(-121,-178)<6||dist(-150,-237)<13||dist(-134,-216)<3||
        dist(-113,-173)<4||dist(-87,-169)<5||acto2.letras.some(o=>dist(o.x,o.z)<3.3||dist(o.sx,o.sz)<2.56)||
        colisiones.some(q=>dist(q.x,q.z)<q.r+.64)||enCamino(x,z,-.3))continue;
      const y=hT(x,z);
      if((i%4===1||num===0)&&!acto2.letras.some(o=>dist(o.x,o.z)<9)){
        senales.push([x,y,z,azar(),1]);puntos.push([x,y+2.24,z,1.22]);
      }else hongos.push([x,y,z,azar()*6,.67+azar()*.82]);
    }
  });
  lote("baliza",senales,viva);lote("setas",hongos,color);
  // Luces cálidas en un solo dibujo, sin añadir luces dinámicas al teléfono.
  const c=document.createElement("canvas");c.width=c.height=64;
  const ctx=c.getContext("2d"),g=ctx.createRadialGradient(32,32,1,32,32,32);
  g.addColorStop(0,"#fff5ba");g.addColorStop(.27,"#ffcf5c99");g.addColorStop(1,"#ff984400");
  ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
  const brillos=new THREE.InstancedMesh(new THREE.PlaneGeometry(),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),puntos.length);
  brillos.frustumCulled=false;cerca.add(brillos);
  const hueco=new THREE.Object3D();
  // Avioncitos de papel. La trayectoria es tangente a la dirección de vuelo.
  const geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute([
    0,0,.77, -.49,.08,-.45, -.065,0,-.32, 0,0,.77, .065,0,-.32, .49,.08,-.45,
    0,0,.77, -.065,0,-.32, 0,-.196,-.345, 0,0,.77, 0,-.196,-.345, .065,0,-.32
  ],3));geo.computeVertexNormals();
  const aviones=new THREE.InstancedMesh(geo,new THREE.MeshLambertMaterial({color:0xfff7d9,side:THREE.DoubleSide}),7);
  aviones.frustumCulled=false;cerca.add(aviones);
  const quieto=matchMedia("(prefers-reduced-motion:reduce)");
  const vuelta=[...acto2.letras.map(o=>[o.sx,o.sz,3.26,6]),[bx,bz,6.8,5.5],[-134,-216,3.54,4.22]];
  function tick(t){
    const {x,z}=camera.position;
    cerca.visible=!enCueva&&cine.lugar!=="sala"&&Math.hypot(x+130,z+192)<154;
    if(!cerca.visible)return;
    const noche=AMBIENTES.find(a=>a.id==="bosque")?.w||0;
    color.emissive.setRGB(.014+.029*noche,.007+.018*noche,.009+.02*noche);
    for(const {o,halo} of coronas){
      halo.visible=o.m.visible||P.vocales.includes(o.l);
      halo.material.color.set(o.m.visible?o.col:0xffdf76);
      if(o.m.visible && (PASEO||cine.activa))o.m.rotation.y=Math.atan2(x-o.x,z-o.z);
    }
    brillos.count=0;
    for(const [px,py,pz,k] of puntos){
      if((x-px)**2+(z-pz)**2>76*76)continue;
      hueco.position.set(px,py,pz);hueco.scale.setScalar(k*(1+.076*Math.sin(t*3+px)));
      hueco.quaternion.copy(camera.quaternion);hueco.updateMatrix();brillos.setMatrixAt(brillos.count++,hueco.matrix);
    }
    brillos.instanceMatrix.needsUpdate=true;
    aviones.count=0;
    if(!quieto.matches)for(let i=0;i<vuelta.length;i++){
      const [px,pz,r,h]=vuelta[i];if((x-px)**2+(z-pz)**2>48*48)continue;
      const a=t*.54+i*2.1;
      hueco.position.set(px+Math.sin(a)*r,hT(px,pz)+h+.56*Math.cos(a*2),pz+.71*r*Math.cos(a));
      hueco.rotation.set(.17*Math.sin(a*2),Math.atan2(Math.cos(a),-.71*Math.sin(a)),.28+.19*Math.sin(a*2),"YXZ");
      hueco.scale.setScalar(i===5?1.25:.72);hueco.updateMatrix();aviones.setMatrixAt(aviones.count++,hueco.matrix);
    }
    aviones.instanceMatrix.needsUpdate=true;
  }
  function festejar(o){
    if(!quieto.matches)for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      FX.gota(o.x,o.y,o.z,Math.cos(a)*2.6,2.6+i%4,Math.sin(a)*2.6,i%2?parseInt(o.col.slice(1),16):0xffe779,.18,.74,6);
    }
    const i=acto2.letras.indexOf(o);
    bip([523,587,659,784,880][i],.22,"sine",.072,.25);
    if(P.vocales.length===5)sonido.fiesta();
  }
  return {tick,festejar};
})();

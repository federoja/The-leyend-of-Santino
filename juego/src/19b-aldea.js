// La familia. Las coordenadas se mantienen para que sigan sirviendo los guardados.
const ALDEA = await (async()=>{
  const sitios=[
    ["papa",4,-35,.115,4.37,7.2,5.4],
    ["mama",-26,-34,1.70,4.65,7.78,5.64],
    ["abuela",-31,-86.5,-.36,3.94,6.2,4.86],
    ["abuelo",46,-86,-.76,2.6],
    ["tio",14.5,-118.5,-.85,2.61],
    ["molino",-50,-66,.84,2.92]
  ];
  let asset;
  try {
    asset=(await loader.loadAsync("aldea.glb")).scene;
    for(const id of [...sitios.map(e=>e[0]),"aspas","hora","minuto"])
      if(!asset.getObjectByName(id))throw Error("Falta "+id);
  } catch (e) {
    console.warn("Usando las casas alternativas",e);
    return {ok:false,tick(){}};
  }
  const material=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  acabado(material);
  const casitas=[], reloj=[], nubes=[];
  const puerta=new THREE.Group();puerta.position.copy(CUE);scene.add(puerta);
  colocar("umbral",puerta,0,0,CZ.fin+.42,false);
  if(asset.getObjectByName("mesa")){
    mesaVieja.visible=false;
    const mesa=colocar("mesa",scene);
    mesa.position.copy(mesaVieja.position);mesa.rotation.copy(mesaVieja.rotation);
  }
  const arco=puerta.children[0];
  if(arco){
    const ladoExterior=new THREE.Group();
    ladoExterior.position.set(0,hT(0,11.29)+.054,11.19);
    ladoExterior.rotation.y=Math.PI;
    const copia=arco.clone();copia.position.set(0,0,0);
    const contorno=new THREE.Shape();
    contorno.moveTo(-1.61,-.21);contorno.lineTo(1.61,-.21);
    contorno.absarc(0,1.831,1.61,0,Math.PI,false);contorno.closePath();
    const forma=new THREE.ShapeGeometry(contorno), pos=forma.attributes.position;
    const colores=[], fondo=new THREE.Color(0x191533), reflejo=new THREE.Color(0x545182);
    for(let i=0;i<pos.count;i++){
      const tono=fondo.clone().lerp(reflejo,Math.max(0,1-pos.getY(i)/2.85));
      colores.push(tono.r,tono.g,tono.b);
    }
    forma.setAttribute("color",new THREE.Float32BufferAttribute(colores,3));
    const interior=new THREE.Mesh(forma,new THREE.MeshBasicMaterial({vertexColors:true}));
    interior.position.z=.11;
    ladoExterior.add(copia,interior);scene.add(ladoExterior);
  }
  const pilares=colocar("pilares",puerta,0,0,CZ.muro1,false);
  if(pilares)for(const z of [CZ.muro2,CZ.muro3]){
    const copia=pilares.clone();copia.position.z=z;puerta.add(copia);
  }
  const desfase=new Date().getTimezoneOffset()*60;
  function colocar(id,grupo,x=0,y=0,z=0,sombra=true) {
    const o=asset.getObjectByName(id);
    if(!o)return;
    o.position.set(x,y,z);o.material=material;o.receiveShadow=true;o.castShadow=sombra;
    grupo.add(o);return o;
  }
  let aspas;
  const bola=new THREE.IcosahedronGeometry(1,0);
  const humo=new THREE.MeshLambertMaterial({color:0xfff4de,transparent:true,opacity:.42,depthWrite:false});
  const bocas=new THREE.InstancedMesh(bola,humo,12);
  bocas.frustumCulled=false;
  scene.add(bocas);
  if(globalThis.casaVieja) globalThis.casaVieja.visible=false;
  for(const [id,x,z,giro,r,w,d] of sitios){
    const grupo=new THREE.Group();
    grupo.position.set(x,hT(x,z),z);grupo.rotation.y=giro;scene.add(grupo);
    grupo.updateMatrixWorld(true);
    const principal=colocar(id,grupo);
    const detalle=colocar(id+"_detalle",grupo,0,0,0,false);
    casitas.push({grupo,x,z,detalle,principal});
    if(id==="molino")aspas=colocar("aspas",grupo,0,5.733,2.985,false);
    if(id==="tio")for(const [i,k] of ["hora","minuto"].entries())
      reloj.push(colocar(k,grupo,0,9.051,2.44+i*.094,false));
    if(w){
      const altura={papa:7.05,mama:7.72,abuela:6.62}[id];
      const p=grupo.localToWorld(new THREE.Vector3(-w*.33,altura+.71,-d*.24));
      nubes.push({p,grupo});
      // Dos filas de círculos, con esquinas redondeadas. Se puede acercar a la puerta.
      const radio=1.41;
      for(let u=0;u<4;u++)for(const s of [-1,1]){
        const v=grupo.localToWorld(new THREE.Vector3((w/2-1.04)*(u/1.5-1),0,(d/2-1.12)*s));
        colisiones.push({x:v.x,z:v.z,r:radio});
      }
      colisiones.push({x,z,r:d*.47});
      if(id==="papa") for (const s of [-1,1]){
        const v=grupo.localToWorld(new THREE.Vector3(s*1.59,0,d*.5+1.04));
        colisiones.push({x:v.x,z:v.z,r:.21});
      }
    }else colisiones.push({x,z,r});
  }
  const punto=new THREE.Object3D();
  function tick(t,dt){
    puerta.visible=enCueva;
    const fuera=enCueva || cine.lugar==="sala" || DUN.dentro;
    const limite=[72,53,37][calidad.nivel];
    for(const c of casitas){
      const dist=Math.hypot(camera.position.x-c.x,camera.position.z-c.z);
      c.grupo.visible=!fuera && dist<172;
      if(c.detalle)c.detalle.visible=dist<limite;
      c.principal.castShadow=dist<67;
    }
    let i=0;
    if(!fuera){
      if(!pausa) aspas.rotation.z+=dt*(.43+.11*Math.sin(t*.62));
      const seg=Date.now()*.001-desfase;
      reloj[0].rotation.z=-Math.PI*2*(seg%43200)/43200;
      reloj[1].rotation.z=-Math.PI*2*(seg%3600)/3600;
      for(const {p,grupo} of nubes){
        if(!grupo.visible||calidad.nivel===2||p.distanceToSquared(camera.position)>75*75)continue;
        for(let j=0;j<4;j++){
          const u=(t*.237+j*.25+Math.abs(p.x)*.036)%1;
          punto.position.set(p.x+u*u*2.27,p.y+u*2.74,p.z+u*.36+Math.sin(u*7)*.14);
          punto.rotation.set(t*.42,u*3,j*.91);
          const radio=(.16+u*.47)*Math.min(1,(1-u)*5);
          punto.scale.set(radio*1.25,radio,radio*.85);punto.updateMatrix();
          bocas.setMatrixAt(i++,punto.matrix);
        }
      }
    }
    bocas.visible=i>0;bocas.count=i;
    if(i)bocas.instanceMatrix.needsUpdate=true;
  }
  return {ok:true,tick,sitios};
})();


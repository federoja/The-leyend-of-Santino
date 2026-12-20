// Material y animación comunes al mundo y al álbum. El pivote mira hacia +Z.
import * as T from 'three';

// Centro de cada ojo, altura de la boca, centro del rostro y profundidad mínima.
// Valores medidos sobre el modelo en reposo, ya escalado. Los lentes de la seño
// comparten malla con la cara y necesitan un radio menor.
const caras = {
  martina:[-.072,.11,.814,.695,.018,.199,.063,.059],
  alena:[-.089,.097,.822,.691,.004,.192,.064,.058],
  ramiro:[-.081,.089,.835,.731,.004,.172,.058,.054],
  neytan:[-.074,.087,.857,.742,.006,.069,.054,.052],
  lennon:[-.075,.107,.802,.688,.015,.177,.061,.057],
  tobias:[-.059,.083,.866,.779,.01,.154,.049,.047],
  kiosquero:[-.056,.056,.878,.783,0,.108,.043,.041],
  santino: [-.084,.09,.835,.728,.007,.153,.059,.057],
  mama:    [-.077,.104,1.294,1.165,.014,.183,.06,.059],
  papa:    [-.08,.084,1.45,1.315,.005,.224,.058,.055],
  abuelo:  [-.126,.048,1.377,1.236,-.032,.165,.066,.059],
  abuela:  [-.11,.068,1.266,1.142,-.02,.204,.069,.062],
  tio:     [-.07,.091,1.437,1.302,.009,.228,.058,.057],
  seno:    [-.084,.108,1.252,1.13,.015,.21,.05,.047],
};

export async function cargarInsignias(loader) {
  const piezas = new Map();
  const mat = new T.MeshLambertMaterial({vertexColors:true, side:T.DoubleSide});
  await Promise.all(['insignias','dibujante','familia','compas'].map(async file=>{
   try {
    const {scene} = await loader.loadAsync(new URL('./'+file+'.glb',import.meta.url).href);
    scene.traverse(o => {
      if (!o.isMesh) return;
      o.material = mat;
      piezas.set(o.name,o);
    });
   } catch (e) { console.warn('Detalle de '+file,e); }
  }));
  return piezas;
}

// Mantener la misma revisión del personaje en la aventura y en el álbum.
export function revisionPose(id){
  if(["abuelo","abuela","tio","seno","alena","tobias"].includes(id))return 4;
  if(["santino","mama","papa"].includes(id))return 3;
  return 0;
}

// Algunos dedos tenían hasta el 45% de su peso en el torso. Repartir
// esa influencia entre mano y antebrazo sin mover la pose de reposo.
function corregirManos(body,toPiv){
  const {skinIndex:idx,skinWeight:w}=body.geometry.attributes, bones=body.skeleton.bones;
  const v=new T.Vector3();
  for(let i=0;i<idx.count;i++){
    body.getVertexPosition(i,v).applyMatrix4(toPiv);
    const k=T.MathUtils.smoothstep(Math.abs(v.x),.233,.368);
    if(!k||v.y<.45||v.y>.71)continue;
    const lado=v.x>0?'L_':'R_';
    let destino=-1,mayor=0;
    for(let j=0;j<4;j++){
      const nombre=bones[idx.getComponent(i,j)].name;
      if((nombre===lado+'Hand'||nombre===lado+'Forearm')&&w.getComponent(i,j)>mayor){
        mayor=w.getComponent(i,j);destino=j;
      }
    }
    if(destino<0)continue;
    for(let j=0;j<4;j++){
      if(bones[idx.getComponent(i,j)].name.startsWith(lado))continue;
      const anterior=w.getComponent(i,j),transferir=anterior*k;
      w.setComponent(i,j,anterior-transferir);
      w.setComponent(i,destino,w.getComponent(i,destino)+transferir);
    }
  }
  w.needsUpdate=true;
}

// Coordenadas del rostro en la pose de enlace. La tinta se mueve con
// la piel y conserva las costuras de textura sin agregar planos a la cara.
function expresiones(material,uniforme){
  material.customProgramCacheKey=()=>"rostroSantino1";
  material.onBeforeCompile=shader=>{
    shader.uniforms.afecto=uniforme;
    shader.vertexShader="attribute vec3 sitio; varying vec3 piel;\n"+shader.vertexShader.replace(
      "#include <begin_vertex>", "#include <begin_vertex>\npiel=sitio;");
    shader.fragmentShader="varying vec3 piel;uniform vec4 afecto;\n"+shader.fragmentShader.replace("#include <map_fragment>",`
      #include <map_fragment>
      if(piel.z>.174 && piel.y<.823 && piel.y>.65){
        vec2 cara=piel.xy-vec2(.007,.725);
        float mejillas=length((vec2(abs(cara.x),cara.y)-vec2(.112,.045))/vec2(.055,.031));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.99,.179,.112),(.23+afecto.x*.17)*(1.-smoothstep(.08,1.,mejillas)));
        float boca=max(max(afecto.x,afecto.y),max(afecto.z,afecto.w));
        if(boca>.01 && abs(cara.x)<.087 && abs(cara.y)<.06){
          // Atenuar la sonrisa pintada cuando los labios cambian de forma.
          float curva=pow(cara.x/.06,2.);
          float tinta=(1.-smoothstep(.009,.021,abs(cara.y-.018*curva)))*(1.-smoothstep(.056,.076,abs(cara.x)));
          float sombra=1.-smoothstep(.18,.42,diffuseColor.g);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.94,.493,.237),tinta*sombra*boca);
          float ancho=.057-.014*afecto.z-.009*afecto.y;
          float alto=.009+.014*afecto.y+.006*afecto.w;
          vec2 labio=vec2(cara.x/ancho,(cara.y-.014*curva+.001)/alto);
          float apertura=length(labio);
          float aa=clamp(fwidth(apertura)*.5,.045,.45);
          vec3 tono=mix(vec3(.105,.015,.022),vec3(.73,.12,.13),
             1.-smoothstep(.69,.86,length((labio-vec2(0.,-1.03))*vec2(1.,1.27))));
          float dientes=smoothstep(.25,.38,labio.y)*afecto.x;
          tono=mix(tono,vec3(1.,.902,.732),dientes);
          diffuseColor.rgb=mix(diffuseColor.rgb,tono,boca*(1.-smoothstep(1.-aa,1.+aa,apertura)));
        }
      }
    `);
  };
}

// Morph targets relativos. La máscara se calcula una vez antes de reproducir
// las animaciones. La transformación inversa permite mover vértices en el espacio
// de reposo aun si el modelo se exportó con un bind pose diferente.
function prepararCara(id,p,body) {
  if (!caras[id] || !body?.isSkinnedMesh) return null;
  // Las copias del mismo compañero comparten vértices, pero animan sus caras por separado.
  if(body.geometry.userData.caraElenco===id){
    body.updateMorphTargets();
    return body.morphTargetInfluences;
  }
  if(body.morphTargetInfluences?.length)return null;
  const [left,right,eye,mouth,x0,z0,rx,ry]=caras[id];
  const sk=body.skeleton, iHead=sk.bones.findIndex(b=>b.name==='Head');
  if (iHead<0) return null;
  const geo=body.geometry, count=geo.attributes.position.count;
  const toPiv=p.matrixWorld.clone().invert().multiply(body.matrixWorld);
  const rest=toPiv.clone().multiply(body.bindMatrixInverse).multiply(sk.bones[iHead].matrixWorld)
    .multiply(sk.boneInverses[iHead]).multiply(body.bindMatrix);
  const inv=new T.Matrix3().setFromMatrix4(rest).invert();
  const protagonista=id==='santino';
  const sitio=protagonista?new Float32Array(count*3):null;
  if(protagonista)corregirManos(body,toPiv);
  // El pelo largo y la mochila no deben subir con los brazos.
  const cuello=sk.bones.findIndex(b=>b.name==="Spine02");
  const {skinIndex:indices,skinWeight:pesos}=geo.attributes;
  const separar=cuello>=0&&['mama','tio','abuela','abuelo'].includes(id);
  const brazo=sk.bones.map(b=>/_(Clavicle|Upperarm|Forearm|Hand)$/.test(b.name));
  const formas=Array.from({length:7},()=>new Float32Array(count*3));
  const [blink,talk,feliz,asombro,susto,triste,vista]=formas;
  const q=new T.Vector3(),delta=new T.Vector3();
  const smooth=T.MathUtils.smoothstep;
  for(let i=0;i<count;i++){
    body.getVertexPosition(i,q).applyMatrix4(toPiv);
    // Evitar que el borde posterior de la manga quede clavado a la mochila.
    const enEspalda=id==="abuelo"||id==="tio" ? q.z<-.044 || Math.abs(q.x)<.225 : true;
    if(separar&&enEspalda&&q.z<-.012&&Math.abs(q.x)<.37&&q.y>.63){
      for(let j=0;j<4;j++)if(pesos.getComponent(i,j)>0&&brazo[indices.getComponent(i,j)])
        indices.setComponent(i,j,cuello);
    }
    if(sitio)q.toArray(sitio,i*3);
    if(q.z<z0 || q.y<mouth-.139 || q.y>eye+.108)continue;
    const side=q.x<x0?left:right;
    const ex=(q.x-side)/rx, ey=(q.y-eye)/ry, dx=q.x-x0, dy=q.y-mouth;
    const fall=(1-smooth(Math.abs(ex),.62,1.38))*(1-smooth(Math.abs(ey),.65,1.72))*smooth(q.z,z0,z0+.032);
    if(fall>0){
      // Los párpados se encuentran en una línea levemente curva.
      const line=eye-.006+Math.min(1,ex*ex)*.008;
      delta.set(0,(line-q.y)*fall*(id==='seno'?.76:.91),-.002*fall)
        .applyMatrix3(inv).toArray(blink,i*3);
    }
    const w=(1-smooth(Math.abs(dx),.04,.14))*(1-smooth(Math.abs(dy),.045,.123))*smooth(q.z,z0,z0+.04);
    {
      const lado=Math.sign(dx);
      const arco=(1-smooth(Math.abs(ex),.5,1.28))*(1-smooth(Math.abs(ey-1.43),.28,.78))*smooth(q.z,z0,z0+.038);
      const mejilla=(1-smooth(Math.abs(dx),protagonista?.064:.089,.142))*(1-smooth(Math.abs(dy),.021,.061))*smooth(q.z,z0,z0+.056);
      const punta=smooth(Math.abs(dx),.002,protagonista?.07:.081);
      const labio=1-smooth(dy,-.016,.004);
      const ojos=Math.min(1,fall)*(1-smooth(ey,.63,1.19));
      const ceja=arco*(.6-lado*ex*.78);
      // La montura de la seño y la barba del tío comparten malla con la cara.
      const grado=protagonista?1:id==='seno'?.47:id==='tio'?.77:.9;
      const mover=(arr,x,y,z)=>delta.set(x,y,z).multiplyScalar(grado).applyMatrix3(inv).toArray(arr,3*i);
      mover(feliz,dx*.18*mejilla,mejilla*(.012*punta-.005*labio)+.009*arco-(q.y-eye)*.13*ojos,.006*mejilla);
      mover(asombro,-dx*.30*w,.023*arco+.13*(q.y-eye)*ojos-(.008*labio+.018*punta)*mejilla,.006*w);
      mover(susto,-dx*.15*w,.024*ceja+.08*(q.y-eye)*ojos+(.009-.037*punta-.006*labio)*mejilla,.002*w);
      mover(triste,-dx*.05*w,.018*ceja-.009*ojos+(.009-.04*punta)*mejilla,0);
      mover(vista,.012*ojos,0,-.003*lado*ojos);
    }
    if(w>0){
      const abajo=1-smooth(dy,-.022,.012);
      delta.set(-dx*.09*w,(.004-.024*abajo)*w,.003*w).applyMatrix3(inv).toArray(talk,i*3);
    }
  }
  if(separar)indices.needsUpdate=true;
  if(sitio){
    geo.setAttribute("sitio",new T.BufferAttribute(sitio,3));
    const uniforme={value:new T.Vector4(0,0,0,0)};
    body.userData.afecto=uniforme.value;
    expresiones(body.material,uniforme);
  }
  geo.userData.caraElenco=id;
  geo.morphTargetsRelative=true;
  geo.morphAttributes.position=formas.map(a=>new T.BufferAttribute(a,3));
  body.updateMorphTargets();
  return body.morphTargetInfluences;
}

export function vestir(id,p,piezas) {
  const g=p.userData.modelo;
  let body;
  g.traverse(o=>{if(o.isMesh && !body && !o.material.isShaderMaterial) body=o});
  p.updateWorldMatrix(true,true);
  // SkinnedMesh actualiza bindMatrixInverse en updateMatrixWorld.
  g.updateMatrixWorld(true);
  if(id==="tio")apoyarMano(body);
  const pesos = prepararCara(id,p,body);
  const modelo=piezas.get(id), pin=modelo?.clone();
  if(pin) {
    p.add(pin);
    const spine=g.getObjectByName('Spine02');
    if(spine) spine.attach(pin);
    pin.frustumCulled=false;
  }
  if(caras[id]){
    const detalles=id==='santino'?[['Remolino','Head'],['Equipo','Spine02']]:
      ['Head','Spine02','Hip'].map(h=>[id+'_'+h,h]);
    for(const [nombre,hueso] of detalles){
      const pieza=piezas.get(nombre)?.clone(),joint=g.getObjectByName(hueso);
      if(pieza&&joint){
        if(nombre==='Remolino')pieza.material=new T.MeshToonMaterial({vertexColors:true,gradientMap:body.material.gradientMap});
        p.add(pieza);joint.attach(pieza);pieza.frustumCulled=false;
        pieza.castShadow=nombre==='Remolino';
      }
    }
  }
  if(!pesos)return {pin};
  const acento=movimientoPersonal(id,p);
  let momento=.9+Math.random()*2.7, boca=0;
  const emociones=['alegría','sorpresa','miedo','tristeza'];
  return {pin,antes:acento?.restaurar,tick(t,dt,voz=0,animo='',mirada=0,saluda=false,habla=false){
    acento?.aplicar(t,dt,animo,saluda,habla);
    if(pesos.length>2){
      for(let i=0;i<4;i++)pesos[i+2]+=((animo===emociones[i]?1:0)-pesos[i+2])*(1-Math.exp(-dt*10));
      pesos[6]+=(T.MathUtils.clamp(mirada,-1,1)-pesos[6])*(1-Math.exp(-dt*17));
    }
    if(t>momento+.22) momento=t+2.5+Math.random()*3.4;
    const k=(t-momento)/.203;
    pesos[0]=k>0 && k<1 ? Math.sin(Math.PI*k)**1.45 : 0;
    boca+=(voz-boca)*(1-Math.exp(-dt*(voz>boca?25:16)));
    if(body.userData.afecto)body.userData.afecto.set(pesos[2],pesos[3],pesos[4],Math.min(.95,boca));
    pesos[1]=boca<.005 ? 0 : boca*(1-.55*((pesos[3]||0)+(pesos[4]||0)));
  }};
}


// Perfil del saludo. Duración, inclinación lateral, asentimiento, ritmo y giro.
// La pose se suma al clip actual y se retira ANTES de que el mezclador lea
// los huesos del siguiente cuadro. También funciona con clips sin canal Head.
const perfiles={
  martina:[2.18,.18,.128,2,-.08],
  alena:[2.42,-.16,.09,1,.06],
  ramiro:[1.76,-.104,.15,2,.087],
  neytan:[1.85,.078,.215,2,-.05],
  lennon:[1.94,.145,.093,3,.13],
  tobias:[2.36,-.072,.142,1,.071],
  kiosquero:[2.24,.109,.18,2,-.08],
  mama:   [2.55, .19,.086,1,-.06],
  papa:   [1.96,-.055,.15,2,.05],
  abuelo: [2.95,-.12,.12,1,.16],
  abuela: [2.86,-.21,.093,1,-.045],
  tio:    [1.84, .12,.105,2,-.19],
  seno:   [2.34, .075,.082,2,.12],
};
// Las piernas del clip de saludo se abren demasiado para estas proporciones.
// Partimos de la pose de cada personaje, manteniendo el brazo libre cuando
// sujeta una canasta o apoya la mano en la cintura.
export function adaptarSaludo(id,clip,quieto){
  if(!clip||!quieto||!perfiles[id])return clip;
  const base=new Map(quieto.tracks.map(track=>[track.name,track]));
  const rot=new T.Quaternion(),ref=new T.Quaternion();
  const amplitud={papa:.76,mama:.72,abuelo:.52,abuela:.71,tio:.54,seno:.76,martina:.78,alena:.7,ramiro:.8,lennon:.73,tobias:.57,kiosquero:.76}[id]??.72;
  clip.tracks=clip.tracks.filter(tr=>tr.name.endsWith('.quaternion'));
  for(const tr of clip.tracks){
    const inicio=base.get(tr.name);
    if(!inicio)continue;
    const hueso=tr.name.split('.')[0];
    const peso=hueso==='R_Upperarm'?amplitud:hueso==='R_Forearm'||hueso==='R_Hand'?1:
      hueso==='Head'?.42:hueso==='Spine02'?.17:hueso==='Spine01'?.14:0;
    ref.fromArray(inicio.values);
    for(let i=0;i<tr.values.length;i+=4)
      rot.fromArray(tr.values,i).slerp(ref,1-peso).normalize().toArray(tr.values,i);
  }
  return clip;
}
export function duracionSaludo(id){return perfiles[id]?.[0]??2.4;}
function movimientoPersonal(id,p){
  const h=p.userData.modelo.getObjectByName('Head'), perfil=perfiles[id];
  if(!h||!perfil)return null;
  const [dur,lado,prof,veces,giro]=perfil;
  const original=new T.Quaternion(),q=new T.Quaternion(),base=new T.Quaternion(),e=new T.Euler();
  const codo=p.userData.modelo.getObjectByName('R_Forearm');
  const mano=p.userData.modelo.getObjectByName('R_Hand');
  const reposo=new T.Quaternion(),desde=new T.Vector3(),hasta=new T.Vector3();
  let aplicado=false,inicio=-1,saludando=false,voz=0,inclina=0,flexion=false;
  return {
    restaurar(){
      if(aplicado){h.quaternion.copy(original);aplicado=false;}
      if(flexion){codo.quaternion.copy(reposo);flexion=false;}
    },
    aplicar(t,dt,animo,saluda,habla){
      if(saluda&&!saludando)inicio=t;
      saludando=saluda;
      const k=inicio<0?1:Math.min(1,Math.max(0,(t-inicio)/dur));
      const fuerza=Math.sin(k*Math.PI)**2;
      const amort=1-Math.exp(-dt*8);
      voz+=(Number(habla)-voz)*amort;
      inclina+=((animo==='sorpresa'?-.115:animo==='tristeza'?.128:animo==='miedo'?-.064:0)-inclina)*amort;
      if(fuerza+voz+Math.abs(inclina)<.001)return;
      const asentir=prof*fuerza*(.47-.53*Math.cos(veces*k*2*Math.PI));
      e.set(inclina+asentir+voz*.044*Math.sin(t*5.2),giro*fuerza*Math.sin(2*Math.PI*k),lado*(fuerza+voz*.28));
      original.copy(h.quaternion);
      // Trasladar los ejes del personaje al sistema del padre del hueso.
      h.parent.getWorldQuaternion(base).invert().multiply(p.getWorldQuaternion(q));
      q.setFromEuler(e).premultiply(base).multiply(base.invert());
      h.quaternion.premultiply(q);aplicado=true;
      // Arco de saludo. Mantener el codo debajo de la mano y orientar
      // el antebrazo en coordenadas del personaje, aunque esté girado.
      if(id!=='neytan'&&codo&&mano&&saluda&&k<1){
        const u=T.MathUtils.smoothstep(k,0,.2)*(1-T.MathUtils.smoothstep(k,.77,1));
        const abanico=Math.sin((veces+1)*2*Math.PI*k);
        reposo.copy(codo.quaternion);
        codo.parent.getWorldQuaternion(base).invert().multiply(p.getWorldQuaternion(q));
        desde.copy(mano.position).normalize().applyQuaternion(reposo);
        hasta.set(-.23+abanico*.43,1,.30).normalize().applyQuaternion(base);
        q.setFromUnitVectors(desde,hasta).multiply(reposo);
        codo.quaternion.slerp(q,u);flexion=true;
      }
    }
  };
}

// Los clips de reposo llegaron con piernas que se cruzaban y los pies hacia adentro.
// Conservamos la respiración del clip. En las piernas se interpola hacia el apoyo del rig.
export function reposoNatural(g,clip,id) {
  const q=new T.Quaternion();
  // Dejar espacio entre los puños y el buzo o el delantal sin congelar el balanceo.
  const apertura={santino:.18,papa:.065,mama:.16,abuelo:.13,abuela:.12,tio:.08,
    seno:.14,alena:.15,tobias:.12,martina:.085,lennon:.1,ramiro:.075,kiosquero:.08}[id]??0;
  for(const track of clip.tracks){
    const [key,prop]=track.name.split(".");
    if(prop!=="quaternion")continue;
    const libre=key.startsWith("L_") && (id==="abuela"||id==="tio") ? 0 : apertura;
    const w=/_Thigh$/.test(key)?.71:/_(Foot|ToeBase)$/.test(key)?.94:/_Calf$/.test(key)?.73:/_Hand$/.test(key)?.57:
      /_Upperarm$/.test(key)?libre:/_Forearm$/.test(key)?libre*.5:0;
    if (!w) continue;
    const joint=g.getObjectByName(key);
    if(!joint)continue;
    for(let i=0;i<track.values.length;i+=4)
      q.fromArray(track.values,i).slerp(joint.quaternion,w).normalize().toArray(track.values,i);
  }
  return clip;
}
// En la malla del Tío el brazo izquierdo nace flexionado con la mano en la cadera.
// El clip importado supone un brazo estirado. La pose original conserva el reloj
// y evita que se estiren los dedos entre las influencias de la cadera y el codo.
function apoyarMano(body) {
  if(!body?.isSkinnedMesh)return;
  const bones=body.skeleton.bones,spine=bones.findIndex(b=>b.name==="Spine02");
  if(spine<0)return;
  const attribute=body.geometry.attributes.skinIndex;
  for(let i=0;i<attribute.count;i++)for(let j=0;j<4;j++){
    const n=attribute.getComponent(i,j);
    if(/^L_(Clavicle|Upperarm|Forearm|Hand)$/.test(bones[n]?.name))attribute.setComponent(i,j,spine);
  }
  attribute.needsUpdate=true;
}

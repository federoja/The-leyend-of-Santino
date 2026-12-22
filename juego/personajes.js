import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { reanimar, fuente } from "./reanimar.js";
import { vestir, cargarInsignias, reposoNatural, duracionSaludo, adaptarSaludo, revisionPose } from "./elenco.js?v=detalle6";
import { animarPerritas } from "./perritas.js";

const elenco = [
  ["santino",1.17,"Santino","El dibujante","Todo empezó con un dibujo. Ahora Santino tiene que recuperar los colores junto a Kira y Lola."],
  ["kira",.46,"Kira","La rastreadora","¡Nariz al suelo y orejas arriba! Seguila cuando encuentre un rastro. Puede desenterrar pedacitos del mapa."],
  ["lola",.34,"Lola","La más chiquita","Lola se mete donde nadie más entra. Llamala para recuperar los ovillos de la abuela."],
  ["mama",1.62,"Mamá","La merienda","En casa te espera con una mochila para guardar tus tesoros y algo rico para recuperar corazones."],
  ["papa",1.76,"Papá","El entrenamiento","En la pradera te enseña a cuidarte. Con un poco de práctica vas a estar listo para la aventura."],
  ["abuelo",1.70,"Abuelo","El cartógrafo","Conoce cada rincón de la pradera. Ayudalo a juntar las partes del mapa para encontrar el camino."],
  ["abuela",1.56,"Abuela","La tejedora","Con unos ovillos de lana y unas puntadas, la abuela puede hacer una capa que te deja planear."],
  ["tio",1.78,"Tío","El inventor","Escuchá el timbre y contá con él. El tío tiene un reloj muy especial para regalarte."],
  ["seno",1.64,"Seño","La sala de dibujo","En su sala empieza la aventura. A veces alcanza con una hoja en blanco y un puñado de crayones."],
  ["martina",1.13,"Martina","El bosque de las letras","Martina conoce un bosque donde las vocales se esconden entre los árboles. ¡Buscá las luces para encontrarlas!"],
  ["alena",1.13,"Alena","Las montañas de los números","Alena cuenta hasta diez con los ojos cerrados. En la montaña necesita tu ayuda para juntar los números que se escaparon."],
  ["ramiro",1.13,"Ramiro","El recreo","Ramiro quiere saber si en primer grado se puede jugar a la pelota. Cuando suena el timbre, ¡sale disparado al patio!"],
  ["neytan",1.13,"Neytan","A toda velocidad","Neytan lleva su autito a todas partes. Si lo querés atrapar en la mancha, fijate para dónde dobla."],
  ["lennon",1.13,"Lennon","La mancha","Lennon tiene un truco para la mancha. Amaga para un lado y sale corriendo para el otro. ¿Lo podés alcanzar?"],
  ["tobias",1.13,"Tobías","El padrino de sexto","Tobías acompaña a Santino en el paso a primer grado. En el recreo te presenta a los chicos más grandes."],
  ["kiosquero",1.13,"Kiosquero","El kiosco viajero","En su carrito viajan tesoros y figuritas. Juntá estrellas en el camino y cambialas por monedas para comprar mejoras."],
];
const inicioAmigos=elenco.findIndex(([id])=>id==="martina");
const $=id=>document.getElementById(id);
const small=matchMedia("(prefers-reduced-motion: reduce)").matches;
let seed=125;
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const estrellas=$("estrellas"),ctx=estrellas.getContext("2d");
estrellas.width=1600; estrellas.height=940;
for(let i=0;i<195;i++){
  const x=rand()*1600,y=rand()*790,r=rand()*2+.5;
  ctx.fillStyle=i%4?"#e2fff966":"#ffdb91ab";
  if(i%7){ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();continue;}
  ctx.save();ctx.translate(x,y);ctx.scale(r*1.7,r*2.3);ctx.beginPath();
  for(let j=0;j<8;j++)ctx.lineTo(Math.sin(j*Math.PI/4)*(j%2?.38:2),Math.cos(j*Math.PI/4)*(j%2?.38:2));
  ctx.fill();ctx.restore();
}
for(let i=0;i<112;i++){
  const x=rand()*1500,y=148+126*Math.sin(x*Math.PI/1500),s=.24+rand()*.85;
  $("pinos").insertAdjacentHTML("beforeend",'<path transform="translate('+x+' '+y+') scale('+s+')" d="M0 -120L-22 -61L-12 -63L-29 -23L-19 -27L-38 17L38 17L19 -27L29 -23L12 -63L22 -61Z"/>');
}
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const base="../vista-previa/modelos/";
const pins=cargarInsignias(loader), motion=fuente(loader,"Simulation").catch(()=>null);
const idle=loader.loadAsync(base+"santino_quieto.glb").then(g=>g.animations[0]);
const canvas=$("visor"), renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(2,devicePixelRatio));
const scene=new T.Scene(), cam=new T.OrthographicCamera(-1,1,1,-1,.1,25);
function size(){
  const w=canvas.clientWidth,h=canvas.clientHeight,r=w/h, scale=Math.max(1.04,.94/r);
  renderer.setSize(w,h,false);cam.left=-scale*r;cam.right=-cam.left;cam.top=scale;cam.bottom=-scale;
  cam.position.set(0,1.865,8);cam.lookAt(0,.64,0);cam.updateProjectionMatrix();
}

scene.add(new T.HemisphereLight(0xfff4ed,0xc3cdfd,1.57));
for(const [x,y,z,col,power] of [[3,6,4,0xffebcb,1.68],[-3,2,-3,0x77fffb,2.45],[-3,1,3,0xffeff0,.65]]) {
  const light=new T.DirectionalLight(col,power);light.position.set(x,y,z);scene.add(light);
}
// Una miniatura de la pradera. Las flores y las hojas comparten una sola malla.
const parts=[];
function piece(geo,color,x,y,z,scale=[1,1,1],bend=0){
  geo.scale(...scale);geo.rotateZ(bend);geo.translate(x,y,z);
  const flat=geo.index?geo.toNonIndexed():geo;
  flat.deleteAttribute("uv");
  const c=new T.Color(color),array=new Float32Array(flat.attributes.position.count*3);
  for(let k=0;k<array.length;k+=3)c.toArray(array,k);
  flat.setAttribute("color",new T.BufferAttribute(array,3));parts.push(flat);
}
function disco(a,b,y,h,col){piece(new T.CylinderGeometry(a,b,h,72),col,0,y,0);}
disco(.69,.62,-.195,.067,0x114255);disco(.725,.697,-.152,.025,0xffb553);
disco(.735,.727,-.095,.09,0x1d5960);disco(.751,.747,-.055,.021,0xffda75);
disco(.722,.755,-.022,.055,0x69ab66);disco(.67,.722,.004,.012,0xb1d472);
for(let j=0;j<94;j++){
  const a=rand()*Math.PI*2,x=Math.sin(a)*.66,z=Math.cos(a)*.66;
  if(z>0 && Math.abs(x)<.46)continue;
  const h=.035+rand()*.092;
  piece(new T.OctahedronGeometry(),[0x64914c,0x438948,0x81bd4b,0x237a54][j%4],x,.02,z,[.025,h,.025],rand()*1.45-.72);
  if(j%4===0){
    for(let k=0;k<5;k++){
      const b=k*Math.PI*.4;
      piece(new T.IcosahedronGeometry(),j%3?0xfffbcd:0xf78774,x+.027*Math.sin(b),h+.027*Math.cos(b),z+.01,[.019,.021,.014]);
    }
    piece(new T.IcosahedronGeometry(),0xffb332,x,h,z+.025,[.017,.017,.017]);
  }
}
const isla=new T.Mesh(mergeGeometries(parts),new T.MeshLambertMaterial({vertexColors:true}));
scene.add(isla);parts.length=0;
const sombra=document.createElement("canvas");sombra.width=sombra.height=128;
const cc=sombra.getContext("2d"),rad=cc.createRadialGradient(64,64,0,64,64,64);
rad.addColorStop(0,"#17203fcb");rad.addColorStop(.62,"#17203f77");rad.addColorStop(1,"#16293d00");
cc.fillStyle=rad;cc.fillRect(0,0,128,128);
const shadow=new T.Mesh(new T.PlaneGeometry(1.07,.77),new T.MeshBasicMaterial({map:new T.CanvasTexture(sombra),transparent:true,depthWrite:false}));
shadow.rotation.x=-Math.PI/2;shadow.position.y=.013;scene.add(shadow);
const atril=new T.Group();scene.add(atril);
const grad=new T.DataTexture(new Uint8Array([166,192,224,245,255]),5,1,T.RedFormat);
grad.minFilter=grad.magFilter=T.NearestFilter;grad.needsUpdate=true;
async function armar(i){
  const [id,h]=elenco[i],perra=i===1||i===2;
  const version=revisionPose(id), revision=version?"?pose="+version:"";
  const [modelo,ins,quiet,saludo]=await Promise.all([loader.loadAsync(base+id+(perra?"_tripo":"_r")+".glb"+revision),pins,idle,motion]);
  const g=modelo.scene,p=new T.Group(),box=new T.Box3().setFromObject(g),k=h/(box.max.y-box.min.y);
  g.rotation.y=-Math.PI/2;g.position.y=-box.min.y*k;g.scale.setScalar(k);p.add(g);p.userData.modelo=g;
  g.traverse(o=>{
    if(!o.isMesh)return;
    const map=o.material.map;
    if(map)map.anisotropy=4;
    o.material=new T.MeshToonMaterial({map,gradientMap:grad});o.frustumCulled=false;
  });
  const cara=vestir(id,p,ins);
  const actor={id,p,cara,perra};
  if(perra) actor.patas=animarPerritas(i===1?p:null,i===2?p:null);
  else{
    const wave=id!=="neytan" && saludo && reanimar(g,saludo,"Waving","saludo");
    const clip=new T.AnimationClip("respirar",-1,quiet.tracks.filter(t=>t.name.endsWith(".quaternion") && g.getObjectByName(t.name.split(".")[0])));
    actor.mix=new T.AnimationMixer(g);
    actor.idle=actor.mix.clipAction(reposoNatural(g,clip.clone(),id)).play();
    if(wave){
      actor.wave=actor.mix.clipAction(adaptarSaludo(id,wave,actor.idle.getClip())).setLoop(T.LoopOnce,1);
      actor.wave.clampWhenFinished=true;
    }
    actor.mix.update(.02);
  }
  p.scale.setScalar((perra?1.045:1.425)/h);
  if(perra)p.position.z=.02;
  p.updateMatrixWorld(true);
  const pose=new T.Box3().setFromObject(p,true);
  p.position.x-=.5*(pose.min.x+pose.max.x);p.position.y+=.012-pose.min.y;
  actor.suelo=p.position.y;
  return actor;
}
const botones=elenco.map(([id,,nombre],i)=>{
  const b=document.createElement("button");b.title=nombre;b.setAttribute("aria-label",nombre);
  b.innerHTML='<img alt="" src="hud/ret_'+id+'.webp">';b.onclick=()=>seleccionar(i);
  document.querySelector("footer").append(b);return b;
});
// Las voces originales del cuento. Solo se pide el audio al tocar Saludar.
const saludos={

  "martina": [
    "33970511e009.mp3",
    "¡Santi! ¡Viniste al Bosque de las Letras!"
  ],
  "alena": [
    "1a2c96250991.mp3",
    "¡Hola, Santino! Soy Alena. ¡Bienvenido a las Montañas de los Números!"
  ],
  "ramiro": [
    "ea9c9203eeeb.mp3",
    "Seño, ¿en la primaria hay recreo? ¿Y se puede jugar a la pelota?"
  ],
  "tobias": [
    "1e204f26b186.mp3",
    "¿Jugamos a la mancha? Atrapá a Ramiro, a Neytan y a Lennon. ¡Dale, corré!"
  ],
  "kiosquero": [
    "90d76be57459.mp3",
    "¡Buenas, Santino! Mirá lo que tengo para vos: ¡un álbum de figuritas!"
  ],
  "neytan": [
    null,
    "¡Brrrum! ¿Hacemos una carrera hasta la mesa amarilla?"
  ],
  "lennon": [
    null,
    "¡Mancha, Santi! ¡Ahora te toca a vos!"
  ],
  "mama": [
    "6c059dd21031.mp3",
    "Una merienda rica, un besito, ¡y a seguir la aventura!"
  ],
  "papa": [
    "d6d44e7490e2.mp3",
    "¡Santino! ¡Qué alegría verte, campeón! Estás en las Tierras de Primaria."
  ],
  "abuelo": [
    "d7e0b948a3c9.mp3",
    "Si te perdés, mirás el mapa y listo. La casita es nuestra casa."
  ],
  "abuela": [
    "97422a292a05.mp3",
    "Con esta lana te termino la capa... ¡ya está, tesoro!"
  ],
  "tio": [
    "6a8214df36a7.mp3",
    "Y cuando suena el timbre... ¡es recreo!"
  ],
  "seno": [
    "3480e9dc8ef8.mp3",
    "¡Chicos, chicos! Vengan a la ronda, que les tengo que contar algo re importante."
  ]
};
const grabacion=new Audio(), muestras=new Uint8Array(512);
let contexto,medidor,frase=null;
function vocesActivas(){
  try{return JSON.parse(localStorage.getItem("santino-opciones")||"{}").voz!==false;}
  catch{return true;}
}
function historia(){
  const detalle=cerca&&indice!==1&&indice!==2&&!frase;
  $("historia").hidden=detalle;
  $("historia").classList.toggle("frase",!!frase);
  $("historia").textContent=frase?'«'+frase.texto+'»':elenco[indice][4];
  $("emociones").hidden=!detalle;
  $("emociones").setAttribute("aria-label","Expresión de "+elenco[indice][2]);
  $("saludo").classList.toggle("sonando",!!frase);
  $("saludo").innerHTML=frase?"<b>■</b> Parar":"<b>✦</b> Saludar";
}
function detener(){
  if(!frase)return;
  grabacion.onended=grabacion.onerror=null;
  grabacion.pause();frase=null;historia();
}
function escuchar(id){
  if(!saludos[id])return;
  const [archivo,texto]=saludos[id],f={texto,inicio:tiempo,simular:!archivo||!vocesActivas()};
  frase=f;historia();
  if(f.simular)return;
  try{
    if(!contexto&&window.AudioContext){
      contexto=new AudioContext();
      medidor=contexto.createAnalyser();medidor.fftSize=muestras.length;
      contexto.createMediaElementSource(grabacion).connect(medidor).connect(contexto.destination);
    }
    if(contexto?.state==="suspended")contexto.resume().catch(()=>{f.simular=true;});
  }catch{medidor=null;}
  grabacion.src="voces/"+archivo;
  grabacion.onended=()=>{if(f===frase)detener();};
  grabacion.onerror=()=>{f.simular=true;};
  grabacion.play().catch(()=>{f.simular=true;});
}
function intensidad(){
  if(!frase)return 0;
  const edad=tiempo-frase.inicio;
  if(edad>12||(frase.simular&&edad>Math.max(3,frase.texto.length*.067))){detener();return 0;}
  if(frase.simular||!medidor)return .38+.3*Math.sin(tiempo*23)+.08*Math.cos(tiempo*31);
  medidor.getByteTimeDomainData(muestras);
  let suma=0;
  for(let i=0;i<muestras.length;i+=4)suma+=Math.abs(muestras[i]-128);
  return Math.min(1,suma*.00084);
}
window.addEventListener('pagehide',detener);
document.addEventListener('visibilitychange',()=>{if(document.hidden)detener();});
const cache=new Map();
let cerca=false,zoom=0,emocion="",ojos=0;
const gestos=Array.from($("emociones").children);
function cambiarGesto(nombre){
  emocion=nombre;
  for(const b of gestos)b.setAttribute("aria-pressed",b.textContent.toLowerCase()===nombre);
}
function enfocar(ver){
  cerca=ver;
  $("detalle").textContent=ver?"Alejar":"Acercar";
  $("detalle").setAttribute("aria-pressed",ver);
  historia();
  if(ver){girar(false);angle=0;}
  cambiarGesto("");ojos=0;
}
$("detalle").onclick=()=>enfocar(!cerca);
gestos.forEach(b=>b.onclick=()=>{
  girar(false);angle=0;
  const nombre=b.textContent.toLowerCase();
  cambiarGesto(nombre===emocion?"":nombre);
});
const ultima=[0,inicioAmigos];
$("familia").onclick=()=>seleccionar(ultima[0]);
$("amigos").onclick=()=>seleccionar(ultima[1]);
let actual,indice=-1,peticion=0,angle=0,girando=false,anterior=0,tiempo=0,salto=-1,entrada=0;
function girar(val){girando=val;$("giro").setAttribute("aria-pressed",val);}
async function seleccionar(i){
  if(indice===i&&actual)return;
  detener();actual?.cara.antes?.();
  const orden=++peticion;
  indice=i;enfocar(false);zoom=0;seleccionPose();const [id,h,nombre,rol,historia]=elenco[i];
  girar(false);salto=-1;actual=null;atril.clear();$("mensaje").textContent="Cargando…";
  const amigos=i>=inicioAmigos;
  ultima[+amigos]=i;
  $("familia").setAttribute("aria-pressed",!amigos);
  $("amigos").setAttribute("aria-pressed",amigos);
  document.querySelector("footer").classList.toggle("amistad",amigos);
  botones.forEach((b,j)=>{b.hidden=(j>=inicioAmigos)!==amigos;b.setAttribute("aria-pressed",i===j);});
  const posicion=amigos?i-inicioAmigos+1:i+1,total=amigos?elenco.length-inicioAmigos:inicioAmigos;
  $("pagina").textContent=String(posicion).padStart(2,"0")+"  /  "+String(total).padStart(2,"0");
  $("nombre").classList.toggle("largo",nombre.length>7);
  $("nombre").textContent=nombre;
  $("rol").textContent=rol;$("historia").textContent=historia;
  $("detalle").disabled=$("saludo").disabled=$("giro").disabled=true;
  try{
    if(!cache.has(id)) cache.set(id,armar(i));
    const a=await cache.get(id);if(orden!==peticion)return;
    actual=a;atril.add(a.p);angle=-.23;entrada=tiempo;atril.rotation.y=angle;
    if(a.mix){a.cara.antes?.();a.mix.stopAllAction();a.idle.reset().setEffectiveWeight(1).play();a.mix.update(.03);}
    $("mensaje").textContent="";$("detalle").disabled=$("saludo").disabled=$("giro").disabled=false;
  }catch(e){
    cache.delete(id);console.error(e);
    if(orden===peticion)$("mensaje").textContent="No se pudo cargar. Tocá el retrato para volver a intentar.";
  }
}
$("giro").onclick=()=>girar(!girando);
$("saludo").onclick=()=>{
  if(!actual)return;
  if(frase){
    detener();salto=-1;
    if(actual.wave){actual.wave.fadeOut(.18);actual.idle.reset().fadeIn(.18).play();}
    return;
  }
  girar(false);angle=0;salto=tiempo;cambiarGesto("");
  escuchar(actual.id);
  if(actual.wave&&saludos[actual.id])actual.wave.timeScale=actual.wave.getClip().duration/duracionSaludo(actual.id);
  if(actual.wave){actual.idle.stopFading().fadeOut(.18);actual.wave.reset().fadeIn(.18).play();}
};
canvas.addEventListener("pointermove",e=>{
  if(!drag&&cerca){
    const rect=canvas.getBoundingClientRect();
    ojos=2*(e.clientX-rect.left)/rect.width-1;
  }
});
canvas.addEventListener("pointerleave",()=>ojos=0);
let drag=null;
canvas.onpointerdown=e=>{if(!e.isPrimary)return;drag=[e.pointerId,e.clientX,angle];canvas.setPointerCapture(e.pointerId);girar(false)};
canvas.onpointermove=e=>{if(drag?.[0]===e.pointerId)angle=drag[2]+(e.clientX-drag[1])*7/canvas.clientWidth};
canvas.onlostpointercapture=()=>drag=null;
window.addEventListener("keydown",e=>{
  if(e.key==="Escape") location.assign("./");
  if(["ArrowLeft","ArrowRight"].includes(e.key)){
    e.preventDefault();botones[(indice+(e.key==="ArrowLeft"?-1:1)+elenco.length)%elenco.length].click();
  }
});
function seleccionPose(){
  cam.zoom=1;cam.position.set(0,1.865,8);cam.lookAt(0,.64,0);cam.updateProjectionMatrix();
}
new ResizeObserver(()=>{
  size();
  actualizarZoom();
}).observe(canvas);
size();
function actualizarZoom(){
  const y=.64+((altos[indice]||.64)-.64)*zoom;
  cam.position.set(0,y+1.225-.95*zoom,8);cam.lookAt(0,y,0);
  cam.zoom=1+(actual?.perra ? .54 : (indice===0||indice>=inicioAmigos) ? 1.05 : 1.43)*zoom;
  cam.updateProjectionMatrix();
}
const altos=[1.075,.65,.66,1.13,1.17,1.16,1.14,1.16,1.09,1.056,1.056,1.06,1.07,1.03,1.095,1.096];
function dibujar(ms){
  const dt=Math.min(.05,(ms-anterior)*.001);anterior=ms;tiempo+=dt;
  if(actual){
    const a=actual,edad=tiempo-entrada,gesto=salto<0?0:tiempo-salto;
    if(Math.abs(zoom-Number(cerca))>.0001){
      zoom+=(Number(cerca)-zoom)*(small?1:1-Math.exp(-dt*10));
      actualizarZoom();
    }
    if(girando)angle+=dt*1.22;
    atril.rotation.y=angle+(small?0:Math.exp(-edad*6)*.36);
    atril.scale.setScalar(small?1:1-.065*Math.exp(-edad*9)*Math.cos(edad*9));
    a.p.position.y=a.suelo;
    if(a.id==="neytan"){
      const impulso=gesto>0&&gesto<1.24?Math.abs(Math.sin(gesto*Math.PI/.62)):0;
      a.p.position.y+=impulso*.13;
      a.p.rotation.z=.075*impulso*Math.sign(.62-gesto);
    }
    if(a.perra){
      const brinco=gesto>0&&gesto<.9?Math.abs(Math.sin(gesto*Math.PI/.45)):0;
      a.p.position.y+=.18*brinco;a.p.rotation.x=-.16*brinco;
      a.patas.tick(null,a.id,brinco*1.9,dt,tiempo,gesto>0&&gesto<1.6?1:cerca?.68:.1,false);
    }else{
      if(a.wave && gesto>Math.max(.25,a.wave.getClip().duration/a.wave.timeScale-.28)){
        a.wave.fadeOut(.25);a.idle.reset().fadeIn(.25).play();salto=-1;
      }
      a.cara.antes?.();
      a.mix.update(dt);
      const saluda=gesto>0&&gesto<duracionSaludo(a.id);
      const voz=saludos[a.id]?intensidad():gesto>0&&gesto<.74?.55+.37*Math.sin(gesto*21):0;
      a.cara.tick?.(tiempo,dt,voz,frase||saluda?"alegría":emocion,
        cerca?ojos:Math.sin(Math.floor(tiempo*.75)*2.4)*.42,!small&&saluda,!small&&!!frase);
    }
    shadow.rotation.z=-angle;
  }
  renderer.render(scene,cam);
}
renderer.setAnimationLoop(dibujar);
async function abrirRetrato(){
  const elegido=location.hash==="#amigos"?inicioAmigos:elenco.findIndex(([id])=>location.hash==="#"+id);
  await seleccionar(Math.max(0,elegido));
  if(indice===0&&actual&&location.hash==="#expresiones"){enfocar(true);cambiarGesto("alegría");}
}
window.addEventListener("hashchange",abrirRetrato);
abrirRetrato();


// ---------- personajes ----------
import {cargarInsignias, vestir, reposoNatural, duracionSaludo, adaptarSaludo, revisionPose} from "./elenco.js?v=detalle6";
const retratosVivos = new Map();
const MODELOS = "../vista-previa/modelos/";
const loader = new GLTFLoader();
// En el celu las imágenes de los modelos se dejan como vienen, comprimidas, en vez de pasarlas a ImageBitmap
// (que vive en la memoria de video y se pierde: ver imagenFirme). Tampoco hay que volver a comprimirlas.
loader.register((parser) => {
  if (CELU && parser.textureLoader.isImageBitmapLoader) {
    const t = new THREE.TextureLoader(parser.options.manager); t.setCrossOrigin(parser.options.crossOrigin); parser.textureLoader = t;
  }
  return { name: "SANTINO_FOTOS" };
});
loader.setMeshoptDecoder(MeshoptDecoder);
// celulares con poca memoria (iPhone 11 y anteriores, o ?liviano=1): texturas a 1024 en vez de 2048
// (las copias _m las arma herramientas/achicar_texturas.py) y calidad baja de arranque
const LIVIANO = window.__LIVIANO; // se decide en 00-cabeza.html, que ya adelanta los modelos de cada modo
// En cualquier celular alcanza con 1024: en esa pantalla no se nota y ocupa la cuarta parte.
const CELU = LIVIANO || (matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 600);
const CON_LIVIANO = new Set(["kira_tripo", "lola_tripo", "bosque_a_j", "bosque_b_j"]);
function texturaGLB(file) {
  const pose = file.endsWith("_r") && revisionPose(file.slice(0,-2));
  return MODELOS + file + ".glb?v=atlas2" + (pose ? "&pose="+pose : "");
}
const archivo = file => texturaGLB(file + (CELU && CON_LIVIANO.has(file) ? "_m" : ""));
// En liviano reservamos más detalle para el protagonista y sus compañeras.
// el iPhone 11 pinta de negro lo que ya no le entra en la memoria de video
function achicarTex(t, max = 512) {
  const im = t && t.image;
  if (!im || t.userData.achicada || !im.width || Math.max(im.width, im.height) <= max) return;
  const k = max / Math.max(im.width, im.height), c = document.createElement("canvas");
  c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
  const ctx = c.getContext("2d"); ctx.imageSmoothingQuality = "high";
  ctx.drawImage(im, 0, 0, c.width, c.height);
  if (im.close) im.close();
  t.image = c; t.userData.achicada = true; t.needsUpdate = true;
}
// Las imágenes de los modelos llegan como ImageBitmap, que vive en la memoria de video: si el teléfono la vacía,
// se pierden y al volver a subirlas quedan negras (le pasaba a Santino en el iPhone 11). Se guardan como una foto
// comprimida, que se puede volver a dibujar siempre y ocupa mucho menos.
// Comprimir lleva su tiempo: lo que llega durante la primera carga espera a que se vea el menú (COMPACTAR, en 28).
const FIRMES = { hechas: new WeakSet(), van: 0, fallas: 0, espera: [] };
const firmar = (t, alfa) => FIRMES.espera ? FIRMES.espera.push([t, alfa]) : imagenFirme(t, alfa);
function imagenFirme(t, alfa) {
  const fuente = t.source, im = fuente.data;
  if (!im || !im.width || im.width * im.height < 128 * 128 || im instanceof HTMLImageElement || FIRMES.hechas.has(fuente)) return;
  FIRMES.hechas.add(fuente); FIRMES.van++;
  let c = im;
  if (!(im instanceof HTMLCanvasElement)) {
    c = document.createElement("canvas"); c.width = im.width; c.height = im.height;
    c.getContext("2d").drawImage(im, 0, 0);
  }
  c.toBlob((b) => {
    if (!b) { FIRMES.van--; FIRMES.fallas++; return; }
    const foto = new Image();
    foto.onload = () => { if (fuente.data === im) fuente.data = foto; im.close?.(); c.width = c.height = 0; FIRMES.van--; };
    foto.onerror = () => { FIRMES.van--; FIRMES.fallas++; };
    foto.src = URL.createObjectURL(b);
  }, alfa ? "image/png" : "image/jpeg", 0.93);
}
{
  const detalle = Math.min(LIVIANO ? 2 : 4, renderer.capabilities.getMaxAnisotropy());
  const cargarGLTF = loader.loadAsync.bind(loader), adelantos = new Map();
  // lo que se necesita sí o sí se empieza a bajar junto, aunque después se use de a uno
  loader.adelantar = (url) => { const p = cargarGLTF(url); p.catch(() => {}); adelantos.set(url, p); };
  loader.loadAsync = async (url, ...r) => {
    const antes = adelantos.get(url); adelantos.delete(url);
    const g = await (antes || cargarGLTF(url, ...r));
    const limite = url === archivo("santino_r") ? 1024 :
      (url === archivo("kira_tripo") || url === archivo("lola_tripo")) ? 768 : 512;
    g.scene.traverse((o) => { if (o.material) for (const m of [].concat(o.material)) for (const k of ["map", "emissiveMap"]) if (m[k]) {
      if (LIVIANO) achicarTex(m[k], limite);
      else if (url.startsWith(MODELOS + "asset%20kaykit/")) achicarTex(m[k], 512); // son muestras de colores lisos
      else if (CELU) achicarTex(m[k], 1024);
      if (CELU) firmar(m[k], m.transparent || m.alphaTest > 0);
      if (m[k].isTexture && url.includes("?v=atlas2")) m[k].anisotropy = Math.max(1, detalle);
    } });
    return g;
  };
}
loader.adelantar(`${MODELOS}santino_quieto.glb`);
for (const n of ["bosque_a_j", "bosque_b_j"]) loader.adelantar(archivo(n));
loader.adelantar("aldea.glb");
for (const p of ["Simulation", "UAL"]) fuenteKay(loader, p).catch(() => {}); // los de KayKit vienen todos en acciones.glb
const piezasElenco = cargarInsignias(loader);
const gradSuave = new THREE.DataTexture(new Uint8Array([150, 215, 255]), 3, 1, THREE.RedFormat);
gradSuave.minFilter = gradSuave.magFilter = THREE.NearestFilter; gradSuave.needsUpdate = true;

// Devuelve un pivote: el pivote gira y se mueve, el modelo adentro queda mirando hacia +Z
async function personaje(file, altura, pivote = new THREE.Group()) {
  const [{ scene: g }, piezas] = await Promise.all([loader.loadAsync(archivo(file)), piezasElenco]);
  const caja = new THREE.Box3().setFromObject(g);
  const escala = altura / (caja.max.y - caja.min.y);
  g.scale.setScalar(escala);
  g.position.y = -caja.min.y * escala;
  g.rotation.y = -Math.PI / 2;
  const borde = outlineMat(Math.min(0.0075, altura * 0.0075) / escala);
  const mallas = [];
  g.traverse((o) => { if (o.isMesh) mallas.push(o); });
  for (const o of mallas) {
    o.material = new THREE.MeshToonMaterial({ map: o.material.map, gradientMap: gradSuave });
    o.castShadow = true;
    if (o.isSkinnedMesh) {
      const b = o.clone(false); b.material = borde; b.castShadow = false;
      b.frustumCulled = o.frustumCulled = false;
      o.parent.add(b);
    } else o.add(new THREE.Mesh(o.geometry, borde));
  }
  pivote.rotation.order = "YXZ";
  pivote.add(g); pivote.userData.modelo = g;
  if (!pivote.parent) scene.add(pivote);
  const id = file.replace(/_(r|tripo)$/, "");
  if (["santino","papa","mama","seno","abuela","abuelo","tio","kira","lola"].includes(id)) {
    try {
      retratosVivos.set(id,enOrigen(pivote,()=>vestir(id,pivote,piezas)));
      // El contorno usa la misma geometría que el cuerpo.
      for(const o of mallas) if(o.morphTargetInfluences) {
        for(const b of o.parent.children) if(b!==o && b.geometry===o.geometry) b.morphTargetInfluences=o.morphTargetInfluences;
      }
    } catch(error){ console.warn("Detalle del personaje",id,error); }
  }
  return pivote;
}
// Las poses se calculan con el personaje derecho en el origen, aunque ya esté parado en su lugar.
function enOrigen(p, fn) {
  const padre = p.parent, pos = p.position.clone(), giro = p.quaternion.clone(), esc = p.scale.clone();
  p.removeFromParent(); p.position.set(0, 0, 0); p.quaternion.identity(); p.updateMatrixWorld(true);
  try { return fn(); }
  finally { p.position.copy(pos); p.quaternion.copy(giro); p.scale.copy(esc); padre?.add(p); p.updateMatrixWorld(true); }
}
const AL_VESTIR = []; // retoques que se le hacen a cada familiar cuando llega
// monstruos del usuario: se cargan una vez y despues se copian
const MOLDES = {};
// tinte: aclara a los muy oscuros, que con la luz del juego quedaban negros
async function molde(file, alto, th, giro = 0, tinte = null) {
  const g = (await loader.loadAsync(texturaGLB(file))).scene, caja = new THREE.Box3().setFromObject(g), e = alto / (caja.max.y - caja.min.y), p = new THREE.Group();
  const borde = outlineMat(th / e), mallas = []; g.traverse((o) => o.isMesh && mallas.push(o));
  for (const o of mallas) { o.material = new THREE.MeshToonMaterial({ map: o.material.map, gradientMap: gradSuave }); if (tinte) o.material.color.setRGB(...tinte); o.castShadow = true; o.userData.cuerpo = true; o.add(new THREE.Mesh(o.geometry, borde)); }
  g.scale.setScalar(e); g.position.y = -caja.min.y * e; g.rotation.y = giro; p.add(g); return p;
}
const DE_MOLDES = Object.fromEntries([["borron", 0.95, 0.02], ["borron_grande", 1.0, 0.02], ["borron_ladron", 1.2, 0.02, -1.1], ["nube", 15, 0.2], ["golem", 3.2, 0.03],
  ["borron_tinta", 0.95, 0.02, 0, [1.7, 2.1, 2.8]], ["borron_saltarin", 1.15, 0.02], ["borron_coraza", 1.05, 0.02, 0, [1.7, 1.65, 1.9]], ["borron_gigante", 1.3, 0.013, 0, [1.45, 1.4, 1.6]], ["garabato", 2.1, 0.022, 0, [1.3, 1.25, 1.35]], ["trompo", 3.0, 0.03], ["chispa", 2.3, 0.035], ["michi", 0.66, 0.008], ["puesto", 2.6, 0.02, -0.515]]
  .map(([k, ...datos]) => [k, datos]));
const cargarMolde = async (k) => (MOLDES[k] ??= await molde(k + "_j", ...DE_MOLDES[k]));
// Copia de un monstruo. Si el molde todavía no llegó, devuelve un grupo vacío que se completa solo.
const R_MOLDE = { nube: 400, golem: 999, puesto: 130, michi: 120, garabato: 170, borron_gigante: 170, trompo: 110 };
const SI_MOLDE = { golem: () => P.fin1, garabato: () => P.fin1, borron_gigante: () => P.lapiz };
const COPIAS = {};
function copiaMolde(k, alLlegar) {
  if (MOLDES[k]) { const m = MOLDES[k].clone(true); alLlegar?.(m); return m; }
  const h = new THREE.Group();
  if (!COPIAS[k]) {
    COPIAS[k] = [];
    PORLUGAR.agregar({ nombre: k, r: R_MOLDE[k] || 120, si: SI_MOLDE[k], lugares: () => COPIAS[k].map((c) => lugarDe(c.h)), cargar: async () => {
      await cargarMolde(k);
      for (const c of COPIAS[k].splice(0)) { c.h.add(...MOLDES[k].clone(true).children); c.alLlegar?.(c.h); }
    } });
  }
  COPIAS[k].push({ h, alLlegar });
  return h;
}
const cargaChispa = cargarMolde("chispa"); // Chispa acompaña siempre
const [santino, kira, lola] = await Promise.all([
  personaje("santino_r", 1.17), personaje("kira_tripo", 0.46), personaje("lola_tripo", 0.34),
]);

const etiquetasMundo=[];
function etiqueta(texto, ancho = 256) {
  const c = document.createElement("canvas"); c.width = ancho; c.height = 72;
  const x = c.getContext("2d");
  x.font = "bold 40px Trebuchet MS, Arial"; x.textAlign = "center"; x.textBaseline = "middle";
  const w = Math.min(ancho - 12, x.measureText(texto).width + 44);
  x.fillStyle = "rgba(255,255,255,.92)"; x.beginPath(); x.roundRect(ancho / 2 - w / 2, 8, w, 56, 28); x.fill();
  x.fillStyle = "#3a2c1a"; x.fillText(texto, ancho / 2, 38);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false }));
  s.scale.set(1.1 * ancho / 256, 0.31, 1);
  etiquetasMundo.push(s);
  return s;
}
// cartelito redondo con un dibujo (para marcar lugares)
function icono(emoji, tam = 0.9) {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const x = c.getContext("2d");
  x.fillStyle = "#fff"; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill();
  x.lineWidth = 8; x.strokeStyle = "#3a2c1a"; x.stroke();
  x.font = "70px serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(emoji, 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false }));
  s.scale.set(tam, tam, 1);
  return s;
}

// ---------- animaciones de Santino ----------
const mixer = new THREE.AnimationMixer(santino.userData.modelo);
const acciones = {};
let propias; // clips hechos para este modelo: "quieto" siempre; caminar, correr y espada solo si faltan los de KayKit
{
  const cadera0 = santino.getObjectByName("Hip");
  const reposo = cadera0.position.clone();
  santino.updateWorldMatrix(true, true);
  const arriba = new THREE.Vector3(0, 1, 0).applyQuaternion(cadera0.parent.getWorldQuaternion(new THREE.Quaternion()).invert()).normalize();
  propias = async (...nombres) => { for (const nombre of nombres) {
    let clip;
    try { clip = (await loader.loadAsync(`${MODELOS}santino_${nombre}.glb`)).animations[0]; } catch (e) { continue; }
    if (!clip) continue;
    // la animacion solo mueve el cuerpo: el avance lo hace el juego
    clip.tracks = clip.tracks.filter((tr) => !tr.name.endsWith(".scale") && santino.getObjectByName(tr.name.split(".")[0])); // el modelo nuevo no tiene huesos en los dedos
    const cadera = clip.tracks.find((tr) => tr.name === "Hip.position");
    if (cadera) {
      const v = cadera.values, k = cadera.times, n = k.length, dur = k[n - 1] - k[0];
      for (let eje = 0; eje < 3; eje++) {
        const avance = v[(n - 1) * 3 + eje] - v[eje];
        for (let i = 0; i < n; i++) v[i * 3 + eje] -= avance * (k[i] - k[0]) / dur;
      }
      const medio = new THREE.Vector3();
      for (let i = 0; i < n; i++) medio.add(new THREE.Vector3(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]));
      const corr = medio.divideScalar(n).sub(reposo);
      corr.addScaledVector(arriba, -corr.dot(arriba));
      for (let i = 0; i < n; i++) { v[i * 3] -= corr.x; v[i * 3 + 1] -= corr.y; v[i * 3 + 2] -= corr.z; }
    }
    if (nombre === "quieto") reposoNatural(santino,clip,"santino");
    acciones[nombre] = mixer.clipAction(clip);
  } if (acciones.espada) { acciones.espada.setLoop(THREE.LoopOnce, 1); acciones.espada.clampWhenFinished = true; } };
  await propias("quieto");
}
// animaciones de KayKit pasadas al esqueleto de Santino (golpes, salto, esquive, festejo...)
const KAYKIT = [
  ["caminar", "MovementBasic", "Walking_A", 0], ["correr", "MovementBasic", "Running_B", 0],
  ["golpe1", "CombatMelee", "Melee_1H_Attack_Slice_Diagonal", 1], ["golpe2", "CombatMelee", "Melee_1H_Attack_Slice_Horizontal", 1],
  ["golpe3", "CombatMelee", "Melee_1H_Attack_Jump_Chop", 1], ["giro", "CombatMelee", "Melee_2H_Attack_Spin", 1],
  ["cargar", "CombatMelee", "Melee_Blocking", 0], ["rodar", "MovementAdvanced", "Dodge_Forward", 1],
  ["saltar", "MovementBasic", "Jump_Idle", 0], ["dolor", "General", "Hit_A", 1],
  ["festejo", "Simulation", "Cheering", 1], ["saludo", "Simulation", "Waving", 1],
  ["salita", "Simulation", "Sit_Chair_Idle", 0],
  ["acostado", "Simulation", "Lie_Idle", 0, 1], ["levantarse", "Simulation", "Lie_StandUp", 1, 1],
  // de la Universal Animation Library (Quaternius)
  ["charla", "UAL", "Idle_Talking_Loop", 0], ["empujar", "UAL", "Push_Loop", 0], ["abrir", "UAL", "Chest_Open", 1], ["baile", "UAL", "Dance_Loop", 0],
];
try {
  const paquetes = {};
  await Promise.all([...new Set(KAYKIT.map((k) => k[1]))].map(async (p) => (paquetes[p] = await fuenteKay(loader, p))));
  santino.updateMatrixWorld(true);
  for (const [nombre, paq, clip, unaVez, mover] of KAYKIT) {
    const c = reanimar(santino.userData.modelo, paquetes[paq], clip, nombre, { mover: !!mover });
    if (!c) continue;
    if(nombre==="salita")c.tracks=c.tracks.filter(t=>t.name.endsWith(".quaternion"));
    const a = acciones[nombre] = mixer.clipAction(c);
    if (unaVez) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
  }
  window.__paquetesKay = paquetes;
} catch (e) { console.warn("sin animaciones de KayKit", e); await propias("caminar", "correr", "espada"); }
let animActual = null;
// Cada transición parte de los pesos visibles, incluso al frenar en mitad
// del cambio de paso. Así nunca reaparece de golpe un clip que ya se iba.
const mezclaSanti = { capas: [], tiempo: 0, duracion: 0 };
function mezclarPosturas(dt) {
  const m=mezclaSanti;
  if(!m.capas.length)return;
  m.tiempo+=dt;
  const u=THREE.MathUtils.smoothstep(m.tiempo,0,m.duracion);
  for(const {accion,desde,hasta} of m.capas){
    accion.setEffectiveWeight(desde+(hasta-desde)*u);
    // Mantener ambos pies sincronizados mientras cambia la velocidad.
    if(m.paso && !hasta && (accion===acciones.caminar||accion===acciones.correr)){
      const meta=acciones[animActual];
      accion.timeScale=meta.timeScale*accion.getClip().duration/meta.getClip().duration;
    }
    if(u===1 && !hasta)accion.stop();
  }
  if(u===1)m.capas.length=0;
}
// de nuevo = true vuelve a empezar la animacion aunque ya este puesta (combo, otro golpe)
function animar(nombre, deNuevo = false, fundido = 0.16) {
  if (!acciones[nombre]) nombre = acciones.caminar ? "caminar" : animActual;
  if (!nombre || (nombre === animActual && !deNuevo)) return;
  const nueva = acciones[nombre];
  if (nombre === animActual) { nueva.reset().play(); return; }
  const paso = n => n==="caminar" || n==="correr";
  const anterior = acciones[animActual];
  // Cada clip es una zancada (un apoyo de cada pie). El pie izquierdo apoya
  // en 0.12 de la caminata y en 0.22 de la carrera.
  const enlazar=anterior&&paso(animActual)&&paso(nombre);
  const fase=enlazar ? (anterior.time/anterior.getClip().duration+(nombre==="correr"?.1:.9))%1 : 0;
  const m=mezclaSanti;
  m.tiempo=0;m.duracion=Math.max(.001,fundido);m.capas.length=0;m.paso=enlazar;
  const inicio=nueva.isScheduled()?nueva.getEffectiveWeight():0;
  for(const accion of Object.values(acciones)){
    if(accion!==nueva && accion.isScheduled())
      m.capas.push({accion,desde:accion.getEffectiveWeight(),hasta:0});
  }
  nueva.reset().setEffectiveWeight(anterior?inicio:1).play();
  if(enlazar)nueva.time=fase*nueva.getClip().duration;
  if(anterior)m.capas.push({accion:nueva,desde:inicio,hasta:1});
  animActual = nombre;
}
// acomoda una animacion de una sola vez para que dure "seg" segundos
function aTiempo(nombre, seg) { const a = acciones[nombre]; if (a) a.timeScale = a.getClip().duration / seg; }
let gesto = null, gestoT = 0; // festejo o saludo que Santino hace parado
// el paso va al ritmo de lo que avanza de verdad, asi los pies no patinan.
// PASO_NATURAL: metros por segundo que avanza cada clip a velocidad 1, con el paso alargado de HUESOS (medido en el navegador).
// Camina a paso normal y corre cuando se aprieta correr (con un margen para que no salte de uno al otro).
const PASO_NATURAL = { caminar: 1.09, correr: 3.5 };
let trota = false;
function andar(vel, dt) {
  trota = J.corre || (trota ? vel > 3.6 : vel > 4.2);
  const nombre = trota ? "correr" : "caminar";
  const arranca = animActual!=="caminar" && animActual!=="correr";
  animar(nombre, false, arranca ? .12 : .18);
  const a = acciones[nombre];
  if (a) {
    const ritmo = Math.min(trota ? 3.65 : 3.2, Math.max(.65, vel / PASO_NATURAL[nombre]));
    const cambio=arranca||(mezclaSanti.paso&&mezclaSanti.tiempo===0);
    a.timeScale += (ritmo-a.timeScale)*(cambio?1:1-Math.exp(-16*dt));
  }
}
function gesticular(nombre, seg = 1.4) { if (acciones[nombre]) { gesto = nombre; gestoT = seg; aTiempo(nombre, seg); animar(nombre, true, 0.2); } }

// se agacha y mete las manos en el cofre; la tapa se levanta un ratito despues de que empieza
async function manosAlCofre(x, z) { J.rumbo = Math.atan2(x - J.x, z - J.z); if (acciones.abrir) { gesticular("abrir", 1.15); await esperar(380); } }

// ---------- familia y seño ----------
// Usan la misma animacion de "quieto" que Santino (solo los giros de los huesos).
// La familia no esta a la vista: cada uno aparece cuando Santino resuelve su desafio.
const NPC = {};
const mixers = [];
const clipNPC = acciones.quieto
  ? new THREE.AnimationClip("quietoNPC", -1, acciones.quieto.getClip().tracks.filter((tr) => tr.name.endsWith(".quaternion")))
  : null;
const FIJOS = [
  ["papa", "Papá", 1.76, 6, -24, "espada"], ["mama", "Mamá", 1.62, -19.4, -35.4, "mochila"], ["abuelo", "Abuelo", 1.70, 39, -79, "mapa"],
  ["abuela", "Abuela", 1.56, -35.2, -76.2, "capa"], ["tio", "Tío", 1.78, 8, -116], ["seno", "Seño", 1.64, 3, 4],
];
FIJOS[4].push("reloj");
// lo que hace cada uno mientras Santino esta lejos: papa arregla algo y la abuela junta cosas de la huerta
const OCUPADOS = { papa: "Fixing_Kneeling", abuela: "Farm_Harvest" };
// pasa a un personaje de la familia de una animacion a otra
// El clip de charla original separa las piernas y levanta ambos puños.
// Partir de los apoyos de cada modelo y gesticular con el brazo libre.
function adaptarCharla(clip,quieto,ocupadas=""){
  if(!clip||!quieto)return;
  const base=new Map(quieto.tracks.map(t=>[t.name,t]));
  const reposo=new THREE.Quaternion(),rot=new THREE.Quaternion();
  clip.tracks=clip.tracks.filter(t=>t.name.endsWith(".quaternion"));
  for(const tr of clip.tracks){
    const ref=base.get(tr.name);
    if(!ref)continue;
    const hueso=tr.name.split(".")[0];
    const brazo=/^([LR])_(Upperarm|Forearm|Hand)$/.exec(hueso);
    let peso=0;
    if(brazo&&!ocupadas.includes(brazo[1])){
      const principal=brazo[1]==="R"||ocupadas.includes("R");
      peso=(principal ? .78 : .38)*(brazo[2]==="Upperarm" ? .75 : 1);
    }else if(hueso==="Head")peso=.58;
    else if(hueso.startsWith("Spine")||hueso==="NeckTwist01")peso=.34;
    reposo.fromArray(ref.values);
    for(let i=0;i<tr.values.length;i+=4)
      rot.fromArray(tr.values,i).slerp(reposo,1-peso).normalize().toArray(tr.values,i);
  }
}
function ponerNPC(p, nombre) {
  const acc = p.userData.acc; if (!acc) return; if (!acc[nombre]) nombre = "quieto";
  const antes = p.userData.accAhora || "quieto"; if (antes === nombre) return;
  acc[nombre].reset().setEffectiveWeight(1).fadeIn(0.35).play(); acc[antes].fadeOut(0.35); p.userData.accAhora = nombre;
}
function vestirNPC(n) {
  const { p, file } = n;
  // el saludo de KayKit se calcula con el personaje todavia derecho en el origen
  let ola = null; const suyas = {};
  if (window.__paquetesKay?.UAL && p.getObjectByName("Hip")) {
    p.updateMatrixWorld(true);
    for (const [k, clip] of [["charla", "Idle_Talking_Loop"], ["ocupado", OCUPADOS[file]], ["brazos", file === "tio" && "Idle_FoldArms_Loop"]]) if (clip) suyas[k] = reanimar(p.userData.modelo, window.__paquetesKay.UAL, clip, k);
  }
  if (window.__paquetesKay && p.getObjectByName("Hip")) { p.updateMatrixWorld(true); ola = reanimar(p.userData.modelo, window.__paquetesKay.Simulation, "Waving", "saludo"); }
  if (clipNPC && p.getObjectByName("Hip")) {
    const m = new THREE.AnimationMixer(p.userData.modelo);
    const a = m.clipAction(reposoNatural(p.userData.modelo,clipNPC.clone(),file)); a.time = Math.random() * 2; a.timeScale = 0.8 + Math.random() * 0.3; a.play();
    adaptarCharla(suyas.charla,a.getClip(),file==="abuela"||file==="tio"?"L":"");
    mixers.push(m);
    p.userData.acc = { quieto: a }; for (const k in suyas) if (suyas[k]) p.userData.acc[k] = m.clipAction(suyas[k]);
    if (ola) { p.userData.ola = m.clipAction(adaptarSaludo(file,ola,a.getClip())); p.userData.ola.setLoop(THREE.LoopOnce, 1); p.userData.ola.clampWhenFinished = true; }
  }
  n.ola = p.userData.ola || null;
}
for (const [file, nombre, altura, x, z, clave] of FIJOS) {
  const p = new THREE.Group(); p.rotation.order = "YXZ"; scene.add(p);
  p.position.set(x, suelo(x, z), z);
  p.rotation.y = Math.atan2(pathX(z) - x, 3);
  const cartelito = etiqueta(nombre); cartelito.position.y = altura + 0.3;
  if (clave) p.visible = !!P[clave] || file === "papa";
  const n = NPC[file] = { p, nombre, x, z, altura, file, cartelito, clave, ola: null };
  // Los que todavía no aparecieron llegan cuando Santino se acerca a su desafío.
  PORLUGAR.agregar({ nombre: file, sala: file === "seno", lugares: () => file === "seno" ? [[J.x, J.z]] : [lugarDe(p)],
    si: file === "seno" ? PORLUGAR.usaSala : null, r: () => P.llaveGrande || P.torre ? 999 : P[clave] || file === "papa" ? 140 : 60,
    cargar: async () => {
      await personaje(file + "_r", altura, p);
      enOrigen(p, () => vestirNPC(n)); p.add(cartelito);
      for (const fn of AL_VESTIR) fn(p);
    } });
}

// ---------- chicos, Tobias y kiosquero: modelos con huesos (los arma herramientas/armar_personajes.py) ----------
// quien usa que modelo. Los que repiten modelo cambian el color del pelo y de la remera, con la mascara de cada uno.
const MODELO_DE = {
  Martina: "martina", Alena: "alena", Ramiro: "ramiro", Neytan: "neytan", Lennon: "lennon", "Tobías": "tobias", Kiosquero: "kiosquero",
  Valen: ["chico_guardapolvo", 0x2b1d14], Cami: ["chica_guardapolvo"], Tomi: ["chico_guardapolvo", 0xb07a3c], "Mía": ["chica_anteojos", 0x2a1a12], Juana: ["chica_guardapolvo", 0xa4521f],
  Benja: ["chico_rubio", 0x5a3a20, 0x58b85c], Lauti: ["chico_gorra", 0x2a1c14, 0xf08a3c], Nico: ["chico_anteojos", 0xc98a3a, 0x4aa8ef], Lucas: ["chico_gorra"], "Tomás": ["chico_buzo", 0x2a1c14, 0xf4c430],
  Gonza: ["chico_anteojos", 0xd9602a], Bauti: ["chico_rubio"], Joaco: ["chico_buzo", 0x9a6a3a, 0x4a9fe0], Fran: ["chico_buzo"],
  Juli: ["chica_algodon", 0x8a4a20, 0xff7fb0], Sofi: ["chica_pochoclo", 0xdcae55, 0x4a9fe0], Emma: ["chica_algodon", 0x33221a, 0xb06fd8], Pili: ["chica_pochoclo", 0x5a3320, 0xf4c430], Mili: ["chica_algodon", 0x6b3a1e, 0x58c8b8],
  Caro: ["chica_pochoclo", 0x2a1a12, 0xff9a3a], Abril: ["chica_algodon", 0xdcae55, 0xb06fd8], Vicky: ["chica_pochoclo"], Uma: ["chica_algodon"], "Lucía": ["chica_algodon", 0xdcae55, 0x4a9fe0],
};
// la carita de cada uno para los dialogos (las hace herramientas/retratos.py)
for (const n in MODELO_DE) RETRATOS[n] = "ret_" + n.normalize("NFD").replace(/[^A-Za-z]/g, "").toLowerCase();
// brazos que sostienen algo (auto, pochoclos, algodon de azucar, globo): no se mueven
const MANOS_OCUPADAS = { neytan: "LR", chica_pochoclo: "L", chica_algodon: "R", chico_gorra: "R" };
const ALTO_NENE = 1.13, NENES = [], MOLDES_NENES = {}, ROPAS = {};
const CLIPS_NENE = [["correr", "MovementBasic", "Running_A"], ["saludo", "Simulation", "Waving"], ["festejo", "Simulation", "Cheering"], ["sentado", "Simulation", "Sit_Chair_Idle"], ["charla", "UAL", "Idle_Talking_Loop"]];
// El buzo comparte parte del atlas con los dedos. Usamos la pose de reposo
// para que cada color permanezca en su sitio al animar y al cambiar la ropa.
function separarBuzo(malla, tono = 0xb91b12) {
  const mat = malla.material;
  if (mat.userData.buzoListo) return;
  mat.userData.buzoListo = true;
  mat.customProgramCacheKey = () => "buzo-v1";
  mat.onBeforeCompile = shader => {
    shader.uniforms.telaBuzo = {value:new THREE.Color(tono)};
    shader.vertexShader = "attribute vec2 zonaBuzo; varying vec2 zonaTela;\n" + shader.vertexShader.replace(
      "#include <begin_vertex>", "#include <begin_vertex>\nzonaTela = zonaBuzo;");
    shader.fragmentShader = "uniform vec3 telaBuzo; varying vec2 zonaTela;\n" + shader.fragmentShader.replace(
      "#include <map_fragment>", `#include <map_fragment>
      float costado = smoothstep(0.05,0.085,abs(zonaTela.x)) * (1.0-smoothstep(0.16,0.19,abs(zonaTela.x)));
      float alto = smoothstep(0.22,0.25,zonaTela.y) * (1.0-smoothstep(0.415,0.45,zonaTela.y));
      float mano = smoothstep(0.314,0.321,abs(zonaTela.x)+0.18*(zonaTela.y-0.485));
      diffuseColor.rgb = mix(diffuseColor.rgb, telaBuzo * 0.91, costado*alto);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.89,0.337,0.138), mano * 0.94);
      `);
  };
}
// Mientras se juega, cada animación se prepara en un cuadro distinto para no trabar.
const respiro = () => jugando ? new Promise((r) => setTimeout(r, 20)) : null;
function moldeNene(k) {
  if (MOLDES_NENES[k]) return MOLDES_NENES[k];
  const carga = MOLDES_NENES[k] = (async () => {
    const g = (await loader.loadAsync(texturaGLB(k + "_r"))).scene, caja = new THREE.Box3().setFromObject(g), e = ALTO_NENE / (caja.max.y - caja.min.y), p = new THREE.Group();
    if (k === "chico_rubio") g.traverse(m => {
      if (!m.isMesh) return;
      const xy = [], v = new THREE.Vector3(), h = caja.max.y - caja.min.y;
      for (let i=0; i<m.geometry.attributes.position.count; i++) {
        m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld);
        xy.push(-v.z/h, (v.y-caja.min.y)/h);
      }
      m.geometry.setAttribute("zonaBuzo", new THREE.Float32BufferAttribute(xy,2));
    });
    g.scale.setScalar(e); g.position.y = -caja.min.y * e; g.rotation.y = -Math.PI / 2; p.add(g);
    const borde = outlineMat(0.0075 / e), mallas = []; g.traverse((o) => o.isMesh && mallas.push(o));
    for (const o of mallas) {
      o.material = new THREE.MeshToonMaterial({ map: o.material.map, gradientMap: gradSuave }); o.castShadow = true; o.userData.cuerpo = true;
      const b = o.clone(false); b.material = borde; b.castShadow = false; b.userData = { borde: true }; o.parent.add(b);
    }
    const clips = {}, paq = window.__paquetesKay; p.updateMatrixWorld(true);
    if (clipNPC) clips.quieto = clipNPC;
    if (paq) for (const [n, pq, c] of CLIPS_NENE) { await respiro(); const q = paq[pq] && reanimar(g, paq[pq], c, n); if (q) { if (n === "sentado") q.tracks = q.tracks.filter((t) => t.name.endsWith(".quaternion")); clips[n] = q; } }
    if (Object.values(MODELO_DE).includes(k)) {
      if (clipNPC) clips.quieto = reposoNatural(g,clipNPC.clone(),k);
      if (clips.saludo) clips.saludo = k === "neytan" ? clips.quieto?.clone() : adaptarSaludo(k,clips.saludo,clips.quieto);
    }
    adaptarCharla(clips.charla,clips.quieto,MANOS_OCUPADAS[k]);
    return { g, clips, escala: e, centro: new THREE.Vector3(0, (caja.min.y + caja.max.y) / 2, 0), radio: caja.max.y - caja.min.y };
  })();
  carga.catch(() => { delete MOLDES_NENES[k]; }); // si se cortó la señal, se puede volver a pedir
  return carga;
}
// copia la textura del modelo con otro color de pelo y de remera, respetando las sombras pintadas
function ropa(k, mapa, pelo, remera) {
  const id = [k, pelo, remera].join(); if (ROPAS[id]) return ROPAS[id];
  return (ROPAS[id] = (async () => {
    const N = 512, lienzo = () => { const c = document.createElement("canvas"); c.width = c.height = N; return c.getContext("2d", { willReadFrequently: true }); };
    const mas = await new THREE.ImageLoader().loadAsync(MODELOS + k + "_mascara.png"), x = lienzo(), y = lienzo(); x.drawImage(mapa.image, 0, 0, N, N); y.drawImage(mas, 0, 0, N, N);
    const D = x.getImageData(0, 0, N, N), d = D.data, m = y.getImageData(0, 0, N, N).data;
    [pelo, remera].forEach((col, c) => {
      if (col == null) return;
      const luz = (i) => d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11, q = [(col >> 16) & 255, (col >> 8) & 255, col & 255];
      let s = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (m[i + c] > 128) { s += luz(i); n++; }
      const media = s / Math.max(1, n);
      for (let i = 0; i < d.length; i += 4) { const a = m[i + c] / 255; if (a < 0.1) continue; const f = Math.min(1.5, Math.max(0.6, luz(i) / media)); for (let j = 0; j < 3; j++) d[i + j] += (Math.min(255, q[j] * f) - d[i + j]) * a; }
    });
    x.putImageData(D, 0, 0);
    const t = new THREE.CanvasTexture(x.canvas); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.wrapS = mapa.wrapS; t.wrapT = mapa.wrapT; t.anisotropy = mapa.anisotropy;
    y.canvas.width = 0; if (CELU) firmar(t, false);
    return new THREE.MeshToonMaterial({ map: t, gradientMap: gradSuave });
  })());
}
// El resto del juego mueve a los chicos girando estas articulaciones de mentira (cabeza, brazos, piernas);
// animarNene (en 28) las pasa a los huesos del modelo, encima de la animacion que toque.
function nene(o) {
  const g = new THREE.Group(), cuerpo = new THREE.Group(), art = () => new THREE.Object3D(); g.add(cuerpo);
  const [modelo, pelo = null, remera = null] = [].concat(MODELO_DE[o.nombre] || (o.nena ? "chica_algodon" : "chico_buzo"));
  g.scale.setScalar((o.altura || 1) / ALTO_NENE);
  const u = g.userData = { cuerpo, cabeza: art(), brazos: [art(), art()], piernas: [art(), art()], codos: [art(), art()], salto: 0, mano: 0, nombre: o.nombre, altura: o.altura || 1, fijos: MANOS_OCUPADAS[modelo] || "", desfase: Math.random() * 3 };
  const vestirNene = async () => {
    const [M, piezas] = await Promise.all([moldeNene(modelo), piezasElenco]), m = clonarConHuesos(M.g); let esq = null; u.bordes = [];
    const mallas = []; m.traverse((q) => q.isMesh && mallas.push(q));
    for (const q of mallas) {
      q.boundingSphere = new THREE.Sphere(M.centro.clone(), M.radio); // fija: asi no se recalcula con los huesos y no se dibuja lo que queda fuera de la pantalla
      if (esq) q.skeleton = esq; else esq = q.skeleton;
      if (q.userData.borde) u.bordes.push(q); else if (pelo != null || remera != null) q.material = await ropa(modelo, q.material.map, pelo, remera);
      if (!q.userData.borde && modelo === "chico_rubio") separarBuzo(q, remera ?? undefined);
    }
    m.traverse((b) => { if (b.isBone) b.userData.q0 = b.quaternion.clone(); });
    cuerpo.add(m); g.userData.modelo = m;
    if (typeof MODELO_DE[o.nombre] === "string") {
      try {
        u.rostro = enOrigen(g, () => vestir(modelo,g,piezas));
        const pesos = mallas.find(q=>!q.userData.borde)?.morphTargetInfluences;
        if (pesos) for(const b of u.bordes) b.morphTargetInfluences = pesos;
      } catch(e) { console.warn("Detalles de",o.nombre,e); }
    }
    u.mix = new THREE.AnimationMixer(m); u.acc = {}; for (const n in M.clips) u.acc[n] = u.mix.clipAction(M.clips[n]);
    if (u.acc.quieto) { u.acc.quieto.time = u.desfase; u.acc.quieto.timeScale = 0.85 + Math.random() * 0.3; u.acc.quieto.play(); u.accAhora = "quieto"; }
  };
  NENES.push(g); scene.add(g);
  u.listo = PORLUGAR.agregar({ nombre: o.nombre, sala: o.sala, lugares: () => o.sala ? [[J.x, J.z]] : [lugarDe(g)], si: o.sala ? PORLUGAR.usaSala : null, r: () => DIST.nenes + 30, cargar: vestirNene });
  return g;
}
const sentar = (n) => n.userData.piernas.forEach((p) => (p.rotation.x = -Math.PI / 2));
const AMIGOS = {
  Martina: nene({ sala: true, nombre: "Martina", piel: 0xf6cfae, pelo: 0x5a3320, remera: 0xff7fb0, pantalon: 0x7b5cc9, peinado: "colitas", nena: true, altura: 0.96 }),
  Alena: nene({ sala: true, nombre: "Alena", piel: 0xfad9bd, pelo: 0xe0b45a, remera: 0x8fd66a, pantalon: 0x3f7fd9, peinado: "largo", nena: true, ojos: 0x3f7fb0, altura: 0.95 }),
  Ramiro: nene({ sala: true, nombre: "Ramiro", piel: 0xe9b98f, pelo: 0x2e2018, remera: 0x4aa8ef, pantalon: 0x2d3a66, peinado: "corto", altura: 1.0 }),
  Neytan: nene({ sala: true, nombre: "Neytan", piel: 0xc98f62, pelo: 0x1e1612, remera: 0xf4c430, pantalon: 0x3a7a3f, peinado: "rulos", altura: 0.98 }),
  Lennon: nene({ sala: true, nombre: "Lennon", piel: 0xf3c9a5, pelo: 0x7a4a26, remera: 0xef5a4a, pantalon: 0x444a58, peinado: "gorra", gorra: 0x3f7fd9, altura: 0.97 }),
};



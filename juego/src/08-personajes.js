// ---------- personajes ----------
const MODELOS = "../vista-previa/modelos/";
const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
// celulares con poca memoria (iPhone 11 y anteriores, o ?liviano=1): texturas a 1024 en vez de 2048
// (las copias _m las arma herramientas/achicar_texturas.py) y calidad baja de arranque
const LIVIANO = /[?&]liviano=1/.test(location.search) || (navigator.deviceMemory !== undefined && navigator.deviceMemory <= 4) ||
  ((/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) && devicePixelRatio < 3);
const CON_LIVIANO = new Set(["santino_rig", "mama_rig", "papa_rig", "abuela_rig", "abuelo_rig", "tio_rig", "seno_rig", "kira_tripo", "lola_tripo", "bosque_a_j", "bosque_b_j"]);
const archivo = (file) => MODELOS + file + (LIVIANO && CON_LIVIANO.has(file) ? "_m" : "") + ".glb";
// en modo liviano toda textura de modelo se achica a 512 al cargarla (KayKit, personajes, monstruos):
// el iPhone 11 pinta de negro lo que ya no le entra en la memoria de video
function achicarTex(t, max = 512) {
  const im = t && t.image;
  if (!im || t.userData.achicada || !im.width || Math.max(im.width, im.height) <= max) return;
  const k = max / Math.max(im.width, im.height), c = document.createElement("canvas");
  c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
  c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
  if (im.close) im.close();
  t.image = c; t.userData.achicada = true; t.needsUpdate = true;
}
if (LIVIANO) {
  const cargarGLTF = loader.loadAsync.bind(loader);
  loader.loadAsync = async (url, ...r) => {
    const g = await cargarGLTF(url, ...r);
    g.scene.traverse((o) => { if (o.material) for (const m of [].concat(o.material)) for (const k of ["map", "emissiveMap"]) if (m[k]) achicarTex(m[k]); });
    return g;
  };
}
const gradSuave = new THREE.DataTexture(new Uint8Array([150, 215, 255]), 3, 1, THREE.RedFormat);
gradSuave.minFilter = gradSuave.magFilter = THREE.NearestFilter; gradSuave.needsUpdate = true;

// Devuelve un pivote: el pivote gira y se mueve, el modelo adentro queda mirando hacia +Z
async function personaje(file, altura) {
  const g = (await loader.loadAsync(archivo(file))).scene;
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
  const pivote = new THREE.Group();
  pivote.rotation.order = "YXZ";
  pivote.add(g); pivote.userData.modelo = g;
  scene.add(pivote);
  return pivote;
}
// monstruos del usuario: se cargan una vez y despues se copian
const MOLDES = {};
async function molde(file, alto, th, giro = 0) {
  const g = (await loader.loadAsync(MODELOS + file + ".glb")).scene, caja = new THREE.Box3().setFromObject(g), e = alto / (caja.max.y - caja.min.y), p = new THREE.Group();
  const borde = outlineMat(th / e), mallas = []; g.traverse((o) => o.isMesh && mallas.push(o));
  for (const o of mallas) { o.material = new THREE.MeshToonMaterial({ map: o.material.map, gradientMap: gradSuave }); o.castShadow = true; o.userData.cuerpo = true; o.add(new THREE.Mesh(o.geometry, borde)); }
  g.scale.setScalar(e); g.position.y = -caja.min.y * e; g.rotation.y = giro; p.add(g); return p;
}
const cargaMoldes = Promise.all([["borron", 0.95, 0.02], ["borron_grande", 1.0, 0.02], ["borron_ladron", 1.2, 0.02, -1.1], ["nube", 15, 0.2], ["golem", 3.2, 0.03]]
  .map(async ([k, alto, th, giro]) => (MOLDES[k] = await molde(k + "_j", alto, th, giro))));
const [santino, kira, lola] = await Promise.all([
  personaje("santino_rig", 1.17), personaje("kira_tripo", 0.46), personaje("lola_tripo", 0.34),
]);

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
{
  const cadera0 = santino.getObjectByName("Hip");
  const reposo = cadera0.position.clone();
  santino.updateWorldMatrix(true, true);
  const arriba = new THREE.Vector3(0, 1, 0).applyQuaternion(cadera0.parent.getWorldQuaternion(new THREE.Quaternion()).invert()).normalize();
  for (const nombre of ["quieto", "caminar", "correr", "espada"]) {
    let clip;
    try { clip = (await loader.loadAsync(`${MODELOS}santino_${nombre}.glb`)).animations[0]; } catch (e) { continue; }
    if (!clip) continue;
    // la animacion solo mueve el cuerpo: el avance lo hace el juego
    clip.tracks = clip.tracks.filter((tr) => !tr.name.endsWith(".scale"));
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
    acciones[nombre] = mixer.clipAction(clip);
  }
  if (acciones.espada) { acciones.espada.setLoop(THREE.LoopOnce, 1); acciones.espada.clampWhenFinished = true; }
}
// animaciones de KayKit pasadas al esqueleto de Santino (golpes, salto, esquive, festejo...)
const KAYKIT = [
  ["golpe1", "CombatMelee", "Melee_1H_Attack_Slice_Diagonal", 1], ["golpe2", "CombatMelee", "Melee_1H_Attack_Slice_Horizontal", 1],
  ["golpe3", "CombatMelee", "Melee_1H_Attack_Jump_Chop", 1], ["giro", "CombatMelee", "Melee_2H_Attack_Spin", 1],
  ["cargar", "CombatMelee", "Melee_Blocking", 0], ["rodar", "MovementAdvanced", "Dodge_Forward", 1],
  ["saltar", "MovementBasic", "Jump_Idle", 0], ["subir", "MovementBasic", "Jump_Start", 1], ["dolor", "General", "Hit_A", 1],
  ["festejo", "Simulation", "Cheering", 1], ["saludo", "Simulation", "Waving", 1], ["agarrar", "General", "PickUp", 1],
  ["acostado", "Simulation", "Lie_Idle", 0, 1], ["levantarse", "Simulation", "Lie_StandUp", 1, 1],
];
try {
  const paquetes = {};
  await Promise.all([...new Set(KAYKIT.map((k) => k[1]))].map(async (p) => (paquetes[p] = await fuenteKay(loader, p))));
  santino.updateMatrixWorld(true);
  for (const [nombre, paq, clip, unaVez, mover] of KAYKIT) {
    const c = reanimar(santino.userData.modelo, paquetes[paq], clip, nombre, { mover: !!mover });
    if (!c) continue;
    const a = acciones[nombre] = mixer.clipAction(c);
    if (unaVez) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
  }
  window.__paquetesKay = paquetes;
} catch (e) { console.warn("sin animaciones de KayKit", e); }
let animActual = null;
// de nuevo = true vuelve a empezar la animacion aunque ya este puesta (combo, otro golpe)
function animar(nombre, deNuevo = false, fundido = 0.16) {
  if (!acciones[nombre]) nombre = acciones.caminar ? "caminar" : animActual;
  if (!nombre || (nombre === animActual && !deNuevo)) return;
  const nueva = acciones[nombre];
  if (nombre === animActual) { nueva.reset().play(); return; }
  nueva.reset().fadeIn(fundido).play();
  if (animActual) acciones[animActual].fadeOut(fundido);
  animActual = nombre;
}
// acomoda una animacion de una sola vez para que dure "seg" segundos
function aTiempo(nombre, seg) { const a = acciones[nombre]; if (a) a.timeScale = a.getClip().duration / seg; }
let gesto = null, gestoT = 0; // festejo o saludo que Santino hace parado
// el paso va al ritmo de lo que avanza de verdad, asi los pies no patinan.
// PASO_NATURAL: metros por segundo que avanza cada clip a velocidad 1, con el paso alargado de HUESOS (medido en el navegador).
// Hasta ~2 m/s camina; mas rapido trota (con un margen para que no salte de uno al otro con la palanca a medias).
const PASO_NATURAL = { caminar: 0.3, correr: 1.75 };
let trota = false;
function andar(vel) {
  trota = J.corre || (trota ? vel > 1.85 : vel > 2.15);
  const nombre = trota ? "correr" : "caminar";
  animar(nombre);
  const a = acciones[nombre];
  if (a) a.timeScale = Math.min(trota ? 4 : 3.2, Math.max(0.6, vel / PASO_NATURAL[nombre]));
}
function gesticular(nombre, seg = 1.4) { if (acciones[nombre]) { gesto = nombre; gestoT = seg; aTiempo(nombre, seg); animar(nombre, true, 0.2); } }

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
await Promise.all(FIJOS.map(async ([file, nombre, altura, x, z, clave]) => {
  let p;
  try { p = await personaje(file + "_rig", altura); }
  catch (e) { try { p = await personaje(file, altura); } catch (e2) { return; } }
  // el saludo de KayKit se calcula con el personaje todavia derecho en el origen
  let ola = null;
  if (window.__paquetesKay && p.getObjectByName("Hip")) { p.updateMatrixWorld(true); ola = reanimar(p.userData.modelo, window.__paquetesKay.Simulation, "Waving", "saludo"); }
  p.position.set(x, suelo(x, z), z);
  p.rotation.y = Math.atan2(pathX(z) - x, 3);
  const cartelito = etiqueta(nombre); cartelito.position.y = altura + 0.3; p.add(cartelito);
  if (clipNPC && p.getObjectByName("Hip")) {
    const m = new THREE.AnimationMixer(p.userData.modelo);
    const a = m.clipAction(clipNPC); a.time = Math.random() * 2; a.timeScale = 0.8 + Math.random() * 0.3; a.play();
    mixers.push(m);
    if (ola) { p.userData.ola = m.clipAction(ola); p.userData.ola.setLoop(THREE.LoopOnce, 1); p.userData.ola.clampWhenFinished = true; }
  }
  if (clave) p.visible = !!P[clave] || file === "papa";
  NPC[file] = { p, nombre, x, z, altura, file, cartelito, clave, ola: p.userData.ola || null };
}));

// ---------- chicos hechos por codigo (compañeros y kiosquero) ----------
// tela cuadrille del pintorcito, del color de cada chico
const telas = new Map();
function cuadrille(color) {
  if (telas.has(color)) return telas.get(color);
  const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), hex = "#" + new THREE.Color(color).getHexString();
  x.fillStyle = "#ffffff"; x.fillRect(0, 0, 64, 64);
  x.fillStyle = hex; x.globalAlpha = 0.55; x.fillRect(0, 0, 32, 64); x.fillRect(0, 0, 64, 32); x.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 3);
  const m = new THREE.MeshToonMaterial({ map: t, gradientMap }); telas.set(color, m); return m;
}
const NENES = [];
function nene(o) {
  const O = outlineMat(0.008);
  const pz = (padre, geo, color, pos, opt = {}) => part(padre, geo, color, pos, { outlineMat: O, ...opt });
  const liso = (padre, geo, color, pos, opt = {}) => part(padre, geo, color, pos, { outline: false, ...opt });
  const g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo);
  const tela = o.delantal ? toon(o.remera) : cuadrille(o.remera), oscuro = new THREE.Color(o.piel).multiplyScalar(0.82).getHex();
  // --- piernas: short, rodilla, media y zapatilla con suela
  const pierna = (sx) => {
    const p = new THREE.Group(); p.position.set(sx, 0.36, 0); cuerpo.add(p);
    pz(p, cap(0.068, 0.07), o.pantalon, [0, -0.06, 0]);
    pz(p, cap(0.048, 0.1), o.piel, [0, -0.19, 0]);
    liso(p, new THREE.CylinderGeometry(0.052, 0.05, 0.06, 20), 0xffffff, [0, -0.26, 0]);
    pz(p, sph(0.075), o.zapas || 0xffffff, [0, -0.315, 0.035], { s: [1, 0.66, 1.5] });
    liso(p, new THREE.CylinderGeometry(0.07, 0.072, 0.025, 22), 0x39404f, [0, -0.352, 0.035], { s: [1, 1, 1.5] });
    liso(p, sph(0.03), o.remera, [0, -0.29, 0.1], { s: [1.2, 0.5, 1] });
    return p;
  };
  // --- brazos: manga, codo que dobla, antebrazo y mano con pulgar
  const codos = [];
  const brazo = (sx) => {
    const b = new THREE.Group(); b.position.set(sx, 0.665, 0); cuerpo.add(b);
    pz(b, cap(0.05, 0.08), tela, [0, -0.06, 0]);
    const codo = new THREE.Group(); codo.position.y = -0.135; b.add(codo); codos.push(codo);
    pz(codo, cap(0.04, 0.08), o.piel, [0, -0.05, 0]);
    pz(codo, sph(0.05), o.piel, [0, -0.135, 0], { s: [0.9, 1.1, 0.75] });
    pz(codo, sph(0.02), o.piel, [sx > 0 ? -0.035 : 0.035, -0.12, 0.03]);
    b.rotation.z = sx > 0 ? 0.22 : -0.22;
    return b;
  };
  const piernas = [pierna(-0.085), pierna(0.085)], brazos = [brazo(-0.205), brazo(0.205)];
  // --- torso: pintorcito acampanado con cuello, botones y bolsillo
  const perfil = [[0.0, 0.335], [0.165, 0.335], [0.178, 0.36], [0.168, 0.44], [0.15, 0.56], [0.14, 0.64], [0.12, 0.7], [0.07, 0.725], [0, 0.73]].map(([r, y]) => new THREE.Vector2(r, y));
  const torso = pz(cuerpo, new THREE.LatheGeometry(perfil, 32), tela, [0, 0, 0], { s: [1, 1, 0.86] });
  liso(cuerpo, new THREE.TorusGeometry(0.075, 0.022, 10, 28), 0xffffff, [0, 0.725, 0.005], { r: [Math.PI / 2, 0, 0], s: [1, 0.9, 1] });
  for (let i = 0; i < 3; i++) liso(cuerpo, sph(0.014), 0xffffff, [0, 0.63 - i * 0.085, 0.127 + i * 0.012]);
  if (!o.delantal) liso(cuerpo, new THREE.BoxGeometry(0.075, 0.07, 0.012), 0xffffff, [0.085, 0.47, 0.135], { r: [0.07, 0.25, 0] });
  else pz(cuerpo, new THREE.BoxGeometry(0.25, 0.33, 0.03), o.delantal, [0, 0.5, 0.15], { r: [0.05, 0, 0] });
  pz(cuerpo, new THREE.CylinderGeometry(0.05, 0.055, 0.07, 16), o.piel, [0, 0.745, 0]);
  // --- cabeza
  const cabeza = new THREE.Group(); cabeza.position.set(0, 0.9, 0); cuerpo.add(cabeza);
  pz(cabeza, sph(0.215), o.piel, [0, 0, 0], { s: [1, 0.96, 0.97] });
  for (const sx of [-1, 1]) { pz(cabeza, sph(0.045), o.piel, [sx * 0.205, -0.015, -0.005], { s: [0.6, 1, 0.85] }); liso(cabeza, sph(0.022), oscuro, [sx * 0.222, -0.015, 0.0], { s: [0.5, 1, 0.8] }); }
  liso(cabeza, sph(0.024), oscuro, [0, -0.04, 0.207], { s: [1, 0.8, 0.7] });
  const ojos = [];
  for (const sx of [-0.082, 0.082]) {
    const ojo = new THREE.Group(); ojo.position.set(sx, 0.008, 0.183); cabeza.add(ojo); ojos.push(ojo);
    liso(ojo, sph(0.046), 0xffffff, [0, 0, 0], { s: [1, 1.18, 0.4] });
    liso(ojo, sph(0.031), o.ojos || 0x4a2e1a, [0, -0.003, 0.014], { s: [1, 1.18, 0.35] });
    liso(ojo, sph(0.018), 0x16100c, [0, -0.003, 0.021], { s: [1, 1.18, 0.35] });
    liso(ojo, sph(0.01), 0xffffff, [0.012, 0.016, 0.027]);
    liso(cabeza, cap(0.008, 0.055), o.pelo, [sx, 0.082, 0.19], { r: [0, 0, Math.PI / 2 + (sx > 0 ? -0.18 : 0.18)] });
    if (o.nena) liso(ojo, cap(0.004, 0.024), 0x16100c, [Math.sign(sx) * 0.04, 0.042, 0.006], { r: [0, 0, -Math.sign(sx) * 0.8] });
    liso(cabeza, sph(0.038), 0xff9d9d, [sx * 1.75, -0.072, 0.158], { s: [1, 0.65, 0.35] });
  }
  liso(cabeza, new THREE.TorusGeometry(0.042, 0.009, 8, 18, Math.PI), 0xa83a32, [0, -0.082, 0.193], { r: [0.25, 0, Math.PI] });
  // --- pelo: casquete, flequillo y peinado propio
  const casco = new THREE.SphereGeometry(0.228, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.56);
  const pelo = pz(cabeza, casco, o.gorra || o.pelo, [0, 0.012, -0.012], { r: [-0.42, 0, 0] });
  pelo.material = toon(o.gorra || o.pelo, { side: THREE.DoubleSide });
  if (o.peinado !== "gorra") for (let i = 0; i < 6; i++) {
    const a = -0.95 + i * 0.38 + (o.peinado === "corto" ? 0.25 : 0);
    pz(cabeza, sph(0.058), o.pelo, [Math.sin(a) * 0.165, 0.15 - Math.abs(a) * 0.03, Math.cos(a) * 0.165], { s: [1.1, 0.62, 0.6], r: [0, a, a * 0.5] });
  }
  if (o.peinado === "corto") for (let i = 0; i < 5; i++) pz(cabeza, sph(0.05), o.pelo, [-0.08 + i * 0.045, 0.215 - Math.abs(i - 2) * 0.012, 0.02 - i * 0.012], { s: [0.8, 0.9, 1.4], r: [0.4, 0, 0.3] });
  if (o.peinado === "colitas") for (const sx of [-1, 1]) {
    pz(cabeza, sph(0.08), o.pelo, [sx * 0.245, 0.04, -0.04]);
    pz(cabeza, cap(0.052, 0.12), o.pelo, [sx * 0.275, -0.085, -0.045], { r: [0, 0, sx * 0.25] });
    pz(cabeza, sph(0.04), o.pelo, [sx * 0.29, -0.2, -0.045], { s: [0.8, 1.2, 0.8] });
    liso(cabeza, new THREE.TorusGeometry(0.045, 0.016, 8, 18), 0xff5fa2, [sx * 0.215, 0.045, -0.035], { r: [0, Math.PI / 2, 0] });
  }
  if (o.peinado === "largo") {
    pz(cabeza, cap(0.175, 0.22), o.pelo, [0, -0.14, -0.1], { s: [1.14, 1, 0.6] });
    for (const sx of [-1, 1]) pz(cabeza, cap(0.045, 0.2), o.pelo, [sx * 0.19, -0.12, 0.05], { r: [0.1, 0, sx * 0.08] });
    liso(cabeza, new THREE.TorusGeometry(0.205, 0.022, 8, 28, Math.PI), 0xffd23a, [0, 0.06, 0.02], { r: [-0.25, 0, 0] });
    liso(cabeza, sph(0.03), 0xff5fa2, [0.15, 0.2, 0.075]);
  }
  if (o.peinado === "rulos") for (let i = 0; i < 18; i++) {
    const a = i / 18 * Math.PI * 2, capa = i % 3, r = [0.19, 0.13, 0.06][capa];
    pz(cabeza, sph(0.068), o.pelo, [Math.cos(a) * r, [0.1, 0.18, 0.225][capa], Math.sin(a) * r - 0.03]);
  }
  if (o.peinado === "gorra") {
    const visera = new THREE.CylinderGeometry(0.15, 0.15, 0.02, 24, 1, false, -Math.PI / 2, Math.PI);
    pz(cabeza, visera, o.gorra, [0, 0.085, 0.16], { r: [0.12, Math.PI / 2, 0], s: [1, 1, 1] });
    liso(cabeza, sph(0.022), 0xffffff, [0, 0.235, -0.07]);
    liso(cabeza, new THREE.CircleGeometry(0.04, 16), 0xffe14a, [0, 0.13, 0.205], { r: [-0.5, 0, 0] });
    pz(cabeza, sph(0.2), o.pelo, [0, -0.05, -0.06], { s: [1.03, 0.7, 0.9] });
  }
  if (o.bigote) for (const sx of [-1, 1]) liso(cabeza, cap(0.02, 0.055), 0x3a2c1a, [sx * 0.04, -0.062, 0.207], { r: [0, 0, Math.PI / 2 + sx * 0.35] });
  g.scale.setScalar((o.altura || 1) / 1.13);
  g.userData = { cuerpo, cabeza, brazos, piernas, codos, ojos, torso, salto: 0, mano: 0, nombre: o.nombre, guino: Math.random() * 3 };
  NENES.push(g);
  scene.add(g);
  return g;
}
const sentar = (n) => n.userData.piernas.forEach((p) => (p.rotation.x = -Math.PI / 2));
const AMIGOS = {
  Martina: nene({ nombre: "Martina", piel: 0xf6cfae, pelo: 0x5a3320, remera: 0xff7fb0, pantalon: 0x7b5cc9, peinado: "colitas", nena: true, altura: 0.96 }),
  Alena: nene({ nombre: "Alena", piel: 0xfad9bd, pelo: 0xe0b45a, remera: 0x8fd66a, pantalon: 0x3f7fd9, peinado: "largo", nena: true, ojos: 0x3f7fb0, altura: 0.95 }),
  Ramiro: nene({ nombre: "Ramiro", piel: 0xe9b98f, pelo: 0x2e2018, remera: 0x4aa8ef, pantalon: 0x2d3a66, peinado: "corto", altura: 1.0 }),
  Neytan: nene({ nombre: "Neytan", piel: 0xc98f62, pelo: 0x1e1612, remera: 0xf4c430, pantalon: 0x3a7a3f, peinado: "rulos", altura: 0.98 }),
  Lennon: nene({ nombre: "Lennon", piel: 0xf3c9a5, pelo: 0x7a4a26, remera: 0xef5a4a, pantalon: 0x444a58, peinado: "gorra", gorra: 0x3f7fd9, altura: 0.97 }),
};


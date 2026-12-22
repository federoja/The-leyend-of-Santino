// ---------- humo de aparicion ----------
const humos = [];
const geoHumo = sph(0.22);
function puf(x, y, z, color = 0xffffff, n = 10, fuerza = 1) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geoHumo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, depthWrite: false }));
    const a = i / n * Math.PI * 2;
    m.position.set(x, y, z); scene.add(m);
    humos.push({ m, vx: Math.cos(a) * 1.6 * fuerza, vy: (0.6 + Math.random() * 1.6) * fuerza, vz: Math.sin(a) * 1.6 * fuerza, vida: 0.7 });
  }
}

// ---------- faros de luz que marcan a donde ir ----------
const matFaro = new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.26, depthWrite: false, fog: false, side: THREE.DoubleSide });
BRILLA.push([matFaro, 1.6]);
function faro(x, z, r = 0.55, h = 16) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 16, 1, true), matFaro);
  m.position.set(x, suelo(x, z) + h / 2, z); m.renderOrder = 2; scene.add(m); return m;
}
const postesGuia=[];
function poste(x, z, emoji) {
  const g = new THREE.Group();
  part(g, new THREE.CylinderGeometry(0.05, 0.06, 1.7, 8), 0x8a5a2b, [0, 0.85, 0], { outline: false });
  const s = icono(emoji, 0.8); s.position.y = 2.05; g.add(s);
  postesGuia.push(g);
  g.position.set(x, suelo(x, z), z); scene.add(g);
  return g;
}

// ---------- estrellas ----------
const estrellas = [];
{
  const sh = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.2 : 0.46; sh[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
  sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 });
  geo.center();
  const mat = toon(0xffd23a, { emissive: 0xffa600, emissiveIntensity: 0.55 });
  const matHalo = new THREE.MeshBasicMaterial({ color: 0xfff3a0, transparent: true, opacity: 0.22, depthWrite: false });
  const geoHalo = sph(0.9); BRILLA.push([mat, 2.4], [matHalo, 1.8]);
  const lugares = [[-5, -8], [6, -16], [-9, -27], [3, -38], [18, -56], [-13, -40], [-20, -26], [4, -62], [12, -84], [-14, -88], [2, -100], [20, -28]];
  for (const [x0, z] of lugares) {
    const x = x0 + pathX(z);
    const m = part(scene, geo, mat, [x, suelo(x, z) + 1.15, z], { outline: false });
    m.receiveShadow = false; m.add(new THREE.Mesh(geoHalo, matHalo));
    estrellas.push({ m, x, z, y: suelo(x, z) + 1.15, tomada: 0 });
  }
}

// ---------- cosas sueltas que se juntan ----------
const sueltos = [];
const geoMoneda = new THREE.CylinderGeometry(0.17, 0.17, 0.05, 20); geoMoneda.rotateX(Math.PI / 2);
const matMoneda = toon(0xffd23a, { emissive: 0xffa600, emissiveIntensity: 0.5 }); BRILLA.push([matMoneda, 2.4]);
const geoCorazon = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, -0.2); s.bezierCurveTo(-0.34, 0.02, -0.2, 0.3, 0, 0.12); s.bezierCurveTo(0.2, 0.3, 0.34, 0.02, 0, -0.2);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 });
  g.center(); return g;
})();
const matCorazonSuelto = toon(0xf0443a, { emissive: 0xa01010, emissiveIntensity: 0.4 });
function mallaSuelto(tipo) {
  const g = new THREE.Group();
  if (tipo === "moneda") part(g, geoMoneda, matMoneda, [0, 0, 0], { outline: false });
  else if (tipo === "corazon") part(g, geoCorazon, matCorazonSuelto, [0, 0, 0], { outline: false });
  else if (tipo === "manzana") { part(g, sph(0.16), 0xe8382f, [0, 0, 0]); part(g, new THREE.CylinderGeometry(0.015, 0.015, 0.1, 6), 0x5a3a1a, [0, 0.17, 0], { outline: false }); }
  else if (tipo === "madera") part(g, new THREE.CylinderGeometry(0.11, 0.11, 0.6, 10), 0xa9713f, [0, 0, 0], { r: [0, 0, Math.PI / 2] });
  else if (tipo === "pedazo") part(g, new THREE.BoxGeometry(0.34, 0.26, 0.02), 0xfff1c9, [0, 0, 0]);
  else if (tipo === "lana") part(g, sph(0.17), 0xff7fb0, [0, 0, 0]);
  g.traverse((o) => (o.castShadow = false));
  return g;
}
function tirar(tipo, x, z, directo = false, alto = 0.5) {
  const m = mallaSuelto(tipo); scene.add(m);
  const a = Math.random() * 6.28, v = directo ? 0.5 : 1.2 + Math.random() * 1.5;
  sueltos.push({ m, tipo, x, z, y: alto, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: 4.6, edad: 0, directo });
}

// ---------- Borrones ----------
await cargaChispa;
const borrones = [];
function borron(x, z, s, tipo = "comun") {
  const g = new THREE.Group();
  g.add(copiaMolde(tipo === "ladron" ? "borron_ladron" : s >= 1.4 ? "borron_grande" : "borron"));
  g.position.set(x, suelo(x, z), z); g.scale.setScalar(s);
  scene.add(g);
  const golpes = tipo === "ladron" ? 1 : s >= 1.4 ? 5 : 2;
  borrones.push({ g, x, z, cx: x, cz: z, s, tipo, fase: Math.random() * 6, muere: 0, golpes, golpes0: golpes, vuelve: 0, flor: false, dolor: 0 });
}
[[18, -16, 1.0], [24, -38, 0.8], [-10, -52, 1.0], [-9, -66, 0.9], [14, -64, 1.0], [-14, -90, 0.9], [10, -92, 0.9], [-8, -104, 0.8], [20, -100, 1.0], [30, -60, 0.9], [-22, -64, 0.9],
  [40, -96, 1.6], [-26, -96, 1.7]].forEach(([x, z, s]) => borron(x + pathX(z), z, s));
const LADRONES = [[32, -70], [54, -80], [31, -90]];
LADRONES.forEach(([x, z]) => borron(x, z, 0.85, "ladron"));
// flor que queda donde habia un borron
const geoFlor = sph(0.16);
// Los pompones que deja un borrón: saltan, quedan unos segundos y se achican hasta irse.
const matsFlor = [0xff7fb0, 0xffd84a, 0x9d8cff, 0xffffff].map((color) => new THREE.MeshBasicMaterial({ color }));
const flores = [];
function flor(x, z) {
  if (flores.length >= 10) scene.remove(flores.shift().g); // nunca más de diez a la vez
  const g = new THREE.Group(); g.position.set(x, suelo(x, z), z);
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2;
    const m = new THREE.Mesh(geoFlor, matsFlor[i % matsFlor.length]);
    m.position.set(Math.cos(a) * 0.35, 0.3, Math.sin(a) * 0.35);
    g.add(m);
  }
  scene.add(g); flores.push({ g, vida: 4 });
}
function tickFlores(dt) {
  for (let i = flores.length - 1; i >= 0; i--) {
    const f = flores[i]; f.vida -= dt;
    if (f.vida <= 0) { scene.remove(f.g); flores.splice(i, 1); continue; }
    f.g.scale.setScalar(Math.max(0.001, Math.min(1, (4 - f.vida) * 5, f.vida)));
    f.g.position.y += dt * 0.15; f.g.rotation.y += dt * 1.2;
  }
}

// ---------- los lugares de los desafios ----------
const LUG = { papa: [6, -24], mama: [-19.4, -35.4], abuelo: [39, -79], abuela: [-35.2, -76.2], tio: [8, -112], kiosco: [10, -50] };
const faros = {};
for (const k of ["papa", "mama", "abuelo", "abuela", "tio"]) faros[k] = faro(LUG[k][0], LUG[k][1], 0.6, 24);

// taller de papa: hay que traerle tres maderas
let mesaVieja, posteTaller;
const maderas = [];
{
  const x = 7.7, z = -25, g = new THREE.Group();
  part(g, new THREE.BoxGeometry(1.7, 0.12, 0.8), 0xb98450, [0, 0.8, 0]);
  for (const sx of [-0.72, 0.72]) for (const sz of [-0.3, 0.3]) part(g, new THREE.BoxGeometry(0.1, 0.8, 0.1), 0x8a5a2b, [sx, 0.4, sz], { outline: false });
  part(g, new THREE.BoxGeometry(1.7, 1.1, 0.08), 0x9c6b3c, [0, 1.45, -0.42]);
  part(g, new THREE.BoxGeometry(0.1, 0.42, 0.06), 0x8a5a2b, [-0.45, 1.5, -0.36], { outline: false });
  part(g, new THREE.BoxGeometry(0.3, 0.14, 0.1), 0x8f97a8, [-0.45, 1.74, -0.36], { outline: false });
  part(g, new THREE.BoxGeometry(0.5, 0.2, 0.03), 0xc8ced8, [0.25, 1.55, -0.36], { outline: false });
  part(g, new THREE.BoxGeometry(0.36, 0.28, 0.02), 0xffffff, [0.3, 0.87, 0.1], { r: [-Math.PI / 2, 0, 0.2], outline: false });
  g.position.set(x, suelo(x, z), z); g.rotation.y = -0.5; scene.add(g);
  colisiones.push({ x, z, r: 0.85 });
  mesaVieja=g;posteTaller=poste(4.6,-22.2,"🔨");
  [[16, -31], [-3, -44], [12, -12]].forEach(([mx, mz], i) => {
    const m = new THREE.Group();
    part(m, new THREE.CylinderGeometry(0.16, 0.16, 0.9, 12), 0xa9713f, [0, 0.17, 0], { r: [0, 0, Math.PI / 2] });
    part(m, new THREE.CylinderGeometry(0.13, 0.13, 0.7, 12), 0xb98450, [0.05, 0.43, 0.02], { r: [0, 0.5, Math.PI / 2] });
    m.position.set(mx, suelo(mx, mz), mz); m.rotation.y = i * 1.3; scene.add(m);
    maderas.push({ m, x: mx, z: mz, faro: faro(mx, mz, 0.3, 9) });
  });
}
// manzanos: mama necesita tres manzanas para la merienda
const manzanos = [];
[[-11.5, -24.5], [-13.5, -34], [-15.5, -43]].forEach(([x, z]) => {
  const g = new THREE.Group(), frutas = [];
  part(g, new THREE.CylinderGeometry(0.16, 0.24, 1.5, 10), 0x7a5234, [0, 0.75, 0], { outline: false });
  part(g, sph(1.0), 0x4fae3f, [0, 2.1, 0], { outline: false });
  part(g, sph(0.7), 0x6cc552, [0.5, 2.6, 0.2], { outline: false });
  part(g, sph(0.66), 0x4fae3f, [-0.55, 2.5, -0.1], { outline: false });
  [[0.7, 1.9, 0.6], [-0.6, 2.0, 0.7], [0.1, 1.5, 0.92], [-0.9, 2.2, -0.2], [0.95, 2.3, -0.2], [0, 2.2, -0.98]].forEach((p) => frutas.push(part(g, sph(0.15), 0xe8382f, p, { outline: false })));
  g.position.set(x, suelo(x, z) - 0.05, z); scene.add(g);
  const col = { x, z, r: 0.3, tipo: "arbol", s: 1.2 }; colisiones.push(col);
  manzanos.push(col.manzano = { g, x, z, frutas, tiembla: 0 });
});
poste(-18.4, -30.6, "🍎");
// mirador del abuelo y el pozo donde Kira puede cavar
const POZO = [48, -73];
let pozo;
{
  const [x, z] = [40.1, -80.2], g = new THREE.Group();
  part(g, new THREE.CylinderGeometry(2.0, 2.2, 0.16, 28), 0xc79a63, [0, 0.06, 0], { outline: false });
  for (let i = 0; i < 7; i++) { const a = -0.6 + i / 6 * 3.4; part(g, new THREE.CylinderGeometry(0.05, 0.05, 0.9, 8), 0x8a5a2b, [Math.cos(a) * 1.9, 0.55, -Math.sin(a) * 1.9], { outline: false }); }
  part(g, new THREE.TorusGeometry(1.9, 0.05, 6, 24, 3.4), 0x8a5a2b, [0, 1.0, 0], { r: [Math.PI / 2, 0, -0.6], outline: false });
  for (const a of [0, 2.1, 4.2]) part(g, new THREE.CylinderGeometry(0.03, 0.03, 1.2, 6), 0x444a58, [0.7 + Math.cos(a) * 0.22, 0.6, -0.7 + Math.sin(a) * 0.22], { r: [Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2], outline: false });
  part(g, new THREE.CylinderGeometry(0.09, 0.13, 0.9, 12), 0x3f7fd9, [0.7, 1.3, -0.7], { r: [1.2, 0, 0.5] });
  g.position.set(x, suelo(x, z), z); scene.add(g);
  colisiones.push({ x: x + 0.7, z: z - 0.7, r: 0.3 });
  poste(37.3, -77.2, "🗺️");
  pozo = new THREE.Group();
  part(pozo, sph(0.6), 0x8a5a2b, [0, 0, 0], { s: [1, 0.28, 1], outline: false });
  part(pozo, new THREE.BoxGeometry(0.7, 0.03, 0.12), 0xe8553f, [0, 0.17, 0], { r: [0, 0.78, 0], outline: false });
  part(pozo, new THREE.BoxGeometry(0.7, 0.03, 0.12), 0xe8553f, [0, 0.17, 0], { r: [0, -0.78, 0], outline: false });
  const hueso = icono("🦴", 0.6); hueso.position.y = 1.2; pozo.add(hueso);
  pozo.position.set(POZO[0], suelo(POZO[0], POZO[1]), POZO[1]); scene.add(pozo);
}
// huerta de la abuela: Santino no entra, Lola si
const HUE = { x: -40, z: -78, r: 3 };
const ovillos = [];
{
  const pts = [];
  for (let i = 0; i < 24; i++) {
    const lado = Math.floor(i / 6), k = (i % 6) - 3;
    const [x, z] = lado === 0 ? [HUE.x + k, HUE.z - 3] : lado === 1 ? [HUE.x + 3, HUE.z + k] : lado === 2 ? [HUE.x - k, HUE.z + 3] : [HUE.x - 3, HUE.z - k];
    pts.push([x, z]);
  }
  const cercaHuerta=new THREE.Group(); scene.add(cercaHuerta);
  pts.forEach(([x, z], i) => {
    const [nx, nz] = pts[(i + 1) % pts.length];
    part(cercaHuerta, new THREE.BoxGeometry(0.14, 1.15, 0.14), 0xfff4dd, [x, suelo(x, z) + 0.5, z]);
    const hueco = Math.abs(x - (HUE.x + 3)) < 0.01 && z === HUE.z;      // por aca pasa Lola
    for (const h of hueco ? [0.92] : [0.4, 0.92]) {
      const r = part(cercaHuerta, new THREE.BoxGeometry(0.07, 0.12, 1.04), 0xfff4dd, [(x + nx) / 2, (suelo(x, z) + suelo(nx, nz)) / 2 + h, (z + nz) / 2], { outline: false });
      r.lookAt(nx, suelo(nx, nz) + h, nz);
    }
    for (const f of [0, 0.5]) colisiones.push({ x: x + (nx - x) * f, z: z + (nz - z) * f, r: 0.3 });
  });
  const cols = [0xff7fb0, 0x6fd3ff, 0xffd23a];
  [[-41.6, -79.6], [-38.6, -76.4], [-41.3, -76.3]].forEach(([x, z], i) => {
    const m = part(scene, sph(0.24), cols[i], [x, suelo(x, z) + 0.24, z]);
    part(m, new THREE.TorusGeometry(0.2, 0.03, 6, 16), cols[i], [0, 0, 0], { r: [1, 0.5, 0], outline: false });
    ovillos.push({ m, x, z });
  });
  for (let i = 0; i < 12; i++) {
    const x = HUE.x - 2 + (i % 4) * 1.3, z = HUE.z - 1.6 + Math.floor(i / 4) * 1.6;
    part(cercaHuerta, sph(0.2), i % 3 ? 0x3f9a3a : 0xf08a3c, [x, suelo(x, z) + 0.12, z], { s: [1, 0.8, 1], outline: false });
  }
  fundirColor(cercaHuerta);
  poste(-35.6, -79.4, "🧶");
}
const PASO_LOLA = [[-36.2, -77.5], [-37.7, -77.5]];
// piedras con numeros del tio
const piedras = [];
let sigPiedra = 0, piedraAhora = -1;
{
  const lugares = [[9.6, -113.6], [6.4, -110.4], [9.8, -110.2], [6.2, -113.8]];
  lugares.forEach(([x, z], i) => {
    const mapa = blockTex(String(i + 1), ["#e8553f", "#4a9fe0", "#58b85c", "#b06fd8"][i], "#ffffff");
    const arriba = new THREE.MeshToonMaterial({ map: mapa, gradientMap });
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.9, 0.2, 28), [toon(0xb9bcc8), arriba, toon(0xb9bcc8)]);
    m.position.set(x, suelo(x, z) + 0.1, z); m.receiveShadow = true; scene.add(m);
    piedras.push({ m, x, z, arriba });
  });
  poste(5.2, -108.4, "⏰");
  // campana que suena cuando sale bien
  part(scene, new THREE.CylinderGeometry(0.07, 0.09, 2.6, 8), 0x8a5a2b, [8, suelo(8, -117.2) + 1.3, -117.2], { outline: false });
  part(scene, sph(0.32), 0xf4c430, [8, suelo(8, -117.2) + 2.7, -117.2], { s: [1, 1.15, 1] });
}
// kiosco
let kiosquero;
{
  const [x, z] = LUG.kiosco, g = new THREE.Group();
  g.add(copiaMolde("puesto"));
  const cart = etiqueta("KIOSCO"); cart.position.set(0, 2.95, 0); cart.scale.multiplyScalar(1.5); g.add(cart);
  const mon = icono("💰", 0.7); mon.position.set(0, 3.7, 0); g.add(mon);
  kiosquero = nene({ nombre: "Kiosquero", altura: 1.6 });
  // atiende parado al lado del carrito
  g.position.set(x, suelo(x, z), z); g.rotation.y = -0.75; scene.add(g);
  const en = (lx, lz) => [x + lx * Math.cos(g.rotation.y) + lz * Math.sin(g.rotation.y), z - lx * Math.sin(g.rotation.y) + lz * Math.cos(g.rotation.y)], [kx, kz] = en(-1.75, 0.5);
  scene.remove(kiosquero); g.add(kiosquero); kiosquero.position.set(-1.75, suelo(kx, kz) - suelo(x, z), 0.5);
  for (const [lx, r] of [[-0.8, 0.75], [0, 0.8], [0.8, 0.75]]) { const [cx, cz] = en(lx, 0); colisiones.push({ x: cx, z: cz, r }); }
  colisiones.push({ x: kx, z: kz, r: 0.4 });
}
// arbustos: al cortarlos dan monedas y despues vuelven a crecer
const arbustos = [];
{
  const az = mulberry32(99);
  const muestra = new THREE.Group();
  part(muestra,sph(.55),0x288544,[0,.4,0],{s:[1.1,.85,1]});
  part(muestra,sph(.4),0x62b844,[.4,.5,.15]);
  part(muestra,sph(.36),0x359a42,[-.42,.38,-.1]);
  for(let j=0;j<4;j++)part(muestra,sph(.067),0xff5874,[Math.cos(j*1.7)*.4,.62+(j%2)*.12,Math.sin(j*1.7)*.4],{outline:false});
  const p=fundirColor(muestra);
  const hojas=new THREE.InstancedMesh(p.geometry,p.material,32), silueta=new THREE.InstancedMesh(p.geometry,bordeInst(.011),32);
  hojas.castShadow=hojas.receiveShadow=true; silueta.instanceMatrix=hojas.instanceMatrix;
  scene.add(hojas,silueta);
  const vacio=new THREE.Matrix4().makeScale(0,0,0);
  scene.userData.animarArbustos=()=>{
    let cambio=false;
    for(let i=0;i<arbustos.length;i++) {
      const g=arbustos[i].g;
      g.updateMatrix();
      if(g.visible===g.userData.antes &&
        g.userData.ultima && g.userData.ultima.equals(g.matrix))continue;
      hojas.setMatrixAt(i,g.visible?g.matrix:vacio);
      (g.userData.ultima ||= new THREE.Matrix4()).copy(g.matrix);
      g.userData.antes=g.visible; cambio=true;
    }
    if(cambio)hojas.instanceMatrix.needsUpdate=true;
  };
  for (let i = 0; i < 800 && arbustos.length < 32; i++) {
    const x = -46 + 98 * az(), z = -122 + 114 * az();
    if (enCamino(x, z, 1.5) || Math.hypot(x + 26, z + 34) < 9) continue;
    if (Math.abs(x - HUE.x) < 5 && Math.abs(z - HUE.z) < 5) continue;
    if (Object.values(LUG).some(([lx, lz]) => Math.hypot(x - lx, z - lz) < 6)) continue;
    if (arbustos.some((a) => Math.hypot(x - a.x, z - a.z) < 5)) continue;
    const g = new THREE.Group();
    // El grupo vacío sigue llevando la posición, el rebote y el crecimiento.
    g.position.set(x, suelo(x, z), z); scene.add(g);
    arbustos.push({ g, x, z, vuelve: 0, crece: 1 });
  }
  hojas.count=silueta.count=arbustos.length; scene.userData.animarArbustos();
}


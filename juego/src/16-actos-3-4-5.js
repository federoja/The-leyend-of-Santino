// ---------- actos 3, 4 y 5: Montanas de los Numeros, Valle del Recreo y Torre del Timbre ----------
for (const [k, v] of Object.entries({ alenaHablo: false, numeros: 0, regla: false, tobiasHablo: false, mancha: [], campana: false, final: false })) if (P[k] === undefined) P[k] = v;
if (!Array.isArray(P.nums)) P.nums = [];
if (P.numRobados === undefined) P.numRobados = !!P.regla; // en partidas viejas el Borrón ya podía aparecer
if (P.portonValle === undefined) P.portonValle = false;
if (P.cofreLaguna) P.llaveLaguna = true;
if (P.espada) P.papaHablo = true; // partidas de antes de que papá hablara primero
const llavesTorre = () => (P.llavePueblo && P.llaveLaguna) || P.torre || P.final || (P.torrePiso || 0) > 0;
// El cuaderno, las estrellas y Chispa comparten un destino. Una llave conseguida
// tiene prioridad sobre la elección guardada. En partidas anteriores manda la zona.
function siguienteLlave() {
  if (!P.campana || llavesTorre()) return null;
  if (DEMO_JUANA || P.llaveLaguna) return "pueblo";
  if (DEMO_LAGUNA || P.llavePueblo) return "laguna";
  if (P.guiaLlave==="laguna" || P.guiaLlave==="pueblo") return P.guiaLlave;
  return Math.hypot(J.x-262,J.z+48)<49 ? "laguna" : "pueblo";
}
Object.assign(VOCES, { "Gólem Contador": [0.3, 0.75], "Tobías": [0.8, 1], "???": [0.8, 1] });
const TORRE = [pathX(-270), -300], MESETA = [142, -192], PATIO = [62, -128];
const cineOn = () => { pausa = true; cine.activa = true; cine.lugar = "mundo"; document.body.classList.add("cine"); cartel.style.opacity = 0; };
const cineOff = () => { cine.activa = false; cine.lugar = ""; document.body.classList.remove("cine"); pausa = false; pintarEstrellas(); };
const cuboCon = (ch, col, lado = 1.1) => {
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); x.fillStyle = col; x.fillRect(0, 0, 128, 128); x.strokeStyle = "rgba(255,255,255,.7)"; x.lineWidth = 10; x.strokeRect(9, 9, 110, 110);
  x.fillStyle = "#fff"; x.font = `900 ${ch.length > 1 ? 70 : 92}px 'Arial Rounded MT Bold', Arial, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ch, 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.BoxGeometry(lado, lado, lado), new THREE.MeshToonMaterial({ map: t, gradientMap }));
  m.add(new THREE.Mesh(m.geometry, outlineMat(0.04))); m.castShadow = true; scene.add(m); return m;
};
const chico = (o, x, z, cartelito = o.nombre) => {
  const g = nene(o); g.userData.x = x; g.userData.z = z; g.position.set(x, suelo(x, z), z);
  const c = etiqueta(cartelito); c.position.y = 1.35; g.add(c); g.userData.cartel = c; return g;
};
function saludar(g, t, dt, salta) {
  const u = g.userData, d = Math.hypot(u.x - J.x, u.z - J.z);
  g.position.set(u.x, suelo(u.x, u.z) + (salta && d < 9 ? Math.abs(Math.sin(t * 5)) * 0.08 : 0), u.z);
  if (d < 8) g.rotation.y += difAng(Math.atan2(J.x - u.x, J.z - u.z), g.rotation.y) * Math.min(1, dt * 5);
  u.brazos[1].rotation.z = d < 9 && salta ? 2.6 + Math.sin(t * 9) * 0.3 : 0.22;
  return d;
}
// puente de arcoiris: una sola tabla pintada, para no sumar cientos de piezas
function puenteArco(a, b, ya, yb) {
  const g = new THREE.Group(), L = Math.hypot(b[0] - a[0], yb - ya, b[1] - a[1]);
  const c = document.createElement("canvas"); c.width = 6; c.height = 1; const x = c.getContext("2d");
  ["#e8553f", "#f08a3c", "#f4c430", "#58b85c", "#4a9fe0", "#b06fd8"].forEach((col, i) => { x.fillStyle = col; x.fillRect(i, 0, 1, 1); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter;
  g.add(new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.3, L), new THREE.MeshToonMaterial({ map: t, gradientMap })));
  for (const s of [-1, 1]) {
    part(g, new THREE.CylinderGeometry(0.08, 0.08, L, 8), 0xfff4dc, [s * 1.85, 0.95, 0], { r: [Math.PI / 2, 0, 0], outline: false });
    const n = Math.round(L / 9);
    for (let i = 0; i <= n; i++) part(g, new THREE.CylinderGeometry(0.11, 0.11, 1.1, 8), 0xffffff, [s * 1.85, 0.45, -L / 2 + i * L / n], { outline: false });
  }
  g.position.set((a[0] + b[0]) / 2, (ya + yb) / 2 - 0.15, (a[1] + b[1]) / 2); g.lookAt(b[0], yb - 0.15, b[1]); scene.add(g); return g;
}

// --- acto 3: la meseta que dibuja el lapiz magico, Alena, los numeros en orden y el Golem Contador
const COTA=4.6;
const PASARELA={a:SUBIDA.at(-2),b:SUBIDA.at(-1),ya:hT(...SUBIDA.at(-2)),yb:COTA,activo:()=>P.lapiz};
PUENTES2.push(PASARELA);
const acto3 = { meseta: new THREE.Group(), alena: null, golem: new THREE.Group(), nums: [], faro: null };
{
  const [mx, mz] = MESETA, Y = COTA;
  PISOS.push({ x: mx, z: mz, r: 24, y: Y, activo: () => P.lapiz, salto:true });
  part(acto3.meseta,new THREE.CylinderGeometry(24,24,17,96),0x54748b,[mx,Y-8.6,mz],{outline:false});
  part(acto3.meseta,new THREE.CylinderGeometry(24,24.3,1.18,96),0xc2e5ef,[mx,Y-.59,mz],{outline:false});
  scene.add(acto3.meseta);
  acto3.alena = chico({ nombre: "Alena", piel: 0xfad9bd, pelo: 0xe0b45a, remera: 0x8fd66a, pantalon: 0x3f7fd9, peinado: "largo", nena: true, ojos: 0x3f7fb0, altura: 0.95 }, 148, -181);
  acto3.faro = faro(148, -181);
  const g = acto3.golem, gx = 140, gz = -181;
  const mg = copiaMolde("golem"); g.add(mg); g.userData.modelo = mg; g.userData.ojos = []; g.userData.dormido = [];
  const c = etiqueta("Gólem Contador"); c.position.y = 3.5; g.add(c);
  g.scale.setScalar(1.7); // grande, para que se vea de lejos
  for (let i = 0; i < 3; i++) { const zz = icono("💤", 0.55 + i * 0.12); zz.position.set(0.5 + i * 0.25, 3.0 + i * 0.4, 0.3); g.add(zz); g.userData.dormido.push(zz); }
  g.userData.x = gx; g.userData.z = gz; g.position.set(gx, Y, gz); g.rotation.y = 0.5; scene.add(g);
  colisiones.push({ x: gx, z: gz, r: 2.5 });
  // diez números desparramados por la meseta (p1) y donde caen cuando el Borrón los suelta (p2)
  const COL = ["#e8553f", "#f08a3c", "#f4c430", "#58b85c", "#4a9fe0", "#b06fd8", "#ff7fb0", "#3fb8a8", "#8a6ad8", "#e87a3c"];
  [[9,6],[17,3],[18,-7],[11,-15],[2,-19],[-7,-15],[-16,-7],[-18,1],[-13,10],[-6,16]].forEach(([dx, dz], i) => {
    const x = mx + dx, z = mz + dz, a = i / 10 * 6.283, m = cuboCon(String(i + 1), COL[i]);
    acto3.nums.push({ x, z, p1: [x, z], p2: [141 + Math.cos(a) * 5.5, -199 + Math.sin(a) * 5.5], m, y: Y + 1.3, faro: faro(x, z, 0.23, 4.8), aviso: 0 });
  });

}
async function hablarConAlena() {
  const a = acto3.alena; pausa = true; J.rumbo = Math.atan2(a.userData.x - J.x, a.userData.z - J.z);
  await hablar([
    ["Alena", "¡Hola, Santino! Soy Alena. ¡Bienvenido a las Montañas de los Números!"],
    ["Alena", "El Gólem Contador se quedó dormido y la Nube le desparramó los diez números."],
    ["Alena", "Juntalos todos y traémelos. ¡En cualquier orden!"],
  ]);
  P.alenaHablo = true; P.nums = []; guardar(); aplicarActos2(); sonido.estrella(); pausa = false; pintarEstrellas();
}
// cuando le llevás los diez números a Alena, baja el Borrón Gigante y se los roba
async function roboNumeros() {
  const b = JEFE.lista.find((q) => q.id === "jefeMontana"), al = acto3.alena.userData, y = suelo(al.x, al.z), yb = suelo(b.x, b.z);
  cineOn(); J.rumbo = Math.atan2(al.x - J.x, al.z - J.z);
  toma(B0, [al.x - 2, y + 2.6, al.z + 6], [al.x - 2, y + 1.4, al.z - 3]);
  await hablar([["Alena", "¡Los diez números! Ahora se los damos al Gólem y..."]]);
  b.cae = 24; P.numRobados = true; sonido.mal();
  toma(B0, [b.x + 6, yb + 8, b.z + 16], [b.x, yb + 4, b.z]);
  await tw(1.3, (k) => (b.cae = 24 * (1 - k * k)));
  b.cae = 0; FX.sacudir(0.6); sonido.puf(); FX.anillo(b.x, yb + 0.2, b.z, 0x4a3a9a, 7, 0.6);
  const desde = new THREE.Vector3(J.x, suelo(J.x, J.z) + 1.4, J.z), hasta = new THREE.Vector3(b.x, yb + 3, b.z);
  acto3.nums.forEach((o) => { o.m.visible = true; o.faro.visible = false; o.m.position.copy(desde); });
  await tw(1.5, (k) => acto3.nums.forEach((o, i) => { const q = Math.min(1, Math.max(0, k * 1.6 - i * 0.06)); o.m.position.lerpVectors(desde, hasta, q); o.m.position.y += Math.sin(q * Math.PI) * 4; o.m.scale.setScalar(1 - q * 0.7); }));
  acto3.nums.forEach((o) => { o.m.visible = false; o.m.scale.setScalar(1); });
  await hablar([["Borrón Gigante", "¡Grrr! ¡Ñam, ñam! ¡Números ricos! ¡Me los morfo todos!"], ["Alena", "¡Se los llevó! Santi, ganale y recuperalos."]]);
  P.nums = []; guardar(); aplicarActos2(); cineOff();
}
// al perder, el Borrón suelta los números alrededor suyo
async function soltarNumeros(b) {
  const y = suelo(b.c[0], b.c[1]); P.nums = []; guardar(); aplicarActos2();
  const desde = new THREE.Vector3(b.c[0], y + 3, b.c[1]), fin = acto3.nums.map((o) => new THREE.Vector3(o.x, o.y, o.z));
  await tw(1.0, (k) => acto3.nums.forEach((o, i) => { o.m.position.lerpVectors(desde, fin[i], k); o.m.position.y += Math.sin(k * Math.PI) * 3; }));
  decir("¡Soltó los números! Juntalos y llevaselos a Alena.");
}
async function finNumeros() {
  const g = acto3.golem, u = g.userData, y = suelo(u.x, u.z);
  cineOn(); toma(B0, [u.x + 6, y + 4, u.z + 11], [u.x, y + 2.8, u.z]);
  await hablar([["Alena", "¡Los diez números! Dale, Santi: dáselos al Gólem."]]);
  await completarDiez();
  // los números giran alrededor del Gólem mientras él cuenta
  acto3.nums.forEach((o) => { o.m.visible = false; o.faro.visible = false; o.m.scale.setScalar(1); });
  for (let i = 0; i < 10; i++) {
    const o = acto3.nums[i], a = i / 10 * 6.283; o.m.visible = true; o.m.position.set(u.x + Math.cos(a) * 3.6, y + 1.4 + i * 0.22, u.z + Math.sin(a) * 3.6);
    voz(String(i + 1), 0.8, 1.2); sonido.estrella(); FX.brillo(o.m.position.x, o.m.position.y, o.m.position.z); await esperar(560);
  }
  const centro = new THREE.Vector3(u.x, y + 3.5, u.z), ini = acto3.nums.map((o) => o.m.position.clone());
  await tw(0.7, (k) => acto3.nums.forEach((o, i) => { o.m.position.lerpVectors(ini[i], centro, k); o.m.scale.setScalar(1 - k * 0.9); }));
  acto3.nums.forEach((o) => { o.m.visible = false; o.m.scale.setScalar(1); });
  P.regla = true; P.monedas += 30; guardar(); aplicarActos2(); FX.sacudir(0.35); sonido.magia(); FX.brillo(u.x, y + 4, u.z, 0xffe14a);
  await VIDEO.historia("golem"); // abre los ojos
  await hablar([
    ["Gólem Contador", "¡Uuuno, dooos, tres... hasta diez! ¡Me desperté! ¡Gracias, Santino!"],
    ["Gólem Contador", "Tomá mi regla y esta llave: abre el portón del Valle del Recreo."],
    ["Alena", "¡Bien ahí, Santi! El Valle queda bajando la montaña. ¡Dale, andá!"],
  ]);
  mostrarPremio("llaveValle"); sonido.fiesta(); cineOff();
}

// --- acto 4: el patio del recreo, la mancha y Tobias, el padrino de sexto
const acto4 = { tobias: null, chicos: [], faro: null };
{
  const [px,pz]=PATIO,Y=NIVEL_PATIO+.067;
  PISOS.push({x:px,z:pz,r:19.93,y:Y,activo:()=>true,patio:true});
  acto4.tobias = chico({ nombre: "Tobías", piel: 0xe2b48c, pelo: 0x2a1c12, remera: 0x3f4a8a, pantalon: 0x2d3a66, peinado: "corto", altura: 1.5 }, px - 5, pz + 6, "???");
  const c2 = etiqueta("Tobías, de sexto"); c2.position.y = 1.35; c2.visible = false; acto4.tobias.add(c2); acto4.tobias.userData.cartel2 = c2;
  acto4.faro = faro(px - 5, pz + 6);
  [[{ nombre: "Ramiro", piel: 0xe9b98f, pelo: 0x2e2018, remera: 0x4aa8ef, pantalon: 0x2d3a66, peinado: "corto", altura: 1.0 }, 5, 3],
   [{ nombre: "Neytan", piel: 0xc98f62, pelo: 0x1e1612, remera: 0xf4c430, pantalon: 0x3a7a3f, peinado: "rulos", altura: 0.98 }, 8, -7],
   [{ nombre: "Lennon", piel: 0xf3c9a5, pelo: 0x7a4a26, remera: 0xef5a4a, pantalon: 0x444a58, peinado: "gorra", gorra: 0x3f7fd9, altura: 0.97 }, -5, -8]].forEach(([o, dx, dz], i) => {
    acto4.chicos.push({ g: chico(o, px + dx, pz + dz), nombre: o.nombre, x: px + dx, z: pz + dz, cansa: 2 + i, i });
  });
}
async function hablarConTobias() {
  const u = acto4.tobias.userData; pausa = true; J.rumbo = Math.atan2(u.x - J.x, u.z - J.z);
  await hablar([
    ["Santino", "¡Uy! ¡Qué chico grandote!"],
    ["Tobías", "¡Ja, ja! Tranqui, soy Tobías y voy a sexto grado."],
    ["Tobías", "En primaria hay chicos grandes como yo, pero no mordemos. ¡En el recreo jugamos todos juntos!"],
    ["Tobías", "¿Jugamos a la mancha? Atrapá a Ramiro, a Neytan y a Lennon. ¡Dale, corré!"],
  ]);
  P.tobiasHablo = true; guardar(); aplicarActos2(); sonido.estrella(); pausa = false; pintarEstrellas();
  SENDEROS.mostrar();decir("¡A la mancha! Tocá a los tres chicos con estrellas.");
}
async function finMancha() {
  const u = acto4.tobias.userData, y = suelo(u.x, u.z);
  cineOn(); toma(B0, [u.x + 2.6, y + 1.7, u.z + 5.2], [u.x, y + 1.2, u.z]);
  await hablar([
    ["Tobías", "¡Los agarraste a los tres! ¡Corrés como un rayo!"],
    ["Tobías", "Los de sexto somos padrinos de los de primero. ¡Yo voy a ser tu padrino!"],
  ]);
  guardar(); cineOff();
  await caeTrompo();
}

// --- acto 5: la plaza de la torre, el puente de arcoiris y la Nube de los Nervios
const acto5 = { puente: null, faro: null, finales: [], amigos: [] };
let batalla = null, fiesta = false;
{
  const [tx, tz] = TORRE, Y = 2, A = [-46, -184], d = Math.hypot(A[0] - tx, A[1] - tz), B = [tx + (A[0] - tx) / d * 25, tz + (A[1] - tz) / d * 25];
  PISOS.push({ x: tx, z: tz, r: 26, y: Y, activo: () => true });
  colisiones.push({ x: tx, z: tz, r: 14 });
  part(scene, new THREE.CylinderGeometry(26, 27.5, 13, 56), 0xd9c7a2, [tx, Y - 6.5, tz], { outline: false });
  part(scene, new THREE.TorusGeometry(25.4, 0.5, 8, 64), 0xd9483b, [tx, Y + 0.2, tz], { r: [Math.PI / 2, 0, 0], outline: false });
  part(scene, new THREE.CylinderGeometry(9.6, 14, 9, 40), 0xf0e2c6, [tx, Y + 4.5, tz], { outline: false });
  const pte = { a: A, b: B, ya: hT(A[0], A[1]) + 0.25, yb: Y, activo: () => P.campana };
  PUENTES2.push(pte); acto5.puente = puenteArco(A, B, pte.ya, Y); acto5.A = A; acto5.B = B; acto5.faro = faro(A[0], A[1]);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * 6.283 + 0.5, x = tx + Math.cos(a) * 20, z = tz + Math.sin(a) * 20;
    borron(x, z, i === 5 ? 1.5 : 1.0); const b = borrones[borrones.length - 1]; b.final = true; acto5.finales.push(b);
  }
}
// La expresión cambia al terminar la tormenta. Los ojos tienen pivotes para parpadear.
const nubeAmiga=(()=>{
  const g=new THREE.Group();nube.add(g);g.visible=false;
  const globo=new THREE.SphereGeometry(1,22,14);
  const nieve=new THREE.MeshLambertMaterial({color:0xfff9ff,emissive:0x595878});
  const tinta=new THREE.MeshBasicMaterial({color:0x362850});
  const rosa=new THREE.MeshBasicMaterial({color:0xff92ae});
  const luz=new THREE.MeshBasicMaterial({color:0xffffff});
  const ojos=[];
  function bola(p,x,y,z,a,b,c,mat){
    const m=new THREE.Mesh(globo,mat);m.position.set(x,y,z);m.scale.set(a,b,c);p.add(m);return m;
  }
  bola(g,0,0,0,5.49,3.96,3.42,nieve);
  bola(g,-.72,2.36,-.69,3.71,3.01,2.82,nieve);
  for(const s of [-1,1]){
    bola(g,4.78*s,-.3,-.74,2.95,2.87,2.62,nieve);
    bola(g,3.52*s,1.41,-1.09,2.42,2.55,2.52,nieve);
    bola(g,2.79*s,-1.65,-.18,2.94,2.21,2.64,nieve);
    const ojo=new THREE.Group();ojo.position.set(1.94*s,.26,3.17);g.add(ojo);ojos.push(ojo);
    bola(ojo,0,0,0,.59,.86,.31,tinta);bola(ojo,-.16,.31,.27,.21,.23,.095,luz);
    bola(ojo,.17,-.24,.31,.086,.086,.04,luz);bola(g,3.17*s,-.78,2.77,.69,.33,.21,rosa);
    const arco=new THREE.Mesh(new THREE.TorusGeometry(.53,.102,8,20,1.91),tinta);
    arco.rotation.z=.61;arco.position.set(1.94*s,1.27,3.02);g.add(arco);
  }
  const boca=new THREE.Mesh(new THREE.TorusGeometry(1.24,.154,10,32,2.51),tinta);
  boca.rotation.z=Math.PI+.316;boca.position.set(0,-.34,3.29);boca.scale.y=.89;g.add(boca);
  return {g,tick(t){
    if(!g.visible)return;
    const parpadeo=1-.96*Math.max(0,1-Math.abs(t%3.88-2)*10);
    for(const ojo of ojos)ojo.scale.y=parpadeo;
    g.rotation.z=Math.sin(t*1.8)*.068;
    g.position.y=.4*Math.sin(t*2.4);
  }};
})();

function caraNube(buena) {
  nube.children[0].visible=!buena;
  nubeAmiga.g.visible=buena;
}
function aplicarActos2() {
  acto3.meseta.visible = acto3.alena.visible = acto3.golem.visible = P.lapiz;
  acto3.faro.position.y=COTA+8;
  acto3.alena.position.y=COTA;
  acto3.faro.visible = P.lapiz && (!P.alenaHablo || (!P.regla && P.nums.length >= 10));
  acto3.nums.forEach((o, i) => {
    const q = P.jefeMontana ? o.p2 : o.p1; o.x = q[0]; o.z = q[1]; o.faro.position.set(o.x,COTA+2.4,o.z);
    const v = P.lapiz && P.alenaHablo && !P.regla && (!P.numRobados || P.jefeMontana) && !P.nums.includes(i);
    o.m.visible = v; o.faro.visible = v; o.m.position.set(o.x, o.y, o.z);
  });
  acto3.golem.userData.modelo.scale.y = P.regla ? 1 : 0.8; acto3.golem.userData.modelo.rotation.x = P.regla ? 0 : 0.12; acto3.golem.userData.ojos.forEach((e) => (e.visible = P.regla)); acto3.golem.userData.dormido.forEach((e) => (e.visible = !P.regla));
  acto4.faro.visible = P.portonValle && !P.tobiasHablo;
  acto4.tobias.userData.cartel.visible = !P.tobiasHablo; acto4.tobias.userData.cartel2.visible = P.tobiasHablo;
  acto5.puente.visible = P.campana; acto5.faro.visible = P.campana && !P.final;
  if (P.final && !batalla) { caraNube(true); nube.visible = true; nube.scale.setScalar(0.42); nube.position.set(TORRE[0] + 4, 15, TORRE[1] + 22); nube.rotation.set(0, 0, 0); }
}
async function abrirCandados() {
  cineOn(); const [qx, qz] = DUN.PUERTA, ux = qx - TORRE[0], uz = qz - TORRE[1], ul = Math.hypot(ux, uz);
  toma(B0, [qx + ux / ul * 6, 4.5, qz + uz / ul * 6], [qx, 3.4, qz]);
  await esperar(500);
  for (const c of DUN.candados) { const w = new THREE.Vector3(); c.getWorldPosition(w); sonido.magia(); FX.brillo(w.x, w.y, w.z, 0xffe14a);
    const y0 = c.position.y; await tw(0.6, (k) => { c.position.y = y0 - k * 1.4; c.rotation.z = k * 2; }); c.visible = false; c.position.y = y0; await esperar(250); }
  await hablar([["Chispa", "¡Las dos llaves abrieron los candados! ¡Entremos a la Torre!"]]);
  cineOff();
}
// Plaza del último timbre. Las coordenadas locales miran desde la torre al puente.
const PLAZA=(()=>{
  const [x,z]=TORRE, ang=Math.atan2(-46-x,-184-z),u=Math.sin(ang),v=Math.cos(ang);
  const punto=(a,b)=>[x+u*b+v*a,z+v*b-u*a];
  const [cx,cz]=punto(0,20.25);
  const patio=new THREE.Group();patio.position.set(cx,2.02,cz);patio.rotation.y=ang;scene.add(patio);
  const argollas=[];
  function aro(r,g,color){
    const m=new THREE.Mesh(new THREE.RingGeometry(r-g,r,80),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));
    m.rotation.x=-Math.PI/2;patio.add(m);return m;
  }
  aro(5.15,.35,0x33436c);aro(4.98,.09,0xffdf77);aro(4.66,.055,0xfff2b0);
  aro(2.64,.06,0xfffbde);
  const marca=new THREE.Shape();
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,r=i%2 ? .7 : i%4 ? 1.48 : 2.3;
    marca[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);
  }
  const rosa=new THREE.Mesh(new THREE.ShapeGeometry(marca),new THREE.MeshBasicMaterial({color:0xfff4b6,side:THREE.DoubleSide}));
  rosa.rotation.x=-Math.PI/2;patio.add(rosa);
  for(let i=-1;i<=1;i++){
    const m=aro(.24,.23,0x524373);m.position.set(i*.81,.014,3.48);argollas.push(m);
  }
  const grupo=i=>acto5.finales.slice(i*2,i*2+2);
  const ronda=()=>Number.isInteger(P.notasTorre)&&P.notasTorre>=0&&P.notasTorre<=3?P.notasTorre:0;
  function ubicar(){
    const [sx,sz]=punto(0,22.12);
    Object.assign(J,{x:sx,z:sz,rumbo:ang+Math.PI,ex:0,ez:0,alto:0,vy:0,rueda:0,giro:0});
    for(const [i,k] of perras.entries()){
      [k.x,k.z]=punto(i?1.2:-1.2,22.9);k.tarea=null;k.embiste=null;
    }
    cam.yaw=ang;cam.pitch=.45;cam.libre=2;
    soltarControles();
  }
  function iniciar(){
    ubicar();
    const [nx,nz]=punto(0,16.2);
    const alto=new THREE.Vector3(nx,9.25,nz);
    batalla={alto,base:.59,fase:"entrada",tiempo:0};
    window.__batalla=true;
    caraNube(false);nube.visible=true;nube.position.copy(alto);nube.lookAt(cx,4,cz);
    elTormenta.className="oscuro";elTormenta.style.opacity=.26;
    return alto;
  }
  function anunciar(){
    batalla.fase="aviso";batalla.tiempo=1.18;
    const i=ronda();
    if(i>=3){terminar();return}
    grupo(i).forEach((b,j)=>{
      [b.cx,b.cz]=punto((j?1:-1)*[2.85,3.44,2.4][i],18.45+j*.66);
      FX.anillo(b.cx,2.1,b.cz,0xffda4a,1.1,1.18);
    });
    bip([392,494,587][i],.39,"triangle",.09);
    pintarEstrellas();
  }
  function encerrar(o,r){
    const dx=o.x-cx,dz=o.z-cz,d=Math.hypot(dx,dz);
    if(d>r){o.x=cx+dx*r/d;o.z=cz+dz*r/d}
  }
  function objetivo(){
    if(batalla.fase==="aviso")return "🔔 Ronda "+(ronda()+1)+" de 3";
    if(batalla.fase==="juego")return "⚔️ Borrones "+(2*ronda()+grupo(ronda()).filter(b=>b.muere===-1).length)+" de 6";
    return "🔔 El último timbre";
  }
  function camara(){
    if(!batalla||cine.activa)return false;
    cam.yaw=ang;cam.libre=1;
    const d=Math.max(12,9.4/camera.aspect),[px,pz]=punto(0,20.25+d);
    camera.position.set(px,2+d*.76,pz);camera.lookAt(cx,3.18,cz);
    sun.target.position.set(cx,2,cz);sun.position.copy(sun.target.position).add(solOff);
    CAMS.ok=false;return true;
  }
  function tick(dt,t){
    const i=ronda(),b=batalla;
    if(i>=3){terminar();return}
    encerrar(J,4.68);encerrar(PK,4.8);encerrar(PL,4.8);
    for(const [k,a] of argollas.entries())a.material.color.setHex(k<i?0x16be87:k===i?0xffb222:0x524373);
    b.tiempo-=dt;
    if(b.fase==="aviso"&&b.tiempo<=0){
      for(const m of grupo(i)){
        despertar(m);m.alerta=false;m.g.position.set(m.cx,2,m.cz);FX.brillo(m.cx,2.66,m.cz,0xaba8ff);
      }
      b.fase="juego";sonido.magia();
    }
    if(b.fase==="juego"){
      const enemigos=grupo(i);
      enemigos.forEach(m=>encerrar(m,4.56));
      if(enemigos.every(m=>m.muere===-1)){
        P.notasTorre=i+1;guardar();argollas[i].material.color.setHex(0x16be87);
        FX.anillo(cx,2.12,cz,0x6bffdf,5,.59);
        if(i===2){terminar();return}
        J.vidas=Math.min(J.maxVidas,J.vidas+1);pintarVidas();anunciar();
      }
    }
    b.base+=(.59-.09*i-b.base)*Math.min(1,dt*3);
    nube.scale.setScalar(b.base*(1+Math.sin(t*3)*.026));nube.position.y=b.alto.y+Math.sin(t*1.4)*.48;
    nube.lookAt(J.x,4,J.z);
    const meta=objetivo();if(meta!==b.meta){b.meta=meta;pintarEstrellas()}
  }
  function terminar(){
    if(!batalla||batalla.fase==="fin")return;
    for(const item of sueltos){
      if(["moneda","corazon"].includes(item.tipo)&&Math.hypot(item.x-cx,item.z-cz)<9)item.directo=true;
    }
    batalla.fase="fin";ubicar();victoria();
  }
  function sonar(){
    const btn=document.createElement("button");
    btn.textContent="🔔 Tocar el timbre";
    btn.style.cssText="position:fixed;left:50%;bottom:15%;transform:translateX(-50%);padding:13px 22px;background:#253264;color:#fff6ce;border:3px solid #ffca49;border-radius:40px;font:800 clamp(17px,3vw,28px) system-ui;box-shadow:0 5px #642e3c;z-index:150;pointer-events:auto;white-space:nowrap";
    document.body.append(btn);PLAZA.boton=btn;
    return new Promise(resolve=>{
      let listo=false;
      const pulsar=()=>{
        if(listo)return;listo=true;btn.remove();PLAZA.boton=null;removeEventListener("keydown",tecla,true);
        sinPulsos();sonido.timbre();FX.sacudir(.16);resolve();
      };
      const tecla=e=>{if(!e.repeat&&["Space","Enter","KeyJ"].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();pulsar()}};
      btn.onclick=pulsar;addEventListener("keydown",tecla,true);
      sinPulsos();
    });
  }
  return {iniciar,anunciar,objetivo,camara,tick,sonar,punto,ronda,ang,ubicar,cx,cz};
})();
async function finalTorre(){
  if(batalla||P.final)return;
  cineOn();const alto=PLAZA.iniciar();
  const [x,z]=PLAZA.punto(5.1,35.1);
  toma(B0,[x,7.1,z],[alto.x,8.36,alto.z]);
  if(!PLAZA.ronda()){
    nube.scale.setScalar(.015);trueno();
    await tw(1.45,k=>nube.scale.setScalar(.015+suave(k)*.575));
    await hablar([
      ["Nube de los Nervios","¡Jua, jua, jua! ¡Llegaste a mi torre! ¿No te da nervios la primaria?"],
      ["Santino","Un poquito. Pero ya conozco las letras, sé contar y tengo amigos y un padrino."],
      ["Nube de los Nervios","¡Uy, uy, uy! ¡Entonces tomá mis últimos borrones!"]
    ]);
  }else nube.scale.setScalar(.59-PLAZA.ronda()*.09);
  cineOff();PLAZA.anunciar();
  if(batalla)decir("¡Son de a dos! Kira y Lola te ayudan.");
}

async function victoria() {
  const [tx, tz] = TORRE, y = suelo(J.x, J.z), alto = batalla.alto; batalla = null; window.__batalla = false; elTormenta.style.opacity = "";
  cineOn(); nube.lookAt(J.x, y + 1.3, J.z);
  const dx = J.x - tx, dz = J.z - tz, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
  const [vx,vz]=PLAZA.punto(4.5,31);
  toma(B0,[vx,6.4,vz],[alto.x,7.48,alto.z]);
  await tw(1.2, (k) => nube.scale.setScalar(0.35 - 0.05 * k));
  await hablar([["Nube de los Nervios", "¡Ay! Me quedé sin borrones... La verdad es que estaba nerviosa. ¡Es que todo es tan nuevo!"]]);
  VIDEO.encontrar("nube");
  await VIDEO.ver("nube", { tapado: () => caraNube(true) });
  caraNube(true); sonido.magia(); elTormenta.className = ""; FX.brillo(alto.x, alto.y, alto.z, 0xffffff);
  const destinoAmiga=PLAZA.punto(-3.65,20.24);
  viaje(B0,[vx,4.15,vz],[PLAZA.cx,3,PLAZA.cz],1.5);
  await tw(1.5,k=>{
    nube.position.set(alto.x+(destinoAmiga[0]-alto.x)*suave(k),alto.y-4.97*suave(k),alto.z+(destinoAmiga[1]-alto.z)*suave(k));
    nube.scale.setScalar(.3-.104*suave(k));nube.lookAt(vx,4.3,vz);
  });
  await hablar([
    ["Santino", "A mí también me hacía cosquillas la panza. Pero los nervios chiquitos se pasan jugando y aprendiendo."],
    ["Nube de los Nervios", "¿Entonces... puedo ir con ustedes a primaria?"],
    ["Santino", "¡Obvio! Vení con nosotros. ¡Ahora toco la campana!"],
  ]);
  const [bx,bz]=PLAZA.punto(11.7,36);
  toma(B0,[bx,77,bz],[tx,75,tz]);await esperar(820);await PLAZA.sonar();
  DUN.repicar();
  await tw(1.8,k=>{
    if(Math.floor(k*18)>Math.floor((acto5.destello||0)*18))FX.brillo(tx+Math.sin(k*23)*10,71+Math.cos(k*13)*5,tz+11,0xffe14a);
    acto5.destello=k;
  });
  // llegan los amigos y festejan alrededor
  fiesta = true; escenaMusica = "egreso";
  const [ax,az]=PLAZA.punto(-4.38,18.64);
  nube.position.set(ax,5.43,az);nube.scale.setScalar(.169);
  nube.lookAt(J.x+ux*8,4,J.z+uz*8);
  const todos = [acto2.martina, acto3.alena, acto4.tobias, ...acto4.chicos.map((c) => c.g)];
  const nombres=todos.flatMap(g=>[g.userData.cartel,g.userData.cartel2]).filter(c=>c?.visible);
  for(const c of nombres)c.visible=false;
  const origenes=todos.map(g=>({pos:g.position.clone(),rot:g.rotation.clone(),x:g.userData.x,z:g.userData.z,visible:g.visible}));
  todos.forEach((g, i) => {
    const lado=(i-(todos.length-1)/2)*1.48;
    const [x,z]=PLAZA.punto(lado,19.23+Math.abs(lado)*.32);
    g.visible = true; g.userData.x = x; g.userData.z = z; g.position.set(x, suelo(x, z), z); g.rotation.y = Math.atan2(J.x - x, J.z - z);
    FX.brillo(x, y + 1, z, 0xffe14a);
  });
  acto4.chicos.forEach((c, i) => { c.x = c.g.userData.x; c.z = c.g.userData.z; });
  J.rumbo = Math.atan2(ux, uz);
  toma(B0, [J.x + ux * 9, y + 3.2, J.z + uz * 9], [J.x, y + 1.1, J.z]);
  viaje(B0, [J.x + ux * 7 + uz * 3, y + 2.2, J.z + uz * 7 - ux * 3], [J.x, y + 1.1, J.z], 9);
  await hablar([
    ["Martina", "¡Santi! ¡Sonó el timbre! ¡Lo lograste!"],
    ["Tobías", "¡Ese es mi ahijado, eh! Te espero en el recreo."],
    ["Seño", "¡Felicitaciones, Santino! Terminaste el jardín y ya conocés las Tierras de Primaria."],
    ["Seño", "Vas a aprender a leer, a contar, vas a tener horarios y recreos, y chicos más grandes que te cuidan."],
    ["Seño", "Y lo mejor: entrás a primer grado con todos tus amigos."],
    ["Santino", "¡Vamos todos juntos a primaria!"],
  ]);
  rotulo("¡Feliz egreso, Santino!"); sonido.fiesta(); if (acciones.baile) { gesto = "baile"; gestoT = 6.2; }
  const fuegos = setInterval(() => { const a = Math.random() * 6.28; FX.brillo(J.x + Math.cos(a) * (3 + Math.random() * 5), y + 2 + Math.random() * 5, J.z + Math.sin(a) * (3 + Math.random() * 5), [0xffe14a, 0xff7fb0, 0x4aa8ef, 0x8fd66a][Math.floor(Math.random() * 4)]); }, 180);
  await esperar(6000); clearInterval(fuegos); rotulo("");
  if (!P.final){jugando=false;await epilogo();jugando=true}
  fiesta=false;
  for(const c of nombres)c.visible=true;
  todos.forEach((g,i)=>{
    const o=origenes[i];g.position.copy(o.pos);g.rotation.copy(o.rot);
    g.visible=o.visible;g.userData.x=o.x;g.userData.z=o.z;
  });
  for(const c of acto4.chicos){c.x=c.g.position.x;c.z=c.g.position.z}
  escenaMusica = "";
  const recien = !P.final;
  if (!P.final) {
    P.final = true;
    P.monedas += 50;
    actualizarDescanso();
    guardar(true);
  }
  aplicarActos2();cineOff();CAMS.ok=false;
  if (recien) await GALERIA.estreno(); // la película completa, de premio
  decir("¡Ganaste! Podés seguir paseando, juntar estrellas y visitar a todos.");
}
// epílogo: Santino vuelve a la salita y después llega el primer día de primaria
async function epilogo() {
  const blanco = async (v, dur = 1.1) => { fundido.style.transition = `opacity ${dur}s`; fundido.style.opacity = v; await esperar(dur * 1000 + 80); };
  await blanco(1, 1.4);
  const equipo=[espada,escudo,CAPA.malla].map(obj=>[obj,obj.visible]);
  for(const [obj] of equipo)obj.visible=false;
  const ver = { k: kira.visible, l: lola.visible }; kira.visible = lola.visible = false;
  cine.lugar = "sala"; clase.dibujan = false; dib.hasta(1); escenaMusica = "salita";
  await PORLUGAR.sala();
  for (const k in AMIGOS) { AMIGOS[k].userData.mano = 0; AMIGOS[k].userData.charla = false; }
  santino.position.set(SAL.x - 0.45, SAL.y - 0.06, SAL.z + 1.62); santino.rotation.set(0.35, Math.PI, 0, "XYZ");
  const profe=NPC.seno?.p;
  const anterior=profe?.visible;
  if(profe)profe.visible=true;
  toma(SAL, [-.62,1.62,.3],[1.5,1.2,-2.5]);
  await blanco(0, 1.4);
  rotulo("De vuelta en la salita..."); await esperar(1600); rotulo("");
  viaje(SAL,[.42,1.55,-.46],[1.5,1.21,-2.5],5);
  await hablar([["Seño", "¿Santino? ¿Estabas en las nubes?"]]);
  toma(SAL,[-.52,1.08,-.30],[-.45,.64,1.62]);
  viaje(SAL,[-.47,1.02,-.06],[-.45,.64,1.62],5);
  await tw(.62, k=>{
    const alzar=k*k*(3-2*k);
    santino.rotation.x=.35-.41*alzar;
    santino.position.y=SAL.y-.06+.073*alzar;
  });
  await hablar([["Santino", "¡Seño! Me imaginé las Tierras de Primaria. ¡Y no dan nada de miedo!"]]);
  toma(SAL, [HOJA.x, 1.3, HOJA.z + 0.25], [HOJA.x, 0.59, HOJA.z]); viaje(SAL, [HOJA.x, 1.0, HOJA.z + 0.12], [HOJA.x, 0.59, HOJA.z], 6);
  await hablar([
    ["Seño", "¡Pero qué lindo dibujo! Hay un bosque, montañas, un valle... ¡y una torre con timbre!"],
    ["Santino", "Ahí aprendí letras, números, y me hice amigo de los más grandes. ¡Hasta de la Nube de los Nervios!"],
  ]);
  toma(SAL, [0, 1.9, -2.9], [0, 0.6, 1.0]); viaje(SAL, [0, 1.5, -2.2], [0, 0.6, 1.0], 4);
  AMIGOS.Martina.userData.mano = 1; saltar("Martina");
  await hablar([["Martina", "¡Yo también quiero ir!"]]);
  AMIGOS.Martina.userData.mano = 0;
  await hablar([
    ["Seño", "Ese mundo es la primaria, chicos: letras, números, recreos y amigos nuevos."],
    ["Seño", "Y si a veces dan nervios, se charlan y se pasan. ¡Ustedes ya están listos!"],
  ]);
  sonido.ohh(); Object.keys(AMIGOS).forEach((k, i) => setTimeout(() => { saltar(k); AMIGOS[k].userData.mano = 1; }, i * 120));
  await hablar([["Todos", "¡Vamos todos juntos a primaria!"]]);
  // primer día de primaria
  await blanco(1, 1.2);
  for (const k in AMIGOS) AMIGOS[k].userData.mano = 0;
  santino.rotation.set(0, Math.PI, 0);
  rotulo("Unos meses después... ¡el primer día de primaria!"); escenaMusica = "fin";
  await esperar(2300);
  toma(SAL, [0, 2.4, -3.3], [0, 0.7, 1.2]); viaje(SAL, [0, 1.7, -2.4], [0, 0.7, 1.2], 6);
  await blanco(0, 1.2);
  sonido.timbre(); rotulo("");
  Object.keys(AMIGOS).forEach((k, i) => setTimeout(() => { saltar(k); AMIGOS[k].userData.mano = 1; }, 300 + i * 150));
  await hablar([
    ["Seño", "¡Bienvenidos a primer grado! Hoy empieza una aventura nueva."],
    ["Santino", "¡Ya sé! ¡Y la vamos a vivir todos juntos!"],
  ]);
  // la despedida: entran juntos a la escuela. El video termina en luz y de ahí se pasa al FIN
  let enLuz = false;
  if (await VIDEO.ver("escuela", { tapado: (visto) => { if (!visto) return; fundido.style.transition = "none"; fundido.style.opacity = 1; enLuz = true; } }) && enLuz) await blanco(0, 1);
  sonido.fiesta(); rotulo("FIN · ¡Gracias por jugar, Santino!");
  const fuegos = setInterval(() => FX.brillo(SAL.x + (Math.random() - 0.5) * 6, SAL.y + 1.5 + Math.random() * 2, SAL.z + (Math.random() - 0.5) * 4, [0xffe14a, 0xff7fb0, 0x4aa8ef, 0x8fd66a][Math.floor(Math.random() * 4)]), 200);
  await esperar(4500); clearInterval(fuegos);
  await blanco(1, 1.2); rotulo("");
  await VIDEO.historia("fiesta"); // la fiesta con todos, después del FIN
  for (const k in AMIGOS) AMIGOS[k].userData.mano = 0;
  if(profe)profe.visible=anterior;
  for(const [obj,antes] of equipo)obj.visible=antes;
  cine.lugar = "mundo"; kira.visible = ver.k; lola.visible = ver.l; escenaMusica = "egreso";
  santino.rotation.set(0, J.rumbo, 0); santino.position.set(J.x, suelo(J.x, J.z), J.z);
  toma(B0, [J.x + Math.sin(J.rumbo) * -6, suelo(J.x, J.z) + 3, J.z + Math.cos(J.rumbo) * -6], [J.x, suelo(J.x, J.z) + 1, J.z]);
  await blanco(0, 1.2); fundido.style.transition = "";
}
function tickActos2(dt, t) {
  if (pausa || cine.activa || enCueva || dlg.abierto || tienda.abierta || !P.tut) return;
  // Alena y los numeros
  if (P.lapiz) {
    const d = saludar(acto3.alena, t, dt, !P.regla);
    if (d < 3 && !P.alenaHablo) { hablarConAlena(); return; }
    if (d < 3.2 && P.alenaHablo && !P.regla && P.nums.length >= 10) { if (!P.numRobados) roboNumeros(); else if (P.jefeMontana) finNumeros(); return; }
    if (!P.regla) acto3.golem.userData.dormido.forEach((zz, i) => { const f = (t * 0.45 + i / 3) % 1; zz.position.y = 3.0 + f * 1.4; zz.position.x = 0.5 + f * 0.6; zz.material.opacity = Math.sin(f * Math.PI); zz.material.transparent = true; });
    if (P.alenaHablo && !P.regla) for (const [i, o] of acto3.nums.entries()) {
      if (!o.m.visible) continue;
      o.m.rotation.y = Math.atan2(J.x-o.x,J.z-o.z)+Math.sin(t*1.7)*.17; o.m.position.y = o.y + Math.sin(t * 2 + o.x) * 0.15;
      if (Math.hypot(o.x - J.x, o.z - J.z) > 1.6) continue;
      P.nums.push(i); guardar(); aplicarActos2(); sonido.estrella(); voz(String(i + 1), 1.1, 1.3); FX.brillo(o.x, o.y, o.z); FX.anillo(o.x, o.y - 1, o.z, 0xffe14a, 2.2, 0.45); pintarEstrellas();
      if (P.nums.length >= 10) decir("💭 ¡Los diez números! Se los llevo a Alena.");
    }
  }
  // Tobias y la mancha
  // el portón: cerrado hasta tener la llave del Gólem
  if (!P.portonValle && Math.hypot(J.x - VALLE.porton[0], J.z - VALLE.porton[1]) < 6.5) {
    if (P.regla) { abrirPorton(); return; }
    decir("💭 El portón está cerrado con llave... ¿La tendrá el Gólem Contador de las Montañas?");
  }
  multitudValle(!!(JEFE.activo && JEFE.activo.id === "jefeValle"));
  const dT = saludar(acto4.tobias, t, dt, P.portonValle && !P.jefeValle);
  if (dT < 3.2 && P.portonValle && !P.tobiasHablo) { hablarConTobias(); return; }
  if (P.tobiasHablo && P.mancha.length >= 3 && !P.trompoVisto && !P.jefeValle && Math.hypot(J.x - PATIO[0], J.z - PATIO[1]) < 15) { caeTrompo(); return; }
  // puentes rotos al pueblo y a la laguna
  if (!P.campana) for (const pt of PUENTES_TIERRA) if (Math.min(Math.hypot(J.x - pt.A[0], J.z - pt.A[1]), Math.hypot(J.x - pt.B[0], J.z - pt.B[1])) < 5) decir("¡El puente está roto! Por ahora seguí con tu misión.");
  for (const c of acto4.chicos) {
    const u = c.g.userData, dx = c.x - J.x, dz = c.z - J.z, d = Math.hypot(dx, dz) || 0.001;
    let corre = false;
    if (P.tobiasHablo && P.mancha.length < 3 && !P.mancha.includes(c.nombre) && !KER.juego) {
      c.cansa -= dt; if (c.cansa < -1.5) c.cansa = 2.4 + Math.random() * 2;
      if (d < 7 && c.cansa > 0) {
        corre = true;
        const cx = c.x - PATIO[0], cz = c.z - PATIO[1], r = Math.hypot(cx, cz) || 1, borde = Math.max(0, (r - 6) / 4);
        // escapa de Santino y, cerca del borde, dobla para no quedar arrinconado
        let vx = dx / d - cx / r * borde * 1.4 + (-dz / d) * borde * (c.i % 2 ? 1 : -1), vz = dz / d - cz / r * borde * 1.4 + (dx / d) * borde * (c.i % 2 ? 1 : -1);
        const v = Math.hypot(vx, vz) || 1; c.x += vx / v * 3.0 * dt; c.z += vz / v * 3.0 * dt;
        const r2 = Math.hypot(c.x - PATIO[0], c.z - PATIO[1]); if (r2 > 10.7) { c.x = PATIO[0] + (c.x - PATIO[0]) / r2 * 10.7; c.z = PATIO[1] + (c.z - PATIO[1]) / r2 * 10.7; }
        c.g.rotation.y = Math.atan2(vx, vz);
      }
      if (d < 1.3) {
        P.mancha.push(c.nombre); guardar(); sonido.estrella(); FX.brillo(c.x, suelo(c.x, c.z) + 1, c.z); FX.anillo(c.x, suelo(c.x, c.z) + 0.2, c.z, 0xffe14a, 2, 0.4); pintarEstrellas();
        if (P.mancha.length >= 3) { finMancha(); return; }
        SENDEROS.mostrar();decir(`¡Mancha, ${c.nombre}! Van ${P.mancha.length} de 3.`);
      }
    } else if (!fiesta && d < 7) c.g.rotation.y += difAng(Math.atan2(-dx, -dz), c.g.rotation.y) * Math.min(1, dt * 5);
    u.x = c.x; u.z = c.z;
    c.g.position.set(c.x, suelo(c.x, c.z) + (corre ? Math.abs(Math.sin(t * 12 + c.i)) * 0.12 : fiesta ? Math.abs(Math.sin(t * 6 + c.i)) * 0.18 : 0), c.z);
    u.piernas.forEach((p, i) => (p.rotation.x = corre ? Math.sin(t * 13 + i * Math.PI) * 0.8 : 0));
    u.brazos.forEach((b, i) => (b.rotation.x = corre ? Math.sin(t * 13 + (i + 1) * Math.PI) * 0.7 : 0));
    if (fiesta) u.brazos.forEach((b, i) => (b.rotation.z = (i ? 1 : -1) * (2.5 + Math.sin(t * 8 + c.i) * 0.3)));
  }
  // la torre
  const dTorre = Math.hypot(J.x - TORRE[0], J.z - TORRE[1]);
  if (P.campana && !P.torre && !DUN.dentro && DUN.cercaPuerta()) {
    if (!llavesTorre()) decir(`La puerta tiene dos candados. ${!P.llavePueblo ? "Una llave está en el Pueblo del Guardapolvo. " : ""}${!P.llaveLaguna ? "Otra está en la Laguna de los Colores." : ""}`.trim());
    else if (DUN.candados.some((c) => c.visible)) { abrirCandados(); return; }
    else { DUN.entrar(P.torrePiso || 0); return; }
  }
  if (P.campana && (P.torre || P.final) && !P.final && !batalla && !DUN.dentro && dTorre < 25.5) { finalTorre(); return; }
  if (batalla) {
    PLAZA.tick(dt,t);
  } else if (P.final) nube.position.y = 15 + Math.sin(t * 1.2) * 0.6;
}


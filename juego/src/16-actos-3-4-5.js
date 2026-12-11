// ---------- actos 3, 4 y 5: Montanas de los Numeros, Valle del Recreo y Torre del Timbre ----------
for (const [k, v] of Object.entries({ alenaHablo: false, numeros: 0, regla: false, tobiasHablo: false, mancha: [], campana: false, final: false })) if (P[k] === undefined) P[k] = v;
if (!Array.isArray(P.nums)) P.nums = [];
if (P.numRobados === undefined) P.numRobados = !!P.regla; // en partidas viejas el Borrón ya podía aparecer
if (P.portonValle === undefined) P.portonValle = false;
if (P.cofreLaguna) P.llaveLaguna = true;
if (P.espada) P.papaHablo = true; // partidas de antes de que papá hablara primero
const llavesTorre = () => (P.llavePueblo && P.llaveLaguna) || P.torre || P.final || (P.torrePiso || 0) > 0;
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
const acto3 = { meseta: new THREE.Group(), alena: null, golem: new THREE.Group(), nums: [], faro: null };
{
  const [mx, mz] = MESETA, Y = -5.4;
  PISOS.push({ x: mx, z: mz, r: 24, y: Y, activo: () => P.lapiz });
  part(acto3.meseta, new THREE.CylinderGeometry(24, 26, 6, 56), 0x8fd65a, [mx, Y - 3, mz], { outline: false });
  part(acto3.meseta, new THREE.TorusGeometry(24, 0.35, 8, 64), 0xf4c430, [mx, Y + 0.05, mz], { r: [Math.PI / 2, 0, 0], outline: false });
  scene.add(acto3.meseta);
  acto3.alena = chico({ nombre: "Alena", piel: 0xfad9bd, pelo: 0xe0b45a, remera: 0x8fd66a, pantalon: 0x3f7fd9, peinado: "largo", nena: true, ojos: 0x3f7fb0, altura: 0.95 }, 148, -181);
  acto3.faro = faro(148, -181);
  const g = acto3.golem, gx = 140, gz = -181;
  const mg = MOLDES.golem.clone(true); g.add(mg); g.userData.modelo = mg; g.userData.ojos = []; g.userData.dormido = [];
  const c = etiqueta("Gólem Contador"); c.position.y = 3.5; g.add(c);
  g.scale.setScalar(1.7); // grande, para que se vea de lejos
  for (let i = 0; i < 3; i++) { const zz = icono("💤", 0.55 + i * 0.12); zz.position.set(0.5 + i * 0.25, 3.0 + i * 0.4, 0.3); g.add(zz); g.userData.dormido.push(zz); }
  g.userData.x = gx; g.userData.z = gz; g.position.set(gx, suelo(gx, gz), gz); g.rotation.y = 0.5; scene.add(g);
  colisiones.push({ x: gx, z: gz, r: 2.5 });
  // diez números desparramados por la meseta (p1) y donde caen cuando el Borrón los suelta (p2)
  const COL = ["#e8553f", "#f08a3c", "#f4c430", "#58b85c", "#4a9fe0", "#b06fd8", "#ff7fb0", "#3fb8a8", "#8a6ad8", "#e87a3c"];
  [[-14, 6], [12, -6], [-6, -14], [16, 8], [-18, -6], [4, -19], [-10, 16], [19, -12], [0, 0], [8, 17]].forEach(([dx, dz], i) => {
    const x = mx + dx, z = mz + dz, a = i / 10 * 6.283, m = cuboCon(String(i + 1), COL[i]);
    acto3.nums.push({ x, z, p1: [x, z], p2: [141 + Math.cos(a) * 5.5, -199 + Math.sin(a) * 5.5], m, y: Y + 1.3, faro: faro(x, z, 0.4, 12), aviso: 0 });
  });
  // para que la meseta no quede vacía: un ábaco gigante, una regla y pinos nevados alrededor
  const F = [];
  { const ab = new THREE.Group(); ab.position.set(mx - 17, Y, mz + 12); ab.rotation.y = 0.9; scene.add(ab); F.push(ab);
    for (const sx of [-2.2, 2.2]) part(ab, new THREE.BoxGeometry(0.35, 3.2, 0.35), 0x9a5a2a, [sx, 1.6, 0]);
    part(ab, new THREE.BoxGeometry(4.8, 0.35, 0.5), 0x9a5a2a, [0, 3.2, 0]); part(ab, new THREE.BoxGeometry(4.8, 0.35, 0.5), 0x9a5a2a, [0, 0.2, 0]);
    const cols = [0xe8553f, 0xf4c430, 0x58b85c, 0x4a9fe0, 0xb06fd8];
    for (let f = 0; f < 5; f++) { part(ab, new THREE.CylinderGeometry(0.05, 0.05, 4.1, 6), 0xdddddd, [0, 0.75 + f * 0.55, 0], { r: [0, 0, Math.PI / 2], outline: false });
      for (let k = 0; k < 5; k++) part(ab, sph(0.22), cols[f], [-1.6 + k * 0.42 + (k > 2 - f % 3 ? 1.1 : 0), 0.75 + f * 0.55, 0], { s: [0.7, 1, 1] }); }
    colisiones.push({ x: mx - 17, z: mz + 12, r: 2.3 }); }
  { const rg = new THREE.Group(); rg.position.set(mx + 17, Y + 0.25, mz + 13); rg.rotation.y = -0.4; scene.add(rg); F.push(rg);
    part(rg, new THREE.BoxGeometry(7, 0.5, 1.2), 0xf4c430, [0, 0, 0]);
    for (let k = 0; k <= 14; k++) part(rg, new THREE.BoxGeometry(0.06, 0.02, k % 2 ? 0.3 : 0.55), 0x3a2c1a, [-3.3 + k * 0.47, 0.26, -0.3], { outline: false });
    colisiones.push({ x: mx + 17, z: mz + 13, r: 1.6 }); }
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * 6.283 + 0.2, r = 29 + (i % 3) * 3, x = mx + Math.cos(a) * r, z = mz + Math.sin(a) * r, y = suelo(x, z);
    if (y < -6.6) continue;
    const pn = new THREE.Group(); pn.position.set(x, y, z); scene.add(pn); F.push(pn); const s2 = 1 + (i % 4) * 0.25;
    part(pn, new THREE.CylinderGeometry(0.25 * s2, 0.3 * s2, 1.2 * s2, 6), 0x7a4a26, [0, 0.6 * s2, 0]);
    [[1.7, 1.6, 1.6], [1.3, 1.4, 2.6], [0.85, 1.2, 3.5]].forEach(([rr, hh, yy]) => { part(pn, new THREE.ConeGeometry(rr * s2, hh * s2, 7), 0x3f8a5a, [0, yy * s2, 0]); part(pn, new THREE.ConeGeometry(rr * s2 * 0.55, hh * s2 * 0.45, 7), 0xf4f8ff, [0, (yy + hh * 0.3) * s2, 0], { outline: false }); });
    colisiones.push({ x, z, r: 0.6 * s2, tipo: "arbol", s: s2 * 1.4 });
  }
  fundir(F, mx, mz);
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
  toma(B0, [al.x + 5, y + 2.6, al.z + 6], [al.x - 2, y + 1.4, al.z - 3]);
  await hablar([["Alena", "¡Los diez números! Ahora se los damos al Gólem y..."]]);
  b.cae = 24; P.numRobados = true; sonido.mal();
  toma(B0, [b.x + 5, yb + 7, b.z + 21], [b.x, yb + 4, b.z]);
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
  const [px, pz] = PATIO, Y = -5.6;
  PISOS.push({ x: px, z: pz, r: 18, y: Y, activo: () => true });
  part(scene, new THREE.CylinderGeometry(18, 18.6, 2, 56), 0xf2b872, [px, Y - 1, pz], { outline: false });
  part(scene, new THREE.TorusGeometry(14, 0.18, 6, 64), 0xffffff, [px, Y + 0.03, pz], { r: [Math.PI / 2, 0, 0], outline: false });
  part(scene, new THREE.TorusGeometry(4, 0.18, 6, 40), 0xffffff, [px, Y + 0.03, pz], { r: [Math.PI / 2, 0, 0], outline: false });
  acto4.tobias = chico({ nombre: "Tobías", piel: 0xe2b48c, pelo: 0x2a1c12, remera: 0x3f4a8a, pantalon: 0x2d3a66, peinado: "corto", altura: 1.5 }, px - 9, pz + 9, "???");
  const c2 = etiqueta("Tobías, de sexto"); c2.position.y = 1.35; c2.visible = false; acto4.tobias.add(c2); acto4.tobias.userData.cartel2 = c2;
  acto4.faro = faro(px - 9, pz + 9);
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
  decir("¡A la mancha! Tocá a los tres chicos.");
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
    borron(x, z, i % 3 === 0 ? 1.5 : 1.0); const b = borrones[borrones.length - 1]; b.final = true; acto5.finales.push(b);
  }
}
function caraNube(buena) {
  for (const o of nube.userData.mallas) o.material = buena ? nube.userData.buena : nube.userData.mala;
}
function aplicarActos2() {
  acto3.meseta.visible = acto3.alena.visible = acto3.golem.visible = P.lapiz;
  acto3.faro.visible = P.lapiz && (!P.alenaHablo || (!P.regla && P.nums.length >= 10));
  acto3.nums.forEach((o, i) => {
    const q = P.jefeMontana ? o.p2 : o.p1; o.x = q[0]; o.z = q[1]; o.faro.position.x = q[0]; o.faro.position.z = q[1];
    const v = P.lapiz && P.alenaHablo && !P.regla && (!P.numRobados || P.jefeMontana) && !P.nums.includes(i);
    o.m.visible = v; o.faro.visible = v; o.m.position.set(o.x, o.y, o.z);
  });
  acto3.golem.userData.modelo.scale.y = P.regla ? 1 : 0.8; acto3.golem.userData.modelo.rotation.x = P.regla ? 0 : 0.12; acto3.golem.userData.ojos.forEach((e) => (e.visible = P.regla)); acto3.golem.userData.dormido.forEach((e) => (e.visible = !P.regla));
  acto4.faro.visible = P.regla && !P.tobiasHablo;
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
async function finalTorre() {
  cineOn();
  const [tx, tz] = TORRE, y = suelo(J.x, J.z), dx = J.x - tx, dz = J.z - tz, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
  const alto = new THREE.Vector3(tx + ux * 13, y + 12, tz + uz * 13);
  caraNube(false); nube.position.copy(alto); nube.visible = true; nube.scale.setScalar(0.01); nube.lookAt(J.x, y + 1.3, J.z);
  elTormenta.className = "oscuro"; trueno();
  toma(B0, [J.x + ux * 6 + uz * 2.2, y + 1.3, J.z + uz * 6 - ux * 2.2], [alto.x, alto.y - 2.5, alto.z]);
  await tw(1.6, (k) => nube.scale.setScalar(Math.max(0.01, suave(k) * 0.8)));
  await hablar([
    ["Nube de los Nervios", "¡Jua, jua, jua! ¡Llegaste a mi torre! ¿No te da nervios la primaria?"],
    ["Santino", "Un poquito. Pero ya conozco las letras, sé contar y tengo amigos y un padrino."],
    ["Nube de los Nervios", "¡Uy, uy, uy! ¡Entonces tomá mis últimos borrones!"],
  ]);
  for (const b of acto5.finales) { rayo(b.cx, b.cz, alto); despertar(b); b.g.position.set(b.cx, suelo(b.cx, b.cz), b.cz); await esperar(380); }
  batalla = { alto, base: 0.8 }; window.__batalla = true; elTormenta.style.opacity = 0.45; cineOff();
  decir("¡Limpiá los seis borrones de la Nube!");
}
async function victoria() {
  const [tx, tz] = TORRE, y = suelo(J.x, J.z), alto = batalla.alto; batalla = null; window.__batalla = false; elTormenta.style.opacity = "";
  cineOn(); nube.lookAt(J.x, y + 1.3, J.z);
  const dx = J.x - tx, dz = J.z - tz, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
  toma(B0, [J.x + ux * 6 + uz * 2.2, y + 1.3, J.z + uz * 6 - ux * 2.2], [alto.x, alto.y - 3, alto.z]);
  await tw(1.2, (k) => nube.scale.setScalar(0.35 - 0.05 * k));
  await hablar([["Nube de los Nervios", "¡Ay! Me quedé sin borrones... La verdad es que estaba nerviosa. ¡Es que todo es tan nuevo!"]]);
  caraNube(true); sonido.magia(); elTormenta.className = ""; FX.brillo(alto.x, alto.y, alto.z, 0xffffff);
  tw(1.5, (k) => { nube.position.y = alto.y - 6 * suave(k); nube.scale.setScalar(0.3 + 0.12 * suave(k)); });
  await hablar([
    ["Santino", "A mí también me hacía cosquillas la panza. Pero los nervios chiquitos se pasan jugando y aprendiendo."],
    ["Nube de los Nervios", "¿Entonces... puedo ir con ustedes a primaria?"],
    ["Santino", "¡Obvio! Vení con nosotros. ¡Ahora toco la campana!"],
  ]);
  sonido.timbre(); FX.sacudir(0.2);
  // llegan los amigos y festejan alrededor
  fiesta = true; escenaMusica = "egreso";
  const todos = [acto2.martina, acto3.alena, acto4.tobias, ...acto4.chicos.map((c) => c.g)];
  todos.forEach((g, i) => {
    const a = Math.atan2(ux, uz) + (i - 2.5) * 0.42, x = J.x + Math.sin(a) * 3.6, z = J.z + Math.cos(a) * 3.6;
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
  rotulo("¡Feliz egreso, Santino!"); sonido.fiesta();
  const fuegos = setInterval(() => { const a = Math.random() * 6.28; FX.brillo(J.x + Math.cos(a) * (3 + Math.random() * 5), y + 2 + Math.random() * 5, J.z + Math.sin(a) * (3 + Math.random() * 5), [0xffe14a, 0xff7fb0, 0x4aa8ef, 0x8fd66a][Math.floor(Math.random() * 4)]); }, 180);
  await esperar(6000); clearInterval(fuegos); rotulo("");
  if (!P.final) await epilogo();
  escenaMusica = ""; P.final = true; P.monedas += 50; guardar(); aplicarActos2(); cineOff();
  decir("¡Ganaste! Podés seguir paseando, juntar estrellas y visitar a todos.");
}
// epílogo: Santino vuelve a la salita y después llega el primer día de primaria
async function epilogo() {
  const blanco = async (v, dur = 1.1) => { fundido.style.transition = `opacity ${dur}s`; fundido.style.opacity = v; await esperar(dur * 1000 + 80); };
  await blanco(1, 1.4);
  const ver = { k: kira.visible, l: lola.visible }; kira.visible = lola.visible = false;
  cine.lugar = "sala"; clase.dibujan = false; dib.hasta(1); escenaMusica = "salita";
  for (const k in AMIGOS) { AMIGOS[k].userData.mano = 0; AMIGOS[k].userData.charla = false; }
  santino.position.set(SAL.x - 0.45, SAL.y - 0.06, SAL.z + 1.62); santino.rotation.set(0.35, Math.PI, 0);
  toma(SAL, [-2.3, 1.9, 3.3], [0.7, 0.9, -1.6]);
  await blanco(0, 1.4);
  rotulo("De vuelta en la salita..."); await esperar(1600); rotulo("");
  toma(SAL, [-1.7, 1.2, 0.3], [-0.45, 0.92, 1.6]); viaje(SAL, [-1.3, 1.12, 0.7], [-0.45, 0.94, 1.6], 5);
  await hablar([["Seño", "¿Santino? ¿Estabas en las nubes?"]]);
  await tw(0.5, (k) => (santino.rotation.x = 0.35 * (1 - k)));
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
  sonido.fiesta(); rotulo("FIN · ¡Gracias por jugar, Santino!");
  const fuegos = setInterval(() => FX.brillo(SAL.x + (Math.random() - 0.5) * 6, SAL.y + 1.5 + Math.random() * 2, SAL.z + (Math.random() - 0.5) * 4, [0xffe14a, 0xff7fb0, 0x4aa8ef, 0x8fd66a][Math.floor(Math.random() * 4)]), 200);
  await esperar(4500); clearInterval(fuegos);
  await blanco(1, 1.2); rotulo("");
  for (const k in AMIGOS) AMIGOS[k].userData.mano = 0;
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
      o.m.rotation.y = t * 1.2; o.m.position.y = o.y + Math.sin(t * 2 + o.x) * 0.15;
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
    if (P.tobiasHablo && P.mancha.length < 3 && !P.mancha.includes(c.nombre)) {
      c.cansa -= dt; if (c.cansa < -1.5) c.cansa = 2.4 + Math.random() * 2;
      if (d < 7 && c.cansa > 0) {
        corre = true;
        const cx = c.x - PATIO[0], cz = c.z - PATIO[1], r = Math.hypot(cx, cz) || 1, borde = Math.max(0, (r - 9) / 6);
        // escapa de Santino y, cerca del borde, dobla para no quedar arrinconado
        let vx = dx / d - cx / r * borde * 1.4 + (-dz / d) * borde * (c.i % 2 ? 1 : -1), vz = dz / d - cz / r * borde * 1.4 + (dx / d) * borde * (c.i % 2 ? 1 : -1);
        const v = Math.hypot(vx, vz) || 1; c.x += vx / v * 3.0 * dt; c.z += vz / v * 3.0 * dt;
        const r2 = Math.hypot(c.x - PATIO[0], c.z - PATIO[1]); if (r2 > 15.5) { c.x = PATIO[0] + (c.x - PATIO[0]) / r2 * 15.5; c.z = PATIO[1] + (c.z - PATIO[1]) / r2 * 15.5; }
        c.g.rotation.y = Math.atan2(vx, vz);
      }
      if (d < 1.3) {
        P.mancha.push(c.nombre); guardar(); sonido.estrella(); FX.brillo(c.x, suelo(c.x, c.z) + 1, c.z); FX.anillo(c.x, suelo(c.x, c.z) + 0.2, c.z, 0xffe14a, 2, 0.4); pintarEstrellas();
        if (P.mancha.length >= 3) { finMancha(); return; }
        decir(`¡Mancha, ${c.nombre}! Van ${P.mancha.length} de 3.`);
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
    const quedan = acto5.finales.filter((b) => b.muere !== -1).length, y = suelo(J.x, J.z);
    batalla.base += (0.35 + 0.45 * quedan / 6 - batalla.base) * Math.min(1, dt * 3);
    nube.scale.setScalar(batalla.base * (1 + Math.sin(t * 3) * 0.03)); nube.position.y = batalla.alto.y + Math.sin(t * 1.4) * 0.8; nube.lookAt(J.x, y + 1.3, J.z);
    if (quedan === 0) { victoria(); return; }
  } else if (P.final) nube.position.y = 15 + Math.sin(t * 1.2) * 0.6;
}


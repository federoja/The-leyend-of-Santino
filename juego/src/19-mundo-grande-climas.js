// ---------- paso 2: mundo mas grande (Pueblo del Guardapolvo, Laguna de los Colores) y un clima por lugar ----------
const PC = TIERRAS[0].c, LC = TIERRAS[1].c, AGUA = TIERRAS[1].alto - 0.9;
const PASO2 = { vecinos: [], plataformas: [], cofre: null, tapa: null, agua: null, seguro: [0, 5] };
if (!Array.isArray(P.vecinos)) P.vecinos = [];

// --- caminitos desde el camino principal hasta los lugares nuevos
function caminito(puntos, ancho = 1.3, color = 0xecd9a4) {
  const curva = new THREE.CatmullRomCurve3(puntos.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  const n = Math.ceil(curva.getLength()), pos = [], idx = [], p = new THREE.Vector3(), tg = new THREE.Vector3();
  for (let i = 0; i <= n; i++) {
    curva.getPointAt(i / n, p); curva.getTangentAt(i / n, tg);
    const nx = -tg.z, nz = tg.x;
    for (const s of [-1, 1]) { const x = p.x + nx * ancho * s, z = p.z + nz * ancho * s; pos.push(x, hT(x, z) + 0.14, z); }
    if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, toon(color, { side: THREE.DoubleSide })); m.receiveShadow = true; scene.add(m);
  return curva;
}
caminito([[pathX(-42) - 1.5, -42], [-45, -38], [-90, -52], [-125, -44], [PC[0] + 46, PC[1] + 2]]);
caminito([[pathX(-58) + 1.5, -58], [60, -66], [120, -52], [180, -56], [LC[0] - 40, LC[1] + 2]]);
const PUENTES_TIERRA = [];
function puenteTierra(puntos) {
  const seg = [];
  for (let i = 0; i < puntos.length - 1; i++) { const [x0, z0] = puntos[i], [x1, z1] = puntos[i + 1], n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.5); for (let k = 0; k < n; k++) seg.push([x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n]); }
  let i0 = -1, i1 = -1; seg.forEach(([x, z], i) => { if (hT(x, z) < -6.85) { if (i0 < 0) i0 = i; i1 = i; } });
  if (i0 < 0) return;
  const A = seg[Math.max(0, i0 - 5)], B = seg[Math.min(seg.length - 1, i1 + 5)], ya = Math.max(-6.75, hT(A[0], A[1])) + 0.15, yb = Math.max(-6.75, hT(B[0], B[1])) + 0.15;
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), N = Math.floor((L - 0.3) / 0.55), g = new THREE.Group();
  g.position.set((A[0] + B[0]) / 2, (ya + yb) / 2, (A[1] + B[1]) / 2); g.lookAt(B[0], yb, B[1]); scene.add(g); lejano(g, g.position.x, g.position.z);
  const tabla = new THREE.BoxGeometry(2.6, 0.14, 0.46), mat = toon(0xb07a42), d = new THREE.Object3D();
  const puntas = [], medio = [];
  for (let i = 0; i < N; i++) { const z = -L / 2 + 0.3 + i * 0.55; (z < -L / 2 + 2.6 || z > L / 2 - 2.6 ? puntas : medio).push(z); }
  const hacer = (lista) => { const m = new THREE.InstancedMesh(tabla, mat, lista.length), o = new THREE.InstancedMesh(tabla, bordeInst(0.03), lista.length);
    lista.forEach((z, i) => { d.position.set(0, 0, z); d.rotation.set(0, (i % 3 - 1) * 0.03, 0); d.updateMatrix(); m.setMatrixAt(i, d.matrix); o.setMatrixAt(i, d.matrix); }); g.add(m, o); return [m, o]; };
  hacer(puntas); const [mm, mo] = hacer(medio);
  for (const sx of [-1.35, 1.35]) {
    part(g, new THREE.CylinderGeometry(0.07, 0.07, L, 6), 0x8a5a2b, [sx, 0.85, 0], { r: [Math.PI / 2, 0, 0] });
    for (let z = -L / 2; z <= L / 2 + 0.01; z += L / Math.ceil(L / 3)) { part(g, new THREE.CylinderGeometry(0.11, 0.13, 3.2, 6), 0x7a4a26, [sx, -0.7, z]); }
  }
  const cartel = poste(A[0] + (B[0] - A[0]) / L * 1.2 + 1.8, A[1] + (B[1] - A[1]) / L * 1.2, "🚧");
  const pt = { A, B, L, medio: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], n: [-(B[1] - A[1]) / L, (B[0] - A[0]) / L], cartel,
    armar: (k) => { const c = Math.round(medio.length * k); mm.count = mo.count = c; mm.visible = mo.visible = c > 0; } };
  pt.armar(P.campana ? 1 : 0); if (cartel) cartel.visible = !P.campana;
  PUENTES2.push({ a: A, b: B, ya, yb, activo: () => !!P.campana });
  PUENTES_TIERRA.push(pt);
}
puenteTierra([[-45, -38], [-90, -52], [-125, -44], [PC[0] + 46, PC[1] + 2]]);
puenteTierra([[60, -66], [120, -52], [180, -56], [LC[0] - 40, LC[1] + 2]]);
poste(pathX(-42) - 3.5, -40, "🏫"); poste(pathX(-58) + 3.5, -60, "🌈");

// --- pasto en el resto de la isla: afuera del rectangulo del pasto principal
{
  const blade = new THREE.PlaneGeometry(0.16, 0.62, 1, 3); blade.translate(0, 0.31, 0);
  const bp = blade.attributes.position;
  for (let i = 0; i < bp.count; i++) { const t = bp.getY(i) / 0.62; bp.setX(i, bp.getX(i) * (1 - t * 0.92)); }
  const N = 90000, mesh = new THREE.InstancedMesh(blade, grassMat, N), rand = new Float32Array(N), d = new THREE.Object3D(), az = mulberry32(77);
  let n = 0, intentos = 0;
  while (n < N && intentos++ < N * 8) {
    const x = -205 + az() * 410, z = -330 + az() * 350;
    if (x > -112 && x < 112 && z > -172 && z < 16) continue; // ahi ya hay pasto
    const y = hT(x, z);
    if (y < -6.4) continue;
    if (Math.hypot(x - 150, z + 212) < 46 || Math.hypot(x - PATIO[0], z - PATIO[1]) < 19 || Math.hypot(x - TORRE[0], z - TORRE[1]) < 27 || Math.hypot(x - MESETA[0], z - MESETA[1]) < 25) continue;
    if (Math.abs(x - pathX(z)) < 1.7) continue;
    d.position.set(x, y, z); d.rotation.set(0, az() * 3.14, 0);
    const s = 0.55 + az() * 0.45; d.scale.set(s * 2.0, s * 1.15, s); d.updateMatrix(); mesh.setMatrixAt(n, d.matrix); rand[n] = az(); n++;
  }
  mesh.count = n; blade.setAttribute("aRand", new THREE.InstancedBufferAttribute(rand, 1));
  mesh.frustumCulled = false; scene.add(mesh); scene.userData.pasto3 = mesh; PASO2.nPasto3 = n;
}
// --- pasto de las tierras nuevas
{
  const blade = new THREE.PlaneGeometry(0.16, 0.62, 1, 3); blade.translate(0, 0.31, 0);
  const bp = blade.attributes.position;
  for (let i = 0; i < bp.count; i++) { const t = bp.getY(i) / 0.62; bp.setX(i, bp.getX(i) * (1 - t * 0.92)); }
  const N = 60000, mesh = new THREE.InstancedMesh(blade, grassMat, N), rand = new Float32Array(N), d = new THREE.Object3D(), az = mulberry32(41);
  let n = 0, intentos = 0;
  while (n < N && intentos++ < N * 6) {
    const t = TIERRAS[n % 2], a = az() * 6.283, rr = Math.sqrt(az()) * t.r * 0.9, x = t.c[0] + Math.cos(a) * rr, z = t.c[1] + Math.sin(a) * rr, y = hT(x, z);
    if (y < -5.8) continue;
    if (t.id === "pueblo" && Math.hypot(x - PC[0], z - PC[1]) < 15) continue;
    if (t.id === "laguna" && y < AGUA + 0.25) continue;
    d.position.set(x, y, z); d.rotation.set(0, az() * 3.14, 0);
    const s = 0.45 + az() * 0.4; d.scale.set(s * 1.3, s, s); d.updateMatrix(); mesh.setMatrixAt(n, d.matrix); rand[n] = az(); n++;
  }
  mesh.count = n; blade.setAttribute("aRand", new THREE.InstancedBufferAttribute(rand, 1));
  mesh.frustumCulled = false; scene.add(mesh); scene.userData.pasto2 = mesh; PASO2.nPasto = n;
}

// --- Pueblo del Guardapolvo: la primaria, la plaza con el pozo y las casas de los chicos de guardapolvo
const pueblo = (async () => {
  const C = (n, col) => KKR.casa + (col ? `${col}/building_${n}_${col}.gltf` : `neutral/building_${n}.gltf`);
  const [cx, cz] = PC, mirar = (x, z) => Math.atan2(cx - x, cz - z);
  const lista = [
    // [archivo, angulo (grados, 0 = norte), distancia, escala, cartel]
    [C("castle", "blue"), 180, 30, 6.5, "Escuela Primaria"],
    [C("home_A", "red"), 225, 24, 8], [C("home_B", "yellow"), 252, 25, 8], [C("market", "green"), 290, 22, 7.5, "Librería"],
    [C("tavern", "red"), 322, 24, 7, "Panadería"], [C("home_A", "blue"), 140, 25, 8], [C("home_B", "green"), 115, 26, 8],
    [C("blacksmith", "yellow"), 50, 25, 7, "Taller"], [C("home_A", "yellow"), 25, 26, 8], [C("windmill", "green"), 330, 44, 7],
    [C("home_B", "red"), 205, 44, 8], [C("watermill", "blue"), 150, 46, 7],
  ];
  const [pozo, ...plantillas] = await Promise.all([kk(C("well", "blue")), ...lista.map((l) => kk(l[0]))]);
  ponerKK(pozo, cx, cz, 6.5, 0); colisiones.push({ x: cx, z: cz, r: 2.6 });
  lista.forEach(([, ang, dist, esc, cartel], i) => {
    const a = ang * Math.PI / 180, x = cx + Math.sin(a) * dist, z = cz - Math.cos(a) * dist;
    const g = ponerKK(plantillas[i], x, z, esc, mirar(x, z));
    if (!g) return;
    const caja = new THREE.Box3().setFromObject(g), r = Math.max(caja.max.x - caja.min.x, caja.max.z - caja.min.z) * 0.42;
    colisiones.push({ x, z, r });
    if (cartel) { const e = etiqueta(cartel, 320); e.position.set(x, caja.max.y + 0.8, z); e.scale.multiplyScalar(2.2); scene.add(e); lejano(e, x, z); }
  });
  // cosas de pueblo: barriles, cajones, bolsas y banderas
  const props = await Promise.all(["props/barrel.gltf", "props/crate_A_big.gltf", "props/sack.gltf", "props/flag_red.gltf", "props/flag_yellow.gltf", "props/flag_blue.gltf", "props/bucket_water.gltf"].map((p) => kk(KKR.deco + p)));
  [[0, 296, 15], [1, 300, 17.5], [2, 285, 16.5], [0, 60, 18], [1, 64, 20], [6, 10, 6], [2, 330, 17]].forEach(([k, ang, dist]) => {
    const a = ang * Math.PI / 180, x = cx + Math.sin(a) * dist, z = cz - Math.cos(a) * dist; ponerKK(props[k], x, z, 5, a); colisiones.push({ x, z, r: 0.9 });
  });
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.2, x = cx + Math.sin(a) * 13, z = cz - Math.cos(a) * 13; ponerKK(props[3 + (i % 3)], x, z, 5, a); }
  // arboles y arbustos alrededor
  const [arbA, arbB, arbC, arbusto, piedra] = await Promise.all(["Tree_1_A_Color1", "Tree_2_A_Color1", "Tree_3_A_Color1", "Bush_1_A_Color1", "Rock_1_A_Color1"].map((n) => kk(KKR.bosque + n + ".gltf")));
  const az = mulberry32(91), arboles = [[], [], []], arbustos = [], piedras = [];
  for (let i = 0; i < 140; i++) {
    const a = az() * 6.283, r = 30 + az() * 62, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
    if (hT(x, z) < -5 || colisiones.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + 3)) continue;
    if (Math.abs(z - cz) < 5 && x > cx) continue;                     // la entrada desde el camino
    const k = az();
    if (k < 0.55) { const s = 1.4 + az() * 1.1; arboles[i % 3].push([x, z, s, az() * 6.3]); colisiones.push({ x, z, r: 0.55 * s, tipo: "arbol", s }); }
    else if (k < 0.85) arbustos.push([x, z, 1.5 + az(), az() * 6.3]);
    else { const s = 1 + az() * 1.5; piedras.push([x, z, s, az() * 6.3]); colisiones.push({ x, z, r: 0.6 * s, tipo: "roca", s }); }
  }
  sembrarKK(arbA, arboles[0]); sembrarKK(arbB, arboles[1]); sembrarKK(arbC, arboles[2]); sembrarKK(arbusto, arbustos); sembrarKK(piedra, piedras);
})();

// los chicos del pueblo, de guardapolvo: cuentan como es la primaria
[["Valen", 0xf3d2b3, 0x2b1d14, "corto", false, 1.22, 200, 9, [
  ["Valen", "¡Hola! Soy Valen y voy a segundo grado."],
  ["Valen", "En primaria usamos guardapolvo blanco. ¡Así todos saben que somos de la escuela!"]]],
 ["Cami", 0xe9c09a, 0x6b3a1e, "colitas", true, 1.18, 300, 8, [
  ["Cami", "Soy Cami. ¿Sabés qué es el timbre? Suena y salimos al recreo."],
  ["Cami", "Cuando vuelve a sonar, volvemos al aula. ¡Hay horarios para todo!"]]],
 ["Tomi", 0xf6d6bd, 0x9a6a3a, "rulos", false, 1.3, 60, 9, [
  ["Tomi", "Yo soy Tomi, de tercero. Tenemos cuaderno, cartuchera, lápices de colores... ¡de todo!"],
  ["Tomi", "Al principio escribís despacito. Después te sale solo, ¡vas a ver!"]]],
 ["Mía", 0xd9a77f, 0x1f1510, "largo", true, 1.15, 120, 8.5, [
  ["Mía", "¡Hola! Soy Mía. El primer día yo tenía un poquito de nervios."],
  ["Mía", "Pero la seño te ayuda y hacés un montón de amigos nuevos. ¡Te va a encantar!"]]],
].forEach(([nombre, piel, pelo, peinado, nena, altura, ang, dist, lineas]) => {
  const a = ang * Math.PI / 180, x = PC[0] + Math.sin(a) * dist, z = PC[1] - Math.cos(a) * dist;
  const g = nene({ nombre, piel, pelo, remera: 0xf7f8fc, pantalon: 0x3b4f7a, peinado, nena, altura, zapas: 0x3a3a3a });
  g.userData.x = x; g.userData.z = z; g.position.set(x, suelo(x, z), z); g.rotation.y = Math.atan2(PC[0] - x, PC[1] - z) + Math.PI;
  const c = etiqueta(nombre); c.position.y = altura + 0.45; g.add(c);
  PASO2.vecinos.push({ vecino: true, nombre, x, z, g, lineas, file: "vecino" }); lejano(g, x, z);
});
async function hablarVecino(v) {
  pausa = true; J.rumbo = Math.atan2(v.x - J.x, v.z - J.z); v.g.rotation.y = Math.atan2(J.x - v.x, J.z - v.z);
  await hablar(v.lineas);
  pausa = false;
  if (!P.vecinos.includes(v.nombre)) {
    P.vecinos.push(v.nombre); guardar(); ganarMoneda(5); FX.brillo(J.x, suelo(J.x, J.z) + 1.4, J.z);
    decir(P.vecinos.length >= 4 ? "¡Hablaste con todos los chicos del pueblo! Ya sabés un montón de la primaria." : `¡5 monedas! Te faltan ${4 - P.vecinos.length} chicos para conocer.`);
    if (P.vecinos.length >= 4) gesticular("festejo", 1.6);
  }
}
// borrones de las afueras del pueblo
[[-150, -20, 1.0, "comun"], [-160, -75, 0.9, "tinta"], [-200, -110, 1.0, "saltarin"], [-265, -95, 1.0, "coraza"], [-280, -20, 1.6, "grande"],
 [-240, 20, 0.9, "tinta"], [-185, 15, 1.0, "saltarin"]].forEach(([x, z, s, clase]) => { borron(x, z, s); prepararBorron(borrones[borrones.length - 1], clase); });

// --- Laguna de los Colores: agua de arcoiris, hojas para saltar, una plataforma que va y viene y un cofre en la isla
const matLaguna = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { t: { value: 0 } },
  vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `uniform float t; varying vec2 vP;
    vec3 arcoiris(float h){ return 0.5 + 0.5 * cos(6.2832 * (h + vec3(0.0, 0.33, 0.67))); }
    void main(){ float r = length(vP), a = atan(vP.y, vP.x);
      float h = r * 0.035 - t * 0.04 + sin(a * 3.0 + t * 0.5) * 0.04;
      vec3 c = mix(arcoiris(h), vec3(1.0), 0.42);
      float onda = smoothstep(0.92, 1.0, sin(r * 1.3 - t * 2.2) * 0.5 + 0.5);
      c = mix(c, vec3(1.0), onda * 0.35);
      c = mix(c, vec3(1.0), smoothstep(30.0, 33.0, r) * 0.6);
      gl_FragColor = vec4(c, 0.88);
      #include <colorspace_fragment>
    }`,
});
{
  const agua = PASO2.agua = new THREE.Mesh(new THREE.CircleGeometry(33, 96), matLaguna);
  agua.rotation.x = -Math.PI / 2; agua.position.set(LC[0], AGUA, LC[1]); agua.renderOrder = 1; scene.add(agua);
  // la isla del medio
  const isla = new THREE.Group(); isla.position.set(LC[0], AGUA, LC[1]); scene.add(isla);
  part(isla, new THREE.CylinderGeometry(5.2, 5.8, 4, 40), 0x7fcf5a, [0, -1.4, 0]);
  part(isla, new THREE.CylinderGeometry(5.9, 6.0, 0.4, 40), 0xf3e6b8, [0, -1.0, 0], { outline: false });
  PISOS.push({ x: LC[0], z: LC[1], r: 5.2, y: AGUA + 0.6, activo: () => true });
  // hojas de nenufar para ir saltando (hay que saltar: entre una y otra hay agua)
  const colsHoja = [0x58b85c, 0x6fcf6a, 0x4aa85a];
  const hojas = [[-28.4, 0], [-24.8, 0], [-21.2, 0]];
  hojas.forEach(([dx, dz], i) => {
    const x = LC[0] + dx, z = LC[1] + dz;
    const h = part(scene, new THREE.CylinderGeometry(1.4, 1.4, 0.18, 28), colsHoja[i % 3], [x, AGUA + 0.1, z]);
    const flor = part(h, sph(0.28), 0xff9fd0, [0.5, 0.2, 0.3], { outline: false }); flor.scale.y = 0.6;
    PISOS.push({ x, z, r: 1.4, y: AGUA + 0.19, activo: () => true });
  });
  // la plataforma que va y viene, entre las hojas y la isla
  kk(KKR.plat + "blue/platform_4x4x1_blue.gltf").then((pl) => {
    const g = ponerKK(pl, LC[0] - 12.3, LC[1], 0.8, 0, AGUA - 0.55);
    const pis = { x: LC[0] - 12.3, z: LC[1], r: 1.7, y: AGUA + 0.27, activo: () => true, mueve: true, g, x0: LC[0] - 12.3, amp: 3.7 };
    PISOS.push(pis); PASO2.plataformas.push(pis);
  });
  // el cofre en la isla
  kk(KKR.mazmo + "chest.gltf").then((pl) => {
    const g = PASO2.cofre = ponerKK(pl, LC[0] + 1.5, LC[1] - 1, 1.0, -Math.PI / 2, AGUA + 0.6);
    if (!g) return;
    g.traverse((o) => { if (o.isMesh && /lid|top|tapa/i.test(o.name)) PASO2.tapa = o; });
    if (P.cofreLaguna && PASO2.tapa) PASO2.tapa.rotation.x = -1.2;
  });
  // arcos de colores en la orilla y la playa de entrada
  Promise.all(["red/arch_wide_red", "yellow/arch_wide_yellow", "green/arch_wide_green", "blue/arch_wide_blue"].map((n) => kk(KKR.plat + n + ".gltf"))).then((arcos) => {
    arcos.forEach((pl, i) => { const a = Math.PI + (i - 1.5) * 0.5, x = LC[0] + Math.cos(a) * 40, z = LC[1] + Math.sin(a) * 40; ponerKK(pl, x, z, 1.6, -a + Math.PI / 2); });
  });
  Promise.all(["Bush_2_A_Color1", "Bush_4_A_Color1", "Rock_3_A_Color1", "Tree_4_A_Color1", "Tree_2_C_Color1"].map((n) => kk(KKR.bosque + n + ".gltf"))).then(([b1, b2, roca, arb1, arb2]) => {
    const az = mulberry32(55), L = [[], [], [], [], []];
    for (let i = 0; i < 150; i++) {
      const a = az() * 6.283, r = 37 + az() * 52, x = LC[0] + Math.cos(a) * r, z = LC[1] + Math.sin(a) * r;
      if (hT(x, z) < -5 || Math.abs(z - LC[1]) < 6 && x < LC[0]) continue;
      if (colisiones.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + 2.5)) continue;
      const k = Math.floor(az() * 5), s = k >= 3 ? 1.4 + az() : 1.2 + az() * 1.2;
      L[k].push([x, z, s, az() * 6.3]); if (k >= 2) colisiones.push({ x, z, r: (k === 2 ? 0.7 : 0.55) * s, tipo: k === 2 ? "roca" : "arbol", s });
    }
    [b1, b2, roca, arb1, arb2].forEach((pl, i) => sembrarKK(pl, L[i]));
  });
  // flores de colores en la orilla
  const cols = [0xff7fb0, 0xffd84a, 0x9d8cff, 0x7fd8ff, 0xff9a4a], geo = sph(0.11), d = new THREE.Object3D(), az = mulberry32(13);
  for (const c of cols) {
    const im = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: c }), 120);
    for (let i = 0; i < 120; i++) { const a = az() * 6.283, r = 34 + az() * 26, x = LC[0] + Math.cos(a) * r, z = LC[1] + Math.sin(a) * r; d.position.set(x, hT(x, z) + 0.35, z); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
    scene.add(im);
  }
}
const aguaEn = (x, z) => Math.hypot(x - LC[0], z - LC[1]) < 33 && hT(x, z) < AGUA - 0.05 && pisoEn(x, z) < -90;
[[205, -20, 1.0, "tinta"], [215, -95, 1.0, "saltarin"], [300, -100, 0.9, "coraza"], [310, -10, 1.0, "tinta"], [250, 10, 1.5, "grande"]]
  .forEach(([x, z, s, clase]) => { borron(x, z, s); prepararBorron(borrones[borrones.length - 1], clase); });
async function abrirCofre() {
  P.cofreLaguna = true; guardar(); pausa = true; sonido.magia(); SENTIR.cofre(LC[0] + 1.5, AGUA + 0.6, LC[1] - 1);
  const t0 = PASO2.tapa;
  await tw(0.5, (q) => { if (t0) t0.rotation.x = -1.2 * suave(q); else PASO2.cofre.scale.setScalar(1.0 * (1 + 0.15 * Math.sin(q * Math.PI))); });
  const y = AGUA + 1.6; for (let i = 0; i < 6; i++) setTimeout(() => FX.brillo(LC[0] + 1.5, y, LC[1] - 1, [0xffe14a, 0xff7fb0, 0x7fd8ff][i % 3]), i * 120);
  ganarMoneda(40); P.llaveLaguna = true; guardar(); mostrarPremio("llaveLaguna"); pausa = false; gesticular("festejo", 1.6);
  decir("💭 ¡El cofre de la laguna! ¡40 monedas y la llave rosa de la Torre!");
}

// --- un clima para cada lugar: color del cielo, luz y particulas
const hemi = scene.children.find((o) => o.isHemisphereLight);
const AMB0 = { hor: HORIZON.clone(), top: sky.material.uniforms.top.value.clone(), mid: sky.material.uniforms.mid.value.clone(), hemi: hemi.intensity, sol: sun.intensity, solC: sun.color.clone() };
const AMBIENTES = [
  { id: "bosque", c: [-160, -230], r: 90, hor: 0x46548f, top: 0x0b1238, mid: 0x27386e, hemi: 0.75, sol: 0.55, solC: 0x8fa6ff, part: "luciernagas" },
  { id: "montes", c: [148, -205], r: 70, hor: 0xd7e3f3, top: 0x5f8fcc, mid: 0xb4cde9, hemi: 1.5, sol: 1.9, solC: 0xeef3ff, part: "nieve" },
  { id: "laguna", c: LC, r: 100, hor: 0xffe3f2, top: 0x58a6f0, mid: 0xb6dcff, hemi: 1.8, sol: 2.5, solC: 0xfff0f6, part: "burbujas" },
  { id: "pueblo", c: PC, r: 105, hor: 0xffe6c4, top: 0x3f86e0, mid: 0xa7cff2, hemi: 1.7, sol: 2.7, solC: 0xffe2b8, part: "petalos" },
].map((a) => ({ ...a, hor: new THREE.Color(a.hor), top: new THREE.Color(a.top), mid: new THREE.Color(a.mid), solC: new THREE.Color(a.solC), w: 0 }));
// particulas que siguen a Santino: nieve, luciernagas, burbujas o petalos
const PART = (() => {
  const N = 700, pos = new Float32Array(N * 3), fase = new Float32Array(N), az = mulberry32(5);
  for (let i = 0; i < N; i++) { pos[i * 3] = az() * 50 - 25; pos[i * 3 + 1] = az() * 18; pos[i * 3 + 2] = az() * 50 - 25; fase[i] = az() * 6.283; }
  const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(255,255,255,.85)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c), geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ map: tex, size: 0.28, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 3; scene.add(pts);
  const COL = { nieve: 0xffffff, luciernagas: 0xfff27a, burbujas: 0xd8f4ff, petalos: 0xffb3d6 };
  return { pts, mat, pos, fase, N, modo: "", tick(modo, w, dt, t) {
    mat.opacity += ((modo ? w * 0.9 : 0) - mat.opacity) * Math.min(1, dt * 3);
    pts.visible = mat.opacity > 0.02; if (!pts.visible) return;
    if (modo && modo !== this.modo) { this.modo = modo; mat.color.set(COL[modo]); mat.size = modo === "luciernagas" ? 0.3 : modo === "burbujas" ? 0.34 : modo === "petalos" ? 0.24 : 0.22; mat.blending = modo === "luciernagas" ? THREE.AdditiveBlending : THREE.NormalBlending; mat.needsUpdate = true; }
    const m = this.modo;
    pts.position.set(Math.round(J.x), suelo(J.x, J.z) - 2, Math.round(J.z));
    for (let i = 0; i < N; i++) {
      const k = i * 3, f = fase[i];
      if (m === "nieve") { pos[k + 1] -= dt * (1.1 + (f % 1)); pos[k] += Math.sin(t + f) * dt * 0.5; }
      else if (m === "luciernagas") { pos[k] += Math.sin(t * 0.7 + f) * dt * 0.6; pos[k + 1] += Math.cos(t * 0.9 + f * 2) * dt * 0.4; pos[k + 2] += Math.cos(t * 0.6 + f) * dt * 0.6; if (pos[k + 1] > 7) pos[k + 1] = 1; }
      else if (m === "burbujas") { pos[k + 1] += dt * (0.5 + (f % 1) * 0.5); pos[k] += Math.sin(t * 2 + f) * dt * 0.3; }
      else { pos[k + 1] -= dt * 0.6; pos[k] += dt * (0.8 + Math.sin(t + f) * 0.6); pos[k + 2] += Math.cos(t * 0.8 + f) * dt * 0.4; }
      if (pos[k + 1] < 0) pos[k + 1] += 18; if (pos[k + 1] > 18) pos[k + 1] -= 18;
      if (pos[k] > 25) pos[k] -= 50; if (pos[k] < -25) pos[k] += 50; if (pos[k + 2] > 25) pos[k + 2] -= 50; if (pos[k + 2] < -25) pos[k + 2] += 50;
    }
    pts.geometry.attributes.position.needsUpdate = true;
  } };
})();

PASO2.tick = function (real, dt, t) {
  for (const l of LEJANOS) l.o.visible = !l.o.userData.oculto && Math.hypot(camera.position.x - l.c[0], camera.position.z - l.c[1]) < DIST.lejos;
  matLaguna.uniforms.t.value = t;
  if (scene.userData.pasto2) scene.userData.pasto2.visible = !enCueva && cine.lugar !== "sala";
  if (scene.userData.pasto3) scene.userData.pasto3.visible = !enCueva && cine.lugar !== "sala";
  // clima: se mezcla segun que tan adentro de cada lugar esta Santino (o la camara, en las cinematicas)
  const afuera = enCueva || cine.lugar === "sala", px = cine.activa ? camera.position.x : J.x, pz = cine.activa ? camera.position.z : J.z;
  let fuerte = null;
  for (const a of AMBIENTES) {
    const w = afuera ? 0 : smooth(a.r, a.r * 0.45, Math.hypot(px - a.c[0], pz - a.c[1]));
    a.w += (w - a.w) * Math.min(1, real * 1.5);
    if (!fuerte || a.w > fuerte.w) fuerte = a;
  }
  HORIZON.copy(AMB0.hor); sky.material.uniforms.top.value.copy(AMB0.top); sky.material.uniforms.mid.value.copy(AMB0.mid);
  let hi = AMB0.hemi, si = AMB0.sol; sun.color.copy(AMB0.solC);
  for (const a of AMBIENTES) {
    if (a.w < 0.001) continue;
    HORIZON.lerp(a.hor, a.w); sky.material.uniforms.top.value.lerp(a.top, a.w); sky.material.uniforms.mid.value.lerp(a.mid, a.w);
    hi += (a.hemi - AMB0.hemi) * a.w; si += (a.sol - AMB0.sol) * a.w; sun.color.lerp(a.solC, a.w);
  }
  scene.fog.color.copy(HORIZON); hemi.intensity = hi; sun.intensity = si;
  PART.tick(fuerte && fuerte.w > 0.05 ? fuerte.part : "", fuerte ? fuerte.w : 0, real, t);
  // la plataforma de la laguna va y viene y lleva a Santino
  for (const p of PASO2.plataformas) {
    const ox = p.x, oz = p.z, oy = p.y, sn = Math.sin(t * (p.vel ?? 0.7)), v = (p.base ?? p.x0) + (p.pausa ? Math.max(-1, Math.min(1, sn * 1.7)) : sn) * p.amp;
    if (p.eje === "z") p.z = v; else if (p.eje === "y") p.y = v; else p.x = v;
    const dx = p.x - ox, dz = p.z - oz;
    if (p.g) { p.g.position.x += dx; p.g.position.z += dz; p.g.position.y += p.y - oy; }
    if (jugando && !enCueva && J.alto < 0.05 && Math.hypot(J.x - ox, J.z - oz) < p.r && Math.abs(suelo(J.x, J.z) - p.y) < 0.4) { J.x += dx; J.z += dz; }
  }
  if (!jugando || pausa || cine.activa || enCueva || dlg.abierto || tienda.abierta) return;
  // los chicos del pueblo
  for (const v of PASO2.vecinos) saludar(v.g, t, dt, !P.vecinos.includes(v.nombre));
  // la laguna: si se cae al agua, chapuzon y vuelve a la ultima hoja o a la orilla
  const pie = suelo(J.x, J.z) + J.alto, enAgua = aguaEn(J.x, J.z);
  if (!enAgua && J.alto === 0 && !PISOS.some((p) => p.mueve && Math.hypot(J.x - p.x, J.z - p.z) < p.r)) PASO2.seguro = [J.x, J.z];
  if (enAgua && pie < AGUA + 0.05) {
    sonido.puf(); for (let i = 0; i < 10; i++) FX.gota(J.x, AGUA + 0.2, J.z, (Math.random() - 0.5) * 4, 3 + Math.random() * 3, (Math.random() - 0.5) * 4, 0xbfe8ff, 0.14, 0.6);
    FX.anillo(J.x, AGUA + 0.05, J.z, 0xffffff, 2.2, 0.4);
    [J.x, J.z] = PASO2.seguro; J.alto = 0; J.vy = 0; J.ex = J.ez = 0;
    if (!P.avisoLaguna) { P.avisoLaguna = true; guardar(); decir("¡Splash! Saltá de hoja en hoja. Con la capa podés hacer doble salto."); }
  }
  // el cofre
  if (PASO2.cofre && !P.cofreLaguna && Math.hypot(J.x - (LC[0] + 1.5), J.z - (LC[1] - 1)) < 2.4) abrirCofre();
};


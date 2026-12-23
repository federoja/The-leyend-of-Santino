// ---------- paso 2: mundo mas grande (Pueblo del Guardapolvo, Laguna de los Colores) y un clima por lugar ----------
const PC = TIERRAS[0].c, LC = TIERRAS[1].c, AGUA = TIERRAS[1].alto - 0.9;
const PASO2 = { vecinos: [], plataformas: [], cofre: null, tapa: null, agua: null, seguro: [0, 5] };
if (!Array.isArray(P.vecinos)) P.vecinos = [];

// --- caminitos desde el camino principal hasta los lugares nuevos
function caminito(puntos, ancho = 1.3, color = 0xecd9a4) {
  const curva = new THREE.CatmullRomCurve3(puntos.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  const n = Math.ceil(curva.getLength()), pos = [], idx = [], uv = [], p = new THREE.Vector3(), tg = new THREE.Vector3();
  for (let i = 0; i <= n; i++) {
    uv.push(0,i/8,1,i/8);
    curva.getPointAt(i / n, p); curva.getTangentAt(i / n, tg);
    const nx = -tg.z, nz = tg.x;
    for (const s of [-1, 1]) { const x = p.x + nx * ancho * s, z = p.z + nz * ancho * s; pos.push(x, hT(x, z) + 0.14, z); }
    if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
  const m = new THREE.Mesh(g, toon(color, { side: THREE.DoubleSide, map: trazoCamino })); m.receiveShadow = true; scene.add(m);
  return curva;
}
for (const c of CAMINITOS) caminito(c, DESVIOS.includes(c)?1.04:1.3, LIBROS.includes(c)?0xffecdf:0xffffff);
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
    armar(k) {
      const c = Math.round(medio.length * k);
      mm.count = mo.count = c;
      mm.visible = mo.visible = c > 0;
      cartel.visible = k < 1;
    } };
  pt.armar(P.campana ? 1 : 0);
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
    if (Math.hypot(x-PC[0],z-PC[1])<50) continue;
    if (x > -112 && x < 112 && z > -172 && z < 16) continue; // ahi ya hay pasto
    const y = hT(x, z);
    if (y < -6.4) continue;
    if (Math.hypot(x - 150, z + 212) < 46 || Math.hypot(x - PATIO[0], z - PATIO[1]) < 19 || Math.hypot(x - TORRE[0], z - TORRE[1]) < 27 || Math.hypot(x - MESETA[0], z - MESETA[1]) < 25) continue;
    if (enCamino(x, z, 0.2)) continue;
    d.position.set(x, y, z); d.rotation.set(0, az() * 3.14, 0);
    const s = 0.55 + az() * 0.45; d.scale.set(s * 2.0, s * 1.15, s); d.updateMatrix(); mesh.setMatrixAt(n, d.matrix); rand[n] = az(); n++;
  }
  mesh.count = n; blade.setAttribute("aRand", new THREE.InstancedBufferAttribute(rand, 1));
  scene.userData.pasto3 = sectoresPasto(mesh, 48); PASO2.nPasto3 = n;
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
    if (y < -5.8 || enCamino(x, z, 0.2)) continue;
    if (Math.hypot(x - PC[0], z - PC[1]) < 50) continue;
    if (t.id === "laguna" && (y < AGUA + .25 || (Math.abs(z-LC[1])<4 && x<LC[0]))) continue;
    d.position.set(x, y, z); d.rotation.set(0, az() * 3.14, 0);
    const s = 0.45 + az() * 0.4; d.scale.set(s * 1.3, s, s); d.updateMatrix(); mesh.setMatrixAt(n, d.matrix); rand[n] = az(); n++;
  }
  mesh.count = n; blade.setAttribute("aRand", new THREE.InstancedBufferAttribute(rand, 1));
  scene.userData.pasto2 = sectoresPasto(mesh, 48); PASO2.nPasto = n;
}

// Las calles y los edificios están en 19e-pueblo.
const pueblo = (async () => {
  const [cx,cz]=PC;
  // arboles y arbustos alrededor
  const arbusto=await kk(KKR.bosque+"Bush_1_A_Color1.gltf");
  const az = mulberry32(91), arboles = [[], [], []], arbustos = [], piedras = [];
  for (let i = 0; i < 140; i++) {
    const a = az() * 6.283, r = 46 + az() * 46, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
    if (hT(x, z) < -5 || colisiones.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + 3)) continue;
    if ((Math.abs(z-cz)<6&&x>cx)||(z<cz-39&&z>cz-71&&Math.abs(x-cx)<43))continue;                     // la entrada desde el camino
    const k = az();
    if (k < 0.55) { const s = 1.4 + az() * 1.1; arboles[i % 3].push([x, z, s, az() * 6.3]); colisiones.push({ x, z, r: 0.55 * s, tipo: "arbol", s }); }
    else if (k < 0.85) arbustos.push([x, z, 1.5 + az(), az() * 6.3]);
    else { const s = 1 + az() * 1.5; piedras.push([x, z, s, az() * 6.3]); colisiones.push({ x, z, r: 0.6 * s, tipo: "roca", s }); }
  }
  arboles.forEach((lista,i)=>plantarArboleda(scene,lista.map(([x,z,s,a])=>[x,hT(x,z)-.18,z,a,s*3]),[0,1,4][i]));
  sembrarKK(arbusto, arbustos);
  for(const [x,z,s,a] of piedras){
    const roca=new THREE.Mesh(KIT.piedras[Math.floor(a)%3],matPiedra);
    roca.position.set(x,hT(x,z)-.08,z);roca.scale.set(.72*s,.46*s,.62*s);roca.rotation.y=a;
    roca.castShadow=roca.receiveShadow=true;scene.add(roca);lejano(roca,x,z);
  }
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
  g.userData.x = x; g.userData.z = z; g.position.set(x, suelo(x, z), z); g.rotation.y = Math.atan2(PC[0] - x, PC[1] - z);
  const c = etiqueta(nombre); c.position.y = altura + 0.45; g.add(c);
  PASO2.vecinos.push({ vecino: true, nombre, x, z, g, lineas, file: "vecino" }); lejano(g, x, z);
});
async function hablarVecino(v) {
  pausa = true; J.rumbo = Math.atan2(v.x - J.x, v.z - J.z); v.g.rotation.y = Math.atan2(J.x - v.x, J.z - v.z);
  await hablar(v.lineas);
  pausa = false;
  if (!P.vecinos.includes(v.nombre)) {
    P.vecinos.push(v.nombre); ganarMoneda(5); guardar(); FX.brillo(J.x, suelo(J.x, J.z) + 1.4, J.z);
    decir(P.vecinos.length >= 4 ? "¡Hablaste con todos los chicos del pueblo! Ya sabés un montón de la primaria." : `¡5 monedas! Te faltan ${4 - P.vecinos.length} chicos para conocer.`);
    if (P.vecinos.length >= 4) gesticular("festejo", 1.6);
  }
}
// borrones de las afueras del pueblo
[[-172, -20, 1.0, "comun"], [-160, -75, 0.9, "tinta"], [-200, -110, 1.0, "saltarin"], [-265, -95, 1.0, "coraza"], [-280, -20, 1.6, "grande"],
 [-240, 20, 0.9, "tinta"], [-185, 15, 1.0, "saltarin"]].forEach(([x, z, s, clase]) => { borron(x, z, s); prepararBorron(borrones[borrones.length - 1], clase); });

// El muelle, la isla y el agua se construyen en 19f-laguna.
{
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
const aguaEn = (x, z) => Math.hypot(x - LC[0], z - LC[1]) < 33 && hT(x, z) < AGUA - 0.05 && pisoEn(x, z) < -90 && puenteEn(x,z)<-90;
[[205, -20, 1.0, "tinta"], [215, -95, 1.0, "saltarin"], [300, -100, 0.9, "coraza"], [310, -10, 1.0, "tinta"], [250, 10, 1.5, "grande"]]
  .forEach(([x, z, s, clase]) => { borron(x, z, s); prepararBorron(borrones[borrones.length - 1], clase); });

// --- un clima para cada lugar: color del cielo, luz y particulas
const hemi = scene.children.find((o) => o.isHemisphereLight);
const AMB0 = { hor: HORIZON.clone(), top: sky.material.uniforms.top.value.clone(), mid: sky.material.uniforms.mid.value.clone(), hemi: hemi.intensity, sol: sun.intensity, solC: sun.color.clone() };
const AMBIENTES = [
  { id: "valle", c: PATIO, r: 60, hor: 0xffdfa4, top: 0x578ce1, mid: 0xffc6ad, hemi: 1.68, sol: 2.19, solC: 0xffdfb2, part: "petalos" },
  { id: "torre", c: TORRE, r: 80, hor: 0xe89687, top: 0x33235e, mid: 0x704d99, hemi: 1.39, sol: 1.87, solC: 0xffd4a4, part: "luciernagas" },
  { id: "bosque", c: [-160, -230], r: 90, hor: 0x46548f, top: 0x0b1238, mid: 0x27386e, hemi: 1.04, sol: 1.07, solC: 0xb6caff, part: "luciernagas" },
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
  // cerca del borde de la nube se apagan: al caminar aparecen y desaparecen de a poco
  const bajo = { value: 0 }, alto = { value: 18 };
  mat.onBeforeCompile = (s) => {
    s.uniforms.bajo = bajo; s.uniforms.alto = alto;
    s.vertexShader = "uniform float bajo, alto; varying float vBorde;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n  vBorde = smoothstep(25.0, 19.0, max(abs(position.x), abs(position.z))) * smoothstep(bajo, bajo + 0.8, position.y) * smoothstep(alto, alto - 1.2, position.y);");
    s.fragmentShader = "varying float vBorde;\n" + s.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n  diffuseColor.a *= vBorde;");
  };
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 3; scene.add(pts);
  const COL = { nieve: 0xffffff, luciernagas: 0xfff27a, burbujas: 0xd8f4ff, petalos: 0xffb3d6 };
  const dentro = (v, a, b) => { const l = b - a; return a + ((((v - a) % l) + l) % l); };
  let ax = null, ay = 0, az2 = 0; // dónde estaba Santino
  return { pts, mat, pos, fase, N, modo: "", tick(modo, w, dt, t) {
    mat.opacity += ((modo ? w * 0.9 : 0) - mat.opacity) * Math.min(1, dt * 3);
    pts.visible = mat.opacity > 0.02; if (!pts.visible) { ax = null; return; }
    if (modo && modo !== this.modo) { this.modo = modo; mat.color.set(COL[modo]); mat.size = modo === "luciernagas" ? 0.3 : modo === "burbujas" ? 0.34 : modo === "petalos" ? 0.24 : 0.22; mat.blending = modo === "luciernagas" ? THREE.AdditiveBlending : THREE.NormalBlending; mat.needsUpdate = true; }
    const m = this.modo;
    // La nube viaja con Santino, pero cada lucecita se queda en su lugar del mundo: se le descuenta lo que él caminó.
    // La altura sigue al piso de a poco, para que un escalón no las haga saltar a todas.
    const piso = suelo(J.x, J.z) - 2, lejos = ax === null || Math.hypot(J.x - ax, J.z - az2) > 20; if (lejos) { ax = J.x; az2 = J.z; ay = piso; }
    const y2 = ay + (piso - ay) * (1 - Math.exp(-2.5 * dt)), mx = J.x - ax, my = y2 - ay, mz = J.z - az2; ax = J.x; ay = y2; az2 = J.z;
    pts.position.set(J.x, ay, J.z);
    const y0 = m === "luciernagas" ? 1 : 0, y1 = m === "luciernagas" ? 7 : 18; bajo.value = y0; alto.value = y1;
    for (let i = 0; i < N; i++) {
      const k = i * 3, f = fase[i];
      if (m === "nieve") { pos[k + 1] -= dt * (1.1 + (f % 1)); pos[k] += Math.sin(t + f) * dt * 0.5; }
      else if (m === "luciernagas") { pos[k] += Math.sin(t * 0.7 + f) * dt * 0.6; pos[k + 1] += Math.cos(t * 0.9 + f * 2) * dt * 0.4; pos[k + 2] += Math.cos(t * 0.6 + f) * dt * 0.6; }
      else if (m === "burbujas") { pos[k + 1] += dt * (0.5 + (f % 1) * 0.5); pos[k] += Math.sin(t * 2 + f) * dt * 0.3; }
      else { pos[k + 1] -= dt * 0.6; pos[k] += dt * (0.8 + Math.sin(t + f) * 0.6); pos[k + 2] += Math.cos(t * 0.8 + f) * dt * 0.4; }
      pos[k] = dentro(pos[k] - mx, -25, 25); pos[k + 1] = dentro(pos[k + 1] - my, y0, y1); pos[k + 2] = dentro(pos[k + 2] - mz, -25, 25);
    }
    pts.geometry.attributes.position.needsUpdate = true;
  } };
})();

PASO2.tick = function (real, dt, t) {
  for (const l of LEJANOS) l.o.visible = !l.o.userData.oculto && Math.hypot(camera.position.x - l.c[0], camera.position.z - l.c[1]) < DIST.lejos;
  LAGUNA.tick(t);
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
  if(LAGUNA.saltando)return;
  // la laguna: si se cae al agua, chapuzon y vuelve a la ultima hoja o a la orilla
  const pie = suelo(J.x, J.z) + J.alto, enAgua = aguaEn(J.x, J.z);
  if (!enAgua && J.alto === 0 && !PISOS.some((p) => p.mueve && Math.hypot(J.x - p.x, J.z - p.z) < p.r)) {
    const p=LAGUNA.hojas[LAGUNA.hoja(J.x,J.z)];
    PASO2.seguro = p?[p.x,p.z]:[J.x,J.z];
  }
  if (enAgua && pie < AGUA + 0.05) {
    sonido.puf(); for (let i = 0; i < 10; i++) FX.gota(J.x, AGUA + 0.2, J.z, (Math.random() - 0.5) * 4, 3 + Math.random() * 3, (Math.random() - 0.5) * 4, 0xbfe8ff, 0.14, 0.6);
    FX.anillo(J.x, AGUA + 0.05, J.z, 0xffffff, 2.2, 0.4);
    [J.x, J.z] = PASO2.seguro; J.alto = 0; J.vy=J.ex=J.ez=J.rueda=0;J.doble=false;J.planea=false;J.saltoPendiente=0;
    if (!P.avisoLaguna) { P.avisoLaguna = true; guardar(); decir("¡Splash! Probá saltar sin mover el joystick."); }
  }
  // el cofre
  if (PASO2.cofre && !P.cofreLaguna && Math.hypot(J.x - (LC[0] + 1.5), J.z - (LC[1] - 1)) < 2.4) LAGUNA.abrir();
};


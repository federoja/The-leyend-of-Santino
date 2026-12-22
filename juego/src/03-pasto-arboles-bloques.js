// ---------- pasto ----------
// Partir el pasto por sectores permite descartar el que queda atrás de la cámara.
// Se conserva la distribución original, incluida la semilla de los demás sistemas.
function sectoresPasto(malla, lado) {
  const raiz = new THREE.Group(), lotes = new Map();
  const data = malla.instanceMatrix.array, azar = malla.geometry.attributes.aRand.array;
  for (let i = 0; i < malla.count; i++) {
    const x = Math.floor(data[16*i+12] / lado), z = Math.floor(data[16*i+14] / lado);
    const clave = x * 4096 + z;
    if (!lotes.has(clave)) lotes.set(clave, []);
    lotes.get(clave).push(i);
  }
  malla.geometry.deleteAttribute("aRand");
  for (const ids of lotes.values()) {
    const geo = malla.geometry.clone(), valores = new Float32Array(ids.length);
    const lote = new THREE.InstancedMesh(geo, malla.material, ids.length);
    const matrices = lote.instanceMatrix.array;
    for (let j = 0; j < ids.length; j++) {
      const i = ids[j]; valores[j] = azar[i];
      for (let k = 0; k < 16; k++) matrices[j*16+k] = data[i*16+k];
    }
    geo.setAttribute("aRand", new THREE.InstancedBufferAttribute(valores, 1));
    lote.computeBoundingSphere(); lote.boundingSphere.radius += 0.65;
    raiz.add(lote);
  }
  const total = malla.count; let cantidad = total;
  Object.defineProperty(raiz, "count", {
    get: () => cantidad,
    set(n) {
      cantidad = n;
      for (const l of raiz.children) l.count = Math.round(n * l.instanceMatrix.count / total);
    }
  });
  scene.add(raiz);
  return raiz;
}
function recortarPasto(raiz, radio) {
  if (!raiz.visible) return;
  for (const lote of raiz.children) {
    const s = lote.boundingSphere;
    lote.visible = camera.position.distanceToSquared(s.center) < (radio + s.radius)**2;
  }
}
const grassMat = new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  uniforms: {
    time: { value: 0 }, caminante: { value: new THREE.Vector2() }, limite: { value: 82 },
    base: { value: new THREE.Color(0x358447) }, tip: { value: new THREE.Color(0xbadf6c) },
    fogColor: { value: HORIZON }, fogNear: { value: 70 }, fogFar: { value: 560 }, luz: { value: new THREE.Color(1, 1, 1) },
  },
  vertexShader: `uniform float time; uniform vec2 caminante; uniform float limite; attribute float aRand; varying float vT; varying float vR; varying float vDepth; varying vec2 vW; varying float vAncho;
    void main(){ vT = uv.y; vR = aRand; vAncho=uv.x;
      vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
      float w = sin(time * 1.600 + wp.x * 0.350 + wp.z * 0.300) * 0.5 + sin(time * 2.700 + wp.x * 0.900 + aRand * 6.0) * 0.2;
      wp.x += w * vT * vT * 0.280; wp.z += w * vT * vT * 0.140;
      vec2 dif = wp.xz - caminante;
      float huella = 1.0 - smoothstep(0.03,0.68,dot(dif,dif));
      wp.xz += dif * huella * vT * 0.83;
      wp.y -= vT * huella * 0.17;
      wp.y -= vT * 1.1 * smoothstep(limite * 0.65, limite, distance(cameraPosition.xz,wp.xz));
      vW = wp.xz; vec4 mv = viewMatrix * wp; vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform vec3 base; uniform vec3 tip; uniform vec3 luz; uniform vec3 fogColor; uniform float fogNear; uniform float fogFar;
    varying float vT; varying float vR; varying float vDepth; varying vec2 vW; varying float vAncho;
    void main(){ vec3 c = mix(base, tip, vT * vT);
      float nervio=1.-smoothstep(.01,.15,abs(vAncho-.47));
      c*=1.+(.22*nervio+.18*(vAncho-.5))*(1.-smoothstep(3.,12.,vDepth));
      float zona = 0.5 + 0.5 * sin(vW.x * 0.160 + sin(vW.y * 0.130) * 2.0);
      float brisa = sin(vW.x * 0.51 + vW.y * 0.15 + sin(vW.y * 0.44));
      c *= mix(vec3(0.76,0.94,1.14),vec3(1.19,1.03,0.82),zona) * (0.85 + 0.21*vR + 0.074*brisa) * luz; // luz: sigue al clima del lugar (de noche se apaga)
      c = mix(c, fogColor, smoothstep(fogNear, fogFar, vDepth));
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }`,
});
{
  const blade = new THREE.PlaneGeometry(0.16, 0.62, 1, 2); // 4 triángulos por hoja: son 190.000 hojas
  blade.translate(0, 0.31, 0);
  const bp = blade.attributes.position;
  for (let i = 0; i < bp.count; i++) { const t = bp.getY(i) / 0.62; bp.setX(i, bp.getX(i) * (1 - t * 0.920)); }
  const COUNT = 190000;
  const mesh = new THREE.InstancedMesh(blade, grassMat, COUNT);
  const rand = new Float32Array(COUNT), d = new THREE.Object3D();
  let n = 0;
  while (n < COUNT) {
    const far = rnd() < 0.350;
    const x = far ? R(-110, 110) : R(-34, 34), z = far ? R(-170, 14) : R(-55, 12);
    if (enCamino(x, z, 0.2) || (x < -105 && z < -167 && (Math.hypot(x+125,z+179)<6 || CUENTOS.some(([,a,b])=>Math.hypot(x-a,z-b)<2.65)))) continue;
    if (Math.hypot(x - 62, z + 128) < 20.55) continue; // adentro del patio del Valle no hay pasto
    const y = hT(x, z);
    if (y < -6.500) continue;
    d.position.set(x, y, z);
    d.rotation.set(0, R(0, Math.PI), 0);
    const s = R(0.380, 0.720) * (far ? 1.500 : 1);
    d.scale.set(s * (far ? 1.800 : 1), s, s);
    d.updateMatrix();
    mesh.setMatrixAt(n, d.matrix);
    rand[n] = rnd();
    n++;
  }
  blade.setAttribute("aRand", new THREE.InstancedBufferAttribute(rand, 1));
  scene.userData.pasto = sectoresPasto(mesh, 26);
  window.__grass = scene.userData.pasto; window.__renderer = renderer;
}

// flores
{
  const colors = [0xffffff, 0xffd84a, 0xff7fb0, 0x9d8cff, 0xff8a4a];
  const geo = new THREE.IcosahedronGeometry(0.06, 0);
  for (const c of colors) {
    const im = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: c }), 90);
    const d = new THREE.Object3D();
    for (let i = 0; i < 90; i++) {
      const x = R(-30, 30), z = R(-60, 9);
      d.position.set(x, hT(x, z) + R(0.3, 0.5), z); d.updateMatrix(); im.setMatrixAt(i, d.matrix);
    }
    scene.add(im);
  }
}

// ---------- arboles y rocas ----------
const colisiones = [];
// choques rapidos para perras, borrones y bichos: solo se miran los objetos de la zona
const gridCol = { n: -1, m: new Map() };
function colCerca(x, z) {
  if (gridCol.n !== colisiones.length) {
    gridCol.n = colisiones.length; gridCol.m.clear();
    for (const c of colisiones) { const r = c.r + 1; for (let i = Math.floor((c.x - r) / 8); i <= Math.floor((c.x + r) / 8); i++) for (let j = Math.floor((c.z - r) / 8); j <= Math.floor((c.z + r) / 8); j++) { const k = i * 10007 + j; if (!gridCol.m.has(k)) gridCol.m.set(k, []); gridCol.m.get(k).push(c); } }
  }
  return gridCol.m.get(Math.floor(x / 8) * 10007 + Math.floor(z / 8)) || [];
}
function fueraDeCol(x, z, r = 0.35) {
  for (const c of colCerca(x, z)) { const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), min = c.r + r; if (d < min && d > 0.0001) { x = c.x + dx / d * min; z = c.z + dz / d * min; } }
  return [x, z];
}
const CLAROS = [[62,-128,24],[37,-136,10],[86,-132,9],[-123,-178,11],[-150,-237,15],[-134,-216,6],...CUENTOS.map(([,x,z])=>[x,z,10.6]),[6, -24, 9], [10, -50, 8], [39, -79, 11], [48, -73, 5], [-40, -78, 10], [8, -112, 10], [32, -70, 4], [46, -88, 4], [31, -90, 4]];
const enClaro = (x, z) => CLAROS.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r);
// formas organicas: una esfera densa que se abulta en lobulos, con color pintado en los vertices
function bulto(semilla, o = {}) {
  const az = mulberry32(semilla), W = o.w || 44, Hs = o.h || 30;
  const geo = new THREE.SphereGeometry(1, W, Hs), p = geo.attributes.position, n = p.count;
  const lob = []; for (let i = 0; i < (o.lobulos || 9); i++) { const v = new THREE.Vector3(az() * 2 - 1, az() * 1.6 - 0.5, az() * 2 - 1).normalize(); lob.push([v, 0.6 + az() * 0.7]); }
  const col = new Float32Array(n * 3), v = new THREE.Vector3(), c = new THREE.Color(), abajo = new THREE.Color(o.abajo ?? 0x2f7d33), arriba = new THREE.Color(o.arriba ?? 0x7ccf52);
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let d = 0;
    for (const [l, f] of lob) d += Math.pow(Math.max(0, v.dot(l)), o.filo || 5) * f;
    d = 1 + d * (o.fuerza ?? 0.34) + Math.sin(v.x * 9 + v.y * 7 + semilla) * Math.sin(v.z * 8 + semilla) * (o.ruido ?? 0.025);
    const y = v.y < (o.corte ?? -0.55) ? (o.corte ?? -0.55) + (v.y - (o.corte ?? -0.55)) * 0.35 : v.y;   // base achatada
    p.setXYZ(i, v.x * d * (o.sx || 1), y * d * (o.sy || 1), v.z * d * (o.sz || 1));
    const k = Math.min(1, Math.max(0, v.y * 0.5 + 0.5 + (d - 1) * 0.5));
    c.copy(abajo).lerp(arriba, k * k * (3 - 2 * k)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.computeVertexNormals();
  // la costura de la esfera: se igualan las normales de la primera y la ultima columna
  const nn = geo.attributes.normal, a = new THREE.Vector3(), b = new THREE.Vector3();
  for (let r = 0; r <= Hs; r++) { const i0 = r * (W + 1), i1 = i0 + W; a.fromBufferAttribute(nn, i0); b.fromBufferAttribute(nn, i1); a.add(b).normalize(); nn.setXYZ(i0, a.x, a.y, a.z); nn.setXYZ(i1, a.x, a.y, a.z); }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return geo;
}
const matPintado = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap });
// las copas se mecen con el viento
const VIENTO = { value: 0 };
const MECER = `transformed.x += sin(viento * 1.3 + position.y * 1.7) * 0.05 * max(0.0, position.y + 0.4);
     transformed.z += sin(viento * 1.1 + position.x * 2.1) * 0.035 * max(0.0, position.y + 0.4);`;
matPintado.onBeforeCompile = (sh) => {
  sh.uniforms.viento = VIENTO;
  sh.vertexShader = "uniform float viento;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n" + MECER);
};
const matPiedra = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap });
acabado(matPintado,"hojas");
acabado(matPiedra,"piedra");
function bordeMecido(th) {
  const m = outlineMat(th); m.uniforms.viento = VIENTO;
  m.vertexShader = "uniform float viento;\n" + m.vertexShader.replace("vec3 transformed = position + normalize(normal) * th;", "vec3 transformed = position + normalize(normal) * th;\n" + MECER);
  return m;
}
const KIT = {
  copas: [bulto(1), bulto(2, { lobulos: 11, fuerza: 0.3 }), bulto(3, { lobulos: 7, fuerza: 0.42, sy: 0.9 })],
  copasOto: [bulto(4, { abajo: 0x2c8a57, arriba: 0x9fe07a }), bulto(5, { abajo: 0x3f8a2f, arriba: 0xc5e06a, lobulos: 10 })],
  pino: [0, 1, 2].map((i) => {
    const g = new THREE.ConeGeometry(1, 1.5, 40, 6), p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
    for (let j = 0; j < p.count; j++) {
      const x = p.getX(j), y = p.getY(j), z = p.getZ(j), a = Math.atan2(z, x), k = 0.5 - y / 1.5;      // k = 1 en el borde de abajo
      const onda = 1 + Math.sin(a * 9 + i) * 0.1 * k + Math.sin(a * 4 + i * 2) * 0.07 * k;
      p.setXYZ(j, x * onda, y - Math.abs(Math.sin(a * 4.5 + i)) * 0.16 * k * k, z * onda);
      c.set(0x1f6b3a).lerp(new THREE.Color(0x58b85c), 1 - k); col[j * 3] = c.r; col[j * 3 + 1] = c.g; col[j * 3 + 2] = c.b;
    }
    g.computeVertexNormals(); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); return g;
  }),
  tronco: (() => {
    const pts = [[0.62, 0], [0.4, 0.18], [0.3, 0.6], [0.26, 1.6], [0.24, 2.4], [0.3, 2.9]].map(([r, y]) => new THREE.Vector2(r, y));
    const g = new THREE.LatheGeometry(pts, 20), p = g.attributes.position;
    for (let j = 0; j < p.count; j++) { const y = p.getY(j), a = Math.atan2(p.getZ(j), p.getX(j)), raiz = 1 + Math.max(0, 0.5 - y) * Math.abs(Math.sin(a * 2.5)) * 0.9; p.setX(j, p.getX(j) * raiz + Math.sin(y * 1.4) * 0.09); p.setZ(j, p.getZ(j) * raiz); }
    g.computeVertexNormals(); return g;
  })(),
  piedras: [6, 7, 8].map((s) => bulto(s, { lobulos: 6, fuerza: 0.22, filo: 3, ruido: 0.05, corte: -0.3, abajo: 0x8b8f9c, arriba: s === 7 ? 0x9fc27a : 0xc4c8d2, w: 28, h: 20 })),
  bordeCopa: bordeMecido(0.045), bordeTronco: outlineMat(0.04), bordePiedra: outlineMat(0.03),
};
const ARBOLES = [];   // los arboles se plantan mas abajo, cuando ya estan cargados los modelos
function tree(x, z, s, leaf, leaf2) {
  // la llegada del puente de lapices y el lugar de Martina quedan despejados
  if ([[-100, -171], [-113, -173], [-121, -178]].some(([a, b]) => Math.hypot(x - a, z - b) < 9)) z -= 17;
  if(x< -100 && z< -166 && enClaro(x,z))return;
  if (Math.hypot(x-62,z+128)<26 || Math.hypot(x - 73.2, z + 108.7) < 7) return; // frente al portón del Valle no va ningún árbol
  if(Math.hypot(x+215,z+45)<48){R(0,6.28);return;} // conservar la semilla del resto de la isla
  colisiones.push({ x, z, r: 0.45 * s, tipo: "arbol", s });
  ARBOLES.push({ x, z, s, rot: R(0, 6.280) });
}
for (let i = 0; i < 90; i++) {
  const x = R(-230, 230), z = R(-330, -14);
  if (enCamino(x, z, 7.5) || hT(x, z) < -6.500) continue;
  if ((z > -75 && Math.abs(x) < 34) || enClaro(x, z)) continue;
  tree(x, z, R(1.100, 2.200));
}
tree(-15, -19, 1.150); tree(19, -30, 1.300); tree(-24, -52, 1.500); tree(26, -58, 1.400);
for (let i = 0; i < 26; i++) {
  const x = R(-60, 60), z = R(-110, 6);
  if (enCamino(x, z, 1.5)) continue;
  const m = new THREE.Mesh(KIT.piedras[i % 3], matPiedra); m.position.set(x, hT(x, z) + 0.05, z); m.scale.set(R(0.4, 1.300) * 1.1, R(0.3, 0.800) * 1.2, R(0.4, 1.100) * 1.1);
  m.rotation.y = R(0, 3); m.castShadow = m.receiveShadow = true; m.add(new THREE.Mesh(m.geometry, KIT.bordePiedra)); scene.add(m);
}

// ---------- bloques con letras y numeros ----------
function blockTex(ch, bg, fg) {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const x = c.getContext("2d");
  x.fillStyle="#bd703b";x.fillRect(0,0,256,256);
  function marco(m,r,col){
    x.fillStyle=col;x.beginPath();x.roundRect(m,m,256-2*m,256-2*m,r);x.fill();
  }
  marco(5,22,"#ffda8c");marco(15,18,"#86432c");marco(18,17,"#fff4c9");marco(25,14,bg);
  const luz=x.createLinearGradient(0,20,0,231);
  luz.addColorStop(0,"#fffff34b");luz.addColorStop(.5,"#fff2c607");luz.addColorStop(1,"#50135333");marco(25,14,luz);
  for(const X of [42,214])for(const Y of [42,214]){
    x.fillStyle="#ffe3a2";x.beginPath();x.arc(X,Y,5,0,Math.PI*2);x.fill();
  }
  x.font="900 172px Georgia, serif";x.textAlign="center";x.textBaseline="alphabetic";
  x.fillStyle="#63243877";x.fillText(ch,128,194);x.fillStyle=fg;x.fillText(ch,128,185);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function block(ch, bg, size, x, y, z, ry = 0) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(size, size, size, 3, size*.067), new THREE.MeshToonMaterial({ map: blockTex(ch, bg, "#ffffff"), gradientMap }));
  m.position.set(x, y + size / 2, z); m.rotation.y = ry; scene.add(m); return m;
}


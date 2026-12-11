// ---------- la capa de la abuela: una capita bordó con borde dorado que flamea al correr, saltar y planear ----------
// Es una malla chica (dos capas con grosor, para que tenga contorno) que se recalcula en cada cuadro.
// Va colgada del pivote de Santino, a la altura del cuello y por la espalda (en el pivote, adelante es +Z).
const CAPA = (() => {
  const COL = 8, FIL = [0, 0.22, 0.44, 0.64, 0.82, 0.91, 1]; // las dos ultimas filas son el borde dorado
  const CX = -0.065, CY = 0.585, CZ = 0.0, LARGO = 0.2, R0 = 0.105, R1 = 0.2, ABRE = 1.3, GROSOR = 0.012;
  const nF = FIL.length, porCapa = (COL + 1) * nF, pos = new Float32Array(porCapa * 2 * 3), col = new Float32Array(porCapa * 2 * 3);
  const rojo = new THREE.Color(0x9e2f3a), rojoAdentro = new THREE.Color(0x6e1f2a), oro = new THREE.Color(0xd9a84e);
  const idx = (capa, f, c) => capa * porCapa + f * (COL + 1) + c;
  const caras = [];
  for (let f = 0; f < nF - 1; f++) for (let c = 0; c < COL; c++) {
    const a = idx(0, f, c), b = idx(0, f, c + 1), d = idx(0, f + 1, c), e = idx(0, f + 1, c + 1);
    caras.push(a, d, b, b, d, e); // afuera
    const A = idx(1, f, c), B = idx(1, f, c + 1), D = idx(1, f + 1, c), E = idx(1, f + 1, c + 1);
    caras.push(A, B, D, B, E, D); // adentro (al reves)
  }
  // los bordes que unen las dos capas: abajo, arriba y los costados
  const coser = (p, q, P2, Q2) => caras.push(p, P2, q, q, P2, Q2);
  for (let c = 0; c < COL; c++) { coser(idx(0, nF - 1, c), idx(0, nF - 1, c + 1), idx(1, nF - 1, c), idx(1, nF - 1, c + 1)); coser(idx(1, 0, c), idx(1, 0, c + 1), idx(0, 0, c), idx(0, 0, c + 1)); }
  for (let f = 0; f < nF - 1; f++) { coser(idx(1, f, 0), idx(1, f + 1, 0), idx(0, f, 0), idx(0, f + 1, 0)); coser(idx(0, f, COL), idx(0, f + 1, COL), idx(1, f, COL), idx(1, f + 1, COL)); }
  for (let capa = 0; capa < 2; capa++) for (let f = 0; f < nF; f++) for (let c = 0; c <= COL; c++) {
    const borde = f >= nF - 2 || f === 0, k = idx(capa, f, c) * 3, cc = borde ? oro : capa ? rojoAdentro : rojo;
    col[k] = cc.r; col[k + 1] = cc.g; col[k + 2] = cc.b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.setIndex(caras);
  const malla = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gradSuave }));
  malla.castShadow = true; malla.frustumCulled = false; malla.add(new THREE.Mesh(geo, outlineMat(0.007)));
  malla.children[0].frustumCulled = false;
  santino.add(malla);
  // el vuelo de la capa es un resorte: se levanta al correr, rebota al frenar y se abre al planear
  const R = { ang: 0.1, v: 0 };
  function armar(t, flamea) {
    for (let f = 0; f < nF; f++) {
      const u = FIL[f], radio = R0 + (R1 - R0) * Math.pow(u, 0.8);
      for (let c = 0; c <= COL; c++) {
        const fi = (c / COL - 0.5) * 2 * ABRE, lado = Math.sin(fi), atras = Math.cos(fi);
        const ang = R.ang * Math.pow(u, 1.2) + Math.sin(t * 11 - u * 4 + fi * 2) * 0.2 * flamea * u;
        const baja = LARGO * u, x = CX + lado * radio, zBase = CZ - atras * radio;
        const y = CY - baja * Math.cos(ang), z = zBase - baja * Math.sin(ang) * (0.35 + 0.65 * atras);
        for (let capa = 0; capa < 2; capa++) {
          const g = capa ? -GROSOR : 0, k = idx(capa, f, c) * 3; // la capa de adentro queda un poquito mas cerca del cuerpo
          pos[k] = x - lado * g; pos[k + 1] = y; pos[k + 2] = z + atras * g;
        }
      }
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  }
  armar(0, 0);
  function tick(real, t, vel, aire) {
    malla.visible = !!P.capa;
    if (!malla.visible) return;
    const rapido = Math.min(1, vel / 6.4);
    const quiere = 0.12 + rapido * 0.95 + (J.planea ? 1.15 : 0) + (aire > 0.5 && J.vy < 0 ? 0.45 : 0);
    R.v += ((quiere - R.ang) * 60 - R.v * 6) * real; R.ang = Math.max(0, Math.min(1.5, R.ang + R.v * real));
    armar(t, Math.min(1, rapido * 1.3 + (J.planea ? 1 : 0)));
  }
  return { tick, malla };
})();

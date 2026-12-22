// ---------- piezas KayKit: cargar, poner, fundir y sembrar (lo usan casi todas las zonas, por eso va temprano) ----------
const KK = "../vista-previa/modelos/asset%20kaykit/";
const KKR = {
  casa: "KayKit_Medieval_Hexagon_Pack_1.0_FREE/Assets/gltf/buildings/", deco: "KayKit_Medieval_Hexagon_Pack_1.0_FREE/Assets/gltf/decoration/",
  plat: "KayKit_Platformer_Pack_1.0_FREE/Assets/gltf/", bosque: "KayKit_Forest_Nature_Pack_1.0_FREE/Assets/gltf/", mazmo: "KayKit_Dungeon_Pack_1.1_FREE/Assets/gltf/",
};
// lo que esta muy lejos de la camara no se dibuja (los lugares nuevos quedan a mas de 200 m de la pradera)
const LEJANOS = [];
function lejano(o, x, z) { let c = TIERRAS[0].c; for (const t of TIERRAS) if (Math.hypot(x - t.c[0], z - t.c[1]) < Math.hypot(x - c[0], z - c[1])) c = t.c; if (Math.hypot(x - c[0], z - c[1]) > 130) c = [x, z]; LEJANOS.push({ o, c }); }
const kkCache = new Map(), kkMat = new Map(), kkBorde = new Map(), kkTex = new Map();
// carga un modelo de KayKit y le pone el sombreado de dibujo animado del juego
function kk(ruta) {
  if (!kkCache.has(ruta)) kkCache.set(ruta, loader.loadAsync(KK + ruta).then((g) => {
    const s = g.scene; s.updateMatrixWorld(true); s.userData.planta = ruta.startsWith(KKR.bosque);
    s.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material;
      // cada .gltf trae su propia copia de la misma imagen (hexagons_medieval.png, forest_texture.png...):
      // se usa una sola textura por carpeta e imagen, si no el iPhone se queda sin memoria y todo sale negro
      if (m.map && m.map.name) {
        const kt = ruta.slice(0, ruta.lastIndexOf("/")) + "|" + m.map.name;
        if (!kkTex.has(kt)) kkTex.set(kt, m.map);
        else if (kkTex.get(kt) !== m.map) { const sobra = m.map; m.map = kkTex.get(kt); if (sobra.image && sobra.image.close) sobra.image.close(); sobra.dispose(); }
      }
      const clave = m.map ? m.map.uuid : m.color.getHexString();
      if (!kkMat.has(clave)) kkMat.set(clave, acabado(new THREE.MeshToonMaterial({ map: m.map || null, color: m.map ? 0xffffff : m.color, gradientMap: gradSuave })));
      o.material = kkMat.get(clave); o.castShadow = true; o.receiveShadow = true;
    });
    return s;
  }).catch((e) => { console.warn("KayKit", ruta, e); return null; }));
  return kkCache.get(ruta);
}
const bordeKK = (esc) => { const th = Math.round(0.03 / esc * 1000) / 1000; if (!kkBorde.has(th)) kkBorde.set(th, outlineMat(th)); return kkBorde.get(th); };
// pone una copia, con contorno, parada en el suelo
function ponerKK(pl, x, z, esc, giro = 0, y, forzar = false) {
  if (!pl || (!forzar && pl.userData.planta && enCamino(x, z, 0.4 * esc))) return null;
  const g = pl.clone(true), mallas = [];
  g.traverse((o) => o.isMesh && mallas.push(o));
  for (const o of mallas) o.add(new THREE.Mesh(o.geometry, bordeKK(esc)));
  g.scale.setScalar(esc); g.rotation.y = giro; g.position.set(x, y ?? suelo(x, z), z); scene.add(g);
  lejano(g, x, z);
  return g;
}
// junta piezas quietas en pocas mallas (una por textura, mas su contorno): muchas menos llamadas de dibujo
function fundir(grupos, cx, cz) {
  const porMat = new Map(), sacar = [];
  for (const g of grupos) {
    if (!g || !g.parent) continue;
    let multi = false; g.traverse((o) => { if (o.isMesh && Array.isArray(o.material)) multi = true; });
    if (multi) continue;
    g.updateMatrixWorld(true);
    g.traverse((o) => {
      if (!o.isMesh || o.material.isShaderMaterial) return;
      const m = o.material, k = (m.map ? m.map.uuid : "") + "_" + m.color.getHex();
      const geo = new THREE.BufferGeometry();
      for (const a of ["position", "normal"]) geo.setAttribute(a, o.geometry.getAttribute(a).clone());
      const uv = o.geometry.getAttribute("uv");
      geo.setAttribute("uv", uv ? uv.clone() : new THREE.BufferAttribute(new Float32Array(geo.getAttribute("position").count * 2), 2));
      geo.setIndex(o.geometry.index ? o.geometry.index.clone() : [...Array(geo.getAttribute("position").count).keys()]);
      geo.applyMatrix4(o.matrixWorld);
      if (!porMat.has(k)) porMat.set(k, { m, geos: [] });
      porMat.get(k).geos.push(geo);
    });
    sacar.push(g);
  }
  const borde = outlineMat(0.03);
  for (const { m, geos } of porMat.values()) {
    const geo = mergeGeometries(geos); if (!geo) continue;
    const malla = new THREE.Mesh(geo, m); malla.castShadow = true; malla.receiveShadow = true;
    malla.add(new THREE.Mesh(geo, borde)); scene.add(malla); lejano(malla, cx, cz);
    geos.forEach((g) => g.dispose());
  }
  for (const g of sacar) { scene.remove(g); const i = LEJANOS.findIndex((l) => l.o === g); if (i >= 0) LEJANOS.splice(i, 1); }
}
const ver = (o, si) => { o.userData.oculto = !si; o.visible = si; };
// pone una pieza con un ancho dado (en metros), centrada y apoyada en el piso, sin importar el tamaño original del modelo
const cajaKK = new THREE.Box3(), tamKK = new THREE.Vector3(), cenKK = new THREE.Vector3();
function ponerTam(pl, x, z, ancho, giro = 0, y) {
  if (!pl) return null;
  cajaKK.setFromObject(pl); cajaKK.getSize(tamKK); cajaKK.getCenter(cenKK);
  const esc = ancho / Math.max(tamKK.x, tamKK.z), cx = cenKK.x * esc, cz = cenKK.z * esc, c = Math.cos(giro), sn = Math.sin(giro);
  const g = ponerKK(pl, x, z, esc, giro, 0, true); // rocas de los secretos: van siempre
  g.position.set(x - (cx * c + cz * sn), (y ?? suelo(x, z)) - cajaKK.min.y * esc, z - (-cx * sn + cz * c));
  return g;
}
// muchas copias de una pieza de una sola malla, en una sola llamada de dibujo (arboles, piedras, arbustos)
function sembrarKK(pl, lista, borde = 0.035, siempre = false) {
  if (pl && pl.userData.planta) lista = lista.filter(([x, z, s]) => !enCamino(x, z, 0.4 * s));
  if (!pl || !lista.length) return;
  let malla = null; pl.traverse((o) => { if (o.isMesh && !malla) malla = o; });
  if (!malla) return;
  const base = malla.matrixWorld.clone(), d = new THREE.Object3D(), m4 = new THREE.Matrix4();
  const im = new THREE.InstancedMesh(malla.geometry, malla.material, lista.length), ib = new THREE.InstancedMesh(malla.geometry, bordeInst(borde), lista.length);
  lista.forEach(([x, z, s, r, y], i) => {
    d.position.set(x, y ?? suelo(x, z) - 0.05, z); d.rotation.set(0, r, 0); d.scale.setScalar(s); d.updateMatrix();
    m4.multiplyMatrices(d.matrix, base); im.setMatrixAt(i, m4); ib.setMatrixAt(i, m4);
  });
  im.castShadow = true; im.receiveShadow = true;
  scene.add(im, ib); if (!siempre) { lejano(im, lista[0][0], lista[0][1]); lejano(ib, lista[0][0], lista[0][1]); }
}


// Pasa animaciones de KayKit (esqueleto Rig_Medium) al esqueleto de Tripo (Santino y la familia).
// Copia el giro de cada hueso respecto de su pose de reposo, en coordenadas del mundo,
// y lo vuelve a armar como clip con los nombres de huesos de Tripo.
import * as THREE from "three";

export const KAY = "../vista-previa/modelos/asset%20kaykit/KayKit_Character_Animations_1.1/Animations/gltf/Rig_Medium/Rig_Medium_";

const MAPA = {
  hips: "Hip", spine: "Spine01", chest: "Spine02", head: "Head",
  "upperarml": "L_Upperarm", "lowerarml": "L_Forearm", "wristl": "L_Hand",
  "upperarmr": "R_Upperarm", "lowerarmr": "R_Forearm", "wristr": "R_Hand",
  "upperlegl": "L_Thigh", "lowerlegl": "L_Calf", "footl": "L_Foot", "toesl": "L_ToeBase",
  "upperlegr": "R_Thigh", "lowerlegr": "R_Calf", "footr": "R_Foot", "toesr": "R_ToeBase",
};

// lo mismo para los movimientos de la Universal Animation Library (Quaternius, CC0)
const MAPA_UAL = { pelvis: "Hip", spine_01: "Spine01", spine_03: "Spine02", Head: "Head" };
for (const [a, b] of [["l", "L"], ["r", "R"]]) Object.assign(MAPA_UAL, {
  ["upperarm_" + a]: b + "_Upperarm", ["lowerarm_" + a]: b + "_Forearm", ["hand_" + a]: b + "_Hand",
  ["thigh_" + a]: b + "_Thigh", ["calf_" + a]: b + "_Calf", ["foot_" + a]: b + "_Foot", ["ball_" + a]: b + "_ToeBase",
});

const cache = new Map();
// acciones.glb trae juntos solo los movimientos de KayKit que usa el juego (herramientas/acciones.py).
// "entero" baja el paquete original, para probar movimientos nuevos en prueba-anim.html.
export function fuente(loader, paquete, entero = false) {
  const url = paquete === "UAL" ? "../vista-previa/modelos/animaciones_ual.glb" : entero ? KAY + paquete + ".glb" : "acciones.glb";
  if (!cache.has(url)) cache.set(url, loader.loadAsync(url));
  return cache.get(url);
}

const huesos = (raiz) => { const h = {}; raiz.traverse((o) => { if (o.isBone && !h[o.name]) h[o.name] = o; }); return h; };
const hondura = (o) => { let n = 0; while (o.parent) { n++; o = o.parent; } return n; };

// gltf puede ser de KayKit o el de la UAL: se da cuenta solo por los nombres de los huesos.
// destino: la escena del modelo (pivote.userData.modelo), parada en su pose de reposo y sin girar.
// gltf: el archivo de KayKit cargado. nombre: el clip de KayKit. opciones: {fps, mover (deja que la cadera se mueva de costado)}
export function reanimar(destino, gltf, nombre, nuevo = nombre, { fps = 30, mover = false } = {}) {
  const clip = gltf.animations.find((a) => a.name === nombre);
  if (!clip) return null;
  const src = gltf.scene;
  const sb = huesos(src), tb = huesos(destino);
  // pose de reposo de los dos
  const mixS = new THREE.AnimationMixer(src);
  mixS.stopAllAction();
  src.updateMatrixWorld(true);
  const raizT = destino.parent || destino;
  raizT.updateMatrixWorld(true);
  const guardado = Object.values(tb).map((b) => [b, b.quaternion.clone(), b.position.clone()]);
  const pares = Object.entries(sb.pelvis ? MAPA_UAL : MAPA).filter(([s, t]) => sb[s] && tb[t]).sort((a, b) => hondura(tb[a[1]]) - hondura(tb[b[1]]));
  const Rs = {}, Rt = {};
  for (const [s, t] of pares) { Rs[s] = sb[s].getWorldQuaternion(new THREE.Quaternion()).invert(); Rt[t] = tb[t].getWorldQuaternion(new THREE.Quaternion()); }
  const cadS = sb.hips || sb.pelvis, cadT = tb.Hip;
  const pS0 = cadS.getWorldPosition(new THREE.Vector3()), pT0 = cadT.getWorldPosition(new THREE.Vector3());
  // la altura de la cadera sobre el piso da la escala del movimiento
  const k = pT0.y / Math.max(1e-4, pS0.y);

  const accion = mixS.clipAction(clip); accion.play();
  const n = Math.max(2, Math.round(clip.duration * fps) + 1);
  const tiempos = new Float32Array(n), valores = pares.map(() => new Float32Array(n * 4)), posic = new Float32Array(n * 3);
  const qs = new THREE.Quaternion(), qp = new THREE.Quaternion(), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1)) * clip.duration;
    tiempos[i] = t;
    mixS.setTime(t); src.updateMatrixWorld(true);
    pares.forEach(([s, tn], j) => {
      const b = tb[tn];
      sb[s].getWorldQuaternion(qs).multiply(Rs[s]).multiply(Rt[tn]);
      b.parent.getWorldQuaternion(qp).invert();
      b.quaternion.copy(qp.multiply(qs));
      b.updateMatrixWorld(true);
      b.quaternion.toArray(valores[j], i * 4);
    });
    cadS.getWorldPosition(v).sub(pS0).multiplyScalar(k);
    if (!mover) { v.x = 0; v.z = 0; }
    v.add(pT0);
    cadT.parent.worldToLocal(v);
    v.toArray(posic, i * 3);
  }
  accion.stop(); mixS.uncacheRoot(src);
  for (const [b, q, p] of guardado) { b.quaternion.copy(q); b.position.copy(p); }
  raizT.updateMatrixWorld(true);
  const pistas = pares.map(([, tn], j) => new THREE.QuaternionKeyframeTrack(tn + ".quaternion", tiempos, valores[j]));
  pistas.push(new THREE.VectorKeyframeTrack("Hip.position", tiempos, posic));
  return new THREE.AnimationClip(nuevo, clip.duration, pistas);
}

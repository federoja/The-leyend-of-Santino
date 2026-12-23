import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { reanimar, fuente as fuenteKay } from "./reanimar.js";
import { clone as clonarConHuesos } from "three/addons/utils/SkeletonUtils.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";

// ---------- interfaz: corazones ----------
const hearts = document.getElementById("corazones");
const heartPath = "M12 21s-7.5-4.9-9.6-9.4C.9 8.300 2.700 4.500 6.300 4.500c2 0 3.600 1.100 4.700 2.700h2c1.100-1.600 2.700-2.700 4.700-2.700 3.600 0 5.400 3.800 3.900 7.100C19.500 16.100 12 21 12 21z";
for (let i = 0; i < 5; i++) {
  const full = i < 4;
  hearts.insertAdjacentHTML("beforeend",
    `<svg viewBox="0 0 24 24"><path d="${heartPath}" fill="${full ? "#f0443a" : "rgba(40,20,20,.55)"}" stroke="#fff" stroke-width="1.800" stroke-linejoin="round"/></svg>`);
}

// ---------- utilidades ----------
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rnd = mulberry32(7);
const R = (a, b) => a + (b - a) * rnd();
const hip = (a, b) => Math.sqrt(a * a + b * b); // como Math.hypot, que es varias veces más lento: se llama cientos de miles de veces al armar el mundo
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// tierras nuevas (paso 2): el Pueblo del Guardapolvo al oeste y la Laguna de los Colores al este
const TIERRAS = [
  { id: "pueblo", c: [-215, -45], r: 100, alto: 0.8, plano: 55 },
  { id: "laguna", c: [262, -48], r: 96, alto: 0.4, plano: 38, hoyo: [262, -48, 30] },
];
function hTierra(x, z) {
  let h = -99;
  for (const t of TIERRAS) {
    const d = hip(x - t.c[0], z - t.c[1]); if (d > t.r) continue;
    const k = smooth(t.r, t.r * 0.62, d);
    let y = -9.5 + (t.alto + 9.5) * k;
    y += (2.6 * Math.sin(x * 0.045 + 1.3) * Math.cos(z * 0.05 - 0.7) + 1.2 * Math.sin(x * 0.11 + z * 0.08)) * k * smooth(t.plano, t.plano + 22, d);
    // Un canal separa al pueblo del bosque y de la pradera: se llega por el puente o en el avión, nunca a pie por la costa.
    if (t.id === "pueblo" && d > 55) y += (-9.5 - y) * smooth(-8.8, -7.8, hBase(x, z)) * smooth(55, 68, d);
    if (t.hoyo) y -= 3.6 * smooth(t.hoyo[2] + 4, t.hoyo[2] - 6, hip(x - t.hoyo[0], z - t.hoyo[1]));
    h = Math.max(h, y);
  }
  return h;
}
// el color del suelo cambia en cada lugar: nieve en las montañas, tierra en la plaza del pueblo, pasto menta en la laguna
const cNieve = new THREE.Color(0xe4eefa), cPlaza = new THREE.Color(0xd8c49a), cMenta = new THREE.Color(0x8fdc9a), cTibio = new THREE.Color(0x9fcf4f);
function tintaSuelo(x, z, h, c) {
  if (h < -6.4) return;
  const dm = Math.hypot(x - 150, z + 212);
  c.lerp(cNieve, smooth(62, 30, dm) * smooth(-6.6, -4.5, h) * 0.85);
  const dp = Math.hypot(x + 215, z + 45); c.lerp(cTibio, smooth(100, 50, dp) * 0.45); c.lerp(cPlaza, smooth(17, 13, dp));
  const dl = Math.hypot(x - 262, z + 48); c.lerp(cMenta, smooth(96, 45, dl) * 0.4);
}
function hT(x, z) { return Math.max(hBase(x, z), hTierra(x, z)); }
const NIVEL_PATIO=-3.6;
function hBase(x, z) {
  const d = hip(x, z);
  const f = smooth(8, 90, d);
  let h = 7 * Math.sin(x * 0.013 + 1) * Math.cos(z * 0.011)
        + 3.500 * Math.sin(x * 0.031) * Math.sin(z * 0.027 + 2)
        + 1.200 * Math.sin(x * 0.09 + z * 0.07);
  // Un cauce estrecho bajo los lápices. Los dos estribos conservan su altura.
  const cauce = x < -87 && x > -113 && Math.abs(z+171)<27
    ? 2.86*smooth(12,6,Math.abs(x+100+(z+171)*.127))*smooth(26,11,Math.abs(z+171)) : 0;
  const natural=h*f-d*.034-cauce;
  const distancia=hip(x-62,z+128);
  return distancia>31?natural:natural+(NIVEL_PATIO-natural)*smooth(31,21.6,distancia);
}
const pathX = (z) => 7 * Math.sin(z * 0.028) * smooth(0, 30, -z);
// todos los caminos: el principal y los caminitos al Pueblo y a la Laguna. Encima de un camino no se pone nada
// Los desvíos terminan en el punto de encuentro de cada personaje.
const DESVIOS=[
  [[pathX(-14),-14],[.55,-16.4],[3.3,-20.2],[6,-24],[5.03,-28.4],[4.42,-32.1]],
  [[pathX(-30),-30],[-10,-32.4],[-14.6,-35],[-19.4,-35.4],[-22.98,-34.45]],
  [[pathX(-47),-47],[.6,-49.8],[4.2,-51.5],[10,-50]],
  [[pathX(-69),-69],[-13,-70.2],[-22,-74.5],[-30,-75],[-35.2,-76.2],[-33.8,-81],[-32.2,-84.2]],
  [[pathX(-82),-82],[4,-79],[17,-79.2],[27,-77],[39,-79],[44.2,-84.15]],
  [[pathX(-105),-105],[3,-108],[8,-112],[12.74,-116.88]]
];
// Las vocales y los recorridos comparten coordenadas, incluso al retomar una partida.
// Cada cuento tiene su propio claro. Las dos últimas columnas ubican la escultura.
const CUENTOS=[
  ["A",-128,-196,"#e7484f","A, de árbol",-123.76,-197.55],
  ["E",-150,-206,"#2585d8","E, de estrella",-149,-210.6],
  ["I",-172,-199,"#159f75","I, de imán",-176.4,-197.7],
  ["O",-165,-221,"#ed7626","O, de oso",-169.4,-221.6],
  ["U",-126,-228,"#924cc5","U, de uva",-121.55,-229.3]
];
const BIBLIO=[-127.7,-179,1.43];
const LIBROS=[
  [[pathX(-117),-117],[-10,-119],[-35,-130],[-58,-145],[-75,-162],[-87,-169]],
  [[-113,-173],[-118,-174.5],[-121,-178],[-121,-185],[-128,-196],[-139,-201],[-150,-206],[-163,-204],[-172,-199],[-176,-206],[-172,-215],[-165,-221],[-158,-222],[-147,-220],[-134,-216],[-127,-207],[-128,-196]],
  [[-134,-216],[-129,-221],[-126,-228]],
  [[-147,-220],[-150,-227],[-150,-237]],
  [[-134,-216],[-142,-210],[-150,-206]]
];
const CAMINITOS = [
  [[pathX(-42) - 1.5, -42], [-45, -38], [-90, -52], [-125, -44], [TIERRAS[0].c[0] + 46, TIERRAS[0].c[1] + 2]],
  [[pathX(-58) + 1.5, -58], [60, -66], [120, -52], [180, -56], [TIERRAS[1].c[0] - 40, TIERRAS[1].c[1] + 2]],
];
const SUBIDA=[[pathX(-96),-96],[41,-95],[72,-101],[94,-103],[109,-115],[136,-170]];
CAMINITOS.push(...DESVIOS,...LIBROS,SUBIDA,[[72,-101],[75,-105],[71.9,-110.85]]);
const CAM_GRILLA = new Map(), casillero = (i, j) => (i + 4096) * 8192 + j + 4096;
for (const ps of CAMINITOS) {
  const c = new THREE.CatmullRomCurve3(ps.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  for (const p of c.getSpacedPoints(Math.ceil(c.getLength() / 1.2))) {
    const k = casillero(Math.floor(p.x / 4), Math.floor(p.z / 4));
    if (!CAM_GRILLA.has(k)) CAM_GRILLA.set(k, []);
    CAM_GRILLA.get(k).push([p.x, p.z]);
  }
}
// m: lo que hay que dejar libre a cada lado, ademas del ancho del camino
function enCamino(x, z, m = 0) {
  if (z < 14 && z > -260 && Math.abs(x - pathX(z)) < 1.5 + m) return true;
  const R = 1.3 + 0.7 + m;
  for (let i = Math.floor((x - R) / 4); i <= Math.floor((x + R) / 4); i++)
    for (let j = Math.floor((z - R) / 4); j <= Math.floor((z + R) / 4); j++) {
      const l = CAM_GRILLA.get(casillero(i, j)); if (!l) continue;
      for (const p of l) { const a = x - p[0], b = z - p[1]; if (a * a + b * b < R * R) return true; }
    }
  return false;
}


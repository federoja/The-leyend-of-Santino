import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { reanimar, fuente as fuenteKay } from "./reanimar.js";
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
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// tierras nuevas (paso 2): el Pueblo del Guardapolvo al oeste y la Laguna de los Colores al este
const TIERRAS = [
  { id: "pueblo", c: [-215, -45], r: 100, alto: 0.8, plano: 40 },
  { id: "laguna", c: [262, -48], r: 96, alto: 0.4, plano: 38, hoyo: [262, -48, 30] },
];
function hTierra(x, z) {
  let h = -99;
  for (const t of TIERRAS) {
    const d = Math.hypot(x - t.c[0], z - t.c[1]); if (d > t.r) continue;
    const k = smooth(t.r, t.r * 0.62, d);
    let y = -9.5 + (t.alto + 9.5) * k;
    y += (2.6 * Math.sin(x * 0.045 + 1.3) * Math.cos(z * 0.05 - 0.7) + 1.2 * Math.sin(x * 0.11 + z * 0.08)) * k * smooth(t.plano, t.plano + 22, d);
    if (t.hoyo) y -= 3.6 * smooth(t.hoyo[2] + 4, t.hoyo[2] - 6, Math.hypot(x - t.hoyo[0], z - t.hoyo[1]));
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
function hBase(x, z) {
  const d = Math.hypot(x, z);
  const f = smooth(8, 90, d);
  let h = 7 * Math.sin(x * 0.013 + 1) * Math.cos(z * 0.011)
        + 3.500 * Math.sin(x * 0.031) * Math.sin(z * 0.027 + 2)
        + 1.200 * Math.sin(x * 0.09 + z * 0.07);
  return h * f - d * 0.034;
}
const pathX = (z) => 7 * Math.sin(z * 0.028) * smooth(0, 30, -z);
// todos los caminos: el principal y los caminitos al Pueblo y a la Laguna. Encima de un camino no se pone nada
const CAMINITOS = [
  [[pathX(-42) - 1.5, -42], [-45, -38], [-90, -52], [-125, -44], [TIERRAS[0].c[0] + 46, TIERRAS[0].c[1] + 2]],
  [[pathX(-58) + 1.5, -58], [60, -66], [120, -52], [180, -56], [TIERRAS[1].c[0] - 40, TIERRAS[1].c[1] + 2]],
];
const CAM_GRILLA = new Map();
for (const ps of CAMINITOS) {
  const c = new THREE.CatmullRomCurve3(ps.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  for (const p of c.getSpacedPoints(Math.ceil(c.getLength() / 1.2))) {
    const k = Math.floor(p.x / 4) + "," + Math.floor(p.z / 4);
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
      const l = CAM_GRILLA.get(i + "," + j); if (!l) continue;
      for (const [px, pz] of l) if (Math.hypot(x - px, z - pz) < R) return true;
    }
  return false;
}


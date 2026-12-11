// ---------- estado ----------
const CUE = new THREE.Vector3(300, -150, 300);      // la cueva del comienzo esta aparte, bajo tierra
let enCueva = false;
const PUENTE = { a: [-87, -169], b: [-113, -173], y: -3 };
function enPuente(x, z, margen = 1.7) {
  if (!P.fin1) return false;
  const [ax, az] = PUENTE.a, [bx, bz] = PUENTE.b, dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz, k = ((x - ax) * dx + (z - az) * dz) / L2;
  return k > -0.04 && k < 1.04 && Math.abs((x - ax) * dz - (z - az) * dx) / Math.sqrt(L2) < margen;
}
// pisos y puentes que agregan los actos: islas planas y puentes en pendiente
const PISOS = [], PUENTES2 = [];
function pisoEn(x, z) { let y = -99; for (const p of PISOS) if (p.activo() && Math.hypot(x - p.x, z - p.z) < p.r) y = Math.max(y, p.y); return y; }
function puenteEn(x, z, margen = 1.8) {
  for (const p of PUENTES2) {
    if (!p.activo()) continue;
    const dx = p.b[0] - p.a[0], dz = p.b[1] - p.a[1], L2 = dx * dx + dz * dz, k = ((x - p.a[0]) * dx + (z - p.a[1]) * dz) / L2;
    if (k > -0.02 && k < 1.02 && Math.abs((x - p.a[0]) * dz - (z - p.a[1]) * dx) / Math.sqrt(L2) < margen) return p.ya + (p.yb - p.ya) * Math.min(1, Math.max(0, k));
  }
  return -99;
}
// bloques de saltar: no se suben caminando, hay que saltar por encima del borde
function bloqueAlto(x, z, pie) {
  for (const p of PISOS) if (p.salto && p.activo() && p.y > pie + 0.6 && Math.hypot(x - p.x, z - p.z) < p.r && Math.hypot(J.x - p.x, J.z - p.z) >= p.r) return true;
  return false;
}
const suelo = (x, z) => enCueva ? CUE.y : Math.max(hT(x, z) + (z < 14 && z > -260 && Math.abs(x - pathX(z)) < 1.5 ? 0.13 : 0), enPuente(x, z) ? PUENTE.y : -99, pisoEn(x, z), puenteEn(x, z));
colisiones.push({ x: -26, z: -34, r: 5.6 });
const J = { x: 0, z: 5, rumbo: Math.PI, alto: 0, vy: 0, vidas: 4, maxVidas: 5, energia: 1, cansado: false,
  estrellas: 0, inmune: 0, ataque: 0, pego: false, ex: 0, ez: 0, vel: 0, corre: false };
let jugando = false, pausa = false;
// hasta dónde se dibujan las cosas (lo cambia la calidad de imagen, en 28)
const DIST = { lejos: 195, nenes: 110, detalle: 24, bordes: 12 };
// partida guardada en el dispositivo
const GUARDADO = PRUEBA ? "santino-prueba" : "santino-aventura-v3";
const P = { intro: false, espada: false, mochila: false, mapa: false, capa: false, reloj: false, est: [], mad: [], manz: [], ladron: [],
  cavado: false, lana: false, piedras: false, monedas: 0, corExtra: 0, zapas: false, crayon: false, iman: false, fin1: false, vioMoneda: false, bonoEst: false, tut: false, papaHablo: false,
  tormenta: false, nEst: 0, vioEstrella: false, zonas: [], martinaHablo: false, vocales: [], lapiz: false };
try { Object.assign(P, JSON.parse(localStorage.getItem(GUARDADO) || "{}")); } catch (e) {}
const guardar = () => { try { localStorage.setItem(GUARDADO, JSON.stringify(P)); } catch (e) {} };
const OBJETOS = ["espada", "mochila", "mapa", "capa", "reloj"];
const cam = { yaw: 0, pitch: 0.26, dist: 4.3, libre: 0 };
const B0 = new THREE.Vector3();
const difAng = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
// movimientos suaves que avanzan con el reloj del juego
const tweens = [];
function tw(dur, fn) { return new Promise((res) => tweens.push({ t: 0, dur, fn, res })); }
const suave = (k) => k * k * (3 - 2 * k);


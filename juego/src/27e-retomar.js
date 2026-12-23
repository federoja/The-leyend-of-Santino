// Guardar únicamente sobre suelo firme. Las plataformas, jefes y juegos tienen su propio estado.
function lugarEstable(x,z) {
  // Terminada la aventura se puede descansar en la plaza, lejos del borde y de la torre.
  if (P.final && P.torre && Math.hypot(x-TORRE[0],z-TORRE[1]) < 24.5)
    return !colisiones.some(c => Math.hypot(x-c.x,z-c.z) < c.r+.4);
  if(P.campana&&Math.abs(z+48)<1.63&&x>=224&&x<=231)return true;
  if(P.campana&&Math.hypot(x-262,z+48)<4.85)return !colisiones.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+.4);
  if(typeof PATIO!=="undefined"&&P.portonValle&&P.jefeValle&&Math.hypot(x-62,z+128)<18.55)
    return !colisiones.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+.38);
  if(typeof MESETA!=="undefined" && P.lapiz && Math.hypot(x-MESETA[0],z-MESETA[1])<22 &&
     !(P.numRobados&&!P.jefeMontana&&Math.hypot(x-141,z+199)<13))
    return !colisiones.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+.38);
  // Antes se llegaba al pueblo a pie sin haber terminado el capítulo 4: esas partidas siguen desde el lugar que les toca.
  if (!P.campana && hBase(x,z)<-6.9 && TIERRAS.some(t=>t.id==="pueblo"&&Math.hypot(x-t.c[0],z-t.c[1])<t.r+5)) return false;
  if (!Number.isFinite(x) || !Number.isFinite(z) || Math.hypot(x,z)>410 ||
      hT(x,z)<-6.1 || aguaEn(x,z) || pisoEn(x,z)>-90 || puenteEn(x,z)>-90 || enPuente(x,z)) return false;
  return !colisiones.some(c => (x-c.x)**2 + (z-c.z)**2 < (c.r+0.37)**2);
}
function actualizarDescanso() {
  if (!lugarEstable(J.x,J.z)) return false;
  P.descanso = {x:J.x,z:J.z,yaw:cam.yaw,rumbo:J.rumbo};
  return true;
}
function recordarLugar(forzar = false) {
  if (PRUEBA || !jugando || !P.tut || enCueva || cine.activa || pausa || dlg.abierto || tienda.abierta ||
      DUN.dentro || batalla || JEFE.activo || KER.juego || J.vidas<=0 || J.alto || J.inmune>0 || J.rueda>0) return;
  const anterior = P.descanso;
  if (!forzar && anterior && Math.hypot(anterior.x-J.x,anterior.z-J.z)<3) return;
  if (actualizarDescanso()) guardar();
}
function volverAlLugar() {
  const q = P.descanso;
  if (PRUEBA || !q || !Number.isFinite(q.yaw) || !Number.isFinite(q.rumbo) || !lugarEstable(q.x,q.z)) return;
  J.x = q.x; J.z = q.z; J.rumbo = q.rumbo; cam.yaw = q.yaw;
  PK.x = J.x + 0.85; PK.z = J.z + 0.65; PL.x = J.x - 0.85; PL.z = J.z + 0.65;
  PASO2.seguro = [J.x, J.z];
  camera.position.set(J.x + Math.sin(q.yaw)*4, suelo(J.x,J.z)+2.5, J.z + Math.cos(q.yaw)*4);
}
let proximoPunto = 0;
function tickPunto(t) {
  if (t < proximoPunto) return;
  proximoPunto = t + 6;
  recordarLugar();
}
addEventListener("pagehide", () => recordarLugar(true));
// Las caras del botón rojo se bajan antes de hacer falta, para que no parpadee al cambiar.
const CARAS_BOTON = ["hablar", "kiosco", "puerta", "salir", "jugar", "mirar", "correr_on"].map((n) => Object.assign(new Image(), { src: `hud/bt_${n}.webp` }));
// Si el teléfono se queda sin memoria de video, borra lo dibujado: se guarda la partida, se baja la calidad
// y se sigue. Si en cinco segundos no vuelve solo, un cartel de madera ofrece seguir desde el último lugar.
const PANTALLA = { perdidas: 0, reloj: 0 };
renderer.domElement.addEventListener("webglcontextlost", (e) => {
  e.preventDefault(); PANTALLA.perdidas++;
  try { recordarLugar(true); guardar(); } catch (x) {}
  clearTimeout(PANTALLA.reloj);
  PANTALLA.reloj = setTimeout(() => {
    if (document.getElementById("sin-pantalla")) return;
    document.body.insertAdjacentHTML("beforeend", `<div id="sin-pantalla" style="position:fixed;inset:0;z-index:999;display:grid;place-items:center;background:#2b1a10e6">
      <button style="border:0;background:url(hud/placa_madera2.webp) center/100% 100% no-repeat;color:#fff3d6;font:bold 24px 'Trebuchet MS',sans-serif;padding:26px 60px">Tocá para seguir</button></div>`);
    document.querySelector("#sin-pantalla button").onclick = () => location.reload();
  }, 5000);
});
renderer.domElement.addEventListener("webglcontextrestored", () => {
  clearTimeout(PANTALLA.reloj); document.getElementById("sin-pantalla")?.remove();
  if (OP.calidad === "auto" && calidad.nivel < 2) ponerCalidad(calidad.nivel + 1);
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden || PRUEBA) return;
  soltarControles();
  if (jugando && !PAUSA.abierta && !tienda.abierta && !dlg.abierto && !cine.activa && !pausa) PAUSA.abrir();
});

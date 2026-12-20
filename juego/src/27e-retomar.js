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
document.addEventListener("visibilitychange", () => {
  if (!document.hidden || PRUEBA) return;
  soltarControles();
  if (jugando && !PAUSA.abierta && !tienda.abierta && !dlg.abierto && !cine.activa && !pausa) PAUSA.abrir();
});

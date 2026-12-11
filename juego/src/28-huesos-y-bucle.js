// ---------- animacion por huesos, encima de los clips: salto, inclinacion, miradas y saludos ----------
const HUESOS = (() => {
  const q = new THREE.Quaternion(), qp = new THREE.Quaternion(), qd = new THREE.Quaternion(), eje = new THREE.Vector3(), qPiv = new THREE.Quaternion();
  const NOMBRES = ["Head", "NeckTwist01", "Spine01", "Spine02", "R_Upperarm", "R_Forearm", "R_Hand", "L_Upperarm", "L_Forearm", "L_Thigh", "R_Thigh", "L_Calf", "R_Calf"];
  const de = (raiz) => raiz.userData.hs || (raiz.userData.hs = Object.fromEntries(NOMBRES.map((n) => [n, raiz.getObjectByName(n)])));
  // gira un hueso alrededor de un eje del personaje: X = su izquierda, Y = arriba, Z = adelante
  function girar(raiz, hueso, ex, ey, ez, ang) {
    if (!hueso || !ang) return;
    raiz.getWorldQuaternion(qPiv); eje.set(ex, ey, ez).applyQuaternion(qPiv);
    qd.setFromAxisAngle(eje, ang);
    hueso.parent.getWorldQuaternion(qp);
    q.copy(qp).invert().multiply(qd).multiply(qp);
    hueso.quaternion.premultiply(q);
  }
  const S = { aire: 0, estira: 0, vEstira: 0, inclina: 0, rolido: 0, rumbo: 0, alto: 0, x: 0, z: 0, zancada: 0, vel: 0, esp: 0, vEsp: 0 };
  // pose de reposo de cada hueso (antes de cualquier animacion): sirve para agrandar el balanceo de las piernas
  santino.traverse((b) => { if (b.isBone) b.userData.q0 = b.quaternion.clone(); });
  const qa = new THREE.Quaternion(), qi = new THREE.Quaternion();
  // multiplica cuanto se aparta un hueso de su reposo (k > 1: el mismo movimiento, mas grande)
  function ampliar(hueso, k) {
    const q0 = hueso && hueso.userData.q0; if (!q0) return;
    qa.copy(q0).invert().multiply(hueso.quaternion); qi.identity().slerp(qa, k);
    hueso.quaternion.copy(q0).multiply(qi);
  }
  const ejeEsp = new THREE.Vector3(1, 0, 0), qEsp = new THREE.Quaternion();
  function tick(real, dt, t) {
    const k = (v) => Math.min(1, real * v);
    // --- Santino
    if (jugando && !cine.activa) {
      const h = de(santino), enAire = J.alto > 0.03;
      // paso mas largo al caminar y trotar: el clip de Santino da pasitos cortos para lo que avanza
      const anda = (animActual === "caminar" || animActual === "correr") && !enAire;
      S.zancada += ((anda ? 1 : 0) - S.zancada) * k(10);
      if (S.zancada > 0.01) {
        const f = S.zancada; ampliar(h.L_Thigh, 1 + 0.45 * f); ampliar(h.R_Thigh, 1 + 0.45 * f); ampliar(h.L_Calf, 1 + 0.2 * f); ampliar(h.R_Calf, 1 + 0.2 * f);
      }
      if (enAire && S.alto <= 0.03) S.vEstira += 2.6;                 // despega: se estira
      if (enAire) S.pico = Math.max(S.pico || 0, J.alto);
      if (!enAire && S.alto > 0.03 && S.pico > 0.25) S.vEstira -= 3.4; // aterriza: se aplasta (segun lo alto que llego)
      if (!enAire) S.pico = 0;
      S.vEstira += (-S.estira * 150 - S.vEstira * 13) * real; S.estira += S.vEstira * real;
      S.estira = Math.max(-0.3, Math.min(0.3, S.estira));
      S.aire += ((enAire ? 1 : 0) - S.aire) * k(14);
      const mov = dt > 0 ? Math.hypot(J.x - S.x, J.z - S.z) / dt : 0, giro = dt > 0 ? difAng(J.rumbo, S.rumbo) / dt : 0;
      S.inclina += ((mov > 5.2 ? 0.16 : mov > 0.5 ? 0.05 : 0) - S.inclina) * k(8);
      S.rolido += (Math.max(-0.22, Math.min(0.22, -giro * 0.05)) * (mov > 0.5 ? 1 : 0) - S.rolido) * k(8);
      santino.rotation.x = S.inclina + S.aire * -0.12; santino.rotation.z = S.rolido;
      santino.scale.set(1 - S.estira * 0.5, 1 + S.estira, 1 - S.estira * 0.5);
      const a = S.aire;
      if (a > 0.01 && J.ataque <= 0 && !acciones.saltar) {
        girar(santino, h.L_Thigh, 1, 0, 0, -1.0 * a); girar(santino, h.L_Calf, 1, 0, 0, 1.25 * a);
        girar(santino, h.R_Thigh, 1, 0, 0, 0.45 * a); girar(santino, h.R_Calf, 1, 0, 0, 0.6 * a);
        girar(santino, h.L_Upperarm, 0, 0, 1, 1.1 * a); girar(santino, h.R_Upperarm, 0, 0, 1, -0.25 * a);
        girar(santino, h.Spine02, 1, 0, 0, -0.12 * a);
      }
      // la espada se bambolea un poco al arrancar, frenar y girar (resorte), salvo cuando pega
      const acel = dt > 0 ? (mov - S.vel) / dt : 0; S.vel = mov;
      const empuje = J.ataque > 0 || J.giro > 0 ? 0 : Math.max(-0.5, Math.min(0.5, -acel * 0.012 + giro * 0.02));
      S.vEsp += ((empuje - S.esp) * 90 - S.vEsp * 7) * real; S.esp += S.vEsp * real; S.esp = Math.max(-0.45, Math.min(0.45, S.esp));
      if (espada.parent && espada.userData.q0) { qEsp.setFromAxisAngle(ejeEsp, S.esp); espada.quaternion.copy(espada.userData.q0).multiply(qEsp); }
      CAPA.tick(real, t, mov, S.aire);
      S.rumbo = J.rumbo; S.alto = J.alto; S.x = J.x; S.z = J.z;
    } else { santino.scale.set(1, 1, 1); S.estira = S.vEstira = S.aire = 0; }
    // --- la familia: te sigue con la mirada y te saluda cuando llegas
    if (!cine.activa) for (const key in NPC) {
      const n = NPC[key]; if (!n.p.visible || !n.p.userData.modelo) continue;
      const h = de(n.p); if (!h.Head) continue;
      const d = Math.hypot(J.x - n.x, J.z - n.z);
      const quiere = d < 11 ? Math.max(-1.1, Math.min(1.1, difAng(Math.atan2(J.x - n.x, J.z - n.z), n.p.rotation.y))) : 0;
      n.mira = (n.mira || 0) + (quiere - (n.mira || 0)) * k(5);
      girar(n.p, h.Spine02, 0, 1, 0, n.mira * 0.25); girar(n.p, h.NeckTwist01, 0, 1, 0, n.mira * 0.25); girar(n.p, h.Head, 0, 1, 0, n.mira * 0.4);
      if (d < 8.5 && !n.cerca) { n.cerca = true; n.saludo = 2.6; } else if (d > 12) n.cerca = false;
      if (n.saludo > 0 && n.ola) {
        // saludo de KayKit: se cruza con el quieto y vuelve
        if (!n.olaYa) { n.olaYa = true; n.ola.reset().setEffectiveWeight(1).fadeIn(0.25).play(); n.ola.timeScale = n.ola.getClip().duration / 2.4; }
        n.saludo -= real;
        if (n.saludo <= 0.3 && n.olaYa === true) { n.olaYa = 2; n.ola.fadeOut(0.3); }
        if (n.saludo <= 0) n.olaYa = false;
      } else if (n.saludo > 0) {
        n.saludo -= real;
        const e = suave(Math.max(0, Math.min(1, n.saludo * 3, (2.6 - n.saludo) * 4)));
        girar(n.p, h.R_Upperarm, 0, 0, 1, -2.2 * e);
        girar(n.p, h.R_Forearm, 0, 0, 1, (0.35 + Math.sin(t * 11) * 0.42) * e);
        girar(n.p, h.Head, 0, 0, 1, Math.sin(t * 5.5) * 0.05 * e);
      }
    }
    // --- los chicos: parpadean, respiran y doblan los codos
    for (const n of NENES) {
      // de lejos un chico son pocos puntos y cuesta ~95 dibujos: se esconde el cuerpo
      if (n.parent === scene) {
        const d = Math.hypot(camera.position.x - n.position.x, camera.position.z - n.position.z), ver = d < DIST.nenes, u = n.userData;
        if (u.cuerpo.visible !== ver) u.cuerpo.visible = ver;
        if (!ver) continue;
        // el borde mide menos de un pixel pasados ~10 m, y las piecitas (ojos, dedos, botones) casi no se ven de lejos: son 2 de cada 3 dibujos
        if (!u.bordes) {
          u.bordes = []; u.piecitas = []; u.medianas = [];
          u.cuerpo.traverse((o) => { if (!o.isMesh) return; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const R = o.geometry.boundingSphere.radius * Math.max(o.scale.x, o.scale.y, o.scale.z); (o.material.side === THREE.BackSide ? u.bordes : R < 0.045 ? u.piecitas : R < 0.1 ? u.medianas : []).push(o); });
        }
        const conBorde = d < DIST.bordes, fino = d < DIST.detalle, medio = d < DIST.detalle * 1.6;
        if (u.conBorde !== conBorde) { u.conBorde = conBorde; for (const o of u.bordes) o.visible = conBorde; }
        if (u.fino !== fino) { u.fino = fino; for (const o of u.piecitas) o.visible = fino; }
        if (u.medio !== medio) { u.medio = medio; for (const o of u.medianas) o.visible = medio; }
      }
      if (!n.visible) continue;
      const u = n.userData;
      u.guino -= real; if (u.guino < 0) u.guino = 2.2 + Math.random() * 3;
      const cerrado = u.guino < 0.11 ? 0.12 : 1; for (const o of u.ojos) o.scale.y = cerrado;
      u.torso.scale.x = 1 + Math.sin(t * 1.8 + u.guino) * 0.012;
      const dib = cine.lugar === "sala" && clase.dibujan && !u.charla && !u.mano;
      u.codos[0].rotation.x += ((dib ? -0.85 : u.mano > 0 ? -0.1 : -0.22) - u.codos[0].rotation.x) * k(8);
      u.codos[1].rotation.x += ((dib ? -0.7 : -0.22) - u.codos[1].rotation.x) * k(8);
    }
    VIENTO.value = t;
  }
  return { tick, girar, de, S };
})();

// camara (etapa 4): se suaviza igual a cualquier velocidad de cuadro, mira un poco hacia donde va Santino,
// no pega tirones con los saltos, se abre un poquito al correr y hace un rebotecito al caer de alto
const CAMS = { ok: false, yaw: 0, pitch: 0.26, dist: 4.3, cx: 0, cz: 0, my: 0, vx: 0, vz: 0, vy: 0, lx: 0, lz: 0, piso: 0, fov: 50, bache: 0, vBache: 0, alto: 0, jx: 0, jz: 0, agarre: 6 };
// resorte sin rebote (como SmoothDamp): la velocidad de la camara sube y baja de a poco, aunque Santino arranque de golpe
function resorte(x, meta, v, w, dt) {
  const k = w * dt, e = 1 / (1 + k + 0.48 * k * k + 0.235 * k * k * k), dif = x - meta, tmp = (CAMS[v] + w * dif) * dt;
  CAMS[v] = (CAMS[v] - w * tmp) * e;
  return meta + (dif + tmp) * e;
}
function fovCamara(quiere, dt) {
  CAMS.fov += (quiere - CAMS.fov) * (1 - Math.exp(-3 * dt));
  if (Math.abs(camera.fov - CAMS.fov) > 0.02) { camera.fov = CAMS.fov; camera.updateProjectionMatrix(); }
}
function ponerCamara(dt, t) {
  const amort = (v) => 1 - Math.exp(-v * dt);
  if (cine.activa) {
    const k = amort(7);
    camera.position.lerp(cine.pos, k); cine.miraAhora.lerp(cine.mira, k);
    camera.lookAt(cine.miraAhora);
    sun.target.position.copy(cine.lugar === "sala" ? SAL : santino.position); sun.position.copy(sun.target.position).add(solOff);
    CAMS.ok = false; fovCamara(50, dt);
    return;
  }
  if (!iniciado) cam.yaw = Math.sin(t * 0.25) * 0.5;
  cam.libre -= dt;
  cam.pitch = Math.min(1.05, Math.max(0.08, cam.pitch));
  const py = suelo(J.x, J.z) + J.alto * 0.6 + 1.05;
  // recien vuelve de una cinematica: arranca de donde esta; si Santino aparecio en otro lado, salta derecho
  const salto = CAMS.ok && Math.hypot(J.x - CAMS.jx, J.z - CAMS.jz) > 6;
  if (!CAMS.ok || salto) {
    Object.assign(CAMS, { ok: true, yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist, cx: J.x, cz: J.z, my: py, vx: 0, vz: 0, vy: 0, lx: 0, lz: 0, bache: 0, vBache: 0, alto: J.alto, agarre: salto ? 200 : 5 });
    CAMS.piso = (enCueva ? CUE.y : hT(J.x, J.z)) + 0.5;
  }
  CAMS.jx = J.x; CAMS.jz = J.z;
  CAMS.agarre += (200 - CAMS.agarre) * amort(1.5);
  CAMS.yaw += difAng(cam.yaw, CAMS.yaw) * amort(16);
  CAMS.pitch += (cam.pitch - CAMS.pitch) * amort(14);
  const corre = J.corre && J.vel > 5;
  CAMS.dist += (cam.dist + (corre ? 0.4 : 0) - CAMS.dist) * amort(corre ? 1.4 : 2.5);
  // mira un poco adelante de Santino cuando camina o corre
  const ade = (enCueva ? 0.45 : 0.9) * Math.min(1, (J.vel || 0) / 7) * (KER.juego ? 0 : 1);
  const ax = Math.sin(J.rumbo) * ade, az = Math.cos(J.rumbo) * ade, rAde = ade >= Math.hypot(CAMS.lx, CAMS.lz) ? 2.2 : 0.9; // se adelanta rapido y vuelve despacio
  CAMS.lx += (ax - CAMS.lx) * amort(rAde); CAMS.lz += (az - CAMS.lz) * amort(rAde);
  CAMS.cx = resorte(CAMS.cx, J.x + CAMS.lx, "vx", 10, dt); CAMS.cz = resorte(CAMS.cz, J.z + CAMS.lz, "vz", 10, dt);
  // en el aire sube mas despacio; en el piso sigue pegada (rampas, plataformas)
  CAMS.my = resorte(CAMS.my, py, "vy", J.alto > 0 ? 6 : 14, dt);
  // rebotecito al caer de alto
  // CAMS.alto: lo mas alto que llego en este salto
  if (J.alto > 0) CAMS.alto = Math.max(CAMS.alto, J.alto);
  else { if (CAMS.alto > 1.2) CAMS.vBache -= Math.min(1.4, CAMS.alto * 0.45); CAMS.alto = 0; }
  CAMS.vBache += (-CAMS.bache * 120 - CAMS.vBache * 13) * dt; CAMS.bache = Math.max(-0.14, Math.min(0.14, CAMS.bache + CAMS.vBache * dt));
  const h = Math.cos(CAMS.pitch) * CAMS.dist;
  let cx = CAMS.cx + Math.sin(CAMS.yaw) * h, cz = CAMS.cz + Math.cos(CAMS.yaw) * h;
  if (enCueva) { cx = Math.min(CUE.x + 5.1, Math.max(CUE.x - 5.1, cx)); cz = Math.min(CUE.z + 6.8, cz); }
  // el piso debajo de la camara: si sube, sube enseguida; si baja, baja suave
  const piso = (enCueva ? CUE.y : hT(cx, cz)) + 0.5;
  CAMS.piso = piso > CAMS.piso ? piso : CAMS.piso + (piso - CAMS.piso) * amort(5);
  let cy = Math.max(CAMS.my + Math.sin(CAMS.pitch) * CAMS.dist, CAMS.piso) + CAMS.bache;
  if (enCueva) cy = Math.min(CUE.y + 6.6, cy);
  const k = Math.min(1, amort(CAMS.agarre));
  camera.position.x += (cx - camera.position.x) * k;
  camera.position.y += (cy - camera.position.y) * k;
  camera.position.z += (cz - camera.position.z) * k;
  camera.lookAt(CAMS.cx, CAMS.my + 0.25 + CAMS.bache * 0.5, CAMS.cz);
  fovCamara(50 + (corre ? 3.5 : 0) + (J.rueda > 0 ? 2.5 : 0), dt);
  // el sol (y su sombra) acompanan a Santino
  sun.target.position.set(J.x, py, J.z);
  sun.position.copy(sun.target.position).add(solOff);
}

santino.position.set(J.x, suelo(J.x, J.z), J.z); santino.rotation.y = J.rumbo;
for (const k of perras) { k.p.position.set(k.x, suelo(k.x, k.z), k.z); k.p.rotation.y = k.rumbo; }
animar("quieto");
camera.position.set(J.x, suelo(J.x, J.z) + 3, J.z + 6);
const calidad = { nivel: 0, n: 0, suma: 0, ms: 0 };
window.__juego = { elegirCalidad: (v) => elegirCalidad(v), HABLA, SON, tocarSon: (i, v) => tocarSon(i, v), get escenaMusica() { return escenaMusica; }, set escenaMusica(v) { escenaMusica = v; }, get audio() { return audio; }, get amb() { return SENTIR; }, voz: (...a) => voz(...a), archivoVoz: (t, q) => archivoVoz(t, q), get NIVELES() { return NIVELES; }, DIST, MUNDO, SENTIR, MEZ, CAMS, CUERPO_PERRA, CAPA, PERRAS_AYUDAN, LUZ, FX, AMBIENTES, roboNumeros, finNumeros, soltarNumeros, caeTrompo, finValle, abrirPorton, abrirCandados, VALLE, PUENTES_TIERRA, acto3, acto4, acto5, aplicarActos2, KER, DUN, hablarConMartina, presentarGarabato, lluviaDeEstrellas, tormenta, premioLapiz, puenteRoto, entrarCueva, CHISPA, ayuda, destino, textoAyuda, cueva, animar: (n) => animar(n, true), toma, viaje, MAS, DUN, JEFE, KER, PAUSA, mostrarPremio, hablar, pintarEstrellas, MENU, OP, SECRETOS, MUSICA, abrirSecreto, enParque, bloqueAlto, PASO2, aguaEn, TIERRAS, AMBIENTES, J, cam, borrones, estrellas, pulso, teclas, acciones, NPC, santino, kira, lola, espada, escudo, P, AMIGOS, sueltos, arbustos, manzanos, maderas, piedras,
  perras, tienda, LUG, golpear, herir, tintas, especialKira, especialLola, ten, acto2, acto3, acto4, acto5, finalTorre, aplicarActos2, PISOS, suelo, tormenta, lluviaDeEstrellas, presentar, ZONAS, nube, estado2: () => zonaActual, hT, pathX, colisiones, HUESOS, NENES, kiosquero: () => kiosquero, calidad, FX, renderer, scene, camera, cueva, CUE, CZ, salirCueva, entrarCueva, enCueva: () => enCueva, cine, dib, tirar, entregar, guardar, aplicarObjetos, abrirTienda, comprar, toma, SAL, clase, cinematica,
  estado: () => ({ jugando, pausa, dlg: dlg.abierto, texto: elDlgTexto.textContent, quien: elDlgQuien.textContent, cartel: cartel.textContent }) };

const timer = new THREE.Timer();
timer.connect(document);
renderer.setAnimationLoop(() => {
  timer.update();
  const real = Math.min(0.5, timer.getDelta()), dt = FX.dt(Math.min(0.05, real), real), t = timer.getElapsed();
  PAUSA.tick(); tickAvisos(t);
  if (jugando && !PAUSA.abierta) { actualizar(dt, t); tickActos(dt, t); tickActos2(dt, t); KER.tick(dt, t); JEFE.tick(dt, t); DUN.tick(dt, t); MAS.tick(dt, t); PERRAS_AYUDAN.tick(dt, t); }
  else if (dlg.abierto) { leerEntrada(dt); if (pulso.salto || pulso.ataque) avanzarDlg(); sinPulsos(); }
  CHISPA.tick(dt, t);
  for (let i = tweens.length - 1; i >= 0; i--) {
    const o = tweens[i]; o.t += real;
    const k = Math.min(1, o.t / o.dur); o.fn(k);
    if (k >= 1) { tweens.splice(i, 1); o.res(); }
  }
  for (let i = humos.length - 1; i >= 0; i--) {
    const h = humos[i]; h.vida -= real;
    h.m.position.x += h.vx * real; h.m.position.y += h.vy * real; h.m.position.z += h.vz * real;
    h.m.material.opacity = Math.max(0, h.vida / 0.7); h.m.scale.setScalar(1 + (0.7 - h.vida) * 2);
    if (h.vida <= 0) { scene.remove(h.m); h.m.material.dispose(); humos.splice(i, 1); }
  }
  if (cine.lugar === "sala") animarClase(t, real);
  mixer.update(dt);
  for (const m of mixers) m.update(dt);
  HUESOS.tick(real, dt, t);
  PASO2.tick(real, dt, t);
  ponerCamara(real, t);
  SENTIR.tick(real, dt, t);
  MUNDO.tick(real, dt, t);
  grassMat.uniforms.time.value = t;
  FX.tick(real, dt, t); if (enCueva) animarCueva(t);
  { scene.userData.pasto.visible = !enCueva && cine.lugar !== "sala"; const lejos = enCueva ? 90 : 1500; if (camera.far !== lejos) { camera.far = lejos; camera.updateProjectionMatrix(); } }
  FX.antes(t); LUZ.render(real, t); FX.despues();
  // la cueva y la salita están aparte (lejos del mundo): no se dibujan si no se las mira
  aparte();
  // calidad automática: si el aparato no llega, baja un escalón (pasto, nitidez, sombras, distancia)
  if (real > 0.1 || document.visibilityState !== "visible" || !jugando || OP.calidad !== "auto") { calidad.n = 0; calidad.suma = 0; }
  else if (++calidad.n && (calidad.suma += real) && calidad.n >= 150) {
    const medio = calidad.suma / calidad.n; calidad.n = 0; calidad.suma = 0; calidad.ms = medio * 1000;
    if (medio > 0.024 && calidad.nivel < 2) ponerCalidad(calidad.nivel + 1);
  }
});
// 0 alta, 1 media, 2 baja
const NIVELES = [
  { pr: 2, pasto: 1, pasto2: 1, sombra: 2048, hdr: true, lejos: 195, nenes: 110, detalle: 24, bordes: 12 },
  { pr: 1.5, pasto: 0.75, pasto2: 0.65, sombra: 2048, hdr: true, lejos: 195, nenes: 85, detalle: 18, bordes: 10 },
  { pr: 1, pasto: 0.45, pasto2: 0.4, sombra: 1024, hdr: false, lejos: 160, nenes: 50, detalle: 12, bordes: 7 },
];
const NOMBRE_CALIDAD = { auto: "Automática", 0: "Alta", 1: "Media", 2: "Baja" };
function ponerCalidad(n) {
  const L = NIVELES[n], ud = scene.userData;
  calidad.nivel = n;
  if (calidad.base === undefined) calidad.base = ud.pasto.count;
  renderer.setPixelRatio(Math.min(devicePixelRatio, L.pr)); LUZ.prender(L.hdr); LUZ.tam();
  ud.pasto.count = Math.round(calidad.base * L.pasto);
  if (ud.pasto2) ud.pasto2.count = Math.round(PASO2.nPasto * L.pasto2);
  if (ud.pasto3) ud.pasto3.count = Math.round(PASO2.nPasto3 * L.pasto2);
  if (sun.shadow.mapSize.x !== L.sombra) { sun.shadow.mapSize.set(L.sombra, L.sombra); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  DIST.lejos = L.lejos; DIST.nenes = L.nenes; DIST.detalle = L.detalle; DIST.bordes = L.bordes;
}
function elegirCalidad(v) { OP.calidad = v; guardarOP(); calidad.n = 0; calidad.suma = 0; ponerCalidad(v === "auto" ? 0 : v); }
// solo los grupos grandes de la cueva (abajo) y de la salita (arriba, al fondo); se miran una vez
const APARTE = { n: -1, l: [] };
function aparte() {
  if (APARTE.n !== scene.children.length) {
    APARTE.n = scene.children.length;
    APARTE.l = scene.children.filter((o) => { if (o.userData.aparte === undefined) { let n = 0; o.traverse((m) => { if (m.isMesh) n++; }); o.userData.aparte = n < 20 ? "" : o.position.y < -100 ? "cueva" : o.position.y > 200 && o.position.z > 400 ? "sala" : ""; } return o.userData.aparte; });
  }
  const verC = !jugando || enCueva || cine.lugar === "cueva", verS = !jugando || cine.lugar === "sala";
  for (const o of APARTE.l) {
    const ver = o.userData.aparte === "cueva" ? verC : verS;
    if (!ver && o.visible) { o.visible = false; o.userData.aparteOff = true; } else if (ver && o.userData.aparteOff) { o.visible = true; o.userData.aparteOff = false; }
  }
}
if (OP.calidad === 0 || OP.calidad === 1 || OP.calidad === 2) ponerCalidad(OP.calidad); else { OP.calidad = "auto"; if (LIVIANO) ponerCalidad(2); }
if (PRUEBA) import("./prueba.js?" + Date.now()).catch((e) => console.error("prueba", e));

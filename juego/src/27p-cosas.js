// ---------- lo que se compra en el kiosco: espadas, ropa, cosas para Kira y Lola, juguetes y la estela ----------
// Lo comprado queda en P.cosas y lo que está en uso en P.puesto (un lugar por ranura). Los modelos vienen en
// juego/kiosco.glb (herramientas/kiosco.py) y se bajan recién al acercarse al kiosco o si hay algo puesto.
const COSAS = (() => {
  if (!P.puesto || typeof P.puesto !== "object") P.puesto = {};
  const piezas = new Map();
  let bajada = null, lista = false;
  const bajar = () => bajada ||= loader.loadAsync("kiosco.glb").then(({ scene: s }) => {
    s.traverse((o) => { if (o.isMesh) piezas.set(o.name, o); });
    for (const n of ["Gorra", "Lentes", "Flores"]) { const m = piezas.get(n); m.userData.contorno = TRAJES.contorno(m.geometry); TRAJES.moldes.set(n, m); }
    lista = true; vestir(true);
  }).catch((e) => { bajada = null; console.warn("No llegó el kiosco", e); }); // sin señal: quedan los dibujos y se prueba otra vez
  function pieza(nombre, borde = 0.006) {
    const m = piezas.get(nombre); if (!m) return null;
    m.userData.contorno ||= TRAJES.contorno(m.geometry);
    const q = new THREE.Mesh(m.geometry, TRAJES.material), b = new THREE.Mesh(m.userData.contorno, outlineMat(borde));
    q.add(b); q.castShadow = true; q.frustumCulled = b.frustumCulled = false; return q;
  }
  // en el kiosco se puede probar algo antes de comprarlo (tienda.prueba)
  const enUso = (r) => (tienda.abierta && tienda.prueba?.[r]) || P.puesto[r] || "";

  // --- espadas: el modelo reemplaza a la de papá; el golpe es el mismo
  const ESPADA = { crayon: "EspCrayon", madera: "EspMadera", caramelo: "EspCaramelo", estrellas: "EspEstrellas", arco: "EspArco" };
  // colores del tajo [punta, cola] y de las chispas; arcoiris = 1
  const TAJO = { crayon: { arco: 1, ch: [0xff7ad0, 0x7ad8ff, 0xfff07a] }, madera: { c: [0xeaf7ff, 0x3a9be0], ch: [0xffd23a, 0x3a9be0, 0xe0483e] },
    caramelo: { c: [0xffffff, 0xff5d86], ch: [0xffffff, 0xff5d86, 0xff9ab8] }, estrellas: { c: [0xfff6b8, 0x5b78ff], ch: [0xffe14a, 0xfff6b8, 0x9fb4ff] },
    arco: { arco: 1, ch: [0xff4d5e, 0xffdf43, 0x42a8f5] } };
  const cualEspada = () => { const e = enUso("espada"); return e && e !== "crayon" ? e : e === "crayon" || P.crayon ? "crayon" : ""; };
  const hojas = new Map(), deMadera = [...espada.children];
  function ponerEspada() {
    const id = cualEspada();
    if (id && lista && !hojas.has(id)) { const m = pieza(ESPADA[id]); espada.add(m); hojas.set(id, m); }
    for (const [k, m] of hojas) m.visible = k === id;
    const sola = !hojas.has(id); for (const o of deMadera) o.visible = sola;
    espada.scale.setScalar((espada.userData.base || 1) * (id === "crayon" || P.crayon ? 1.35 : id ? 1.12 : 1));
  }

  // --- sombreros y anteojos: van con el aventurero; un traje con gorro propio los tapa
  const SOMBRERO = { gorra: "Gorra", flores: "Flores" }, OJOS = { lentes: "Lentes" }, puestas = new Map(), santi = retratosVivos.get("santino") || {};
  const choca = (ranura, traje = TRAJES.uno(TRAJES.actual())) => ranura === "cabeza" ? !!traje.sin?.includes("remolino") || traje.id === "campeon" : ranura === "ojos" ? traje.id === "astronauta" : ranura === "capa" ? !!traje.sin?.includes("capa") : false;
  function ponerSombrero() {
    const sala = cine.lugar === "sala", c = !sala && !choca("cabeza") && SOMBRERO[enUso("cabeza")], o = !sala && !choca("ojos") && OJOS[enUso("ojos")];
    for (const n of [c, o]) if (n && lista && !puestas.has(n)) { const p = TRAJES.enganchar(n); if (p) puestas.set(n, p); }
    for (const [k, m] of puestas) m.visible = k === c || k === o;
    if (santi.remolino) santi.remolino.visible = !TRAJES.sin("remolino") && !(c === "Gorra" && puestas.has("Gorra"));
  }

  // --- Kira y Lola: el cuello no se mueve; lo de la cabeza acompaña cuando la inclinan (el giro de perritas.js)
  const CUELLO = { panuelo: "Panuelo", collar: "Collar" }, COPETE = { mono: "Mono", gorrito: "Gorrito" };
  const MEDIDA = {
    kira: { cuello: [0, .228, .1, -.8], aro: [.121, .112, .1], gira: [0, .245, .1], cabeza: [0, .38, .135, -.06], t: 1.05 },
    lola: { cuello: [0, .15, .098, -.78], aro: [.1, .1, .085], gira: [0, .146, .085], cabeza: [0, .334, .142, -.05], t: .82 },
  };
  const perros = [[kira, "kira"], [lola, "lola"]].filter(([g]) => g).map(([g, n]) => {
    const m = MEDIDA[n], cuello = new THREE.Group(), cabeza = new THREE.Group(), copete = new THREE.Group();
    cuello.position.set(...m.cuello.slice(0, 3)); cuello.rotation.x = m.cuello[3]; cuello.scale.set(...m.aro);
    cabeza.position.set(...m.gira); copete.position.set(m.cabeza[0] - m.gira[0], m.cabeza[1] - m.gira[1], m.cabeza[2] - m.gira[2]); copete.rotation.x = m.cabeza[3]; copete.scale.setScalar(m.t);
    cabeza.add(copete); g.add(cuello, cabeza); return { n, cuello, cabeza, copete, tiene: new Map() };
  });
  function ponerPerras() {
    const a = CUELLO[enUso("cuello")], b = COPETE[enUso("copete")];
    for (const p of perros) {
      for (const [n, donde, borde] of [[a, p.cuello, .035], [b, p.copete, .004]]) if (n && lista && !p.tiene.has(n)) { const m = pieza(n, borde); donde.add(m); p.tiene.set(n, m); }
      for (const [k, m] of p.tiene) m.visible = k === a || k === b;
    }
  }
  function moverPerras() { for (const p of perros) { const c = CUERPO_PERRA.C[p.n]; if (c) p.cabeza.rotation.z = c.U.uAng.value[c.i.cabeza]; } }

  let visto = "";
  function vestir(ya = false) {
    const firma = [cualEspada(), P.crayon, enUso("cabeza"), enUso("ojos"), enUso("capa"), enUso("cuello"), enUso("copete"), TRAJES.actual(), cine.lugar === "sala", lista].join();
    if (!ya && firma === visto) return; visto = firma;
    ponerEspada(); ponerSombrero(); ponerPerras(); CAPA.pintar(enUso("capa"));
    if (!lista && (P.crayon || Object.values(P.puesto).some(Boolean) || tienda.abierta)) bajar();
  }

  // ---------- juguetes ----------
  const JUG = document.createElement("div"); JUG.id = "b-juguete"; JUG.className = "btn"; JUG.setAttribute("role", "button"); JUG.setAttribute("aria-label", "Usar el juguete"); hud.append(JUG);
  document.head.insertAdjacentHTML("beforeend", `<style>
    #hud #b-juguete { left: calc(var(--k) * 102px); top: calc(var(--k) * 204px); right: auto; bottom: auto; width: calc(var(--k) * 52px); height: calc(var(--k) * 52px); box-sizing: border-box; border: calc(var(--k) * 3px) solid #f0b43c; border-radius: 50%;
      background: #2c7f9e center / 82% no-repeat; box-shadow: 0 0 0 1.5px #5a2f12, inset 0 0 0 1.5px #5a2f12, 0 3px 4px #0005; font-size: 0; }
    #hud #b-juguete[hidden], #hud.visitaCasa #b-juguete, #hud[data-paso] #b-juguete, body[data-ker] #b-juguete, body.cine #b-juguete, body.volando #b-juguete { display: none !important; }
    #hud #b-juguete.on { background-color: #5cbf55; } #hud #b-juguete:active { transform: scale(.88); } #hud #b-juguete.salta { animation: hudCaja .5s cubic-bezier(.3,1.45,.5,1) 3; }
    body.compu #b-juguete::before { content: "T"; position: absolute; left: 50%; top: calc(var(--k) * -9px); transform: translateX(-50%); padding: 0 calc(var(--k) * 5px); border-radius: 6px; background: #5a2f12; color: #ffe9b0; font: bold calc(var(--k) * 10px)/1.5 "Trebuchet MS", sans-serif; }
  </style>`);
  const libre = () => jugando && !pausa && !cine.activa && !dlg.abierto && !tienda.abierta && !PAUSA.abierta && !CASAS.activa && !KER.juego && !AVION.volando && cine.lugar !== "sala";
  const juguete = () => P.puesto.juguete || "";
  const piso = (x, z) => suelo(x, z);

  // pelota: rebota, se patea al tocarla y Kira la trae
  const pel = { m: null, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, vida: 0, boca: false, quieta: 0 }, R = .17;
  function patear(f = 7, alto = 4.4) {
    if (!pel.m) { const m = pieza("Pelota", .008); if (!m) return bajar(); pel.m = new THREE.Group(); m.scale.setScalar(R / .42); pel.m.add(m); scene.add(pel.m); }
    const s = Math.sin(J.rumbo), c = Math.cos(J.rumbo);
    Object.assign(pel, { x: J.x + s * .45, z: J.z + c * .45, y: piso(J.x, J.z) + J.alto + R + .05, vx: s * f, vz: c * f, vy: alto, vida: 22, boca: false, quieta: 0 });
    pel.m.visible = true; SENTIR.soplo?.(420, 1, .09, .22, 0, "lowpass"); SENTIR.tono?.(190, 90, .14, "sine", .2);
  }
  const ejeP = new THREE.Vector3(), giroP = new THREE.Quaternion();
  function tickPelota(dt) {
    if (!pel.m?.visible) return;
    pel.vida -= dt; if (pel.vida <= 0 && !pel.boca || Math.hypot(pel.x - J.x, pel.z - J.z) > 45) { pel.m.visible = false; return; }
    if (pel.boca) {
      const k = PK; pel.x = k.x + Math.sin(k.rumbo) * .34; pel.z = k.z + Math.cos(k.rumbo) * .34; pel.y = piso(k.x, k.z) + .27;
      if (!k.tarea) pel.boca = false;
    } else {
      pel.vy -= 15 * dt; pel.x += pel.vx * dt; pel.y += pel.vy * dt; pel.z += pel.vz * dt;
      const y = piso(pel.x, pel.z) + R;
      if (pel.y < y) {
        if (y - pel.y > .5) { pel.x -= pel.vx * dt; pel.z -= pel.vz * dt; pel.vx *= -.5; pel.vz *= -.5; pel.y -= pel.vy * dt; } // un escalón: rebota
        else { pel.y = y; if (pel.vy < -2) { pel.vy *= -.56; SENTIR.tono?.(150, 80, .1, "sine", .08); } else pel.vy = 0; const f = Math.exp(-1.5 * dt); pel.vx *= f; pel.vz *= f; }
      }
      if (pel.y < piso(pel.x, pel.z) + 1.4) for (const c of colisiones) {
        const dx = pel.x - c.x, dz = pel.z - c.z, d = Math.hypot(dx, dz), r = c.r + R; if (d >= r || d < 1e-4) continue;
        const nx = dx / d, nz = dz / d, v = pel.vx * nx + pel.vz * nz; pel.x = c.x + nx * r; pel.z = c.z + nz * r; if (v < 0) { pel.vx -= 1.6 * v * nx; pel.vz -= 1.6 * v * nz; }
      }
      const v = Math.hypot(pel.vx, pel.vz);
      if (v > .05) { ejeP.set(pel.vz / v, 0, -pel.vx / v); giroP.setFromAxisAngle(ejeP, v * dt / R); pel.m.quaternion.premultiply(giroP); }
      if (pel.vida < 21.5 && Math.hypot(pel.x - J.x, pel.z - J.z) < .42 && J.vel > .5 && pel.y < piso(J.x, J.z) + 1) { const l = Math.max(4, J.vel * 1.35); pel.vx = Math.sin(J.rumbo) * l; pel.vz = Math.cos(J.rumbo) * l; pel.vy = 2.6; pel.vida = 22; pel.quieta = 0; SENTIR.tono?.(190, 90, .12, "sine", .16); }
      pel.quieta = v < 1.3 ? pel.quieta + dt : 0;
      const peligro = borrones.some((b) => !b.dormido && b.muere === 0 && b.alerta && Math.hypot(b.x - J.x, b.z - J.z) < 9);
      if (pel.quieta > .5 && !PK.tarea && !(PK.cansada > 0) && !peligro && !enCueva && Math.hypot(pel.x - J.x, pel.z - J.z) > 2.6 && Math.hypot(PK.x - J.x, PK.z - J.z) < 14) {
        pel.quieta = -6; const s = Math.sin(J.rumbo), c = Math.cos(J.rumbo);
        mandar(PK, [[pel.x, pel.z], [J.x + s * 1.1, J.z + c * 1.1]], (i) => { if (!i && pel.m.visible) { pel.boca = true; pel.vida = 22; sonido.guau(); } }, () => { pel.boca = false; pel.vx = pel.vz = 0; pel.vy = 1.5; PK.gesto = .8; });
      }
    }
    pel.m.position.set(pel.x, pel.y, pel.z);
  }

  // burbujas: esferas con brillo de colores que suben y explotan
  const NB = 26, burb = Array.from({ length: NB }, () => ({ v: 0 })), matB = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: `varying vec3 n; varying vec3 e; varying float s; void main(){ vec4 p = modelViewMatrix * instanceMatrix * vec4(position, 1.0); n = normalize(normalMatrix * mat3(instanceMatrix) * normal); e = normalize(-p.xyz); s = instanceMatrix[3].x + instanceMatrix[3].y; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `varying vec3 n; varying vec3 e; varying float s; void main(){ vec3 m = normalize(n); float f = 1.0 - abs(dot(m, e)); vec3 c = 0.62 + 0.38 * cos(6.283 * (f * 1.3 + m.y * 0.35 + s * 0.2 + vec3(0.0, 0.33, 0.67)));
      float b = smoothstep(0.93, 0.97, dot(m, normalize(vec3(-0.5, 0.65, 0.6)))); gl_FragColor = vec4(mix(c, vec3(1.0), b), 0.14 + 0.72 * f * f + b * 0.85);
#include <colorspace_fragment>
}` });
  const mallaB = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), matB, NB); mallaB.frustumCulled = false; mallaB.visible = false; mallaB.count = NB; scene.add(mallaB);
  const mB = new THREE.Matrix4(), qB = new THREE.Quaternion(), pB = new THREE.Vector3(), sB = new THREE.Vector3(); let sopla = 0, proxB = 0, iB = 0;
  function tickBurbujas(dt, t) {
    if (sopla > 0) { sopla -= dt; proxB -= dt; if (proxB <= 0) { proxB = .075; const s = Math.sin(J.rumbo), c = Math.cos(J.rumbo), b = burb[iB++ % NB], l = Math.random() - .5;
      Object.assign(b, { v: 2.6 + Math.random() * 2.2, x: J.x + s * .4, y: piso(J.x, J.z) + J.alto + .82, z: J.z + c * .4, vx: s * (1.3 + Math.random()) + c * l * 1.6, vz: c * (1.3 + Math.random()) - s * l * 1.6, vy: .25 + Math.random() * .5, r: .05 + Math.random() * .1, e: 0, f: Math.random() * 6 }); mallaB.visible = true; } }
    if (!mallaB.visible) return;
    let vivas = 0;
    burb.forEach((b, i) => {
      if (b.v > 0) { b.v -= dt; b.e = Math.min(1, b.e + dt * 5); const f = Math.exp(-1.1 * dt); b.vx *= f; b.vz *= f; b.vy += (.42 - b.vy) * dt; b.x += (b.vx + Math.sin(t * 2 + b.f) * .14) * dt; b.z += (b.vz + Math.cos(t * 1.7 + b.f) * .14) * dt; b.y += b.vy * dt; vivas++;
        if (b.v <= 0) { LUZ.saltar(b.x, b.y, b.z, 4, 0xd8f4ff, .35); if (Math.random() < .5) SENTIR.tono?.(1400 + Math.random() * 900, 2600, .05, "sine", .03); } }
      sB.setScalar(b.v > 0 ? b.r * b.e : 0); mallaB.setMatrixAt(i, mB.compose(pB.set(b.x || 0, b.y || 0, b.z || 0), qB, sB));
    });
    mallaB.instanceMatrix.needsUpdate = true; if (!vivas && sopla <= 0) mallaB.visible = false;
  }

  // chasquibum: tres papelitos que explotan contra el piso
  const chas = [], geoCh = sph(.055), COLCH = [0xffd23a, 0xff5d86, 0x42a8f5];
  function tirarChasqui() {
    for (let i = 0; i < 3; i++) {
      let c = chas.find((q) => !q.m.visible); if (!c) { if (chas.length > 11) return; c = { m: new THREE.Mesh(geoCh, toon(COLCH[chas.length % 3])) }; c.m.add(new THREE.Mesh(geoCh, OUT)); scene.add(c.m); chas.push(c); }
      const a = J.rumbo + (i - 1) * .32, v = 3.6 + Math.random(); Object.assign(c, { x: J.x, y: piso(J.x, J.z) + J.alto + .8, z: J.z, vx: Math.sin(a) * v, vz: Math.cos(a) * v, vy: 2.4 + i * .5 }); c.m.visible = true;
    }
  }
  function tickChasqui(dt) {
    for (const c of chas) { if (!c.m.visible) continue;
      c.vy -= 13 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; const y = piso(c.x, c.z);
      if (c.y <= y + .05) { c.m.visible = false; FX.brillo(c.x, y + .25, c.z, 0xffd23a); LUZ.saltar(c.x, y + .2, c.z, 14, 0xffe08a, 1); FX.anillo(c.x, y + .06, c.z, 0xfff2b0, .8, .28); SENTIR.soplo?.(1900, .7, .11, .42); SENTIR.tono?.(420, 70, .1, "square", .1); }
      c.m.position.set(c.x, c.y, c.z); }
  }

  // barrilete: vuela adelante y arriba, con el hilo en la mano; corriendo sube más
  const bar = { g: null, hilo: null, p: new THREE.Vector3(), alto: 0, on: false }, NH = 9, mano = new THREE.Vector3(), HX = new THREE.Vector3();
  function tickBarrilete(dt, t) {
    const va = bar.on && juguete() === "barrilete" && !enCueva && jugando && !CASAS.activa && !KER.juego && !AVION.volando && !JEFE.activo && cine.lugar !== "sala" && !cine.activa;
    if (!va) { if (bar.g) bar.g.visible = bar.hilo.visible = false; return; }
    if (!bar.g) { const m = pieza("Barrilete", .008); if (!m) return bajar(); bar.g = new THREE.Group(); m.scale.setScalar(.95); bar.g.add(m); const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NH * 3), 3)); bar.hilo = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xfff6dc })); bar.hilo.frustumCulled = false; bar.g.traverse((o) => (o.castShadow = false)); scene.add(bar.g, bar.hilo); }
    const r = Math.min(1, J.vel / 6), quiere = 2.05 + r * .75, nuevo = !bar.g.visible;
    bar.alto += (quiere - bar.alto) * (1 - Math.exp(-1.6 * dt)); if (nuevo) bar.alto = 1;
    HX.set(J.x - Math.sin(cam.yaw) * 2.3 + Math.cos(cam.yaw) * (1.15 + Math.sin(t * .9) * .4), piso(J.x, J.z) + J.alto + bar.alto + Math.sin(t * 1.7) * .13, J.z - Math.cos(cam.yaw) * 2.3 - Math.sin(cam.yaw) * (1.15 + Math.sin(t * .9) * .4));
    if (nuevo || bar.p.distanceTo(HX) > 12) bar.p.copy(HX); else bar.p.lerp(HX, 1 - Math.exp(-3.4 * dt));
    bar.g.visible = bar.hilo.visible = true; bar.g.position.copy(bar.p); bar.g.rotation.set(-.32, cam.yaw + Math.sin(t * 1.3) * .22, Math.sin(t * 2.1) * .16 - r * .15, "YXZ");
    (santino.getObjectByName("L_Hand") || santino).getWorldPosition(mano);
    const a = bar.hilo.geometry.attributes.position; for (let i = 0; i < NH; i++) { const k = i / (NH - 1); a.setXYZ(i, mano.x + (bar.p.x - mano.x) * k, mano.y + (bar.p.y - mano.y) * k - Math.sin(k * Math.PI) * .22, mano.z + (bar.p.z - mano.z) * k); } a.needsUpdate = true;
  }

  function usar() {
    const id = juguete(); if (!id || !libre()) return;
    P.usoJuguete = true; JUG.classList.remove("salta");
    if (!lista) bajar();
    if (id === "pelota") { patear(); PK.gesto = Math.max(PK.gesto, .4); }
    else if (id === "burbujero") { sopla = 1.5; SENTIR.soplo?.(900, .8, .8, .05); }
    else if (id === "chasqui") tirarChasqui();
    else if (id === "barrilete") { bar.on = !bar.on; tocarSon(bar.on ? "ui_abrir" : "ui_cerrar"); }
    pintarBoton();
  }
  function pintarBoton() { const id = juguete(); JUG.hidden = !id; if (id) JUG.style.backgroundImage = `url(hud/k_${id}.webp)`; JUG.classList.toggle("on", id === "barrilete" && bar.on); JUG.classList.toggle("salta", !!id && !P.usoJuguete); }
  alTocar(JUG, usar);
  addEventListener("keydown", (e) => { if (e.code === "KeyT" && !e.repeat) usar(); });
  let y3 = false;
  function mandoJuguete() { const gp = (navigator.getGamepads ? [...navigator.getGamepads()] : []).find((g) => g && g.connected), b = !!gp?.buttons[3]?.pressed; if (b && !y3) usar(); y3 = b; }

  // ---------- la estela: una cinta de arcoíris por donde corre ----------
  const NE = 30, FE = 7, geoE = new THREE.BufferGeometry(), posE = new Float32Array(NE * FE * 3), colE = new Float32Array(NE * FE * 4), puntosE = [];
  {
    const idx = []; for (let i = 0; i < NE - 1; i++) for (let f = 0; f < FE - 1; f++) { const a = i * FE + f, b = a + FE; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    geoE.setAttribute("position", new THREE.BufferAttribute(posE, 3).setUsage(THREE.DynamicDrawUsage)); geoE.setAttribute("color", new THREE.BufferAttribute(colE, 4).setUsage(THREE.DynamicDrawUsage)); geoE.setIndex(idx);
  }
  const cinta = new THREE.Mesh(geoE, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false })); cinta.frustumCulled = false; cinta.visible = false; cinta.renderOrder = 4; scene.add(cinta);
  const ARCO = [0x9a63e0, 0x42a8f5, 0x55cc62, 0xffdf43, 0xff9a35, 0xff4d5e, 0xff4d5e].map((c) => new THREE.Color(c));
  function tickEstela(dt, t) {
    const va = P.puesto.estela && jugando && !cine.activa && J.corre && J.vel > 3 && !CASAS.activa;
    for (const p of puntosE) p.v -= dt * 1.15; while (puntosE.length && puntosE[puntosE.length - 1].v <= 0) puntosE.pop();
    const u = puntosE[0], d = u ? Math.hypot(J.x - u.x, J.z - u.z) : 9;
    if (va && d > .16) { if (d > 3 && u) puntosE.length = 0; puntosE.unshift({ x: J.x - Math.sin(J.rumbo) * .16, y: piso(J.x, J.z) + J.alto + .16, z: J.z - Math.cos(J.rumbo) * .16, v: 1 }); if (puntosE.length > NE) puntosE.pop(); if (Math.random() < .25) LUZ.saltar(J.x, piso(J.x, J.z) + J.alto + .5, J.z, 1, 0xfff6b8, .5); }
    cinta.visible = puntosE.length > 1; if (!cinta.visible) return;
    for (let i = 0; i < NE; i++) {
      const p = puntosE[Math.min(i, puntosE.length - 1)], fin = i >= puntosE.length, onda = Math.sin(t * 7 - i * .5) * .035 * Math.min(1, i / 5);
      for (let f = 0; f < FE; f++) { const k = i * FE + f, c = ARCO[f]; posE[k * 3] = p.x; posE[k * 3 + 1] = p.y + f * .092 * (.55 + .45 * p.v) + onda; posE[k * 3 + 2] = p.z; colE[k * 4] = c.r; colE[k * 4 + 1] = c.g; colE[k * 4 + 2] = c.b; colE[k * 4 + 3] = fin ? 0 : .82 * Math.min(1, p.v * 1.5); }
    }
    geoE.attributes.position.needsUpdate = geoE.attributes.color.needsUpdate = true;
  }

  let antes = null;
  function tick(dt, t) {
    vestir(); moverPerras();
    if (!lista && !bajada && jugando && Math.hypot(LUG.kiosco[0] - J.x, LUG.kiosco[1] - J.z) < 26) bajar();
    if (antes !== juguete()) { antes = juguete(); if (antes !== "barrilete") bar.on = false; if (antes !== "pelota" && pel.m) pel.m.visible = false; pintarBoton(); }
    mandoJuguete(); tickPelota(dt); tickBurbujas(dt, t); tickChasqui(dt); tickBarrilete(dt, t); tickEstela(dt, t);
  }
  return { bajar, pieza, piezas, vestir, moverPerras, tick, usar, choca, enUso, cualEspada, TAJO, pel, burb, bar, puntosE, perros, puestas, hojas, get lista() { return lista; } };
})();

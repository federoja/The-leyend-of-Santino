// --- paso 3: juegos tradicionales en la kermes del Valle (sapo, rayuela, embolsados, bolitas y escondida)
if (!Array.isArray(P.kermes)) P.kermes = [];
Object.assign(VOCES, { Benja: [1.8, 1.05], Juli: [2, 1.05], Lauti: [1.7, 1.1], Sofi: [2, 1], Emma: [2.1, 1.05], Pili: [2, 1.1] });
const KER = (() => {
  const [px, pz] = PATIO;
  const enAro = (ang, r) => [px + Math.sin(ang * Math.PI / 180) * r, pz - Math.cos(ang * Math.PI / 180) * r];
  const haciaCentro = (x, z) => { const d = Math.hypot(px - x, pz - z) || 1; return [(px - x) / d, (pz - z) / d]; };
  const NOMBRE = { sapo: "el sapo", rayuela: "la rayuela", embolsados: "la carrera de embolsados", bolitas: "las bolitas", escondida: "la escondida" };
  const est = { juego: null, d: null, alto0: 0 };
  const puestos = [];
  // --- la ventanita del juego: titulo, cuenta y barra de punteria
  document.head.insertAdjacentHTML("beforeend", `<style>
    #k-hud { position: absolute; left: 50%; top: calc(var(--k) * 56px); transform: translateX(-50%); display: none; flex-direction: column; align-items: center; gap: calc(var(--k) * 4px); pointer-events: none; }
    #k-hud.ver { display: flex; }
    #k-hud .t { color: #fff6dc; font-weight: bold; font-size: calc(var(--k) * 15px); text-shadow: 0 1px 0 #3a1e08; white-space: nowrap; border: solid transparent; border-width: calc(var(--k) * 6px) calc(var(--k) * 14px); border-image: url(hud/placa_madera.webp) 18 30 fill / calc(var(--k) * 6px) calc(var(--k) * 14px) stretch; padding: 0 calc(var(--k) * 6px); }
    #k-hud .barra { position: relative; width: calc(var(--k) * 240px); height: calc(var(--k) * 40px); background: url(hud/barra_marco.webp) center / 100% 100% no-repeat; display: none; }
    #k-hud .barra.ver { display: block; }
    #k-hud .zona { position: absolute; top: 28%; height: 44%; background: rgba(110,220,70,.85); border-radius: 99px; box-shadow: 0 0 8px rgba(150,255,100,.9); }
    #k-hud .marca { position: absolute; top: 50%; width: calc(var(--k) * 30px); height: calc(var(--k) * 30px); transform: translate(-50%, -50%); background: url(hud/estrella.webp) center / contain no-repeat; filter: drop-shadow(0 1px 2px rgba(0,0,0,.5)); }
    #k-grande { position: fixed; left: 50%; top: 38%; transform: translate(-50%, -50%) scale(1); color: #fff6b0; font: 900 calc(var(--k) * 64px) "Trebuchet MS", sans-serif; text-shadow: 0 4px 0 #8a4a10, 0 0 18px rgba(0,0,0,.4); pointer-events: none; z-index: 6; opacity: 0; transition: opacity .2s; }
    #k-grande.ver { opacity: 1; animation: kGrande .5s ease-out; }
    @keyframes kGrande { from { transform: translate(-50%, -50%) scale(1.8); } }
    body.cine #k-hud { visibility: hidden; }
    body.minijuego #objetivo, body.minijuego #mapa, body.minijuego #mapa-aro, body.minijuego #b-ayuda, body.minijuego #mensaje { visibility: hidden !important; }
    #ojos { position: fixed; inset: 0; background: #07050c; opacity: 0; pointer-events: none; z-index: 5; transition: opacity .45s; display: flex; align-items: flex-end; justify-content: center; }
    #ojos.ver { opacity: .97; }
    #ojos span { font-size: calc(var(--k) * 54px); margin-bottom: 8%; }
  </style>`);
  document.getElementById("hud").insertAdjacentHTML("beforeend", `<div id="k-hud"><div class="t"></div><div class="barra"><div class="zona"></div><div class="marca"></div></div></div>`);
  document.body.insertAdjacentHTML("beforeend", `<div id="k-grande"></div><div id="ojos"><span>🙈</span></div>`);
  const elOjos = document.getElementById("ojos");
  const elK = document.getElementById("k-hud"), elT = elK.querySelector(".t"), elBarra = elK.querySelector(".barra"), elZona = elK.querySelector(".zona"), elMarca = elK.querySelector(".marca"), elGrande = document.getElementById("k-grande");
  const texto = (t) => (elT.textContent = t);
  async function grande(t, ms = 700) { elGrande.textContent = t; elGrande.classList.remove("ver"); void elGrande.offsetWidth; elGrande.classList.add("ver"); await esperar(ms); elGrande.classList.remove("ver"); }
  const llevar = (x, z, mira) => { J.x = x; J.z = z; J.alto = 0; J.vy = 0; J.rumbo = Math.atan2(mira[0] - x, mira[1] - z); cam.yaw = J.rumbo + Math.PI; cam.libre = 0; };

  // --- los chicos que atienden cada puesto
  const host = (o, ang) => {
    const [x, z] = enAro(ang, 12.2), g = chico(o, x, z); g.rotation.y = Math.atan2(px - x, pz - z); lejano(g, x, z);
    const p = { puesto: true, nombre: o.nombre, x, z, g, ang, juego: null }; puestos.push(p); return p;
  };
  const pSapo = host({ nombre: "Benja", piel: 0xf0c8a0, pelo: 0x3a2414, remera: 0x58b85c, pantalon: 0x2d3a66, peinado: "corto", altura: 1.0 }, 20);
  const pRayu = host({ nombre: "Juli", piel: 0xf6d2b4, pelo: 0x8a4a20, remera: 0xff7fb0, pantalon: 0x7b5cc9, peinado: "colitas", nena: true, altura: 0.97 }, 80);
  const pBolsa = host({ nombre: "Lauti", piel: 0xd9a67a, pelo: 0x1e1612, remera: 0xf08a3c, pantalon: 0x444a58, peinado: "rulos", altura: 1.02 }, 200);
  const pBoli = host({ nombre: "Sofi", piel: 0xfad9bd, pelo: 0xe0b45a, remera: 0x4a9fe0, pantalon: 0x2d3a66, peinado: "largo", nena: true, altura: 0.96 }, 260);
  const pEsc = host({ nombre: "Emma", piel: 0xe2b48c, pelo: 0x2a1c12, remera: 0xb06fd8, pantalon: 0x3a7a3f, peinado: "colitas", nena: true, altura: 0.98 }, 320);
  // Pili corre la carrera de embolsados con Lauti
  const pili = (() => { const [x, z] = enAro(212, 12.4), g = chico({ nombre: "Pili", piel: 0xf3c9a5, pelo: 0x5a3320, remera: 0xf4c430, pantalon: 0x2d3a66, peinado: "largo", nena: true, altura: 0.95 }, x, z); lejano(g, x, z); return g; })();

  // --- sapo: mesa, sapo de madera con la boca abierta
  const sapo = new THREE.Group();
  {
    const [x, z] = enAro(20, 13.9); sapo.position.set(x, suelo(x, z), z); sapo.rotation.y = Math.atan2(px - x, pz - z); scene.add(sapo); lejano(sapo, x, z);
    part(sapo, new THREE.BoxGeometry(1.3, 0.8, 1.0), 0xa0703c, [0, 0.4, 0]);
    part(sapo, sph(0.46), 0x58b85c, [0, 1.12, -0.05], { s: [1, 0.78, 1] });
    part(sapo, sph(0.12), 0xffffff, [-0.2, 1.52, 0.18]); part(sapo, sph(0.12), 0xffffff, [0.2, 1.52, 0.18]);
    part(sapo, sph(0.06), 0x1a1a1a, [-0.2, 1.54, 0.28], { outline: false }); part(sapo, sph(0.06), 0x1a1a1a, [0.2, 1.54, 0.28], { outline: false });
    part(sapo, new THREE.CylinderGeometry(0.19, 0.19, 0.06, 24), 0x3a1010, [0, 1.18, 0.4], { r: [Math.PI / 2, 0, 0], outline: false });
    sapo.userData.boca = new THREE.Vector3(0, 1.18, 0.42);
  }
  // --- bolitas: hoyo en la tierra y una raya de tiza
  const hoyo = (() => { const [x, z] = enAro(260, 10.6), y = suelo(x, z) + 0.03; const m = part(scene, new THREE.CircleGeometry(0.24, 24), 0x2e1e10, [x, y, z], { r: [-Math.PI / 2, 0, 0], outline: false }); part(scene, new THREE.RingGeometry(0.26, 0.34, 28), 0xfff4dd, [x, y + 0.005, z], { r: [-Math.PI / 2, 0, 0], outline: false }); return { x, z, y, m }; })();
  const bolita = part(scene, sph(0.11), 0x4ad0ff, [0, -50, 0]); bolita.material = new THREE.MeshToonMaterial({ color: 0x6fd8ff, gradientMap, transparent: true, opacity: 0.85 });
  // --- rayuela: diez casillas de tiza con su numero
  const RAY = { g: new THREE.Group(), celdas: [], luz: null, f: null, th: 0 };
  {
    const [sx, sz] = enAro(80, 11.4), [fx, fz] = haciaCentro(sx, sz);
    RAY.f = [fx, fz]; RAY.th = Math.atan2(-fx, -fz); RAY.g.position.set(sx, suelo(sx, sz) + 0.03, sz); RAY.g.rotation.y = RAY.th; scene.add(RAY.g); lejano(RAY.g, sx, sz);
    const filas = [[1], [2], [3], [4, 5], [6], [7, 8], [9], [10]];
    filas.forEach((fila, i) => fila.forEach((n, k) => {
      const u = fila.length === 2 ? (k ? 0.42 : -0.42) : 0, v = 0.6 + i * 0.86, lado = n === 10 ? 1.05 : 0.8;
      const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
      x.strokeStyle = "rgba(255,255,255,.95)"; x.lineWidth = 7; x.strokeRect(6, 6, 116, 116);
      x.fillStyle = "#fff"; x.font = "900 70px 'Trebuchet MS', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(n), 64, 68);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(lado, lado), new THREE.MeshBasicMaterial({ map: t, transparent: true, color: 0xffffff }));
      m.rotation.x = -Math.PI / 2; m.position.set(u, 0, -v); RAY.g.add(m); RAY.celdas.push({ n, u, v, m, r: lado / 2 });
    }));
    RAY.luz = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.82), new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.5, depthWrite: false }));
    RAY.luz.rotation.x = -Math.PI / 2; RAY.luz.position.y = 0.01; RAY.luz.visible = false; RAY.g.add(RAY.luz);
  }
  // --- embolsados: raya de salida y de llegada
  const BOL = { s: enAro(200, 11.6), f: null, l: null, largo: 14 };
  {
    const [sx, sz] = BOL.s, [fx, fz] = haciaCentro(sx, sz); BOL.f = [fx, fz]; BOL.l = [-fz, fx];
    const raya = (k, color) => { const x = sx + fx * k, z = sz + fz * k; part(scene, new THREE.PlaneGeometry(4.4, 0.2), color, [x, suelo(x, z) + 0.03, z], { r: [-Math.PI / 2, 0, Math.atan2(fx, fz)], outline: false }); };
    raya(0, 0xffffff); raya(BOL.largo, 0xff5a4a);
  }
  const bolsaGeo = new THREE.CylinderGeometry(0.27, 0.24, 0.62, 14, 1, true); bolsaGeo.translate(0, 0.31, 0);
  const bolsas = [0, 1, 2].map(() => { const m = part(scene, bolsaGeo, 0xb48a52, [0, -50, 0]); m.material.side = THREE.DoubleSide; m.visible = false; return m; });

  // --- premios
  function ganar(j) {
    const primera = !P.kermes.includes(j);
    if (primera) { P.kermes.push(j); P.monedas += 15; mostrarPremio("kermes"); sonido.fiesta(); }
    else { P.monedas += 3; sonido.moneda(); }
    const bono=primera?(P.kermes.length===11?60:P.kermes.length===5?40:0):0;
    P.monedas+=bono;
    guardar(); pintarEstrellas(); FX.brillo(J.x, suelo(J.x, J.z) + 1.4, J.z); gesticular("festejo", 1.6);
    decir(primera ? `¡Ganaste ${NOMBRE[j]}! Una medalla y 15 monedas.` : "¡Ganaste otra vez! 3 monedas.");
    if (bono) setTimeout(() => {
      const todo = bono===60; pintarEstrellas(); sonido.fiesta(); mostrarPremio("kermes");
      decir(todo ? "¡Ganaste los once juegos de la kermés! ¡Sos el campeón del recreo! ¡60 monedas!" : `¡Ya ganaste cinco juegos! ¡40 monedas de premio! Quedan ${11 - P.kermes.length} juegos más.`);
    }, 3800);
  }
  function terminar() {
    const j = est.juego; est.juego = null; est.d = null; elK.classList.remove("ver"); elOjos.classList.remove("ver"); elBarra.classList.remove("ver"); limpiarNuevos(j);
    RAY.luz.visible = false; bolita.position.y = -50; bolsas.forEach((b) => (b.visible = false));
    if (j === "embolsados") for (const [g, p] of [[pBolsa.g, pBolsa], [pili, null]]) { const u = g.userData, [x, z] = p ? [p.x, p.z] : enAro(212, 12.4); u.x = x; u.z = z; }
    if (j === "escondida") for (const c of acto4.chicos) if (c.casa) { c.x = c.casa[0]; c.z = c.casa[1]; c.casa = null; }
  }
  const abandonar = (t = "Dejaste de jugar.") => { terminar(); decir(t); };

  // --- cada juego: charla con quien atiende y arranque
  pSapo.juego = async () => {
    await hablar(P.kermes.includes("sapo") ? [["Benja", "¿Otra vez al sapo? ¡Dale!"]] : [
      ["Benja", "¡Hola! ¿Jugamos al sapo? Lo jugaban nuestros abuelos."],
      ["Benja", "Tirá las fichas a la boca del sapo. Cuando la estrella pase por lo verde, apretá el botón rojo."],
      ["Benja", "Tenés cinco fichas. ¡Si embocás tres, ganás!"]]);
    const [x, z] = enAro(20, 9.3); llevar(x, z, [sapo.position.x, sapo.position.z]);
    est.juego = "sapo"; est.d = { tiros: 5, emboca: 0, espera: 0.6, fase: Math.random() * 6, vel: 3.6, ancho: 0.26 * [1.4, 1, 0.8][dificultad()] };
    elK.classList.add("ver"); elBarra.classList.add("ver"); texto("Fichas: 5 · Embocadas: 0 de 3");
  };
  pBoli.juego = async () => {
    await hablar(P.kermes.includes("bolitas") ? [["Sofi", "¿Otra partida de bolitas? ¡Vamos!"]] : [
      ["Sofi", "¡Hola, Santino! ¿Sabés jugar a las bolitas?"],
      ["Sofi", "Hay que meter la bolita en el hoyo. Si le das muy fuerte se pasa, y si le das muy suave no llega."],
      ["Sofi", "Apretá el botón rojo cuando la estrella esté en lo verde. ¡Con tres adentro ganás!"]]);
    const [fx, fz] = haciaCentro(hoyo.x, hoyo.z); llevar(hoyo.x + fx * 4.2, hoyo.z + fz * 4.2, [hoyo.x, hoyo.z]);
    est.juego = "bolitas"; est.d = { tiros: 5, emboca: 0, espera: 0.6, fase: 0, vel: 2.6, ancho: 0.22 * [1.4, 1, 0.8][dificultad()] };
    elK.classList.add("ver"); elBarra.classList.add("ver"); texto("Bolitas: 5 · Adentro: 0 de 3");
  };
  pRayu.juego = async () => {
    await hablar(P.kermes.includes("rayuela") ? [["Juli", "¡Otra rayuela! Del 1 al 10, saltando."]] : [
      ["Juli", "¡Hola! Yo juego a la rayuela todos los recreos."],
      ["Juli", "Saltá a las casillas en orden: uno, dos, tres... ¡hasta el diez, que es el cielo!"],
      ["Juli", "La casilla que sigue brilla. ¡Tenés que llegar saltando, no caminando!"]]);
    const [sx, sz] = [RAY.g.position.x, RAY.g.position.z]; llevar(sx - RAY.f[0] * 0.5, sz - RAY.f[1] * 0.5, [px, pz]);
    est.juego = "rayuela"; est.d = { sig: 1, aviso: 0 }; elK.classList.add("ver"); texto("Rayuela: saltá al 1");
  };
  pBolsa.juego = async () => {
    await hablar(P.kermes.includes("embolsados") ? [["Lauti", "¡Revancha! Esta vez te gano."]] : [
      ["Lauti", "¡Carrera de embolsados! Pili y yo te desafiamos."],
      ["Lauti", "Adentro de la bolsa no se puede caminar: ¡hay que saltar! Tocá el botón de saltar muchas veces, rapidito."],
      ["Lauti", "El que llega primero a la raya roja, gana. ¡A las bolsas!"]]);
    const [sx, sz] = BOL.s, [fx, fz] = BOL.f, [lx, lz] = BOL.l;
    llevar(sx, sz, [sx + fx * 20, sz + fz * 20]);
    const rivales = [[pBolsa.g, 1.3, 1.7], [pili, -1.3, 1.5]].map(([g, l, v], i) => ({ g, l, v: v + Math.random() * 0.1, k: 0, i }));
    for (const r of rivales) { const u = r.g.userData; u.x = sx + lx * r.l; u.z = sz + lz * r.l; r.g.rotation.y = Math.atan2(fx, fz); }
    est.juego = "embolsados"; est.d = { rivales, largo: 0, cuenta: true, fin: false };
    bolsas.forEach((b) => (b.visible = true)); elK.classList.add("ver"); texto("¡Preparados!");
    sonido.estrella(); await grande("3"); bip(520, 0.15, "square", 0.1); await grande("2"); bip(520, 0.15, "square", 0.1); await grande("1"); bip(880, 0.3, "square", 0.12);
    if (est.juego !== "embolsados") return;
    est.d.cuenta = false; grande("¡YA!", 600); decir("¡Saltá, saltá, saltá!");
  };
  pEsc.juego = async () => {
    await hablar(P.kermes.includes("escondida") ? [["Emma", "¡Otra escondida! Ya se están escondiendo..."]] : [
      ["Emma", "¡Hola! ¿Jugamos a la escondida? Ramiro, Neytan y Lennon se van a esconder."],
      ["Emma", "Vos contás conmigo hasta diez y después los buscás por la kermés. ¡Fijate atrás de las carpas!"],
      ["Emma", "Si no los encontrás, llamá a Lola: ella tiene buen olfato."]]);
    // cuentan juntos mientras los chicos se esconden (atras de carpas que no son la de Emma)
    const lugares = [20, 80, 200, 260].sort(() => Math.random() - 0.5).slice(0, 3);
    acto4.chicos.forEach((c, i) => { c.casa = [c.x, c.z]; const [x, z] = enAro(lugares[i] + (i % 2 ? 13 : -13), 16.7); c.x = x; c.z = z; });
    est.juego = "escondida"; est.d = { faltan: acto4.chicos.slice(), olfato: 0 }; elK.classList.add("ver"); texto("Contando...");
    elOjos.classList.add("ver");
    for (let i = 1; i <= 10; i++) { if (est.juego !== "escondida") { elOjos.classList.remove("ver"); return; } voz(String(i), 1.1, 1.4); grande(String(i), 650); await esperar(720); }
    elOjos.classList.remove("ver");
    if (est.juego !== "escondida") return;
    decir("¡Piedra libre! Ahora buscalos."); texto("Escondidos: 3");
  };

  // ===== juegos nuevos: elástico, payana, mancha congelada, figuritas, barrilete y metegol
  Object.assign(NOMBRE, { elastico: "el elástico", payana: "la payana", mancha: "la mancha congelada", figuritas: "las figuritas", barrilete: "el barrilete", metegol: "el metegol" });
  const facil = () => dificultad() === 0, porDif = (a) => a[dificultad()];
  const frente = (ang, r) => { const [x, z] = enAro(ang, r), [fx, fz] = haciaCentro(x, z); return { x, z, f: [fx, fz], L: [-fz, fx] }; };
  const pElas = host({ nombre: "Mili", piel: 0xf3d2b3, pelo: 0x6b3a1e, remera: 0x58c8b8, pantalon: 0x7b5cc9, peinado: "colitas", nena: true, altura: 0.96 }, 110);
  const pPay = host({ nombre: "Caro", piel: 0xe9c09a, pelo: 0x1f1510, remera: 0xffb04a, pantalon: 0x2d3a66, peinado: "largo", nena: true, altura: 0.97 }, 50);
  const pManc = host({ nombre: "Nico", piel: 0xf6d6bd, pelo: 0xc98a3a, remera: 0x4aa8ef, pantalon: 0x3a7a3f, peinado: "rulos", altura: 1.01 }, 170);
  const pFig = host({ nombre: "Lucas", piel: 0xd9a77f, pelo: 0x2b1d14, remera: 0xe8553f, pantalon: 0x444a58, peinado: "gorra", gorra: 0x58b85c, altura: 1.0 }, 232);
  const pBarr = host({ nombre: "Abril", piel: 0xfad9bd, pelo: 0xe0b45a, remera: 0xb06fd8, pantalon: 0x2d3a66, peinado: "colitas", nena: true, altura: 0.95 }, 290);
  const pMete = host({ nombre: "Tomás", piel: 0xc98f62, pelo: 0x1e1612, remera: 0xf4c430, pantalon: 0x2d3a66, peinado: "corto", altura: 1.03 }, 350);
  [[pSapo, "sapo"], [pRayu, "rayuela"], [pBolsa, "embolsados"], [pBoli, "bolitas"], [pEsc, "escondida"], [pElas, "elastico"], [pPay, "payana"], [pManc, "mancha"], [pFig, "figuritas"], [pBarr, "barrilete"], [pMete, "metegol"]].forEach(([p, k]) => (p.clave = k));

  // --- elástico: dos chicos sostienen el elástico, que sube de los tobillos a la cintura
  const ELA = (() => {
    const q = frente(110, 8.4), g = new THREE.Group(); g.position.set(q.x, suelo(q.x, q.z), q.z); g.rotation.y = Math.atan2(q.L[0], q.L[1]); scene.add(g); lejano(g, q.x, q.z);
    const mat = new THREE.MeshToonMaterial({ color: 0xff5a4a, gradientMap });
    const tiras = [-0.32, 0.32].map((o) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 3.3), mat); m.position.set(o, 0.25, 0); g.add(m); return m; });
    [["Gonza", 0x58b85c, "corto", false], ["Vicky", 0xff7fb0, "largo", true]].forEach(([nombre, rem, pein, nena], i) => {
      const s = i ? 1 : -1, x = q.x + q.L[0] * 1.85 * s, z = q.z + q.L[1] * 1.85 * s;
      const c = chico({ nombre, piel: 0xf0c8a0, pelo: 0x3a2414, remera: rem, pantalon: 0x2d3a66, peinado: pein, nena, altura: 0.95 }, x, z);
      c.rotation.y = Math.atan2(-q.L[0] * s, -q.L[1] * s); lejano(c, x, z);
    });
    return { q, alto: (h) => tiras.forEach((m) => (m.position.y = h)), color: (c) => mat.color.set(c) };
  })();
  pElas.juego = async () => {
    await hablar(P.kermes.includes("elastico") ? [["Mili", "¿Otra vuelta de elástico? ¡Arriba!"]] : [
      ["Mili", "¡Hola, Santino! ¿Jugás al elástico? Gonza y Vicky lo sostienen."],
      ["Mili", "Cuando el elástico se pone amarillo y escuchás ¡Saltá!, saltá bien alto para no pisarlo."],
      ["Mili", "Primero a los tobillos, después a las rodillas y al final a la cintura. ¡Si lo pisás tres veces, perdés!"]]);
    llevar(ELA.q.x, ELA.q.z, [ELA.q.x + ELA.q.L[0], ELA.q.z + ELA.q.L[1]]);
    est.juego = "elastico"; est.d = { nivel: 0, ok: 0, fallos: 0, prox: 0, avisado: false, maxA: 0 };
    ELA.alto(0.22); elK.classList.add("ver"); texto("Elástico: tobillos · 0 de 3");
  };

  // --- payana: cinco piedritas; tirás una para arriba y la agarrás cuando baja
  const PAY = (() => {
    const q = frente(50, 10.2), cols = [0xf4c430, 0xe8553f, 0x4a9fe0, 0x58b85c, 0xb06fd8];
    const piedras = cols.map((c, i) => { const a = (i - 2) * 0.32, x = q.x + q.f[0] * 0.9 + q.L[0] * a, z = q.z + q.f[1] * 0.9 + q.L[1] * a; const m = part(scene, sph(0.085), c, [x, suelo(x, z) + 0.08, z]); lejano(m, x, z); return { m, x, z, c }; });
    return { q, piedras };
  })();
  pPay.juego = async () => {
    await hablar(P.kermes.includes("payana") ? [["Caro", "¡Otra payana! Ya sabés: para arriba y la agarrás."]] : [
      ["Caro", "¡Hola! Te enseño la payana, un juego con piedritas."],
      ["Caro", "Apretá el botón y la piedrita amarilla sale para arriba. Cuando baja y se pone verde, ¡apretá de nuevo para agarrarla!"],
      ["Caro", "Cada vez que la agarrás, juntás una piedrita del piso. ¡Juntá las cuatro!"]]);
    llevar(PAY.q.x, PAY.q.z, [PAY.q.x + PAY.q.f[0], PAY.q.z + PAY.q.f[1]]);
    PAY.piedras.forEach((p) => { ver(p.m, true); p.m.position.set(p.x, suelo(p.x, p.z) + 0.08, p.z); });
    est.juego = "payana"; est.d = { fase: "listo", py: 0, vy: 0, juntadas: 0, fallos: 0, toque: false };
    elK.classList.add("ver"); texto("Payana: 0 de 4");
  };

  // --- mancha congelada: tres chicos corren por la kermés; si los tocás quedan congelados
  const corredores = [["Bauti", 0xef5a4a, "corto", false], ["Uma", 0x8fd66a, "colitas", true], ["Joaco", 0x4a9fe0, "rulos", false]].map(([nombre, rem, pein, nena], i) => {
    const g = chico({ nombre, piel: [0xf3c9a5, 0xe2b48c, 0xfad9bd][i], pelo: [0x5a3320, 0x1f1510, 0x9a6a3a][i], remera: rem, pantalon: 0x2d3a66, peinado: pein, nena, altura: 0.95 }, px, pz);
    g.visible = false;
    const hielo = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 1.5, 12), new THREE.MeshToonMaterial({ color: 0x9fe4ff, gradientMap, transparent: true, opacity: 0.45, depthWrite: false }));
    hielo.visible = false; scene.add(hielo);
    return { g, hielo, nombre, x: px, z: pz, rumbo: i * 2, quieto: false };
  });
  pManc.juego = async () => {
    await hablar(P.kermes.includes("mancha") ? [["Nico", "¡Otra mancha congelada! Ya salen corriendo."]] : [
      ["Nico", "¡Mancha congelada! Bauti, Uma y Joaco se van a escapar."],
      ["Nico", "Vos sos la mancha: corré y tocalos. ¡El que tocás queda congelado como un helado!"],
      ["Nico", "Congelá a los tres antes de que se acabe el tiempo. ¡Corré con todo!"]]);
    corredores.forEach((c, i) => { const a = i * 2.1 + Math.random(), r = 6; c.x = px + Math.sin(a) * r; c.z = pz + Math.cos(a) * r; c.rumbo = a; c.quieto = false; c.g.visible = true; c.hielo.visible = false; });
    est.juego = "mancha"; est.d = { cuenta: true, fin: 0 }; elK.classList.add("ver"); texto("¡Preparados!");
    await grande("3"); await grande("2"); await grande("1");
    if (est.juego !== "mancha") return;
    est.d.cuenta = false; est.d.fin = performance.now() / 1000 + porDif([55, 40, 30]); grande("¡YA!", 600); decir("¡A congelarlos!");
  };

  // --- figuritas (tapadita): tirás tu figurita y si cae arriba de la otra, la ganás
  const texRet = (k) => { const t = new THREE.TextureLoader().load(`hud/ret_${k}.webp`); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const CARAS = ["kira", "lola", "papa", "mama", "abuelo", "tio", "alena", "martina"].map(texRet);
  const geoFigu = new THREE.PlaneGeometry(0.44, 0.58), sacarFigu = (m) => { scene.remove(m); m.material.dispose(); };
  const figuMat = (tex) => new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
  const FIG = (() => {
    const q = frente(232, 10.2), x = q.x + q.f[0] * 2.8, z = q.z + q.f[1] * 2.8;
    const rival = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.58), figuMat(CARAS[0])); rival.rotation.set(-Math.PI / 2, 0, Math.atan2(q.f[0], q.f[1])); rival.position.set(x, suelo(x, z) + 0.03, z); scene.add(rival); lejano(rival, x, z);
    const marco = part(scene, new THREE.PlaneGeometry(0.52, 0.66), 0xffd24a, [x, suelo(x, z) + 0.025, z], { r: [-Math.PI / 2, 0, Math.atan2(q.f[0], q.f[1])], outline: false }); lejano(marco, x, z);
    return { q, x, z, rival, tiradas: [] };
  })();
  pFig.juego = async () => {
    await hablar(P.kermes.includes("figuritas") ? [["Lucas", "¿Otra de figuritas? ¡Mirá que esta vez te gano!"]] : [
      ["Lucas", "¡Hola! ¿Jugamos a la tapadita? Mi figurita está en el piso."],
      ["Lucas", "Tirá la tuya: si cae arriba de la mía, ¡la tapaste! Apretá cuando la estrella esté en lo verde."],
      ["Lucas", "Tenés cinco tiros. ¡Si tapás tres, ganás!"]]);
    llevar(FIG.q.x, FIG.q.z, [FIG.x, FIG.z]); FIG.rival.material.map = CARAS[Math.floor(Math.random() * CARAS.length)];
    est.juego = "figuritas"; est.d = { tiros: 5, emboca: 0, espera: 0.6, fase: 0, vel: 2.4, ancho: 0.22 * porDif([1.4, 1, 0.8]) };
    elK.classList.add("ver"); elBarra.classList.add("ver"); texto("Figuritas: 5 · Tapadas: 0 de 3");
  };
  async function tirarFigu(bien, err) {
    const [fx, fz] = [FIG.x - J.x, FIG.z - J.z], L = Math.hypot(fx, fz), ux = fx / L, uz = fz / L;
    const largo = bien ? L : L * (1 + err * 1.5), lado = bien ? (Math.random() - 0.5) * 0.12 : err * 0.5;
    const ex = J.x + ux * largo - uz * lado, ez = J.z + uz * largo + ux * lado;
    const m = new THREE.Mesh(geoFigu, figuMat(CARAS[Math.floor(Math.random() * CARAS.length)])); scene.add(m); FIG.tiradas.push(m);
    const a = new THREE.Vector3(J.x + ux * 0.4, suelo(J.x, J.z) + 1.1, J.z + uz * 0.4), y1 = suelo(ex, ez) + (bien ? 0.045 : 0.03);
    sonido.salto();
    await tw(0.8, (k) => { m.position.set(a.x + (ex - a.x) * k, a.y + (y1 - a.y) * k + Math.sin(k * Math.PI) * 0.9, a.z + (ez - a.z) * k); m.rotation.set(-Math.PI / 2 * k + Math.sin(k * 14) * 0.4 * (1 - k), 0, k * 5); });
    m.rotation.set(-Math.PI / 2, 0, Math.random() * 6);
    if (bien) { sonido.moneda(); FX.brillo(ex, y1 + 0.2, ez); decir(["¡La tapaste!", "¡Justo arriba!", "¡Tapadita!"][Math.floor(Math.random() * 3)]); }
    else { bip(220, 0.15, "triangle", 0.08); decir(err > 0 ? "¡Se fue lejos!" : "¡Quedó cortita!"); }
  }

  // --- barrilete: llevá el barrilete hasta donde sopla el viento para que suba
  const BAR = (() => {
    const q = frente(290, 10.2);
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
    x.translate(64, 64); x.rotate(Math.PI / 4); [["#e8553f", 0, 0], ["#f4c430", 1, 0], ["#4a9fe0", 0, 1], ["#58b85c", 1, 1]].forEach(([col, i, j]) => { x.fillStyle = col; x.fillRect(-45 + i * 45, -45 + j * 45, 45, 45); });
    x.strokeStyle = "#5a3414"; x.lineWidth = 5; x.strokeRect(-45, -45, 90, 90);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const kite = new THREE.Group(); kite.add(new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide })));
    for (let i = 0; i < 5; i++) part(kite, new THREE.BoxGeometry(0.18, 0.08, 0.02), [0xff7fb0, 0xf4c430, 0x4aa8ef][i % 3], [0, -0.8 - i * 0.32, 0], { outline: false });
    kite.visible = false; scene.add(kite);
    const hilo = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xffffff }));
    hilo.visible = false; hilo.frustumCulled = false; scene.add(hilo);
    return { q, kite, hilo };
  })();
  pBarr.juego = async () => {
    await hablar(P.kermes.includes("barrilete") ? [["Abril", "¡Hay viento! ¿Remontamos el barrilete otra vez?"]] : [
      ["Abril", "¡Hola! Hice un barrilete con papel de colores. ¿Me ayudás a remontarlo?"],
      ["Abril", "Movelo para los costados con la palanca. Donde está lo verde sopla el viento: ¡ahí sube!"],
      ["Abril", "Si se sale del viento, baja. ¡Llevalo bien alto antes de que se acabe el tiempo!"]]);
    llevar(BAR.q.x, BAR.q.z, [BAR.q.x + BAR.q.f[0], BAR.q.z + BAR.q.f[1]]);
    est.juego = "barrilete"; est.d = { alt: 8, kx: 0.5, mx: 0, fin: performance.now() / 1000 + porDif([60, 50, 40]) };
    BAR.kite.visible = BAR.hilo.visible = true; elK.classList.add("ver"); elBarra.classList.add("ver"); texto("Barrilete: 8%");
  };

  // --- metegol: una mesa con dos equipos; movés tus jugadores y pateás con el botón
  const MET = (() => {
    const q = frente(350, 8.2), g = new THREE.Group(); g.position.set(q.x, suelo(q.x, q.z), q.z); g.rotation.y = Math.atan2(q.f[0], q.f[1]); scene.add(g); lejano(g, q.x, q.z);
    const H = 0.86;
    part(g, new THREE.BoxGeometry(2.0, 0.12, 3.5), 0x8a5a2b, [0, H - 0.08, 0]);
    part(g, new THREE.BoxGeometry(1.84, 0.02, 3.3), 0x3f9a46, [0, H - 0.01, 0], { outline: false });
    part(g, new THREE.BoxGeometry(0.03, 0.005, 3.3), 0xffffff, [0, H + 0.002, 0], { r: [0, Math.PI / 2, 0], outline: false, s: [1, 1, 0.56] });
    for (const s of [-1, 1]) {
      part(g, new THREE.BoxGeometry(0.1, 0.2, 3.5), 0x6e4420, [s * 0.97, H + 0.04, 0]);
      for (const o of [-1, 1]) part(g, new THREE.BoxGeometry(0.3, 0.2, 0.1), 0x6e4420, [o * 0.81, H + 0.04, s * 1.7]);
      part(g, new THREE.BoxGeometry(1.3, 0.22, 0.06), s < 0 ? 0x2a4a8a : 0x8a2a2a, [0, H + 0.04, s * 1.75], { outline: false });
    }
    for (const [x, z] of [[-0.85, -1.5], [0.85, -1.5], [-0.85, 1.5], [0.85, 1.5]]) part(g, new THREE.BoxGeometry(0.12, H - 0.1, 0.12), 0x6e4420, [x, (H - 0.1) / 2, z]);
    const muneco = (col) => { const m = new THREE.Group(); part(m, new THREE.CylinderGeometry(0.06, 0.07, 0.2, 8), col, [0, 0.1, 0]); part(m, sph(0.06), 0xf0c8a0, [0, 0.25, 0]); g.add(m); return m; };
    const varilla = (z) => { const v = part(g, new THREE.CylinderGeometry(0.015, 0.015, 2.3, 6), 0xd0d0d0, [0, H + 0.2, z], { r: [0, 0, Math.PI / 2], outline: false }); return v; };
    const eq = (col, zArq, zDel) => ({ arq: { m: muneco(col), z: zArq, o: 0 }, del: [-0.55, 0, 0.55].map((o) => ({ m: muneco(col), z: zDel, o })), v: [varilla(zArq), varilla(zDel)], s: 0, giro: 0 });
    const yo = eq(0x3a6fd8, -1.3, 0.55), el = eq(0xd8423a, 1.3, -0.55);
    const pelota = part(g, sph(0.075), 0xfff36a, [0, H + 0.075, 0]);
    return { q, g, H, yo, el, pelota };
  })();
  const figurasDe = (e) => [e.arq, ...e.del];
  function ubicarMet() {
    for (const e of [MET.yo, MET.el]) {
      for (const f of figurasDe(e)) { f.m.position.set(e.s + f.o, MET.H, f.z); f.m.rotation.x = (e === MET.yo ? 1 : -1) * e.giro * 1.4; }
      e.v.forEach((v) => (v.position.x = e.s));
    }
  }
  ubicarMet();
  const sacar = (d) => { d.a = 0; d.b = 0; d.va = (Math.random() - 0.5) * 0.8; d.vb = (Math.random() < 0.5 ? -1 : 1) * 0.9; d.quieta = 0; };
  pMete.juego = async () => {
    await hablar(P.kermes.includes("metegol") ? [["Tomás", "¡Revancha de metegol! Esta vez no me hacés goles."]] : [
      ["Tomás", "¡Metegol! Vos sos el azul. Con la palanca movés tus jugadores y, cuando les llega la pelota, ¡patean solos!"],
      ["Tomás", "Con el botón patean más fuerte. ¡El primero que hace tres goles, gana!"]]);
    llevar(MET.q.x - MET.q.f[0] * 2.35, MET.q.z - MET.q.f[1] * 2.35, [MET.q.x, MET.q.z]);
    est.juego = "metegol"; est.d = { yo: 0, el: 0, mx: 0, patada: 0, espera: 1, a: 0, b: 0, va: 0, vb: 0, quieta: 0, cdEl: 0 };
    MET.yo.s = MET.el.s = 0; sacar(est.d); est.d.va = est.d.vb = 0; elK.classList.add("ver"); texto("Vos 0 · 0 Tomás");
  };

  function entradaNueva(j, d, e, quieto) {
    if (j === "mancha") return d.cuenta ? quieto : e;
    if (pulso.rodar || pulso.atras) { sinPulsos(); abandonar(); return quieto; }
    if (j === "elastico") { pulso.ataque = false; return quieto; } // el salto queda para saltar el elástico
    if (j === "payana") { if (pulso.ataque || pulso.salto) d.toque = true; sinPulsos(); return quieto; }
    if (j === "barrilete") { d.mx = e.mx; sinPulsos(); return quieto; }
    if (j === "metegol") { d.mx = e.mx; if (pulso.ataque || pulso.salto) d.patada = 0.28; sinPulsos(); return quieto; }
    return e;
  }

  function tickNuevo(j, d, dt, t) {
    const ahora = performance.now() / 1000;
    if (j === "elastico") {
      const H = [0.22, 0.42, 0.62].map((h) => h * (facil() ? 0.8 : 1)), h = H[d.nivel];
      ELA.alto(h); J.x = ELA.q.x; J.z = ELA.q.z;
      if (!d.prox) d.prox = t + 2.2;
      if (!d.avisado && t > d.prox - 0.55) { d.avisado = true; ELA.color(0xffe14a); grande("¡Saltá!", 450); voz("¡Saltá!", 1.2, 1.3); }
      if (t > d.prox - 0.22 && t < d.prox + 0.22) d.maxA = Math.max(d.maxA, J.alto);
      if (t >= d.prox + 0.22) {
        ELA.color(0xff5a4a);
        if (d.maxA > h) { d.ok++; sonido.estrella(); FX.anillo(J.x, suelo(J.x, J.z) + 0.1, J.z, 0x8dff7a, 1.2, 0.3); }
        else { d.fallos++; sonido.mal(); if (d.fallos < 3) decir("¡Uy, lo pisaste! Saltá cuando se pone amarillo."); }
        d.maxA = 0; d.avisado = false; d.prox = t + porDif([2.0, 1.65, 1.4]);
        if (d.fallos >= 3) { terminar(); decir("¡Casi! Hablá con Mili para probar otra vez."); return; }
        if (d.ok >= 3) {
          d.ok = 0; d.nivel++;
          if (d.nivel >= 3) { terminar(); grande("¡GANASTE!", 1200); ganar("elastico"); return; }
          decir(["", "¡Muy bien! Ahora a las rodillas.", "¡Bárbaro! Ahora a la cintura."][d.nivel]); d.prox = t + 2.6;
        }
        texto(`Elástico: ${["tobillos", "rodillas", "cintura"][d.nivel]} · ${d.ok} de 3`);
      }
    }
    if (j === "payana") {
      const fw = [Math.sin(J.rumbo), Math.cos(J.rumbo)], base = suelo(J.x, J.z), p = PAY.piedras[0].m;
      const sig = PAY.piedras[d.juntadas + 1]; if (sig) sig.m.scale.setScalar(1 + Math.abs(Math.sin(t * 5)) * 0.35);
      const [lo, hi] = facil() ? [0.6, 2.0] : dificultad() === 2 ? [0.9, 1.7] : [0.8, 1.85];
      if (d.fase === "listo") {
        p.position.set(J.x + fw[0] * 0.35, base + 0.95, J.z + fw[1] * 0.35); p.material.color.set(0xf4c430);
        if (d.toque) { d.fase = "aire"; d.py = 0.95; d.vy = 3.7; sonido.salto(); }
      } else {
        d.vy -= 4.5 * dt; d.py += d.vy * dt;
        const ventana = d.vy < 0 && d.py < hi && d.py > lo;
        p.position.set(J.x + fw[0] * 0.35, base + d.py, J.z + fw[1] * 0.35); p.material.color.set(ventana ? 0x5aff6a : 0xf4c430);
        let falla = d.py < 0.3;
        if (d.toque && d.vy < 0) {
          if (ventana) {
            d.juntadas++; const q = PAY.piedras[d.juntadas]; ver(q.m, false); sonido.moneda(); FX.brillo(p.position.x, p.position.y, p.position.z, 0x8dff7a);
            d.fase = "listo"; texto(`Payana: ${d.juntadas} de 4`);
            if (d.juntadas >= 4) { terminar(); grande("¡GANASTE!", 1200); ganar("payana"); return; }
            decir(["¡La agarraste!", "¡Otra más!", "¡Muy bien!"][d.juntadas - 1]);
          } else falla = true;
        }
        if (falla) {
          d.fallos++; d.fase = "listo"; bip(220, 0.15, "triangle", 0.08);
          if (d.fallos >= porDif([6, 4, 3])) { terminar(); decir("¡Se te cayó! Hablá con Caro para jugar otra vez."); return; }
          decir("¡Se cayó! Apretá cuando esté verde.");
        }
      }
      d.toque = false;
    }
    if (j === "mancha") {
      const vel = porDif([2.5, 3.1, 3.7]);
      for (const c of corredores) {
        if (c.quieto) { c.g.position.set(c.x, suelo(c.x, c.z), c.z); continue; }
        if (!d.cuenta) {
          const dx = c.x - J.x, dz = c.z - J.z, dist = Math.hypot(dx, dz);
          if (dist < 1.3) {
            c.quieto = true; c.hielo.visible = true; c.hielo.position.set(c.x, suelo(c.x, c.z) + 0.75, c.z); sonido.estrella(); FX.brillo(c.x, suelo(c.x, c.z) + 1, c.z, 0x9fe4ff);
            const faltan = corredores.filter((q) => !q.quieto).length;
            decir(faltan ? `¡${c.nombre} congelado! Faltan ${faltan}.` : "¡Los congelaste a todos!");
            if (!faltan) { setTimeout(() => { if (est.juego === "mancha") { terminar(); grande("¡GANASTE!", 1200); ganar("mancha"); } }, 900); }
            continue;
          }
          let quiere = dist < 6.5 ? Math.atan2(dx, dz) : c.rumbo + Math.sin(t * 1.3 + c.x) * 0.8;
          const r = Math.hypot(c.x - px, c.z - pz);
          if (r > 9.5) quiere = Math.atan2(px - c.x, pz - c.z) + (Math.sin(t + c.z) > 0 ? 0.9 : -0.9); // en el borde, dobla
          c.rumbo += difAng(quiere, c.rumbo) * Math.min(1, dt * 4);
          const v = (dist < 6.5 ? vel : vel * 0.45) * dt;
          c.x += Math.sin(c.rumbo) * v; c.z += Math.cos(c.rumbo) * v;
          const r2 = Math.hypot(c.x - px, c.z - pz); if (r2 > 10.5) { c.x = px + (c.x - px) / r2 * 10.5; c.z = pz + (c.z - pz) / r2 * 10.5; }
          c.g.rotation.y = c.rumbo;
        }
        c.g.position.set(c.x, suelo(c.x, c.z) + (d.cuenta ? 0 : Math.abs(Math.sin(t * 10 + c.x)) * 0.12), c.z);
      }
      if (!d.cuenta && est.juego === "mancha") {
        const quedan = Math.max(0, Math.ceil(d.fin - ahora));
        texto(`Mancha congelada: faltan ${corredores.filter((q) => !q.quieto).length} · ⏱ ${quedan}`);
        if (quedan <= 0) { terminar(); sonido.mal(); decir("¡Se acabó el tiempo! Hablá con Nico para jugar otra vez."); return; }
      }
    }
    if (j === "barrilete") {
      const ancho = porDif([0.38, 0.3, 0.24]), wc = 0.5 + 0.28 * Math.sin(t * 0.55) + 0.08 * Math.sin(t * 1.7 + 1);
      d.kx = Math.min(1, Math.max(0, d.kx + d.mx * 0.6 * dt + Math.sin(t * 1.3) * 0.05 * dt));
      const dentro = Math.abs(d.kx - wc) < ancho / 2;
      d.alt = Math.min(100, Math.max(0, d.alt + (dentro ? 9 : -5) * dt));
      elZona.style.left = 12 + (wc - ancho / 2) * 76 + "%"; elZona.style.width = ancho * 76 + "%"; elMarca.style.left = 12 + d.kx * 76 + "%";
      const q = BAR.q, k = BAR.kite, lat = (d.kx - 0.5) * 9;
      k.position.set(J.x + q.f[0] * 11 + q.L[0] * lat, suelo(J.x, J.z) + 2.6 + d.alt * 0.05 + Math.sin(t * 2.2) * 0.25, J.z + q.f[1] * 11 + q.L[1] * lat);
      k.lookAt(J.x, k.position.y, J.z); k.rotation.z += Math.sin(t * 3) * 0.15 + d.mx * 0.3;
      const pts = BAR.hilo.geometry.attributes.position; pts.setXYZ(0, J.x, suelo(J.x, J.z) + 1.0, J.z); pts.setXYZ(1, k.position.x, k.position.y - 0.5, k.position.z); pts.needsUpdate = true;
      const quedan = Math.max(0, Math.ceil(d.fin - ahora));
      texto(`Barrilete: ${Math.round(d.alt)}% · ⏱ ${quedan}`);
      if (d.alt >= 100) { terminar(); grande("¡GANASTE!", 1200); ganar("barrilete"); return; }
      if (quedan <= 0) { terminar(); sonido.mal(); decir("¡Se acabó el viento! Hablá con Abril para probar otra vez."); return; }
    }
    if (j === "metegol") {
      const yo = MET.yo, el = MET.el;
      yo.s = Math.min(0.32, Math.max(-0.32, yo.s - d.mx * 1.7 * dt)); // la palanca a la derecha mueve a la derecha de la pantalla
      d.patada = Math.max(0, d.patada - dt); yo.giro = d.patada > 0 ? Math.sin((0.28 - d.patada) / 0.28 * Math.PI) : 0;
      d.cdEl = Math.max(0, d.cdEl - dt); el.giro = Math.max(0, el.giro - dt * 4);
      // el rival sigue la pelota con el jugador más cercano
      const fs = figurasDe(el), cerca = fs.reduce((a, f) => (Math.abs(f.z - d.b) < Math.abs(a.z - d.b) ? f : a));
      const meta = Math.min(0.32, Math.max(-0.32, d.a - cerca.o)), velEl = porDif([0.4, 0.65, 1.05]);
      el.s += Math.max(-velEl * dt, Math.min(velEl * dt, meta - el.s));
      if (d.espera > 0) { d.espera -= dt; if (d.espera <= 0) sacar(d); }
      else for (let n = 0; n < 4; n++) {
        const h = dt / 4; d.a += d.va * h; d.b += d.vb * h;
        if (Math.abs(d.a) > 0.86) { d.a = Math.sign(d.a) * 0.86; d.va = -d.va * 0.9 - Math.sign(d.a) * 0.15; bip(420, 0.03, "square", 0.03); }
        if (Math.abs(d.b) > 1.62) {
          if (Math.abs(d.a) < 0.63) {
            const mio = d.b > 0; if (mio) d.yo++; else d.el++;
            texto(`Vos ${d.yo} · ${d.el} Tomás`); d.espera = 1.4; d.va = d.vb = 0; d.a = 0; d.b = 0;
            if (mio) { sonido.fiesta(); grande("¡GOL!", 900); } else { sonido.mal(); decir("¡Gol de Tomás! ¡Vamos que se puede!"); }
            if (d.yo >= 3) { setTimeout(() => { if (est.juego === "metegol") { terminar(); ganar("metegol"); } }, 900); d.espera = 99; }
            if (d.el >= 3) { setTimeout(() => { if (est.juego === "metegol") { terminar(); decir("¡Ganó Tomás! Hablá con él para la revancha."); } }, 900); d.espera = 99; }
            break;
          }
          d.b = Math.sign(d.b) * 1.62; d.vb = -d.vb * 0.85; d.va -= Math.sign(d.a) * 0.7; bip(420, 0.03, "square", 0.03); // las esquinas la devuelven al medio
        }
        for (const [e, mio] of [[yo, true], [el, false]]) for (const f of figurasDe(e)) {
          const fa = e.s + f.o, da = d.a - fa, db = d.b - f.z, dd = Math.hypot(da, db);
          if (dd > 0.13) continue;
          const patea = mio ? true : d.cdEl <= 0 && Math.random() < porDif([0.3, 0.55, 0.85]); // los tuyos patean solos cuando les llega la pelota
          if (patea) {
            const auto = mio && d.patada <= 0; if (auto) d.patada = 0.28; // si no apretaste, patea más suave
            const fuerza = mio ? (auto ? porDif([2.0, 1.45, 1.15]) : 2.7) : porDif([1.5, 2.0, 2.5]);
            d.va = da * 4 - d.a * 1.3 + (Math.random() - 0.5) * 0.4; d.vb = (mio ? 1 : -1) * fuerza; if (auto) d.va *= 1.6; // el tiro solo sale más torcido // apunta un poco al arco sonido.golpe ? sonido.golpe() : bip(300, 0.06, "square", 0.08);
            if (!mio) { d.cdEl = 0.6; el.giro = 1; }
            d.b = f.z + (mio ? 1 : -1) * 0.15; continue; // el muñeco gira y la pelota sale por delante
          } else {
            const nx = da / (dd || 1), nz = db / (dd || 1), pv = d.va * nx + d.vb * nz;
            if (pv < 0) { d.va -= 2 * pv * nx; d.vb -= 2 * pv * nz; d.va *= 0.8; d.vb *= 0.8; }
          }
          d.a = fa + (da / (dd || 1)) * 0.135; d.b = f.z + (db / (dd || 1)) * 0.135;
          if (Math.abs(d.a) > 0.86) { const lado = db >= 0 ? 1 : -1; d.a = Math.sign(d.a) * 0.86; d.b = f.z + lado * 0.14; d.vb = lado * Math.max(0.9, Math.abs(d.vb)); } // apretada contra la baranda: sale para adelante o atrás
        }
      }
      d.va *= 1 - 0.15 * dt; d.vb *= 1 - 0.15 * dt;
      // la pelota nunca se queda dormida: siempre rueda un poco, y si va muy de costado se endereza hacia algún arco
      const rap = Math.hypot(d.va, d.vb), minimo = porDif([0.55, 0.7, 0.85]);
      if (d.espera <= 0 && rap <= 0.001) { d.va = (Math.random() - 0.5) * 0.6; d.vb = d.b < 0 ? 0.6 : -0.6; }
      else if (d.espera <= 0 && rap < minimo) { d.va *= minimo / rap; d.vb *= minimo / rap; }
      if (d.espera <= 0 && Math.abs(d.vb) < 0.35) d.vb += (d.vb !== 0 ? Math.sign(d.vb) : d.b >= 0 ? 1 : -1) * dt * 1.4; // si va de costado, la mesa la inclina hacia un arco
      MET.pelota.position.set(d.a, MET.H + 0.075, d.b); ubicarMet();
      cam.yaw = J.rumbo + Math.PI; cam.pitch = 1.0; cam.dist = 3.9; cam.libre = 0; // se ve la mesa desde arriba
      J.x = MET.q.x - MET.q.f[0] * 2.35; J.z = MET.q.z - MET.q.f[1] * 2.35;
    }
  }
  function limpiarNuevos(j) {
    if (j === "elastico") { ELA.alto(0.22); ELA.color(0xff5a4a); }
    if (j === "payana") PAY.piedras.forEach((p) => { ver(p.m, true); p.m.scale.setScalar(1); p.m.material.color.set(p.c); p.m.position.set(p.x, suelo(p.x, p.z) + 0.08, p.z); });
    if (j === "mancha") corredores.forEach((c) => { c.g.visible = false; c.hielo.visible = false; });
    if (j === "figuritas") { FIG.tiradas.forEach(sacarFigu); FIG.tiradas.length = 0; }
    if (j === "barrilete") BAR.kite.visible = BAR.hilo.visible = false;
    if (j === "metegol") { cam.pitch = 0.26; cam.dist = 4.3; MET.yo.s = MET.el.s = 0; MET.yo.giro = MET.el.giro = 0; MET.pelota.position.set(0, MET.H + 0.06, 0); ubicarMet(); }
  }
  const NUEVOS = { elastico: 1, payana: 1, mancha: 1, figuritas: 1, barrilete: 1, metegol: 1 };

  // --- entrada de cada frame (antes de mover a Santino): devuelve la entrada que se usa
  function entrada(e, dt, quieto) {
    const j = est.juego, d = est.d; if (!j) return e;
    if (Math.hypot(J.x - px, J.z - pz) > 24 && j !== "escondida") { abandonar(); return e; }
    if (Math.hypot(J.x - px, J.z - pz) > 45) { abandonar("Te fuiste lejos: se terminó la escondida."); return e; }
    if (NUEVOS[j] && j !== "figuritas") return entradaNueva(j, d, e, quieto);
    if (j === "sapo" || j === "bolitas" || j === "figuritas") {
      if (pulso.rodar || pulso.atras) { sinPulsos(); abandonar(); return quieto; }
      d.fase += dt * d.vel; d.espera -= dt;
      // sapo: la estrella va y viene; bolitas: la fuerza sube y baja
      const m = j === "sapo" ? Math.sin(d.fase) * 0.5 + 0.5 : Math.abs(((d.fase / 3.14) % 2) - 1);
      const z0 = j === "sapo" ? 0.5 - d.ancho / 2 : 0.62 - d.ancho / 2;
      elZona.style.left = 12 + z0 * 76 + "%"; elZona.style.width = d.ancho * 76 + "%"; elMarca.style.left = 12 + m * 76 + "%";
      if ((pulso.ataque || pulso.salto) && d.espera <= 0 && d.tiros > 0) {
        d.tiros--; d.espera = 1.3; const bien = m >= z0 && m <= z0 + d.ancho;
        if (bien) d.emboca++;
        (j === "sapo" ? tirarFicha : j === "bolitas" ? tirarBolita : tirarFigu)(bien, m - (z0 + d.ancho / 2));
        texto(j === "sapo" ? `Fichas: ${d.tiros} · Embocadas: ${d.emboca} de 3` : j === "bolitas" ? `Bolitas: ${d.tiros} · Adentro: ${d.emboca} de 3` : `Figuritas: ${d.tiros} · Tapadas: ${d.emboca} de 3`);
        if (d.emboca >= 3) setTimeout(() => { if (est.juego === j) { terminar(); ganar(j); } }, 1000);
        else if (d.tiros <= 0 || d.tiros < 3 - d.emboca) setTimeout(() => { if (est.juego === j) { terminar(); sonido.mal(); decir("¡Casi! Hablá de nuevo para jugar otra vez."); } }, 1000);
      }
      sinPulsos(); return quieto;
    }
    if (j === "embolsados") {
      if (d.cuenta || d.fin) { sinPulsos(); return quieto; }
      // en la bolsa solo se avanza saltando: saltos cortitos
      if (pulso.salto && J.alto === 0) { J.vy = 4.2; sonido.salto(); }
      pulso.salto = false; pulso.ataque = false; pulso.rodar = false;
      if (J.alto > 0) { J.x += BOL.f[0] * 3.0 * dt; J.z += BOL.f[1] * 3.0 * dt; }
      J.rumbo = Math.atan2(BOL.f[0], BOL.f[1]);
      d.largo = (J.x - BOL.s[0]) * BOL.f[0] + (J.z - BOL.s[1]) * BOL.f[1];
      return quieto;
    }
    if (j === "escondida" && pulso.lola) {
      pulso.lola = false;
      const c = d.faltan.reduce((a, b) => (Math.hypot(b.x - J.x, b.z - J.z) < Math.hypot(a.x - J.x, a.z - J.z) ? b : a));
      FX.anillo(c.x, suelo(c.x, c.z) + 0.2, c.z, 0xffe14a, 2.4, 0.6); FX.brillo(c.x, suelo(c.x, c.z) + 1.2, c.z); sonido.estrella();
      decir("¡Guau, guau! Lola olió a alguien. ¡Mirá dónde brilla!");
    }
    return e;
  }
  async function tirarFicha(bien, err) {
    const ficha = part(scene, new THREE.CylinderGeometry(0.1, 0.1, 0.03, 16), 0xffc21a, [J.x, suelo(J.x, J.z) + 1.1, J.z]);
    const b = sapo.localToWorld(sapo.userData.boca.clone()), a = ficha.position.clone();
    const fin = bien ? b : sapo.localToWorld(new THREE.Vector3(err * 2.4 + (err > 0 ? 0.5 : -0.5), 0.82, 0.3));
    sonido.salto();
    await tw(0.7, (k) => { ficha.position.lerpVectors(a, fin, k); ficha.position.y += Math.sin(k * Math.PI) * 1.4; ficha.rotation.x += 0.4; });
    const sacarFicha = () => { scene.remove(ficha); ficha.geometry.dispose(); };
    if (bien) { sacarFicha(); sonido.moneda(); FX.brillo(b.x, b.y, b.z); decir(["¡Adentro!", "¡Embocaste!", "¡Bien ahí!"][Math.floor(Math.random() * 3)]); }
    else { bip(220, 0.15, "triangle", 0.08); decir("¡Uh, pegó afuera!"); setTimeout(sacarFicha, 1400); }
  }
  async function tirarBolita(bien, err) {
    const [fx, fz] = [hoyo.x - J.x, hoyo.z - J.z], L = Math.hypot(fx, fz), ux = fx / L, uz = fz / L;
    const largo = bien ? L : L * (1 + err * 1.6), lado = bien ? 0 : err * 0.6;
    const ax = J.x + ux * 0.5, az = J.z + uz * 0.5;
    sonido.salto();
    await tw(bien ? 1.1 : 1.2, (k) => {
      const q = 1 - (1 - k) * (1 - k), x = ax + ux * (largo - 0.5) * q - uz * lado * q, z = az + uz * (largo - 0.5) * q + ux * lado * q;
      bolita.position.set(x, suelo(x, z) + 0.11 - (bien && k > 0.92 ? (k - 0.92) * 3 : 0), z);
    });
    if (bien) { sonido.moneda(); FX.brillo(hoyo.x, hoyo.y + 0.3, hoyo.z); decir("¡Al hoyo!"); bolita.position.y = -50; }
    else { bip(220, 0.15, "triangle", 0.08); decir(err > 0 ? "¡Muy fuerte! Se pasó." : "¡Muy suave! No llegó."); }
  }

  // --- cada frame: animaciones de los puestos y de los juegos
  function tick(dt, t) {
    for (const p of puestos) if (p.g.userData.x === p.x) saludar(p.g, t, dt, !P.kermes.includes(p.clave));
    const j = est.juego, d = est.d;
    if (!j) { const u = pili.userData; pili.position.set(u.x, suelo(u.x, u.z), u.z); return; }
    if (j === "rayuela") {
      const c = RAY.celdas.find((q) => q.n === d.sig);
      RAY.luz.visible = !!c; if (c) { RAY.luz.position.set(c.u, 0.01, -c.v); RAY.luz.material.opacity = 0.35 + Math.sin(t * 6) * 0.2; }
      const aterrizo = est.alto0 > 0 && J.alto === 0;
      if (aterrizo) {
        const dx = J.x - RAY.g.position.x, dz = J.z - RAY.g.position.z, v = dx * RAY.f[0] + dz * RAY.f[1], u = dx * Math.cos(RAY.th) - dz * Math.sin(RAY.th);
        const en = RAY.celdas.find((q) => Math.abs(u - q.u) < q.r + 0.1 && Math.abs(v - q.v) < q.r + 0.1);
        if (en && en.n === d.sig) {
          en.m.material.color.set(0x8dff7a); voz(String(en.n), 1.1, 1.4); sonido.estrella(); FX.anillo(J.x, suelo(J.x, J.z) + 0.1, J.z, 0x8dff7a, 1, 0.3);
          d.sig++; texto(d.sig > 10 ? "¡Llegaste al cielo!" : `Rayuela: saltá al ${d.sig}`);
          if (d.sig > 10) { RAY.celdas.forEach((q) => q.m.material.color.set(0xffffff)); terminar(); ganar("rayuela"); }
        } else if (en && t > d.aviso) { d.aviso = t + 2.5; bip(260, 0.15, "square", 0.07); decir(`Ese es el ${en.n}. Buscá el ${d.sig}, el que brilla.`); }
      } else if (J.alto === 0 && J.vel > 0 && t > d.aviso) {
        const dx = J.x - RAY.g.position.x, dz = J.z - RAY.g.position.z, v = dx * RAY.f[0] + dz * RAY.f[1], u = dx * Math.cos(RAY.th) - dz * Math.sin(RAY.th);
        if (v > 0.2 && v < 7.6 && Math.abs(u) < 0.85) { d.aviso = t + 4; decir("¡En la rayuela no se camina! Hay que saltar."); }
      }
    }
    if (j === "embolsados") {
      bolsas[0].position.set(J.x, suelo(J.x, J.z) + J.alto, J.z);
      d.rivales.forEach((r, i) => {
        const u = r.g.userData;
        if (!d.cuenta && !d.fin) r.k = Math.min(BOL.largo + 0.3, r.k + r.v * dt * (0.8 + 0.4 * Math.abs(Math.sin(t * 2 + i))));
        u.x = BOL.s[0] + BOL.l[0] * r.l + BOL.f[0] * r.k; u.z = BOL.s[1] + BOL.l[1] * r.l + BOL.f[1] * r.k;
        const hop = d.cuenta || d.fin ? 0 : Math.abs(Math.sin(t * 7 + i * 1.7)) * 0.32;
        r.g.position.set(u.x, suelo(u.x, u.z) + hop, u.z); bolsas[i + 1].position.copy(r.g.position);
      });
      if (!d.fin) {
        const gano = d.largo >= BOL.largo, perdio = d.rivales.find((r) => r.k >= BOL.largo);
        if (gano || perdio) {
          d.fin = true;
          setTimeout(() => {
            terminar();
            if (gano) { grande("¡GANASTE!", 1200); ganar("embolsados"); }
            else { grande("¡Casi!", 1000); sonido.mal(); decir(`¡Ganó ${perdio.g === pili ? "Pili" : "Lauti"}! Hablá con Lauti para la revancha.`); }
          }, 600);
        }
      }
    }
    if (j === "escondida" && d.faltan) {
      for (const c of d.faltan.slice()) {
        if (Math.hypot(c.x - J.x, c.z - J.z) < 2.2 && elT.textContent !== "Contando...") {
          d.faltan.splice(d.faltan.indexOf(c), 1); sonido.estrella(); FX.brillo(c.x, suelo(c.x, c.z) + 1.2, c.z);
          decir(`¡Piedra libre para ${c.nombre}!`);
          setTimeout(() => { if (c.casa) { c.x = c.casa[0]; c.z = c.casa[1]; c.casa = null; } }, 1500);
          texto(d.faltan.length ? `Escondidos: ${d.faltan.length}` : "¡Los encontraste a todos!");
          if (!d.faltan.length) setTimeout(() => { terminar(); ganar("escondida"); }, 1600);
        }
      }
    }
    if (NUEVOS[j] && est.d) tickNuevo(j, d, dt, t);
    est.alto0 = J.alto;
  }
  return { ...(PRUEBA?{ganar}:{}), entrada, tick, puestos, ELA, PAY, FIG, BAR, MET, corredores, terminar, get juego() { return est.juego; }, RAY, BOL, sapo, hoyo };
})();


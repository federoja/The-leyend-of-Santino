// ---------- el ropero: trajes que se ganan jugando ----------
// Cada traje es una pieza en la cabeza (juego/trajes.glb, herramientas/trajes.py) y un color para la ropa del cuerpo
// (acabadoPersonaje en elenco.js). El archivo se baja recién cuando hace falta. Se guarda en P.traje y P.trajes.
if (!Array.isArray(P.trajes)) P.trajes = [];
if (typeof P.traje !== "string") P.traje = "aventura";
if (typeof P.letras !== "number") P.letras = 0;
const TRAJES = (() => {
  const cuantos = (l) => (Array.isArray(l) ? l.length : 0);
  // modo: dibujo de la ropa. ropa y short: colores. sin: piezas de siempre que se esconden
  const LISTA = [
    { id: "aventura", nombre: "Aventurero", modo: 0 },
    { id: "pirata", nombre: "Pirata", de: "el traje de pirata", modo: 1, ropa: 0xfff3dc, detalle: 0xd8343a, short: 0x2b2a3a, piezas: ["Pirata"], sin: ["remolino"],
      como: "Encontrá las 3 cuevas secretas", van: () => [cuantos(P.secretos), 3] },
    { id: "dino", nombre: "Dinosaurio", de: "el traje de dinosaurio", modo: 5, ropa: 0x4faf46, detalle: 0xd4ec7c, short: 0x4faf46, piezas: ["Dino", "Cola"], sin: ["remolino", "capa", "equipo"],
      como: "Compralo en el kiosco", van: () => [P.dino ? 1 : 0, 1] },
    { id: "chef", nombre: "Cocinero", de: "el traje de cocinero", modo: 2, ropa: 0xf0ebe0, detalle: 0x2b2a3a, short: 0x3c4256, piezas: ["Chef"], sin: ["remolino", "capa"],
      como: "Jugá en la mesa de 10 casas distintas", van: () => [Math.min(10, cuantos(P.mesas)), 10] },
    { id: "campeon", nombre: "Campeón", de: "el traje de campeón", modo: 3, ropa: 0xc42f45, detalle: 0xffc23a, short: 0x3a2560, piezas: ["Corona"], sin: [],
      como: "Ganá las 11 medallas de la kermés", van: () => [cuantos(P.kermes), 11] },
    { id: "mago", nombre: "Mago", de: "el traje de mago", modo: 4, ropa: 0x5236b0, detalle: 0xffdc6a, short: 0x33246e, piezas: ["Mago"], sin: ["remolino"],
      como: "Completá el álbum de 12 figuritas", van: () => [cuantos(P.figus), 12] },
    { id: "astronauta", nombre: "Astronauta", de: "el traje de astronauta", modo: 6, ropa: 0xe8ecf4, detalle: 0xe04a3c, short: 0xe8ecf4, piezas: ["Astronauta"], sin: ["remolino", "capa", "equipo"],
      como: "Hacé los 6 viajes en avión de papel", van: () => [cuantos(P.vuelos), 6] },
    { id: "primaria", nombre: "Primer grado", de: "tu guardapolvo de primer grado", modo: 7, ropa: 0xe6ebf2, detalle: 0x7fa9d6, short: 0xe6ebf2, piezas: ["Lapiz", "Escarapela"], sin: ["capa", "equipo"],
      como: "Terminá la aventura y juntá las letras de PRIMER GRADO", van: () => [P.final ? Math.min(11, P.letras) : 0, 11] },
    { id: "leyenda", nombre: "Leyenda", de: "el traje de leyenda", modo: 8, ropa: 0x1f8f8a, detalle: 0xffd050, short: 0x5a2436, piezas: ["Leyenda"], sin: ["remolino"],
      como: "Conseguí todos los demás trajes", van: () => [LISTA.filter((t) => t.modo && t.id !== "leyenda" && P.trajes.includes(t.id)).length, 7] },
  ];
  const HUESO = { Cola: "Hip", Escarapela: "Spine02" }; // las demás van en la cabeza
  const uno = (id) => LISTA.find((t) => t.id === id) || LISTA[0];
  const tiene = (id) => id === "aventura" || P.trajes.includes(id);
  for (const t of LISTA) if (t.modo) PREMIOS["traje_" + t.id] = [["tr_" + t.id], `¡Ganaste ${t.de}!`];

  // --- las piezas: se enganchan al hueso como si el cuerpo estuviera en reposo, aunque Santino esté corriendo
  const vivo = retratosVivos.get("santino") || {}, puestas = new Map(), moldes = new Map();
  let cuerpo = null; santino.traverse((o) => { if (o.isSkinnedMesh && !cuerpo && !o.material.isShaderMaterial) cuerpo = o; });
  const hueso = (n) => cuerpo?.skeleton.bones.findIndex((b) => b.name === n) ?? -1;
  function enganchar(nombre) {
    const m = moldes.get(nombre), i = hueso(HUESO[nombre] || "Head"), ref = vivo.remolino, r = hueso("Head");
    if (!m || i < 0 || r < 0 || !ref) return null;
    const inv = cuerpo.skeleton.boneInverses, pieza = new THREE.Mesh(m.geometry, material), borde = new THREE.Mesh(m.userData.contorno, bordeTraje);
    ref.updateMatrix();
    pieza.matrix.copy(inv[i]).multiply(new THREE.Matrix4().copy(inv[r]).invert()).multiply(ref.matrix).decompose(pieza.position, pieza.quaternion, pieza.scale);
    pieza.add(borde); pieza.castShadow = true; pieza.frustumCulled = borde.frustumCulled = false; cuerpo.skeleton.bones[i].add(pieza);
    return pieza;
  }
  const material = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gradSuave, side: THREE.DoubleSide }), bordeTraje = outlineMat(0.0075);
  // El contorno necesita normales compartidas en las esquinas: con las del dibujo se abriría en cada arista.
  function contorno(geo) {
    const p = geo.attributes.position, n = geo.attributes.normal, g = new THREE.BufferGeometry(), suma = new Map(), k = [], nn = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const c = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 4000)).join(); k.push(c);
      const s = suma.get(c) || suma.set(c, [0, 0, 0]).get(c); s[0] += n.getX(i); s[1] += n.getY(i); s[2] += n.getZ(i);
    }
    for (let i = 0; i < p.count; i++) { const s = suma.get(k[i]), L = Math.hypot(...s); if (L > 1e-4) nn.set(s.map((v) => v / L), i * 3); else nn.set([n.getX(i), n.getY(i), n.getZ(i)], i * 3); }
    g.setAttribute("position", p); g.setAttribute("normal", new THREE.BufferAttribute(nn, 3)); g.setIndex(geo.index); return g;
  }
  let bajada = null;
  const bajar = () => bajada ||= loader.loadAsync("trajes.glb").then(({ scene: s }) => { s.traverse((o) => { if (o.isMesh) { o.userData.contorno = contorno(o.geometry); moldes.set(o.name, o); } }); })
    .catch((e) => { bajada = null; console.warn("No llegaron los trajes", e); }); // sin señal: queda el color y se prueba otra vez al cambiar

  // --- ponerse uno
  const tinte = cuerpo?.userData.ropa; let visto = null;
  function vestirse(t) {
    visto = t.id;
    for (const [n, p] of puestas) if (!t.piezas?.includes(n)) p.visible = false;
    if (tinte) { tinte.a.value.set(t.ropa ?? 0); tinte.b.value.set(t.detalle ?? 0); tinte.c.value.set(t.short ?? 0); tinte.modo.value = t.modo; }
    for (const k of ["remolino", "equipo"]) if (vivo[k]) vivo[k].visible = !t.sin?.includes(k);
    if (vivo.pin) vivo.pin.visible = !t.modo;
    if (!t.piezas) return;
    const poner = () => { if (visto !== t.id) return; for (const n of t.piezas) { if (!puestas.has(n)) { const p = enganchar(n); if (p) puestas.set(n, p); } if (puestas.has(n)) puestas.get(n).visible = true; } if (vivo.remolino && !puestas.has(t.piezas[0])) vivo.remolino.visible = true; };
    if (t.piezas.every((n) => moldes.has(n))) poner(); else bajar().then(poner); // en moldes también están los gorros del kiosco
  }
  // En la salita (la introducción y el epílogo) siempre está vestido de Santino.
  const actual = () => cine.lugar === "sala" ? "aventura" : tienda.abierta && tienda.traje ? tienda.traje : tiene(P.traje) ? P.traje : "aventura";
  function elegir(id) {
    if (!tiene(id)) return false;
    P.traje = id; vestirse(uno(actual())); guardar(); return true;
  }
  function ganar(t) {
    if (tiene(t.id)) return;
    P.trajes.push(t.id); elegir(t.id); mostrarPremio("traje_" + t.id); sonido.fiesta(); gesticular("festejo", 1.6);
    FX.anillo(J.x, suelo(J.x, J.z) + 0.2, J.z, 0xffe14a, 2.6, 0.6);
    decir(`¡Ganaste ${t.de}! Podés cambiarlo en Pausa, Trajes.`); pintarEstrellas();
  }
  let proximo = 0;
  function tick(t) {
    if (visto !== actual()) vestirse(uno(actual()));
    if (t < proximo) return; proximo = t + 0.7;
    if (!jugando || pausa || cine.activa || dlg.abierto || tienda.abierta || PAUSA.abierta || enCueva || KER.juego || JEFE.activo || batalla || AVION.volando) return;
    const listo = LISTA.find((q) => q.van && !tiene(q.id) && q.van()[0] >= q.van()[1]);
    if (listo) { proximo = t + 5; ganar(listo); }
  }
  // para el cartel de arriba, cuando ya terminó la aventura
  function falta() {
    const t = LISTA.find((q) => q.van && !tiene(q.id) && q.id !== "leyenda") || LISTA.find((q) => !tiene(q.id)); if (!t) return null;
    const [a, b] = t.van(); return `👕 Traje de ${t.nombre.toLowerCase()}: ${b > 1 ? `${a} de ${b}` : "está en el kiosco"}`;
  }

  // --- el ropero
  document.head.insertAdjacentHTML("beforeend", `<style>
    #ropero { position:fixed; inset:0; z-index:110; display:grid; place-items:center; background:#152236c4; pointer-events:auto; font-family:"Trebuchet MS",system-ui,sans-serif; color:#522f25; }
    #ropero[hidden] { display:none; }
    #ropero .mueble { --u:min(.97vw,1.86vh,11px); position:relative; width:calc(var(--u)*95); height:calc(var(--u)*49); box-sizing:border-box; padding:calc(var(--u)*1.4) calc(var(--u)*2);
      background:linear-gradient(95deg,#fff0c4,#fffae5 44%,#ffedbf 52%,#fff6dd 67%,#ffedbd); border:calc(var(--u)*.65) solid #8d4e2a; border-radius:calc(var(--u)*3);
      box-shadow:0 4px 0 #482935,0 9px 28px #15091a6b,inset 0 0 0 3px #d79849; animation:hudFunde .24s ease-out; display:flex; flex-direction:column; }
    #ropero h2 { margin:0 0 calc(var(--u)*.9); text-align:center; font:bold calc(var(--u)*3.35)/1.1 Georgia,serif; }
    #ropero .perchas { flex:1; display:grid; grid-template-columns:repeat(5,1fr); grid-template-rows:1fr 1fr; gap:calc(var(--u)*.9); min-height:0; }
    #ropero button { font-family:inherit; color:inherit; cursor:pointer; pointer-events:auto; outline-offset:2px; }
    #ropero .perchas button { position:relative; min-height:0; min-width:0; padding:calc(var(--u)*.4); border:calc(var(--u)*.35) solid #dcb27a; border-radius:calc(var(--u)*1.8); background:#fffdf0; font-weight:800; font-size:calc(var(--u)*2); display:flex; flex-direction:column; align-items:center; }
    #ropero .perchas i { flex:1; width:100%; min-height:0; background:center / contain no-repeat; }
    #ropero .perchas .no { background:#ead9b2; } #ropero .perchas .no i { filter:brightness(0); opacity:.38; }
    #ropero .perchas .puesto { background:#ffe28a; border-color:#d5751f; }
    #ropero .perchas .sel { box-shadow:0 0 0 calc(var(--u)*.4) #285463; }
    #ropero .perchas em { position:absolute; right:-2%; top:-2%; font:800 calc(var(--u)*1.7)/1.55 system-ui; padding:0 .55em; border-radius:2em; background:#713c29; color:#fff; border:2px solid #fff0bf; }
    #ropero .perchas .puesto em { background:#257550; }
    #ropero p { margin:calc(var(--u)*.9) 0 0; min-height:calc(var(--u)*2.9); text-align:center; font-weight:800; font-size:calc(var(--u)*2.3); line-height:1.2; }
    #ropero #cerrar-ropero { position:absolute; top:2%; right:1.4%; border:2px solid #ffda86; border-radius:50%; background:#a6412c; color:#fff; font-size:calc(var(--u)*2.7); padding:0; width:1.65em; height:1.65em; font-weight:800; }
    #ropero #ropero-cosas { position:absolute; left:1.6%; top:2%; display:flex; align-items:center; gap:.35em; padding:.15em .8em .15em .3em; border:2px solid #ffda86; border-radius:2em; background:#2f7fc4; color:#fff; font-weight:800; font-size:calc(var(--u)*2.1); }
    #ropero #ropero-cosas[hidden] { display:none; } #ropero-cosas i { width:1.7em; height:1.7em; background:url(hud/k_gorra.webp) center / contain no-repeat; }
    #p-botones { gap:calc(var(--k)*15px); }
  </style>`);
  document.body.insertAdjacentHTML("beforeend", `<div id="ropero" role="dialog" aria-label="Trajes" hidden><div class="mueble"><h2>Mis trajes</h2><button id="ropero-cosas" aria-label="Mis cosas del kiosco"><i></i>Mis cosas</button><button id="cerrar-ropero" aria-label="Cerrar">×</button><div class="perchas"></div><p role="status"></p></div></div>`);
  const pan = document.getElementById("ropero"), perchas = pan.querySelector(".perchas"), txt = pan.querySelector("p");
  let abierto = false, sel = 0;
  function pintar() {
    perchas.innerHTML = LISTA.map((t, i) => {
      const si = tiene(t.id), puesto = tiene(P.traje) ? P.traje === t.id : !i, [a, b] = t.van?.() || [];
      return `<button data-t="${i}" class="${si ? "" : "no"}${puesto ? " puesto" : ""}${i === sel ? " sel" : ""}"><i style="background-image:url(hud/tr_${t.id}.webp)"></i>${t.nombre}${puesto ? "<em>✔</em>" : si ? "" : `<em>${b > 1 ? a + "/" + b : "🔒"}</em>`}</button>`;
    }).join("");
  }
  const leer = (t) => { txt.textContent = t; voz(t, 1.1, 1); };
  function tocar(i) {
    const t = LISTA[i]; if (!t) return; sel = i;
    if (elegir(t.id)) { tocarSon("ui_abrir"); leer(t.modo ? `¡Te pusiste ${t.de}!` : "¡Santino, el aventurero!"); }
    else { sonido.mal(); const [a, b] = t.van(); leer(b > 1 ? `${t.como}: ${a} de ${b}.` : `${t.como}.`); }
    pintar();
  }
  const mover = (d) => { sel = (sel + d + LISTA.length) % LISTA.length; pintar(); };
  function abrir() {
    if (abierto || !PAUSA.abierta) return;
    abierto = true; botonCosas.hidden = !puedeCosas(); sel = Math.max(0, LISTA.findIndex((t) => t.id === P.traje)); document.getElementById("pausa-pan").style.visibility = "hidden"; pan.hidden = false; pintar();
    leer(P.trajes.length ? "Elegí un traje." : "Tocá un traje para saber cómo ganarlo.");
  }
  // las cosas compradas se cambian en el mismo mostrador del kiosco, desde cualquier lado
  const botonCosas = pan.querySelector("#ropero-cosas"), puedeCosas = () => misCosas() && !KER.juego && !JEFE.activo && !batalla && !AVION.volando && !enCueva;
  function cosas() { if (!puedeCosas()) return; cerrar(); PAUSA.cerrar(); abrirTienda(true); }
  function cerrar() { if (!abierto) return; abierto = false; pan.hidden = true; document.getElementById("pausa-pan").style.visibility = ""; callar(); tocarSon("ui_cerrar"); soltarControles(); }
  pan.addEventListener("click", (e) => {
    if (e.target.closest("#ropero-cosas")) return cosas();
    const b = e.target.closest("[data-t]");
    if (b) tocar(+b.dataset.t); else if (e.target === pan || e.target.id === "cerrar-ropero") cerrar();
  });
  addEventListener("keydown", (e) => {
    if (!abierto) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return;
    const paso = { ArrowRight: 1, KeyD: 1, ArrowLeft: -1, KeyA: -1, ArrowDown: 5, KeyS: 5, ArrowUp: -5, KeyW: -5 }[e.code];
    if (paso) mover(paso); else if (["Enter", "Space", "KeyJ"].includes(e.code)) tocar(sel); else if (["Escape", "KeyP"].includes(e.code)) cerrar();
  }, true);
  function mando(r) { if (r(1) || r(9)) cerrar(); else if (r(3)) cosas(); else if (r(0)) tocar(sel); else if (r(15)) mover(1); else if (r(14)) mover(-1); else if (r(13)) mover(5); else if (r(12)) mover(-5); }
  return { LISTA, contorno, moldes, enganchar, hueso, material, borde: bordeTraje, tick, esperar: (s) => (proximo += s), elegir, abrir, cerrar, tocar, mando, falta, tiene, puestas, bajar, actual, vestirse, uno, get abierta() { return abierto; }, sin: (k) => !!uno(actual()).sin?.includes(k) };
})();
window.__TRAJES = TRAJES;

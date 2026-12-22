// ---------- menú "Videos e imágenes": se va abriendo con la aventura ----------
// Lo abierto sale del avance guardado (si), así las partidas empezadas antes también lo tienen.
// P.galeria: jefes y Nube ya encontrados. P.vistosGaleria: lo que ya abrió (sin estrellita). Los dos son opcionales.
const GALERIA = (() => {
  const hallado = (id) => !!(P.galeria?.includes(id) || P.videos?.includes(id));
  // id, nombre, cuándo se abre, pista corta e imágenes que trae ese momento
  const MOMENTOS = [
    ["navidad", "¡Feliz Navidad!", () => true, ""],
    ["apertura", "La apertura", () => P.intro || !!OP.apertura, "Empezá a jugar", [["salita", "La salita"], ["colina", "La colina"]]],
    ["cueva", "Kira y Lola", () => P.intro || hallado("cueva"), "Despertate en la cueva"],
    ["familia", "La familia", () => P.fin1, "Ayudá a tu familia"],
    ["garabato", "Garabato", () => P.jefeBosque || hallado("garabato"), "Buscá al Garabato"],
    ["borron", "Borrón Gigante", () => P.jefeMontana || hallado("borron"), "Buscá al Borrón Gigante"],
    ["golem", "El Gólem", () => P.regla, "Despertá al Gólem"],
    ["trompo", "Trompo Loco", () => P.jefeValle || hallado("trompo"), "Buscá al Trompo Loco"],
    ["pueblo", "La llave azul", () => P.llavePueblo, "Conseguí la llave azul"],
    ["laguna", "La laguna", () => P.llaveLaguna, "Conseguí la llave rosa"],
    ["nube", "La Nube", () => P.final || P.notasTorre >= 3 || hallado("nube"), "Calmá a la Nube"],
    ["escuela", "La primaria", () => P.final, "Terminá la aventura"],
    ["fiesta", "La fiesta", () => P.final, "Terminá la aventura"],
  ].map(([id, nombre, si, pista, imagenes = [[id, nombre]]]) => ({ id, nombre, si, pista, imagenes }));
  const PELICULA = { tipo: "v", id: "pelicula", nombre: "La película completa", si: () => P.final, pista: "Terminá la aventura" };
  const LISTAS = {
    videos: [PELICULA, ...MOMENTOS.map((m) => ({ ...m, tipo: "v", mini: m.id === "apertura" ? "salita" : m.id }))],
    imagenes: MOMENTOS.flatMap((m) => m.imagenes.map(([id, nombre]) => ({ tipo: "i", id, nombre, mini: id, si: m.si, pista: m.pista }))),
  };
  const clave = (f) => f.tipo + "." + f.id, nuevo = (f) => !!f.si() && !P.vistosGaleria?.includes(clave(f));
  const cuenta = (l) => `${LISTAS[l].filter((f) => f.si()).length} de ${LISTAS[l].length}`;
  function yaVisto(f) { if (nuevo(f)) { (P.vistosGaleria ||= []).push(clave(f)); guardar(); } }

  document.head.insertAdjacentHTML("beforeend", `<style>
    #galeria,#estreno { position:fixed; inset:0; z-index:105; pointer-events:auto; font-family:"Trebuchet MS",system-ui,sans-serif; color:#522f25; user-select:none; -webkit-user-select:none; }
    #galeria[hidden],#estreno[hidden],#galeria [hidden] { display:none !important; }
    #galeria { --f:clamp(15px,4.3vh,25px); display:flex; flex-direction:column; background:linear-gradient(#fff6d9,#ffe9b8); font-size:var(--f); }
    #galeria button,#estreno button { font-family:inherit; color:inherit; cursor:pointer; touch-action:manipulation; outline:none; }
    #galeria header { flex:none; display:flex; align-items:center; justify-content:center; gap:.7em; padding:max(1.6vh,env(safe-area-inset-top)) calc(max(2vw,env(safe-area-inset-right)) + 3.4em) 1.6vh max(2vw,env(safe-area-inset-left)); background:#8d4e2a; box-shadow:0 3px 0 #482935; }
    #galeria header button { min-height:max(48px,12vh); border:3px solid #d79849; border-radius:1.1em; background:#b9794a; color:#fff0cf; font-weight:800; font-size:1.05em; line-height:1.1; padding:.2em 1em; display:flex; align-items:center; gap:.5em; white-space:nowrap; }
    #galeria header button small { font-size:.8em; background:#fff0cf; color:#713c29; border-radius:2em; padding:.15em .6em; }
    #galeria header .puesta { background:#ffe28a; color:#522f25; border-color:#fff6d9; }
    #galeria #cerrar-galeria { position:absolute; right:max(1.4vw,env(safe-area-inset-right)); top:max(1.6vh,env(safe-area-inset-top)); width:max(48px,12vh); height:max(48px,12vh); min-height:0; padding:0; justify-content:center; border:3px solid #ffda86; border-radius:50%; background:#a6412c; color:#fff; font-size:1.5em; }
    #galeria .fichas { flex:1; min-height:0; overflow-y:auto; -webkit-overflow-scrolling:touch; touch-action:pan-y; overscroll-behavior:contain; display:grid; grid-template-columns:repeat(4,1fr); align-content:start; gap:clamp(9px,2.4vh,18px);
      padding:2.4vh max(2.4vw,calc((100vw - 1180px)/2),env(safe-area-inset-right)) calc(9vh + env(safe-area-inset-bottom)) max(2.4vw,calc((100vw - 1180px)/2),env(safe-area-inset-left)); }
    #galeria .ficha { position:relative; padding:0; border:4px solid #d79849; border-radius:.9em; background:#fffdf0; font-weight:800; font-size:.9em; line-height:1.15; display:flex; flex-direction:column; min-width:0; box-shadow:0 3px 0 #a2683c; touch-action:pan-y; }
    #galeria .ficha .foto { position:relative; display:block; width:100%; aspect-ratio:16/9; overflow:hidden; border-radius:.6em .6em 0 0; background:#cdb98c; }
    #galeria .ficha img { width:100%; height:100%; object-fit:cover; display:block; }
    #galeria .ficha .nom { flex:1; display:grid; place-items:center; min-height:2.5em; padding:.15em .4em; }
    #galeria .ficha.no { background:#e2d6b8; border-color:#b5a88a; color:#66594a; box-shadow:0 3px 0 #94886d; } #galeria .ficha.no img { filter:grayscale(1) brightness(.72); }
    #galeria .ficha.no .foto::after { content:"🔒"; position:absolute; inset:0; display:grid; place-items:center; font-size:2.3em; }
    #galeria .ficha.play .foto::after { content:"▶"; position:absolute; left:50%; top:50%; width:1.7em; height:1.7em; margin:-.85em; display:grid; place-items:center; padding-left:.12em; box-sizing:border-box; border-radius:50%; background:#153447cc; border:2px solid #ffdf94; color:#fff5cf; font-size:1.15em; }
    #galeria .ficha em { position:absolute; right:-.3em; top:-.35em; z-index:1; font:normal 1.6em/1 system-ui; filter:drop-shadow(0 1px 2px #0007); }
    #galeria .sel { outline:5px solid #137a85 !important; outline-offset:2px; }
    #galeria .peli { grid-column:1/-1; flex-direction:row; align-items:stretch; font-size:1.25em; background:#ffe28a; } #galeria .peli .foto { flex:none; width:min(46%,72vh); border-radius:.45em 0 0 .45em; }
    #galeria .peli .foto .logo,#estreno .foto .logo { position:absolute; inset:6%; width:88%; height:88%; object-fit:contain; } #galeria .peli .nom { font-size:1.15em; } #galeria .peli .nom small { display:block; font-size:.72em; margin-top:.35em; }
    #galeria .aviso { position:absolute; left:50%; bottom:calc(2vh + env(safe-area-inset-bottom)); transform:translateX(-50%); z-index:2; max-width:88vw; margin:0; padding:.5em 1.1em; border-radius:2em; background:#153447; color:#fff5cf; border:2px solid #ffdf94; font-weight:800; opacity:0; transition:opacity .25s; pointer-events:none; } #galeria .aviso.ver { opacity:1; }
    #galeria .lamina { position:absolute; inset:0; z-index:3; background:#0b1626; } #galeria .lamina img { position:absolute; inset:0; width:100%; height:100%; object-fit:contain; }
    #galeria .lamina { overflow:hidden; } #galeria .lamina::before { content:""; position:absolute; inset:-40px; background:var(--mini) center/cover; filter:blur(20px) brightness(.93); }
    @media(max-aspect-ratio:1740/1000){ #galeria .lamina img { top:50%; bottom:auto; height:auto; aspect-ratio:16/9; transform:translateY(-50%); -webkit-mask-image:linear-gradient(transparent,#000 7%,#000 93%,transparent); mask-image:linear-gradient(transparent,#000 7%,#000 93%,transparent); } }
    @media(min-aspect-ratio:1820/1000){ #galeria .lamina img { left:50%; right:auto; width:auto; aspect-ratio:16/9; transform:translateX(-50%); -webkit-mask-image:linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent); mask-image:linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent); } }
    #galeria .lamina button { position:absolute; width:max(60px,16vh); height:max(60px,16vh); border-radius:50%; border:3px solid #ffdf94; background:#153447d9; color:#fff5cf; font-size:1.5em; padding:0; }
    #galeria .lamina [data-l="-1"] { left:max(1.5vw,env(safe-area-inset-left)); top:42vh; } #galeria .lamina [data-l="1"] { right:max(1.5vw,env(safe-area-inset-right)); top:42vh; } #galeria .lamina [data-l="0"] { right:max(1.5vw,env(safe-area-inset-right)); top:max(3vh,env(safe-area-inset-top)); background:#a6412c; }
    #estreno { display:grid; place-items:center; background:#152236c4; overflow:hidden; font-size:clamp(17px,5vh,30px); }
    #estreno .marco { position:relative; text-align:center; padding:2.6vh 4vw; border-radius:1.2em; background:linear-gradient(#fff6d9,#ffe9b8); border:6px solid #d79849; box-shadow:0 6px 0 #482935,0 10px 30px #0008; }
    #estreno h2 { margin:0 0 1.6vh; font:bold 1.35em Georgia,serif; } #estreno .foto { position:relative; display:block; height:38vh; aspect-ratio:16/9; margin:auto; border-radius:.6em; overflow:hidden; } #estreno .foto img:first-child { width:100%; height:100%; object-fit:cover; }
    #estreno .marco button { margin:2vh .4em 0; min-height:max(54px,13vh); padding:0 1.1em; border-radius:3em; font-weight:800; font-size:1em; border:3px solid #ffdf94; background:linear-gradient(#e8703a,#b8431d); color:#fff; box-shadow:0 4px 0 #432c29; } #estreno .marco button+button { background:linear-gradient(#245a69,#153447); font-size:.85em; }
    #estreno button.sel { outline:none; filter:brightness(1.12) drop-shadow(0 0 3px #fff3b0) drop-shadow(0 0 9px #ffc72e); }
    #estreno i { position:absolute; top:-6vh; width:1.6vh; height:2.4vh; border-radius:2px; }
    @media(prefers-reduced-motion:no-preference){ #estreno i { animation:papelito linear infinite; } #estreno .marco { animation:hudFunde .3s ease-out; } @keyframes papelito { to { transform:translateY(112vh) rotate(720deg); } } }
  </style>`);
  document.body.insertAdjacentHTML("beforeend", `<div id="galeria" role="dialog" aria-label="Videos e imágenes" hidden>
    <header><button type="button" data-k="videos">🎬 Videos <small></small></button><button type="button" data-k="imagenes">🖼️ Imágenes <small></small></button><button type="button" id="cerrar-galeria" data-k="cerrar" aria-label="Cerrar">✕</button></header>
    <div class="fichas"></div><p class="aviso" role="status"></p>
    <div class="lamina" hidden><img alt=""><button type="button" data-l="-1" aria-label="Anterior">◀</button><button type="button" data-l="1" aria-label="Siguiente">▶</button><button type="button" data-l="0" aria-label="Cerrar la imagen">✕</button></div></div>`);
  const pan = document.getElementById("galeria"), fichas = pan.querySelector(".fichas"), aviso = pan.querySelector(".aviso"), lamina = pan.querySelector(".lamina"), grande = lamina.querySelector("img"), boton = document.getElementById("ver-galeria");
  const PORTADA = `<img src="menu/cierre.webp" alt=""><img class="logo" src="menu/logo.webp" alt="">`;
  let abierta = false, cerrada = -1e9, pestana = "videos", sel = "", mirando = null, relojAviso = 0, estreno = null;

  const insignia = () => { if (boton) boton.querySelector("b").hidden = ![...LISTAS.videos, ...LISTAS.imagenes].some(nuevo); };
  function pintar() {
    const donde = fichas.scrollTop;
    for (const k of ["videos", "imagenes"]) { const b = pan.querySelector(`header [data-k=${k}]`); b.classList.toggle("puesta", k === pestana); b.querySelector("small").textContent = cuenta(k); }
    fichas.innerHTML = LISTAS[pestana].map((f) => {
      const si = f.si(), peli = f === PELICULA;
      return `<button type="button" class="ficha${peli ? " peli" : ""}${si ? f.tipo === "v" ? " play" : "" : " no"}" data-k="${clave(f)}"><span class="foto">${peli ? PORTADA : `<img src="galeria/mini/${f.mini}.webp" width="320" height="180" alt="">`}</span><span class="nom"><span>${si || peli ? f.nombre : f.pista}${peli ? `<small>${si ? "¡Toda la aventura!" : f.pista}</small>` : ""}</span></span>${nuevo(f) ? "<em>⭐</em>" : ""}</button>`;
    }).join("");
    fichas.scrollTop = donde; marcar(sel, false); insignia();
  }
  const enfocable = (k) => [...pan.querySelectorAll("[data-k]")].find((b) => b.dataset.k === k);
  function marcar(k, verlo = true) {
    pan.querySelectorAll(".sel").forEach((b) => b.classList.remove("sel")); sel = k;
    const b = enfocable(k); if (!b) return; b.classList.add("sel");
    if (verlo && fichas.contains(b)) b.scrollIntoView({ block: "nearest" });
  }
  // flechas y control: va al botón más cercano para ese lado
  function mover(dx, dy) {
    if (mirando) { if (dx) pasar(dx); return; }
    const de = enfocable(sel); if (!de) return marcar(clave(LISTAS[pestana][0]));
    const a = de.getBoundingClientRect(); let mejor = null, menos = 1e9;
    for (const b of pan.querySelectorAll("[data-k]")) {
      if (b === de) continue; const r = b.getBoundingClientRect();
      const ax = r.x + r.width / 2 - a.x - a.width / 2, ay = r.y + r.height / 2 - a.y - a.height / 2, va = dx ? ax * dx : ay * dy;
      if (va < 8 || (dx && Math.abs(ay) > a.height * 0.6 + 8)) continue;
      const lado = dx ? Math.abs(ay) : Math.max(0, r.x - a.x - a.width / 2, a.x + a.width / 2 - r.x - r.width), puntos = va + lado * 2;
      if (puntos < menos) { menos = puntos; mejor = b; }
    }
    if (mejor) { marcar(mejor.dataset.k); tocarSon("ui_toque"); }
  }
  function avisar(t) { clearTimeout(relojAviso); aviso.textContent = t; aviso.classList.add("ver"); relojAviso = setTimeout(() => aviso.classList.remove("ver"), 3200); }

  async function tocar(k) {
    if (k === "cerrar") return cerrar();
    if (k === "videos" || k === "imagenes") { pestana = k; sel = k; fichas.scrollTop = 0; tocarSon("ui_toque"); pintar(); voz(k === "videos" ? "Videos" : "Imágenes", 1.1, 1); return; }
    const f = LISTAS[pestana].find((q) => clave(q) === k); if (!f) return;
    marcar(k, false);
    if (!f.si()) { sonido.mal(); avisar("🔒 " + f.pista); voz(f.pista, 1.2, 1); return; }
    if (f.tipo === "i") { mostrarLamina(f); return; }
    callar();
    if (await VIDEO.ver(f.id, { elegido: true }) === "falla") avisar("No se pudo cargar. Probá otra vez.");
    else yaVisto(f);
    if (abierta) pintar();
  }
  // --- una imagen en grande
  function mostrarLamina(f) { mirando = f; lamina.hidden = false; grande.src = `galeria/${f.id}.webp`; lamina.style.setProperty("--mini", `url(galeria/mini/${f.mini}.webp)`); grande.alt = f.nombre; yaVisto(f); tocarSon("ui_abrir"); voz(f.nombre, 1.1, 1); }
  function pasar(d) { const l = LISTAS.imagenes.filter((f) => f.si()), i = l.indexOf(mirando); mostrarLamina(l[(i + d + l.length) % l.length]); }
  function cerrarLamina() { sel = clave(mirando); mirando = null; lamina.hidden = true; grande.removeAttribute("src"); callar(); tocarSon("ui_cerrar"); pintar(); marcar(sel); }

  function abrir() {
    if (abierta || VIDEO.activo) return;
    abierta = true; pan.hidden = false; pestana = "videos"; sel = clave(LISTAS.videos[0]); MENU.despertar(); document.activeElement?.blur?.();
    tocarSon("ui_abrir"); voz("Videos e imágenes", 1.1, 1); fichas.scrollTop = 0; pintar();
  }
  function cerrar() {
    if (!abierta) return;
    if (mirando) cerrarLamina();
    abierta = false; cerrada = performance.now(); pan.hidden = true; fichas.innerHTML = ""; aviso.classList.remove("ver"); callar(); tocarSon("ui_cerrar"); // sin fichas no quedan imágenes en memoria
  }
  const volver = () => (mirando ? cerrarLamina() : cerrar());
  pan.addEventListener("click", (e) => {
    const l = e.target.closest("[data-l]"), b = e.target.closest("[data-k]");
    if (l) { +l.dataset.l ? pasar(+l.dataset.l) : cerrarLamina(); } else if (b) tocar(b.dataset.k);
  });

  // --- el premio del final: la película
  // termina cuando elige "Después" o cuando terminó de verla
  function mostrarEstreno() {
    if (estreno || (PRUEBA && !VIDEO.forzar) || VISITA || PASEO) return Promise.resolve();
    return new Promise((listo) => {
      const pausaAntes = pausa; pausa = true;
      const caja = document.createElement("div"); caja.id = "estreno"; caja.setAttribute("role", "dialog"); caja.setAttribute("aria-label", "La película completa");
      caja.innerHTML = Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37) % 100}%;background:${["#ffe14a", "#ff7fb0", "#4aa8ef", "#8fd66a", "#b06fd8"][i % 5]};animation-duration:${3 + i % 4}s;animation-delay:-${(i * 0.7) % 5}s"></i>`).join("") +
        `<div class="marco"><h2>🎉 ¡Ganaste la película! 🎉</h2><span class="foto">${PORTADA}</span><button type="button" class="sel" data-e="ver">▶ Ver la película</button><button type="button" data-e="no">Después</button></div>`;
      document.body.append(caja); sonido.fiesta(); voz("¡Ganaste la película completa!", 1.2, 1);
      const bs = [...caja.querySelectorAll("button")];
      const terminar = () => { caja.remove(); estreno = null; cerrada = performance.now(); pausa = pausaAntes; teclas.clear(); sinPulsos(); insignia(); listo(); };
      const elegir = async (b) => {
        if (b.dataset.e === "no") return terminar();
        if (await VIDEO.ver("pelicula", { elegido: true }) === "falla") { caja.querySelector("h2").textContent = "No se pudo cargar"; bs[0].textContent = "▶ Probar otra vez"; return; }
        yaVisto(PELICULA); terminar();
      };
      bs.forEach((b) => b.addEventListener("click", () => elegir(b)));
      estreno = { mover: () => bs.forEach((b) => b.classList.toggle("sel")), si: () => elegir(bs.find((b) => b.classList.contains("sel"))), no: () => elegir(bs[1]) };
    });
  }

  // --- teclado y control. Con un video en pantalla manda el reproductor
  addEventListener("keydown", (e) => {
    if ((!abierta && !estreno) || VIDEO.activo || e.ctrlKey || e.metaKey || e.altKey || /^F\d/.test(e.key)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const paso = { ArrowRight: [1, 0], KeyD: [1, 0], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowDown: [0, 1], KeyS: [0, 1], ArrowUp: [0, -1], KeyW: [0, -1] }[e.code];
    if (paso) { if (estreno) { if (paso[0] && !e.repeat) estreno.mover(); } else mover(...paso); return; }
    if (e.repeat) return;
    if (["Enter", "Space", "KeyJ"].includes(e.code)) { if (estreno) estreno.si(); else if (mirando) pasar(1); else tocar(sel); }
    else if (["Escape", "Backspace"].includes(e.code)) { if (estreno) estreno.no(); else volver(); }
    else if (e.code === "Tab" && abierta && !mirando) tocar(pestana === "videos" ? "imagenes" : "videos");
  }, true);
  let antes = null, palanca = "";
  setInterval(() => {
    if (!abierta && !estreno) { antes = null; return; }
    const gp = (navigator.getGamepads ? [...navigator.getGamepads()] : []).find((g) => g && g.connected); if (!gp) return;
    const b = gp.buttons.map((x) => x.pressed), [x = 0, y = 0] = gp.axes, hacia = Math.max(Math.abs(x), Math.abs(y)) < 0.6 ? "" : Math.abs(x) > Math.abs(y) ? x > 0 ? "15" : "14" : y > 0 ? "13" : "12";
    const primera = !antes, r = (i) => !primera && b[i] && !antes[i], va = (i) => r(i) || (!primera && hacia === String(i) && palanca !== hacia);
    const quieta = VIDEO.activo; const [der, izq, aba, arr, a, bb, lb, rb] = [va(15), va(14), va(13), va(12), r(0), r(1) || r(9), r(4), r(5)];
    antes = b; palanca = hacia; if (quieta) return;
    if (estreno) { if (der || izq) estreno.mover(); else if (a) estreno.si(); else if (bb) estreno.no(); return; }
    if (der) mover(1, 0); else if (izq) mover(-1, 0); else if (aba) mover(0, 1); else if (arr) mover(0, -1);
    else if (a) { if (mirando) pasar(1); else tocar(sel); } else if (bb) volver(); else if ((lb || rb) && !mirando) tocar(pestana === "videos" ? "imagenes" : "videos");
  }, 50);
  insignia();
  // "abierta" sigue un ratito después de cerrar: el mismo botón del control no tiene que llegar también al menú
  return { LISTAS, abrir, cerrar, tocar, mover, cuenta, nuevo, clave, insignia, estreno: mostrarEstreno, get abierta() { return abierta || !!estreno || performance.now() - cerrada < 250; }, get pestana() { return pestana; }, get sel() { return sel; } };
})();
window.__GALERIA = GALERIA;

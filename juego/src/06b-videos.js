// ---------- videos cortos: los de la historia y los que se eligen en el menú Videos e imágenes ----------
// VIDEO.ver(nombre) muestra videos/<nombre>.mp4 y SIEMPRE termina: "fin", "salto" o "falla".
// VIDEO.historia(nombre) es lo mismo para los momentos de la historia: una sola vez por partida.
// Si el archivo falta, tarda o el navegador no lo deja, el juego sigue con su escena de siempre.
// Se usa una sola etiqueta <video> para todos: el iPhone la habilita con el primer toque y queda habilitada.
const VIDEO = (() => {
  document.head.insertAdjacentHTML("beforeend", `<style>
    #video{position:fixed;inset:0;z-index:110;opacity:0;transition:opacity .35s;background:#0b1626;touch-action:manipulation;user-select:none;-webkit-user-select:none}
    #video[hidden]{display:none} #video.ver{opacity:1}
    #video video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none}
    #v-lados{position:absolute;inset:-30px;width:calc(100% + 60px);height:calc(100% + 60px);pointer-events:none;filter:blur(13px) brightness(.93);transition:opacity .9s 1.7s} #v-lados[hidden]{display:none} #v-lados.fuera{opacity:0}
    #video button{font:bold clamp(18px,5vh,28px) "Trebuchet MS",sans-serif;color:#fff5cf;background:linear-gradient(#245a69,#153447);border:3px solid #ffdf94;border-radius:3em;box-shadow:0 4px 0 #432c29,0 8px 18px #0008;cursor:pointer;touch-action:manipulation}
    #video button[hidden]{display:none}
    #v-saltar{position:absolute;bottom:max(4vh,env(safe-area-inset-bottom));right:max(3vw,env(safe-area-inset-right));min-width:136px;min-height:58px;padding:0 1em}
    #v-oir{position:absolute;left:50%;bottom:max(5vh,env(safe-area-inset-bottom));transform:translateX(-50%);min-height:58px;padding:0 1.2em;white-space:nowrap}
    #v-portada{position:absolute;inset:0;background:#5aa9e6 url(menu/fondo.jpg) center/cover;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4vh}
    #v-portada[hidden]{display:none} #v-portada img{height:52vh;max-width:90vw;object-fit:contain;filter:drop-shadow(0 6px 10px #3c280a59)}
    #v-portada button{min-height:68px;padding:0 1.6em;font-size:clamp(22px,7vh,40px)}
    @media(prefers-reduced-motion:no-preference){#v-portada button{animation:vLate 1s ease-in-out infinite alternate}@keyframes vLate{to{transform:scale(1.06)}}}
    #v-espera{position:absolute;inset:0;display:grid;place-items:center;color:#fff5cf;font:bold clamp(20px,6vh,34px) "Trebuchet MS",sans-serif;pointer-events:none} #v-espera[hidden]{display:none}
    #girar{z-index:120!important}
    #video button:focus-visible{outline:3px solid #fff;outline-offset:2px}
  </style>`);
  const caja = document.createElement("div"); caja.id = "video"; caja.hidden = true;
  caja.innerHTML = `<video playsinline webkit-playsinline disablepictureinpicture preload="auto"></video><canvas id="v-lados" hidden></canvas>
    <div id="v-espera" hidden>🎬 Cargando…</div>
    <div id="v-portada" hidden><img src="menu/logo.webp" alt="The Legend of Santino"><button type="button">▶ ¡Tocá para empezar!</button></div>
    <button type="button" id="v-oir" hidden>🔊 Tocá para escuchar</button><button type="button" id="v-saltar" hidden>Saltar ⏭</button>`;
  if (window.__apertura) { const w = window.__apertura; w.disablePictureInPicture = true; caja.querySelector("video").replaceWith(w); } // ya la empezó a bajar 00-cabeza.html
  document.body.append(caja);
  const v = caja.querySelector("video"), portada = caja.querySelector("#v-portada"), bSaltar = caja.querySelector("#v-saltar"), bOir = caja.querySelector("#v-oir"), espera = caja.querySelector("#v-espera");
  const ESPERA = 7000, TRABADO = 4500; // lo máximo que se espera a que arranque, o a que siga si se cortó
  const CON_MUSICA = new Set(["apertura", "fiesta", "navidad", "pelicula"]); // traen su música: la del juego se apaga
  const AL_ENCONTRAR = new Set(["garabato", "borron", "trompo", "nube"]);    // el menú los abre al encontrarse con cada uno, se vea o no el video
  const intentados = new Set(); // si uno falló no se vuelve a esperar hasta la próxima vez que se abra el juego
  let cerrar = null, cubierto = false, habilitado = false, empezar = null, puesto = "";
  if (window.__apertura) puesto = "apertura";
  const api = { forzar: false, carpeta: "videos/" };

  // con el primer toque se habilita la etiqueta: los videos de los jefes arrancan solos, sin un toque en ese momento
  const habilitar = () => { if (habilitado) return; habilitado = true; if (!cerrar && !puesto) try { v.load(); } catch (e) {} };
  for (const e of ["click", "touchend"]) addEventListener(e, habilitar, true);

  // Costados: donde el video no llega se dibuja el mismo video espejado, chiquito y borroso, y se funde con el borde.
  // Va encima del video, en un lienzo de unos 40 puntos de alto: casi no cuesta nada.
  const lados = caja.querySelector("#v-lados"), pincel = lados.getContext("2d", { alpha: false }), MARGEN = 30; let formaLados = "";
  function pintarLados() {
    const W = innerWidth, H = innerHeight, vw = v.videoWidth, vh = v.videoHeight; if (!vw || !vh) return;
    const e = Math.min(W / vw, H / vh), a = vw * e, h = vh * e, x = (W - a) / 2, y = (H - h) / 2, acostado = x >= y;
    lados.hidden = Math.max(x, y) < 3; if (lados.hidden) return;
    const k = 40 / Math.min(W, H), forma = [W, H, vw, vh].join();
    if (forma !== formaLados) {
      formaLados = forma; lados.width = Math.round((W + 60) * k); lados.height = Math.round((H + 60) * k);
      const b = MARGEN + (acostado ? x : y), largo = 60 + (acostado ? W : H), f = (acostado ? a : h) * 0.075;
      const m = `linear-gradient(${acostado ? 90 : 180}deg,#000 ${b}px,transparent ${b + f}px,transparent ${largo - b - f}px,#000 ${largo - b}px)`;
      lados.style.webkitMaskImage = m; lados.style.maskImage = m;
    }
    try {
      for (const i of [-1, 1, 0]) for (const j of [-1, 1, 0]) {
        const px = MARGEN + x + i * a, py = MARGEN + y + j * h, ex = i ? -1 : 1, ey = j ? -1 : 1;
        pincel.setTransform(k * ex, 0, 0, k * ey, k * (ex < 0 ? px + a : px), k * (ey < 0 ? py + h : py)); pincel.drawImage(v, 0, 0, a, h);
      }
    } catch (err) { lados.hidden = true; }
  }
  // La apertura termina siendo el fondo del menú: en los últimos segundos crece hasta llenar la pantalla, como él.
  function llenar() {
    if (v.style.transform || !(v.duration - v.currentTime < 2.9)) return;
    const r = (innerWidth / innerHeight) / (v.videoWidth / v.videoHeight);
    v.style.transition = "transform 2.5s ease-in-out"; v.style.transform = `scale(${Math.max(r, 1 / r).toFixed(4)})`; lados.classList.add("fuera"); bSaltar.hidden = true;
  }
  const cargar = (nombre) => { if (puesto === nombre) return; puesto = nombre; v.src = SINRED.video(api.carpeta + nombre + ".mp4"); };
  const soltar = () => { puesto = ""; v.pause(); v.removeAttribute("src"); try { v.load(); } catch (e) {} }; // libera la memoria
  function volumen(juego, musica = juego) { // con un video se apagan el ambiente y los efectos; la música queda bajita si el video no trae
    const m = mezcla(); if (!m) return;
    for (const g of [m.amb, m.sfx]) g.gain.setTargetAtTime(juego, audio.currentTime, 0.12);
    m.mus.gain.setTargetAtTime(musica, audio.currentTime, 0.12);
    if (juego && audio.state !== "running") audio.resume().catch(() => {});
  }
  const frenado = () => document.hidden || celularVertical.matches; // pestaña escondida o celu parado

  // tapado: algo para hacer cuando el video ya cubre la pantalla (o enseguida, si no se pudo ver)
  // elegido: lo pidió desde el menú. Se ve "Cargando…" enseguida y se espera más, porque no hay otra escena para seguir
  // tema: qué música del juego dejar de fondo si en ese lugar no suena ninguna
  api.ver = async (nombre, { tapado = null, elegido = false, tema = "", alMenu = false } = {}) => {
    const conMusica = CON_MUSICA.has(nombre), arranque = elegido || alMenu ? 20000 : ESPERA, /* la apertura baja junto con los modelos */ corte = elegido ? 15000 : TRABADO;
    let visto = false, temaAntes = null;
    const hacer = () => { const f = tapado; tapado = null; if (f) f(visto); };
    if (cerrar || PASEO || (PRUEBA && !api.forzar)) { hacer(); return "falla"; }
    let marca = performance.now(), ultimo = -1, reloj = 0, telon = 0, costados = 0;
    const quitar = [];
    const oir = (o, e, f) => { o.addEventListener(e, f); quitar.push(() => o.removeEventListener(e, f)); };
    const como = await new Promise((listo) => {
      cerrar = listo;
      const arrancar = () => {
        const p = v.play(); if (!p) return;
        p.catch((err) => {
          if (cerrar !== listo || frenado()) return;
          if (err.name === "NotAllowedError" && !v.muted) { v.muted = true; bOir.hidden = false; arrancar(); } // sin permiso para el sonido: se ve igual y se ofrece prenderlo
          else if (err.name !== "AbortError") listo("falla");
        });
      };
      oir(v, "error", () => listo("falla"));
      oir(v, "ended", () => listo("fin"));
      oir(v, "playing", () => {
        if (visto) return; visto = true; marca = performance.now();
        pintarLados(); costados = setInterval(() => { pintarLados(); if (alMenu) llenar(); }, 80);
        caja.classList.add("ver"); portada.hidden = true; volumen(0, conMusica ? 0 : 0.45); callar();
        if (tema) { temaAntes = escenaMusica; escenaMusica = tema; }
        telon = setTimeout(() => { cubierto = true; hacer(); }, 400);
      });
      if (elegido) { oir(v, "waiting", () => (espera.hidden = false)); for (const e of ["playing", "timeupdate"]) oir(v, e, () => (espera.hidden = true)); }
      const mirar = () => { marca = performance.now(); if (frenado()) v.pause(); else arrancar(); };
      oir(document, "visibilitychange", mirar); oir(celularVertical, "change", mirar);
      reloj = setInterval(() => { // nunca se queda esperando para siempre
        const ya = performance.now();
        if (frenado() || v.currentTime !== ultimo) { if (frenado() || visto) marca = ya; ultimo = v.currentTime; }
        if (ya - marca > (visto ? corte : arranque)) listo("falla");
      }, 300);
      cargar(nombre);
      v.muted = !(conMusica ? OP.musica : OP.sonidos);
      caja.hidden = false; bSaltar.hidden = false;
      if (elegido) { espera.hidden = false; caja.classList.add("ver"); }
      if (v.error) return listo("falla");
      if (!frenado()) arrancar();
    });
    clearInterval(reloj); clearInterval(costados); clearTimeout(telon); quitar.forEach((f) => f());
    hacer(); v.pause(); bSaltar.hidden = bOir.hidden = espera.hidden = true;
    cubierto = false; if (visto) { volumen(1); if (temaAntes !== null) escenaMusica = temaAntes; await esperar(80); } // el juego dibuja un cuadro antes de que se levante el telón
    caja.classList.remove("ver"); await esperar(visto || elegido ? 380 : 0);
    soltar(); caja.hidden = portada.hidden = lados.hidden = true; v.style.transition = v.style.transform = ""; lados.classList.remove("fuera"); bSaltar.hidden = false; cerrar = null; try { teclas.clear(); sinPulsos(); } catch {} // la apertura puede terminar antes de que existan los controles
    return como;
  };
  api.falta = (nombre) => !(PRUEBA && !api.forzar) && !PASEO && !VISITA && !P.videos?.includes(nombre) && !intentados.has(nombre);
  api.encontrar = (nombre) => { if (AL_ENCONTRAR.has(nombre) && !P.galeria?.includes(nombre)) { (P.galeria ||= []).push(nombre); guardar(); } };
  api.historia = async (nombre, op = {}) => {
    api.encontrar(nombre);
    if (!api.falta(nombre)) { op.tapado?.(false); return "falla"; }
    intentados.add(nombre);
    const como = await api.ver(nombre, op);
    if (como !== "falla") { (P.videos ||= []).push(nombre); guardar(); }
    return como;
  };
  const saltar = () => { if (cerrar && !bSaltar.hidden) cerrar("salto"); };
  bSaltar.addEventListener("click", saltar);
  bOir.addEventListener("click", () => { v.muted = false; bOir.hidden = true; });

  // la primera vez se pide un toque (sin eso el iPhone no da sonido) y se ve la apertura antes del menú
  const abrirApertura = async () => {
    const inicio = document.getElementById("inicio"); inicio?.classList.add("espera");
    const llegar = () => { if (!inicio?.classList.contains("espera")) return; inicio.classList.remove("espera"); inicio.classList.add("llega"); };
    const mirar = setInterval(() => { if (!caja.hidden && !caja.classList.contains("ver") && portada.hidden) llegar(); }, 40); // apenas se levanta el video
    const como = await api.ver("apertura", { alMenu: true }); clearInterval(mirar); llegar();
    if (como !== "falla") { OP.apertura = true; guardarOP(); }
    return como;
  };
  api.apertura = abrirApertura;
  api.portada = () => {
    if (OP.apertura || PRUEBA || PASEO || VISITA) return;
    const falta = () => { if (empezar) { empezar = null; soltar(); caja.classList.remove("ver"); caja.hidden = portada.hidden = true; } };
    v.addEventListener("error", falta, { once: true });
    cargar("apertura");
    caja.hidden = portada.hidden = false; caja.classList.add("ver");
    empezar = async () => { empezar = null; v.removeEventListener("error", falta); if (!audio) try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} despertarAudio(); portada.querySelector("button").textContent = "Cargando…"; await abrirApertura(); };
  };
  portada.addEventListener("click", () => empezar?.());

  // mientras hay video, las teclas no llegan al juego ni al menú. Se salta con Escape o Enter
  addEventListener("keydown", (e) => {
    if (caja.hidden || e.ctrlKey || e.metaKey || e.altKey || /^F\d/.test(e.key)) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return;
    if (empezar) { if (["Enter", "Space"].includes(e.code)) empezar(); }
    else if (["Enter", "Escape"].includes(e.code)) saltar();
  }, true);
  // con el control: cualquier botón arranca, B o Start saltan
  let antes = [];
  setInterval(() => {
    if (caja.hidden) return;
    const gp = (navigator.getGamepads ? [...navigator.getGamepads()] : []).find((g) => g && g.connected); if (!gp) return;
    const b = gp.buttons.map((x) => x.pressed), r = (i) => b[i] && !antes[i];
    if (empezar) { if (r(0) || r(9)) empezar(); } else if (r(1) || r(9)) saltar();
    antes = b;
  }, 60);
  Object.defineProperties(api, { activo: { get: () => !caja.hidden }, cubierto: { get: () => cubierto }, etiqueta: { value: v } });
  return api;
})();

// ====================================================================
//                              EL JUEGO
// ====================================================================
const celularVertical = matchMedia("(orientation: portrait) and (max-width: 700px)");
document.head.insertAdjacentHTML("beforeend", `<style>
  html, body { touch-action: none; overscroll-behavior: none; position: fixed; inset: 0; }
  body { touch-action: none; -webkit-user-select: none; -webkit-touch-callout: none; }
  #joy, .btn { pointer-events: auto; touch-action: none; }
  #joy i { margin: -25px 0 0 -25px; }
  .btn:active { transform: scale(.92); }
  #t1, #t2, #t3, #b-escudo { display: none; }
  #mapa .rio, #mapa .camino { display: none; }
  #objetivo { white-space: nowrap; }
  #mensaje { position: absolute; left: 50%; bottom: 16px; transform: translateX(-50%); max-width: 46%; background: rgba(255,255,255,.95); color: #3a2c1a; padding: 10px 20px; border-radius: 22px; font-weight: bold; font-size: 17px; text-align: center; box-shadow: 0 4px 0 rgba(0,0,0,.25); opacity: 0; transition: opacity .3s; }
  /* la misma madera del menú para los botones sueltos: el centro se estira y las puntas talladas no */
  #video button, #auto-cuento, #saltar, #volver-cuento, #estreno .marco button { color: #fff6dc !important; text-shadow: 0 .07em 0 #5a3414, 0 0 .12em #5a3414; background: none !important; border: 1px solid transparent !important; border-radius: 0 !important; border-image: url(menu/tabla1.webp) 78 104 fill / .95em 1.27em stretch !important; box-shadow: none !important; filter: drop-shadow(0 .12em .16em rgba(40,22,8,.5)); }
  #video button:active, #auto-cuento:active, #saltar:active, #estreno .marco button:active { filter: brightness(1.2); }
  #auto-cuento[aria-pressed=true] { color: #ffe27a !important; }
  /* menu principal */
  #inicio { --u: min(1vh, calc(100vw / 177.8)); position: fixed; inset: 0; z-index: 5; overflow: hidden; background: #8fd0f5 url(menu/cierre.webp) center / cover no-repeat; font-family: "Trebuchet MS", sans-serif; transition: opacity .6s; -webkit-user-select: none; user-select: none; }
  #m-escena { position: absolute; left: 50%; top: 50%; width: calc(var(--u) * 177.8); height: calc(var(--u) * 100); transform: translate(-50%, -50%); }
  #inicio.sale { opacity: 0; pointer-events: none; }
  #inicio .rayos { position: absolute; left: -10vw; top: -20vh; width: 60vw; height: calc(var(--u) * 90); background: conic-gradient(from 150deg at 20% 0%, transparent 0deg, rgba(255,255,230,.35) 8deg, transparent 16deg, rgba(255,255,230,.25) 26deg, transparent 34deg); filter: blur(6px); animation: rayos 6s ease-in-out infinite alternate; pointer-events: none; }
  @keyframes rayos { from { opacity: .5; } to { opacity: 1; } }
  #m-logo { position: absolute; left: 50%; top: calc(var(--u) * 1); height: calc(var(--u) * 52); transform: translateX(-50%); filter: drop-shadow(0 6px 10px rgba(60,40,10,.35)); animation: logo 4s ease-in-out infinite alternate; pointer-events: none; }
  @keyframes logo { from { transform: translateX(-50%) translateY(0); } to { transform: translateX(-50%) translateY(calc(var(--u) * -1.2)); } }
  .m-pantalla { position: absolute; left: 50%; top: calc(var(--u) * 46.5); transform: translateX(-50%); display: none; flex-direction: column; align-items: center; gap: calc(var(--u) * 1.1); }
  .m-pantalla.ver { display: flex; animation: entra .35s ease-out; }
  #m-opciones [data-accion=volver] { grid-column: 1 / -1; justify-self: center; }
  #m-opciones.ver { display: grid; grid-template-columns: repeat(3, auto); gap: calc(var(--u) * 1.6) calc(var(--u) * 2.4); top: calc(var(--u) * 54); }
  #m-opciones .tabla { width: calc(var(--u) * 41); height: calc(var(--u) * 12); }
  @keyframes entra { from { opacity: 0; transform: translateX(-50%) translateY(calc(var(--u) * 2)); } }
  .tabla { position: relative; width: calc(calc(var(--u) * 10.6) * 2.9); height: calc(var(--u) * 10.6); border: 0; padding: 0; background: url(menu/tabla1.webp) center / 100% 100% no-repeat; color: #fff6dc; font: bold calc(var(--u) * 4.6) "Trebuchet MS", sans-serif; line-height: 1; text-shadow: 0 calc(var(--u) * .3) 0 #5a3414, 0 0 calc(var(--u) * .4) #5a3414; cursor: pointer; transition: transform .15s, filter .15s; display: flex; flex-direction: column; align-items: center; justify-content: center; -webkit-tap-highlight-color: transparent; outline: none; }
  .tabla small { font-size: calc(var(--u) * 2.5); letter-spacing: calc(var(--u) * .1); opacity: .9; margin-top: calc(var(--u) * .4); }
  .tabla.sel { background-image: url(menu/tabla0.webp); background-size: 106% 100%; transform: scale(1.08); color: #fffbe8; animation: brillo 1.1s ease-in-out infinite alternate; z-index: 1; }
  @keyframes brillo { from { filter: drop-shadow(0 0 calc(var(--u) * .6) rgba(255,214,90,.7)); } to { filter: drop-shadow(0 0 calc(var(--u) * 2.2) rgba(255,226,110,1)); } }
  .tabla.sel::before { content: ""; position: absolute; left: calc(var(--u) * -8.5); top: 50%; width: calc(var(--u) * 9.5); height: calc(var(--u) * 9.5); margin-top: calc(var(--u) * -4.75); background: url(menu/espada.webp) center / contain no-repeat; transform: rotate(135deg); animation: apunta .6s ease-in-out infinite alternate; filter: drop-shadow(0 0 calc(var(--u) * .8) rgba(255,240,170,.9)); }
  @keyframes apunta { to { left: calc(var(--u) * -7); } }
  .tabla:disabled { filter: grayscale(.8) brightness(.85); opacity: .6; }
  .tabla.chica { width: calc(calc(var(--u) * 9) * 2.9); height: calc(var(--u) * 9); font-size: calc(var(--u) * 3.6); }
  #m-cartel { position: absolute; left: 50%; top: calc(var(--u) * 48); transform: translateX(-50%); width: calc(var(--u) * 86); box-sizing: border-box; border: solid transparent; border-width: calc(var(--u) * 3.6) calc(var(--u) * 4.2); border-image: url(menu/tabla1.webp) 80 90 fill / calc(var(--u) * 3.6) calc(var(--u) * 4.2) stretch; color: #fff6dc; text-shadow: 0 calc(var(--u) * .25) 0 #5a3414; font-weight: bold; font-size: calc(var(--u) * 3); text-align: center; padding: calc(var(--u) * 1.6) calc(var(--u) * 3); display: none; line-height: 1.35; }
  #volver-cuento{position:fixed;left:max(2vw,env(safe-area-inset-left));top:2vh;z-index:14;color:#ffefbf;font:700 15px system-ui;text-decoration:none;background:#10243ae0;padding:.5em 1em;border-radius:2em}
  body:not(.cine) #volver-cuento{top:auto;left:50%;transform:translateX(-50%);bottom:2vh}
  /* principal: jugar a la izquierda, lo demás a la derecha y Santino en el medio */
  #m-principal { left: 0; top: 0; width: 100%; height: 100%; transform: none; pointer-events: none; }
  #m-principal.ver { display: block; animation: none; }
  #m-principal .col { position: absolute; bottom: calc(var(--u) * 5); display: flex; flex-direction: column; align-items: center; gap: calc(var(--u) * 1); pointer-events: auto; }
  #m-principal .col.izq { left: calc(var(--u) * 9); width: calc(var(--u) * 58); gap: calc(var(--u) * 2.2); bottom: calc(var(--u) * 9); }
  #m-principal .col.der { right: calc(var(--u) * 9); width: calc(var(--u) * 46); }
  .tabla.grande { width: calc(var(--u) * 58); height: calc(var(--u) * 19); font-size: calc(var(--u) * 7.6); }
  .tabla.con { width: 100%; height: calc(var(--u) * 11); display: grid; grid-template-columns: calc(var(--u) * 8.2) 1fr; align-items: center; justify-items: start; column-gap: calc(var(--u) * 1.6); padding: 0 calc(var(--u) * 5); box-sizing: border-box; text-align: left; font-size: calc(var(--u) * 3.9); text-decoration: none; }
  .tabla.con img { width: calc(var(--u) * 7.4); height: calc(var(--u) * 7.4); object-fit: cover; border-radius: 50%; border: calc(var(--u) * .4) solid #ffdf94; box-sizing: border-box; background: #ffc961; }
  .tabla.con small { display: block; }
  .tabla b { position: absolute; right: calc(var(--u) * -.8); top: calc(var(--u) * -2); font-size: calc(var(--u) * 5); text-shadow: none; } .tabla b[hidden] { display: none; }
  #m-continuar:disabled { display: none; }
  /* cuando termina la apertura, su último cuadro ya es el fondo: el logo y las tablas entran encima */
  #inicio.espera #m-logo, #inicio.espera .col, #inicio.espera .globo, #inicio.espera .chispa, #inicio.espera .rayos, #inicio.espera #m-pie { opacity: 0; animation: none; }
  #inicio.llega #m-logo { animation: asoma .9s ease-out backwards, logo 4s ease-in-out infinite alternate; }
  #inicio.llega .col.izq { animation: deIzq .7s .35s ease-out backwards; } #inicio.llega .col.der { animation: deDer .7s .5s ease-out backwards; }
  #inicio.llega #m-pie { animation: asoma 1s .8s backwards; }
  @keyframes asoma { from { opacity: 0; } } @keyframes deIzq { from { opacity: 0; transform: translateX(calc(var(--u) * -14)); } } @keyframes deDer { from { opacity: 0; transform: translateX(calc(var(--u) * 14)); } }
  #m-pie { position: absolute; left: 50%; bottom: calc(var(--u) * .8); transform: translateX(-50%); color: #fff; font-weight: bold; font-size: max(calc(var(--u) * 2.4), 12px); text-shadow: 0 calc(var(--u) * .2) calc(var(--u) * .3) rgba(0,0,0,.6); text-align: center; white-space: nowrap; pointer-events: none; }
  #m-pie span { display: block; font-size: calc(var(--u) * 1.5); font-weight: normal; opacity: .9; }
  .globo { position: absolute; width: calc(var(--u) * 4); height: calc(var(--u) * 5); border-radius: 50% 50% 48% 48%; box-shadow: inset -calc(var(--u) * .6) -calc(var(--u) * .6) 0 rgba(0,0,0,.12), inset calc(var(--u) * .5) calc(var(--u) * .5) 0 rgba(255,255,255,.35); animation: globo 7s ease-in-out infinite alternate; pointer-events: none; }
  .globo::after { content: ""; position: absolute; left: 50%; top: 100%; width: 1px; height: calc(var(--u) * 6); background: rgba(255,255,255,.8); }
  @keyframes globo { from { transform: translateY(0) rotate(-4deg); } to { transform: translateY(calc(var(--u) * -4)) rotate(4deg); } }
  .chispa { position: absolute; color: #fff6b0; font-size: calc(var(--u) * 2.6); animation: brilla 1.6s ease-in-out infinite alternate; pointer-events: none; text-shadow: 0 0 calc(var(--u) * 1) #fff3a0; }
  #girar { position: fixed; inset: 0; display: none; place-items: center; background: #2f7fe6; color: #fff; font: bold 26px "Trebuchet MS", sans-serif; text-align: center; z-index: 9; }
  @media ${celularVertical.media} { #girar { display: grid; } }
  #dialogo { position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%); width: min(56%, 560px); background: rgba(255,255,255,.97); color: #3a2c1a; padding: 18px 24px 16px; border-radius: 22px; font-weight: bold; font-size: 18px; line-height: 1.3; box-shadow: 0 5px 0 rgba(0,0,0,.25); display: none; pointer-events: auto; z-index: 8; }
  #dialogo b { position: absolute; top: -15px; left: 20px; background: #ef5a4a; color: #fff; padding: 3px 14px; border-radius: 14px; font-size: 15px; border: 2px solid #fff; }
  #dialogo i { position: absolute; right: 16px; bottom: 5px; font-style: normal; color: #ef5a4a; animation: salta .7s infinite alternate; }
  @keyframes salta { to { transform: translateY(-5px); } }
  #fundido { position: fixed; inset: 0; background: #fff; opacity: 0; pointer-events: none; transition: opacity .9s; z-index: 4; }
  body.cine #vida, body.cine #objetivo, body.cine #mapa, body.cine #joy, body.cine #perras, body.cine .btn, body.cine #mensaje { visibility: hidden; }
  #mapa.oculto { visibility: hidden; }
  #b-ataque.apagado { filter: grayscale(1); opacity: .45; }
  #nuevo { display: block; margin-top: 16px; color: #fff; font-size: 15px; text-decoration: underline; }
  /* cine: franjas, rotulo y boton de saltar */
  .franja { position: fixed; left: 0; right: 0; height: 0; background: #14101c; transition: height .7s; z-index: 3; pointer-events: none; }
  #franjaA { top: 0; } #franjaB { bottom: 0; }
  body.cine .franja { height: 8vh; } body.cine #dialogo { bottom: calc(8vh + 4px); }
  #rotulo { position: fixed; left: 0; right: 0; top: 11vh; text-align: center; color: #fff; font: bold 22px "Trebuchet MS", sans-serif; text-shadow: 0 2px 0 rgba(0,0,0,.55), 0 0 10px rgba(0,0,0,.4); opacity: 0; transition: opacity .5s; z-index: 7; pointer-events: none; }
  #saltar { position: fixed; right: 16px; top: 2vh; color: #fff; font: bold 14px "Trebuchet MS", sans-serif; background: rgba(255,255,255,.2); border: 2px solid rgba(255,255,255,.7); border-radius: 16px; padding: 4px 12px; z-index: 9; display: none; pointer-events: auto; }
  body.cine #saltar { display: block; }
  /* neblina de imaginacion */
  #niebla { position: fixed; inset: 0; z-index: 6; pointer-events: none; opacity: 0; transition: opacity 1.2s; overflow: hidden; }
  #niebla.ver { opacity: 1; }
  #niebla canvas { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: opacity .8s, transform 5s ease-out; transform: scale(1); }
  #niebla.ver canvas { transform: scale(1.12); }
  #niebla.sindib canvas { opacity: 0; }
  #niebla .humo { position: absolute; inset: 0; opacity: 0; transition: opacity 1.6s; background: #fff8ff; }
  #niebla.conhumo .humo { opacity: 1; }
  #niebla .humo i { position: absolute; width: 90vmax; height: 90vmax; border-radius: 50%; filter: blur(30px); animation: flota 7s ease-in-out infinite alternate; }
  #niebla .humo i:nth-child(1) { left: -30vmax; top: -40vmax; background: radial-gradient(circle, #ffc4e4 0, rgba(255,196,228,0) 65%); }
  #niebla .humo i:nth-child(2) { right: -35vmax; top: -30vmax; background: radial-gradient(circle, #bfe6ff 0, rgba(191,230,255,0) 65%); animation-duration: 9s; }
  #niebla .humo i:nth-child(3) { left: -20vmax; bottom: -50vmax; background: radial-gradient(circle, #fff3a8 0, rgba(255,243,168,0) 65%); animation-duration: 6s; }
  #niebla .humo i:nth-child(4) { right: -25vmax; bottom: -45vmax; background: radial-gradient(circle, #d9c8ff 0, rgba(217,200,255,0) 65%); animation-duration: 8s; }
  #niebla .humo i:nth-child(5) { left: 20vmax; top: -20vmax; background: radial-gradient(circle, #c9ffd9 0, rgba(201,255,217,0) 60%); animation-duration: 10s; }
  #niebla .humo b { position: absolute; font-size: 30px; animation: brilla 1.4s ease-in-out infinite alternate; }
  @keyframes flota { from { transform: translate(-6vmax, 4vmax) scale(1); } to { transform: translate(10vmax, -6vmax) scale(1.25); } }
  @keyframes brilla { from { opacity: .15; transform: scale(.6) rotate(0); } to { opacity: 1; transform: scale(1.3) rotate(40deg); } }
  .mon { display: inline-block; flex: none; width: .95em; height: .95em; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff3a0, #ffc21a 60%, #e09a00); border: 2px solid #a86a00; vertical-align: -0.15em; box-sizing: border-box; }
  /* kiosco */
  #tienda { position: fixed; inset: 0; z-index: 8; display: none; place-items: center; background: rgba(20,30,60,.55); pointer-events: auto; font-family: "Trebuchet MS", sans-serif; }
  #tienda.abierta { display: grid; }
  #tienda .caja { background: #fff8e6; border: 5px solid #fff; border-radius: 26px; padding: 12px 18px 14px; box-shadow: 0 8px 0 rgba(0,0,0,.3); color: #3a2c1a; text-align: center; max-width: 94vw; }
  #tienda h2 { margin: 0 0 8px; font-size: 22px; display: flex; justify-content: space-between; gap: 30px; }
  #t-items { display: flex; gap: 8px; justify-content: center; }
  #t-items .it { width: 108px; padding: 8px 4px; border-radius: 18px; background: #fff; border: 4px solid #e6d3a8; font-weight: bold; font-size: 13px; line-height: 1.2; }
  #t-items .it.sel { border-color: #ef5a4a; transform: translateY(-4px); }
  #t-items .it.agotado { opacity: .45; }
  #t-items .it u { display: block; font-size: 38px; text-decoration: none; }
  #t-items .it small { display: block; font-weight: normal; font-size: 11px; min-height: 28px; }
  #t-items .it em { display: inline-block; margin-top: 4px; font-style: normal; background: #ffd23a; border-radius: 12px; padding: 2px 10px; font-size: 15px; }
  #t-msg { min-height: 22px; margin: 10px 0 8px; font-weight: bold; font-size: 16px; }
  #t-salir { font: bold 18px "Trebuchet MS", sans-serif; color: #fff; background: #4aa8ef; border: 3px solid #fff; border-radius: 22px; padding: 6px 30px; box-shadow: 0 4px 0 rgba(0,0,0,.25); }
</style>`);
document.body.insertAdjacentHTML("beforeend", `
  <div id="inicio">
    <div class="rayos"></div>
    <i class="globo" style="left:12vw;top:14vh;background:#c79bf0"></i><i class="globo" style="left:16vw;top:20vh;background:#f39a6b;animation-delay:-2s"></i>
    <i class="globo" style="left:9vw;top:30vh;background:#f5d36b;animation-delay:-4s"></i><i class="globo" style="right:13vw;top:12vh;background:#f39a6b;animation-delay:-1s"></i>
    <i class="globo" style="right:9vw;top:22vh;background:#9fd0f5;animation-delay:-3s"></i>
    <b class="chispa" style="left:31vw;top:5vh">✦</b><b class="chispa" style="left:66vw;top:8vh;animation-delay:.5s">✦</b><b class="chispa" style="left:72vw;top:30vh;animation-delay:1s">✦</b><b class="chispa" style="left:27vw;top:34vh;animation-delay:.8s">✦</b>
    <div id="m-escena">
    <img id="m-logo" src="menu/logo.webp" alt="The Legend of Santino">
    <div class="m-pantalla ver" id="m-principal">
      <div class="col izq">
        <button class="tabla grande" data-accion="continuar" data-voz="Continuar" id="m-continuar">CONTINUAR</button>
        <button class="tabla grande" data-accion="jugar" data-voz="Jugar" id="m-jugar">JUGAR</button>
      </div>
      <div class="col der">
        <button class="tabla con" id="ver-galeria" data-voz="Videos e imágenes"><img src="galeria/mini/colina.webp" alt=""><span>VIDEOS<small>E IMÁGENES</small></span><b hidden>⭐</b></button>
        <a class="tabla con" id="album-elenco" href="personajes.html?v=detalle6" data-voz="Personajes"><img src="hud/ret_santino.webp" alt=""><span>PERSONAJES</span></a>
        <a class="tabla con" id="ver-cuento" href="?cine" data-voz="Ver el cuento" aria-label="Ver cuento sin guardar la partida"><img src="hud/ret_chispa.webp" alt=""><span>VER CUENTO</span></a>
        <button class="tabla con" data-accion="opciones" data-voz="Opciones"><img src="hud/bt_opciones.webp" alt=""><span>OPCIONES</span></button>
      </div>
    </div>
    <div class="m-pantalla" id="m-opciones">
      <button class="tabla chica" data-op="musica"></button>
      <button class="tabla chica" data-op="voz"></button>
      <button class="tabla chica" data-op="sonidos"></button>
      <button class="tabla chica" data-dif="1"></button>
      <button class="tabla chica" data-cal="1"></button>
      <button class="tabla chica" data-accion="creditos" data-voz="Créditos">CRÉDITOS</button>
      <button class="tabla chica" data-accion="volver" data-voz="Volver">VOLVER</button>
    </div>
    <div class="m-pantalla" id="m-confirmar">
      <button class="tabla chica" data-accion="no" data-voz="No, seguir mi aventura">NO<small>SEGUIR MI AVENTURA</small></button>
      <button class="tabla chica" data-accion="si" data-voz="Sí, empezar de nuevo">SÍ<small>EMPEZAR DE NUEVO</small></button>
    </div>
    <div class="m-pantalla" id="m-creditos">
      <button class="tabla chica" data-accion="volver" data-voz="Volver">VOLVER</button>
    </div>
    <div id="m-cartel"></div>
    <div id="m-pie">Una aventura para Santino · 2026</div>
    </div>
  </div>
  <div id="girar">📱↪️<br>Girá el celular</div>
  <div id="fundido"></div>
  <div class="franja" id="franjaA"></div><div class="franja" id="franjaB"></div>
  <div id="rotulo"></div>
  <div id="saltar">Saltar ⏭</div>
  <div id="niebla"><div class="humo"><i></i><i></i><i></i><i></i><i></i></div></div>
  <div id="tienda"><div class="caja">
    <h2><span>🛒 Kiosco</span><span id="t-monedas"></span></h2>
    <div id="t-items"></div><p id="t-msg"></p><button id="t-salir"><img src="hud/bt_volver.webp" alt="">Salir</button>
  </div></div>`);
const hud = document.getElementById("hud");
hud.insertAdjacentHTML("beforeend", `<div id="mensaje"></div><div id="dialogo"><u class="ret"></u><b></b><span></span><i>▶</i></div>`);
hud.style.visibility = "hidden";
const fundido = document.getElementById("fundido");
const niebla = document.getElementById("niebla");
const elRotulo = document.getElementById("rotulo");
function rotulo(texto) { if (texto) elRotulo.textContent = texto; elRotulo.style.opacity = texto ? 1 : 0; }
{
  const h = niebla.querySelector(".humo");
  for (let i = 0; i < 14; i++) h.insertAdjacentHTML("beforeend", `<b style="left:${6 + (i * 37) % 88}%;top:${8 + (i * 53) % 80}%;animation-delay:${(i % 5) * 0.27}s">${["✨", "⭐", "🌈", "✏️"][i % 4]}</b>`);
}


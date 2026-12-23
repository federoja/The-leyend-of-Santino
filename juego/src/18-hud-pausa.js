// ---------- HUD con los dibujos de madera y oro ----------
document.head.insertAdjacentHTML("beforeend", `<style>
  :root { --k: 1; }
  .fichero{display:inline-flex;gap:.27em;align-items:center;vertical-align:middle;line-height:1;margin:-.27em auto}
  .fichero i.sello-vocal{display:grid;place-items:center;width:1.41em;height:1.41em;border:1.5px dashed #977452;border-radius:50%;font:bold 1.02em/1 Georgia,serif;color:#725240;background:#e8cf9c}
  .fichero.letras i.corte{margin-right:.45em}
  .fichero i.sello-vocal.lista{color:#fff;background:var(--color);border:1.5px solid #fff1ae;box-shadow:0 0 0 1px #81441f,0 .14em #693713;text-shadow:0 1px 2px #3d173c}
  #hud { font-family: "Trebuchet MS", sans-serif; }
  #hud.conversacion > :not(#dialogo) { visibility:hidden; pointer-events:none; }
  /* retrato, corazones, energia y monedas */
  #vida { top: calc(var(--k) * 10px); left: calc(var(--k) * 40px); padding-left: calc(var(--k) * 70px); min-height: calc(var(--k) * 66px); }
  #vida::before { content: ""; position: absolute; left: 0; top: 0; width: calc(var(--k) * 64px); height: calc(var(--k) * 64px); background: url(hud/ret_santino.webp) center / contain no-repeat; filter: drop-shadow(0 2px 2px rgba(0,0,0,.35)); }
  /* de a cuatro por fila: con cinco o más en una sola, el cartel del objetivo tapaba los últimos */
  #corazones { gap: 0 calc(var(--k) * 1px); flex-wrap: wrap; width: calc(var(--k) * 108px); }
  #corazones i { flex: none; width: calc(var(--k) * 26px); height: calc(var(--k) * 22px); background: url(hud/cor_lleno.webp) center / contain no-repeat; filter: drop-shadow(0 1px 1px rgba(0,0,0,.4)); }
  #corazones i.oro { background-image: url(hud/cor_oro.webp); }
  #corazones i.no { background-image: url(hud/cor_vacio.webp); opacity: .85; }
  #corazones i.medio { background-image: url(hud/cor_medio.webp); }
  #energia { position: relative; margin-top: calc(var(--k) * 3px); width: calc(var(--k) * 140px); height: calc(var(--k) * 24px); border: 0; border-radius: 0; box-shadow: none; overflow: visible; background: url(hud/barra_marco.webp) center / 100% 100% no-repeat; filter: drop-shadow(0 1px 1px rgba(0,0,0,.35)); }
  #energia i { position: absolute; left: 13%; top: 30%; height: 40%; max-width: 74%; border-radius: 99px; background: linear-gradient(#d8ff8a, #6cd23a 55%, #3e9e22); box-shadow: inset 0 1px 0 rgba(255,255,255,.6); }
  #energia i { width: calc(74% * var(--e, 1)) !important; }
  /* la energía va última y se esconde cuando está llena: así no deja un hueco ni ocupa lugar porque sí */
  #vida { display: flex; flex-direction: column; align-items: flex-start; }
  #energia { order: 3; transition: opacity .4s; }
  #energia.llena { opacity: 0; }
  #figuritas { margin-top: calc(var(--k) * 4px); gap: calc(var(--k) * 5px); background: none; border: solid transparent; border-width: calc(var(--k) * 6px) calc(var(--k) * 12px); border-image: url(hud/placa_madera.webp) 18 30 fill / calc(var(--k) * 6px) calc(var(--k) * 12px) stretch; border-radius: 0; padding: 0 calc(var(--k) * 4px); color: #fff6dc; text-shadow: 0 1px 0 #4a2a10; font-size: calc(var(--k) * 15px); }
  .mon { width: 1.15em; height: 1.15em; border: 0; border-radius: 0; background: url(hud/moneda.webp) center / contain no-repeat; vertical-align: -0.25em; }
  .estr { display: inline-block; width: 1.15em; height: 1.15em; background: url(hud/estrella.webp) center / contain no-repeat; vertical-align: -0.25em; }
  /* perras */
  #perras { left: calc(var(--k) * 40px); top: calc(var(--k) * 128px); gap: calc(var(--k) * 10px); }
  #perras div { width: calc(var(--k) * 50px); height: calc(var(--k) * 50px); border: 0; box-shadow: none; font-size: 0 !important; background: url(hud/ret_kira.webp) center / contain no-repeat; filter: drop-shadow(0 2px 2px rgba(0,0,0,.35)); }
  #perras div + div { background-image: url(hud/ret_lola.webp); }
  #perras div.cansada { background-image: url(hud/ret_kira_gris.webp); filter: drop-shadow(0 2px 2px rgba(0,0,0,.35)); opacity: 1; }
  #perras div + div.cansada { background-image: url(hud/ret_lola_gris.webp); }
  #perras div.apagado:not(.cansada) { filter: brightness(.6) saturate(.5) drop-shadow(0 2px 2px rgba(0,0,0,.35)); opacity: 1; }
  #perras div::after { bottom: calc(var(--k) * -13px); font-size: calc(var(--k) * 12px); }
  /* objetivo */
  #objetivo { top: calc(var(--k) * 8px); background: none; box-shadow: none; border-radius: 0; border: solid transparent; border-width: calc(var(--k) * 8px) calc(var(--k) * 36px); border-image: url(hud/cartel_objetivo.webp) 26 120 fill / calc(var(--k) * 8px) calc(var(--k) * 36px) stretch; padding: calc(var(--k) * 4px) calc(var(--k) * 6px); font-size: calc(var(--k) * 15px); color: #4a2a10; filter: drop-shadow(0 2px 2px rgba(0,0,0,.3)); }
  /* mapa */
  #mapa { top: calc(var(--k) * 16px); right: calc(var(--k) * 48px); width: calc(var(--k) * 100px); height: calc(var(--k) * 100px); border: 0; box-shadow: none; background: radial-gradient(circle at 50% 55%, #9fdc78, #5fae4a 75%, #4a8f3a); }
  #mapa-aro { position: absolute; top: calc(var(--k) * 2px); right: calc(var(--k) * 34px); width: calc(var(--k) * 128px); height: calc(var(--k) * 128px); background: url(hud/aro_mapa.webp) center / contain no-repeat; pointer-events: none; filter: drop-shadow(0 2px 2px rgba(0,0,0,.35)); }
  #mapa.oculto + #mapa-aro, body.cine #mapa-aro { visibility: hidden; }
  #mapa span.lu { width: calc(var(--k) * 15px); height: calc(var(--k) * 15px); background: center / contain no-repeat; filter: drop-shadow(0 1px 1px rgba(0,0,0,.5)); }
  #mapa span.lu.lejos { width: calc(var(--k) * 10px); height: calc(var(--k) * 10px); opacity: .8; }
  #mapa span.lu.nover { display: none; }
  #mapa .yo { width: calc(var(--k) * 13px); height: calc(var(--k) * 22px); border: 0; background: url(hud/flecha_mapa.webp) center / contain no-repeat; filter: drop-shadow(0 0 2px #000); z-index: 2; }
  #mapa .n { top: calc(var(--k) * 6px); font-size: calc(var(--k) * 11px); }
  /* palanca */
  #joy { left: calc(var(--k) * 46px); bottom: calc(var(--k) * 20px); width: calc(var(--k) * 118px); height: calc(var(--k) * 118px); border: 0; background: url(hud/palanca_base.webp) center / contain no-repeat; opacity: .92; }
  #joy i { width: calc(var(--k) * 54px); height: calc(var(--k) * 54px); margin: calc(var(--k) * -27px) 0 0 calc(var(--k) * -27px) !important; background: url(hud/palanca_perilla.webp) center / contain no-repeat; box-shadow: none; }
  /* botones */
  .btn { border: 0; box-shadow: none; background-color: transparent; background-position: center; background-size: contain; background-repeat: no-repeat; filter: drop-shadow(0 3px 2px rgba(0,0,0,.35)); }
  #b-ataque, #b-salto, #b-escudo, #b-correr, #perras div { background-position: center !important; background-size: contain !important; background-repeat: no-repeat !important; background-color: transparent !important; }
  #b-ataque { right: calc(var(--k) * 46px); bottom: calc(var(--k) * 38px); width: calc(var(--k) * 84px); height: calc(var(--k) * 84px); font-size: 0; background-image: url(hud/bt_espada.webp); background-color: transparent; }
  #b-ataque:active, #b-ataque.ten { background-image: url(hud/bt_espada_on.webp); }
  #b-ataque[data-m=hablar] { background-image: url(hud/bt_hablar.webp); }
  #b-ataque[data-m=puerta] { background-image: url(hud/bt_puerta.webp); }
  #b-ataque[data-m=salir] { background-image: url(hud/bt_salir.webp); }
  #b-ataque[data-m=jugar] { background-image: url(hud/bt_jugar.webp); }
  #b-ataque[data-m=mirar] { background-image: url(hud/bt_mirar.webp); }
  #b-ataque[data-m]:not([data-m=espada]) { animation: botonCambia .3s cubic-bezier(.3,1.6,.5,1); }
  @keyframes botonCambia { from { transform: scale(.6); } }
  #b-correr { right: calc(var(--k) * 60px); bottom: calc(var(--k) * 128px); width: calc(var(--k) * 56px); height: calc(var(--k) * 56px); font-size: 0; background-image: url(hud/bt_correr.webp); }
  #b-correr.on { background-image: url(hud/bt_correr_on.webp); filter: drop-shadow(0 0 calc(var(--k) * 7px) #ffe14a); }
  #b-ataque[data-m=kiosco] { background-image: url(hud/bt_kiosco.webp); }
  #b-salto { right: calc(var(--k) * 140px); bottom: calc(var(--k) * 16px); width: calc(var(--k) * 64px); height: calc(var(--k) * 64px); font-size: 0; background-image: url(hud/bt_salto.webp); background-color: transparent; }
  #b-salto:active { background-image: url(hud/bt_salto_on.webp); }
  #b-escudo { right: calc(var(--k) * 136px); bottom: calc(var(--k) * 92px); width: calc(var(--k) * 56px); height: calc(var(--k) * 56px); font-size: 0 !important; background-image: url(hud/bt_rodar.webp); background-color: transparent; }
  #b-escudo:active { background-image: url(hud/bt_rodar_on.webp); }
  /* avisos y dialogo */
  #mensaje { background: none; box-shadow: none; border-radius: 0; border: solid transparent; border-width: calc(var(--k) * 10px) calc(var(--k) * 12px) calc(var(--k) * 16px) calc(var(--k) * 16px); border-image: url(hud/burbuja.webp) 30 30 40 40 fill / calc(var(--k) * 10px) calc(var(--k) * 12px) calc(var(--k) * 16px) calc(var(--k) * 16px) stretch; padding: calc(var(--k) * 2px) calc(var(--k) * 10px); font-size: calc(var(--k) * 16px); color: #4a2a10; filter: drop-shadow(0 3px 3px rgba(0,0,0,.3)); bottom: calc(var(--k) * 18px); }
  #dialogo { background: none; box-shadow: none; border-radius: 0; border: solid transparent; border-width: calc(var(--k) * 18px); border-image: url(hud/dialogo.webp) 42 fill / calc(var(--k) * 18px) stretch; padding: calc(var(--k) * 10px) calc(var(--k) * 18px) calc(var(--k) * 6px); font-size: calc(var(--k) * 18px); color: #4a2a10; width: min(60%, calc(var(--k) * 600px)); filter: drop-shadow(0 4px 4px rgba(0,0,0,.3)); }
  #dialogo b { top: calc(var(--k) * -34px); left: calc(var(--k) * 6px); background: url(hud/etiqueta_nombre.webp) center / 100% 100% no-repeat; border: 0; border-radius: 0; color: #4a2a10; padding: calc(var(--k) * 5px) calc(var(--k) * 26px); font-size: calc(var(--k) * 15px); }
  #dialogo i { color: #b5651d; right: calc(var(--k) * 4px); bottom: calc(var(--k) * -6px); }
  /* kiosco */
  #tienda button { font: inherit; color: inherit; border: 0; padding: 0; background: none; cursor: pointer; pointer-events: auto; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
  body.enkiosco #hud { display: none !important; }
  #tienda [hidden] { display: none !important; }
  #t-salir { position: absolute; left: max(calc(var(--k) * 12px), env(safe-area-inset-left)); top: calc(var(--k) * 10px); width: calc(var(--k) * 58px); height: calc(var(--k) * 58px); background: url(hud/bt_volver.webp) center / contain no-repeat !important; }
  #t-est { position: absolute; left: 50%; top: calc(var(--k) * 8px); transform: translateX(-50%); display: flex; gap: calc(var(--k) * 9px); }
  #t-est button { width: calc(var(--k) * 62px); height: calc(var(--k) * 56px); border-radius: calc(var(--k) * 16px); background: #fff3d3; border: calc(var(--k) * 3px) solid #8d4e2a; box-shadow: 0 3px 0 #5a2f12; display: grid; place-items: center; }
  #t-est i { width: 88%; height: 88%; background: center / contain no-repeat; }
  #t-est .sel { background: #ffc93f; border-color: #fff6dc; outline: calc(var(--k) * 2px) solid #8d4e2a; transform: translateY(calc(var(--k) * 4px)) scale(1.1); }
  #t-monedas { position: absolute; right: max(calc(var(--k) * 14px), env(safe-area-inset-right)); top: calc(var(--k) * 14px); padding: calc(var(--k) * 5px) calc(var(--k) * 16px); border-radius: 99px; background: #5a2f12e8; border: calc(var(--k) * 2.5px) solid #ffc93f; color: #fff6dc; font-weight: bold; font-size: calc(var(--k) * 21px); }
  #t-ficha { position: absolute; left: 27%; right: max(calc(var(--k) * 14px), env(safe-area-inset-right)); bottom: max(calc(var(--k) * 10px), env(safe-area-inset-bottom)); min-height: calc(var(--k) * 84px); box-sizing: border-box; display: grid; grid-template-columns: auto 1fr auto auto; align-items: center; gap: calc(var(--k) * 10px); padding: calc(var(--k) * 8px) calc(var(--k) * 10px);
    background: linear-gradient(#fffae5, #ffedbf); border: calc(var(--k) * 4px) solid #8d4e2a; border-radius: calc(var(--k) * 24px); box-shadow: 0 4px 0 #482935, inset 0 0 0 2px #d79849; color: #522f25; }
  #t-nom { display: block; font-size: calc(var(--k) * 21px); line-height: 1.1; } #t-msg { margin: calc(var(--k) * 3px) 0 0; font-size: calc(var(--k) * 14.5px); line-height: 1.2; font-weight: 600; }
  #tienda #t-comprar.sacar:not(.no) { background: linear-gradient(#f3a35c, #d9793f); outline-color: #7a3a18; box-shadow: 0 5px 0 #7a3a18; text-shadow: 0 2px 0 #7a3a18; }
  #t-ficha > div { grid-column: 2; } #tienda #t-comprar { grid-column: 3; }
  #t-ant, #t-sig { width: calc(var(--k) * 44px); height: calc(var(--k) * 58px); border-radius: calc(var(--k) * 14px); background: #d9793f !important; box-shadow: 0 3px 0 #7a3a18; display: grid; place-items: center; }
  #t-ant::before, #t-sig::before { content: ""; width: 0; height: 0; border: calc(var(--k) * 12px) solid transparent; } #t-ant::before { border-right-color: #fff6dc; margin-left: calc(var(--k) * -12px); } #t-sig::before { border-left-color: #fff6dc; margin-right: calc(var(--k) * -12px); }
  #tienda #t-comprar { position: relative; overflow: hidden; min-width: calc(var(--k) * 128px); height: calc(var(--k) * 60px); padding: 0 calc(var(--k) * 15px); border-radius: calc(var(--k) * 18px); background: linear-gradient(#6fd266, #3f9d49); border: calc(var(--k) * 3px) solid #fff6dc; outline: calc(var(--k) * 2px) solid #2c6b34; box-shadow: 0 5px 0 #2c6b34; color: #fff; font-weight: bold; font-size: calc(var(--k) * 25px); text-shadow: 0 2px 0 #2c6b34; white-space: nowrap; }
  #tienda #t-comprar.no { background: linear-gradient(90deg, #d9a64a calc(var(--va) * 100%), #b9a68c 0); outline-color: #7a5b35; box-shadow: 0 5px 0 #7a5b35; text-shadow: 0 2px 0 #7a5b35; }
  #tienda #t-comprar.ya, #tienda #t-comprar.sacar.no { background: #a9b98c; } #tienda #t-comprar.poner { background: linear-gradient(#5fbdf2, #2f7fc4); outline-color: #1f5486; box-shadow: 0 5px 0 #1f5486; text-shadow: 0 2px 0 #1f5486; } #tienda #t-comprar.ya, #tienda #t-comprar.sacar { font-size: calc(var(--k) * 19px); }
  #tienda button:active { transform: translateY(2px) scale(.96); } #t-comprar.nones { animation: tNones .4s; } @keyframes tNones { 20%, 60% { transform: translateX(-7px); } 40%, 80% { transform: translateX(7px); } }
  #tienda .mon, #tienda .estr { width: 1.15em; height: 1.15em; vertical-align: -.22em; } #t-foto { position: absolute; left: 50%; top: 42%; width: 30vh; height: 30vh; transform: translate(-50%, -50%); background: center / contain no-repeat; pointer-events: none; }
  @media (max-aspect-ratio: 3/2) { #t-ficha { left: calc(var(--k) * 14px); } }
</style>`);
// todo el HUD crece o se achica con la pantalla (la medida base es el iPhone apaisado)
function escalaHud() { document.documentElement.style.setProperty("--k", Math.max(0.8, Math.min(1.9, innerHeight / 393, innerWidth / 852)).toFixed(3)); }
escalaHud(); addEventListener("resize", escalaHud);
document.getElementById("mapa").insertAdjacentHTML("afterend", `<div id="mapa-aro"></div>`);

// ---------- pausa, "mis objetos", premios y signos de "!" ----------
document.head.insertAdjacentHTML("beforeend", `<style>
  #dialogo .ret { display: none; position: absolute; left: calc(var(--k) * -62px); top: 50%; width: calc(var(--k) * 86px); height: calc(var(--k) * 86px); transform: translateY(-50%); background: center / contain no-repeat; filter: drop-shadow(0 3px 3px rgba(0,0,0,.35)); }
  #dialogo.con-ret { padding-left: calc(var(--k) * 34px); }
  #dialogo.con-ret .ret { display: block; }
  #dialogo.con-ret b { left: calc(var(--k) * 30px); }
  #objetivo > span:not(.fichero) { font-size: calc(1em * var(--largo, 1)); }
  #objetivo .obj-ic { display: inline-block; flex: none; width: calc(var(--k) * 24px); height: calc(var(--k) * 24px); margin: calc(var(--k) * -6px) 0; background: center / contain no-repeat; filter: drop-shadow(0 1px 1px rgba(0,0,0,.3)); }
  #b-pausa { right: calc(var(--k) * 172px); top: calc(var(--k) * 12px); width: calc(var(--k) * 44px); height: calc(var(--k) * 44px); background-image: url(hud/bt_pausa.webp); background-position: center; background-size: contain; background-repeat: no-repeat; }
  #pausa-pan { position: fixed; inset: 0; z-index: 8; display: none; place-items: center; background: rgba(20,30,60,.55); pointer-events: auto; font-family: "Trebuchet MS", sans-serif; color: #fff6dc; text-shadow: 0 1px 0 #3a1e08; }
  #pausa-pan.abierta { display: grid; }
  #p-x { position: absolute; right: calc(var(--k) * -32px); top: calc(var(--k) * -32px); width: calc(var(--k) * 44px); height: calc(var(--k) * 44px); border-radius: 50%; cursor: pointer; }
  #pausa-pan .caja { position: relative; max-width: 94vw; text-align: center; border: solid transparent; border-width: calc(var(--k) * 30px); border-image: url(hud/tienda_panel.webp) 64 fill / calc(var(--k) * 30px) stretch; padding: 0 calc(var(--k) * 8px); filter: drop-shadow(0 6px 6px rgba(0,0,0,.4)); }
  #pausa-pan h2 { margin: calc(var(--k) * -26px) 0 calc(var(--k) * 6px); font-size: calc(var(--k) * 20px); }
  #pausa-pan h2 span { display: inline-block; background: url(hud/placa_oro2.webp) center / 100% 100% no-repeat; color: #5a3414; text-shadow: 0 1px 0 #fff3b0; padding: calc(var(--k) * 4px) calc(var(--k) * 40px); }
  #p-cuenta { display: flex; justify-content: center; gap: calc(var(--k) * 18px); font-weight: bold; font-size: calc(var(--k) * 16px); margin-bottom: calc(var(--k) * 6px); }
  #p-cuenta i { display: inline-block; width: 1.3em; height: 1.3em; vertical-align: -0.3em; margin-right: .2em; background: center / contain no-repeat; }
  #p-objetos { display: grid; grid-template-columns: repeat(6, calc(var(--k) * 58px)); gap: calc(var(--k) * 6px); justify-content: center; }
  #p-objetos div { width: calc(var(--k) * 58px); height: calc(var(--k) * 58px); background: url(hud/marco_redondo.webp) center / contain no-repeat; display: grid; place-items: center; cursor: pointer; }
  #p-objetos div u { width: 66%; height: 66%; background: center / contain no-repeat; }
  #p-objetos div.no u { filter: brightness(0); opacity: .35; }
  #p-msg { min-height: calc(var(--k) * 20px); margin: calc(var(--k) * 6px) 0; font-weight: bold; font-size: calc(var(--k) * 16px); }
  #p-botones { display: flex; justify-content: center; gap: calc(var(--k) * 22px); }
  #p-botones div { display: flex; flex-direction: column; align-items: center; font-weight: bold; font-size: calc(var(--k) * 16px); cursor: pointer; }
  #p-botones u { width: calc(var(--k) * 54px); height: calc(var(--k) * 54px); background: center / contain no-repeat; filter: drop-shadow(0 3px 2px rgba(0,0,0,.35)); transition: transform .12s; }
  #p-botones div.sel u { transform: scale(1.15); filter: drop-shadow(0 0 8px rgba(255,214,90,1)); }
  #p-ops { display: none; justify-content: center; gap: calc(var(--k) * 8px); margin-top: calc(var(--k) * 8px); }
  #p-ops.ver { display: flex; }
  #p-album { display: none; grid-template-columns: repeat(6, calc(var(--k) * 46px)); gap: calc(var(--k) * 6px); justify-content: center; margin-top: calc(var(--k) * 6px); }
  #p-album.ver { display: grid; }
  #p-album div { height: calc(var(--k) * 52px); border-radius: calc(var(--k) * 6px); background: #ffd24a center / 86% auto no-repeat; border: calc(var(--k) * 3px) solid #fff3b0; box-shadow: 0 2px 0 #8a5a1a; cursor: pointer; }
  #p-album div.no { background: #5a4630; border-color: #7a6448; color: #c9b48a; font: 900 calc(var(--k) * 28px) "Trebuchet MS", sans-serif; display: flex; align-items: center; justify-content: center; }
  #p-objetos { grid-template-columns: repeat(8, calc(var(--k) * 50px)) !important; }
  #p-objetos div { height: calc(var(--k) * 50px); }
  #p-ops div { background: url(hud/placa_madera.webp) center / 100% 100% no-repeat; padding: calc(var(--k) * 7px) calc(var(--k) * 18px); font-weight: bold; font-size: calc(var(--k) * 15px); cursor: pointer; }
  #p-ops div.apag { filter: grayscale(.7) brightness(.8); }
  #p-ops div.sel { outline: calc(var(--k) * 3px) solid #ffd65a; outline-offset: calc(var(--k) * -1px); border-radius: calc(var(--k) * 12px); }
  #premio { position: fixed; left: 50%; top: 42%; z-index: 7; width: calc(var(--k) * 220px); height: calc(var(--k) * 220px); transform: translate(-50%, -50%) scale(0); transition: transform .45s cubic-bezier(.3,1.6,.5,1), opacity .5s; pointer-events: none; display: grid; place-items: center; }
  #premio.ver { transform: translate(-50%, -50%) scale(1); }
  #premio.chau { opacity: 0; }
  #premio::before { content: ""; position: absolute; inset: -15%; background: url(hud/premio_rayos.webp) center / contain no-repeat; animation: rayosPremio 6s linear infinite; }
  @keyframes rayosPremio { to { transform: rotate(360deg); } }
  #premio div { position: relative; display: flex; gap: calc(var(--k) * 6px); }
  #premio u { width: calc(var(--k) * 96px); height: calc(var(--k) * 96px); background: center / contain no-repeat; filter: drop-shadow(0 4px 4px rgba(0,0,0,.35)); }
  /* transiciones del HUD: entra y sale suave, y lo que cambia late */
  #vida, #objetivo, #mapa, #mapa-aro, #joy, #perras, #hud .btn { transition: opacity .35s ease, visibility 0s linear 0s; }
  body.cine #vida, body.cine #objetivo, body.cine #mapa, body.cine #mapa-aro, body.cine #joy, body.cine #perras, body.cine #hud .btn { opacity: 0; transition: opacity .35s ease, visibility 0s linear .35s; }
  @keyframes hudLate { 0% { scale: 1; } 35% { scale: 1.22; } 100% { scale: 1; } }
  @keyframes hudNuevo { 0% { scale: .7; opacity: 0; } 60% { scale: 1.06; opacity: 1; } 100% { scale: 1; } }
  @keyframes hudTiembla { 0%, 100% { translate: 0 0; } 20% { translate: -7px 0; } 40% { translate: 6px 0; } 60% { translate: -4px 0; } 80% { translate: 2px 0; } }
  @keyframes hudRojo { 0%, 100% { filter: none; } 30% { filter: drop-shadow(0 0 6px rgba(255,60,60,1)) brightness(1.3); } }
  @keyframes hudGana { 0% { scale: .2; } 60% { scale: 1.45; } 100% { scale: 1; } }
  @keyframes hudFunde { from { opacity: 0; } }
  @keyframes hudCaja { from { scale: .82; opacity: 0; } }
  @keyframes hudSube { from { scale: .88; translate: 0 calc(var(--k) * 24px); opacity: 0; } }
  #figuritas.late { animation: hudLate .38s ease-out; }
  #objetivo.nuevo { animation: hudNuevo .5s cubic-bezier(.3,1.4,.5,1); }
  #corazones.pierde { animation: hudTiembla .45s ease-out, hudRojo .6s ease-out; }
  #corazones i.gana { animation: hudGana .5s cubic-bezier(.3,1.6,.5,1); }
  #pausa-pan.abierta, #tienda.abierta { animation: hudFunde .2s ease-out; }
  #pausa-pan.abierta .caja, #tienda.abierta #t-ficha { animation: hudCaja .32s cubic-bezier(.3,1.45,.5,1); }
  #dialogo { animation: hudSube .3s cubic-bezier(.3,1.35,.5,1); }
</style>`);
// vuelve a disparar una animación de CSS aunque ya esté puesta
function latir(el, clase, ms = 650) { if (!el) return; el.classList.remove(clase); void el.offsetWidth; el.classList.add(clase); clearTimeout(el["_" + clase]); el["_" + clase] = setTimeout(() => el.classList.remove(clase), ms); }
document.getElementById("hud").insertAdjacentHTML("beforeend", `<div class="btn" id="b-pausa"></div>`);
document.body.insertAdjacentHTML("beforeend", `
  <div id="pausa-pan"><div class="caja"><div id="p-x"></div>
    <h2><span>Pausa</span></h2>
    <div id="p-cuenta"></div><div id="p-objetos"></div><p id="p-msg"></p>
    <div id="p-botones">
      <div data-a="seguir"><u style="background-image:url(hud/bt_volver.webp)"></u>Seguir</div>
      <div data-a="ruta"><u style="background-image:url(hud/ic_mapa.webp)"></u>Capítulos</div>
      <div data-a="album"><u style="background-image:url(hud/ret_santino.webp)"></u>Álbum</div>
      <div data-a="trajes"><u style="background-image:url(hud/tr_mago.webp)"></u>Trajes</div>
      <div data-a="foto"><u><svg viewBox="0 0 64 64" aria-hidden="true">
        <path fill="#753717" stroke="#632d14" stroke-width="4" d="M11 17H20L25 10H40L45 17H53Q60 17 60 25V48Q60 55 53 55H11Q4 55 4 48V25Q4 17 11 17Z"/>
        <rect x="5" y="17" width="54" height="35" rx="7" fill="#f8b543" stroke="#ffe497" stroke-width="2"/>
        <path fill="#b9552a" d="M5 27H59V43H5Z"/><circle cx="32" cy="35" r="16" fill="#64341c"/>
        <circle cx="32" cy="34" r="13" fill="#143553" stroke="#fff3bc" stroke-width="3"/>
        <circle cx="32" cy="34" r="8" fill="#248aac"/><circle cx="28" cy="30" r="4" fill="#fff"/>
        <rect x="47" y="20" width="9" height="5" rx="2" fill="#fffbd4"/></svg></u>Foto</div>
      <div data-a="opciones"><u style="background-image:url(hud/bt_opciones.webp)"></u>Opciones</div>
      <div data-a="menu"><u style="background-image:url(hud/bt_casa.webp)"></u>Menú</div>
    </div>
    <div id="p-ops"><div data-op="musica"></div><div data-op="voz"></div><div data-op="sonidos"></div><div data-dif="1"></div><div data-cal="1"></div></div><div id="p-album"></div>
  </div></div>
  <div id="premio"><div></div></div>`);
const PREMIOS = {
  espada: [["ob_espada", "ob_escudo"], "¡La espada y el escudo de papá!"], mochila: [["ob_mochila"], "¡El morral de mamá!"], mapa: [["ob_mapa"], "¡El mapa del abuelo!"],
  capa: [["ob_capa"], "¡La capa de la abuela!"], reloj: [["ob_reloj"], "¡El reloj del tío!"], lapiz: [["ob_lapiz"], "¡El lápiz mágico!"],
  regla: [["ob_regla"], "¡La regla!"], llaveValle: [["ob_regla", "ob_llave"], "¡La regla y la llave del Valle!"],
  llavePueblo: [["llave"], "¡La llave azul de la torre!"], llaveLaguna: [["llave"], "¡La llave rosa de la torre!"], campana: [["ob_campana"], "¡La campana!"], kermes: [["sig_medalla"], "¡Una medalla!"],
};
function mostrarPremio(clave) {
  const pr = PREMIOS[clave]; if (!pr) return;
  tocarSon(clave.startsWith("jefe") ? "jingle_jefe" : "jingle_premio");
  const el = document.getElementById("premio");
  el.querySelector("div").innerHTML = pr[0].map((f) => `<u style="background-image:url(hud/${f}.webp)"></u>`).join("");
  el.classList.remove("chau"); el.classList.add("ver");
  clearTimeout(mostrarPremio.t1); clearTimeout(mostrarPremio.t2);
  mostrarPremio.t1 = setTimeout(() => el.classList.add("chau"), 2600);
  mostrarPremio.t2 = setTimeout(() => el.classList.remove("ver", "chau"), 3200);
}
const PAUSA = (() => {
  const pan = document.getElementById("pausa-pan"), elObj = document.getElementById("p-objetos"), elMsg = document.getElementById("p-msg"), elOps = document.getElementById("p-ops");
  const COSAS = [["espada", "ob_espada", "La espada de papá"], ["espada", "ob_escudo", "El escudo de papá"], ["mochila", "ob_mochila", "El morral de mamá"],
    ["mapa", "ob_mapa", "El mapa del abuelo"], ["capa", "ob_capa", "La capa de la abuela"], ["reloj", "ob_reloj", "El reloj del tío"],
    ["lapiz", "ob_lapiz", "El lápiz mágico"], ["regla", "ob_regla", "La regla"], ["campana", "ob_campana", "La campana"],
    ["iman", "it_iman", "El imán"], ["zapas", "it_zapas", "Las zapatillas rápidas"], ["crayon", "it_crayon", "La espada de crayón"],
    ["botas", "it_botas", "Las botas saltarinas"], ["brujula", "it_brujula", "La brújula de figuritas"], ["hueso", "it_hueso", "El hueso de Kira y Lola"],
    ["llaveGrande", "ob_llave", "La llave grande"]];
  const NOM = { musica: "Música", voz: "Voces", sonidos: "Sonidos" };
  const botones = [...document.querySelectorAll("#p-botones div")];
  const est = { abierta: false, sel: 0, antes: [], op: -1 }; // op: el ajuste elegido con teclas o control; -1 es la fila de botones
  const msg = (t) => { elMsg.textContent = t; voz(t, 1.1, 1); };
  function pintar() {
    document.getElementById("p-cuenta").innerHTML =
      `<span><i style="background-image:url(hud/cor_lleno.webp)"></i>${J.vidas} de ${J.maxVidas}</span><span><i style="background-image:url(hud/moneda.webp)"></i>${P.monedas}</span><span><i style="background-image:url(hud/estrella.webp)"></i>${J.estrellas || 0}</span><span><i style="background-image:url(hud/sig_medalla.webp)"></i>${(P.kermes || []).length} de 11</span><span><i style="background-image:url(hud/ret_santino.webp)"></i>${(P.figus || []).length} de 12</span><span><i style="background-image:url(hud/it_monedas.webp)"></i>${(P.tesoros || []).length} de 6</span>`;
    elObj.innerHTML = COSAS.map(([k, f], i) => `<div class="${P[k] ? "" : "no"}" data-i="${i}"><u style="background-image:url(hud/${f}.webp)"></u></div>`).join("");
    for (const d of elOps.children) { if (d.dataset.dif) { d.textContent = `Juego: ${DIFS[dificultad()][1]}`; continue; } if (d.dataset.cal) { d.textContent = `Imagen: ${NOMBRE_CALIDAD[OP.calidad]}`; continue; } const k = d.dataset.op; d.textContent = `${NOM[k]}: ${OP[k] ? "sí" : "no"}`; d.classList.toggle("apag", !OP[k]); }
    const elAlb = document.getElementById("p-album");
    if (typeof MAS !== "undefined") elAlb.innerHTML = MAS.FIGUS.map(([k], i) => (P.figus || []).includes(k) ? `<div data-f="${i}" style="background-image:url(hud/ret_${k}.webp)"></div>` : `<div class="no" data-f="${i}">?</div>`).join("");
    if (!elOps.classList.contains("ver")) est.op = -1;
    botones.forEach((b, i) => b.classList.toggle("sel", i === est.sel)); [...elOps.children].forEach((d, i) => d.classList.toggle("sel", i === est.op));
  }
  function abrir() {
    soltarControles(); recordarLugar(true);
    tocarSon("ui_abrir");
    est.abierta = true; est.sel = 0; est.op = -1; elOps.classList.remove("ver"); document.getElementById("p-album").classList.remove("ver"); elObj.style.display = ""; pintar(); pan.classList.add("abierta");
    const n = COSAS.filter(([k]) => P[k]).length;
    msg(n ? `Pausa. Ya juntaste ${n} ${n === 1 ? "cosa" : "cosas"}. Tocá una para ver qué es.` : "Pausa. Todavía no juntaste ningún objeto.");
  }
  function cerrar() { if (est.abierta) tocarSon("ui_cerrar"); est.abierta = false; pan.classList.remove("abierta"); callar(); if (typeof sinPulsos === "function") sinPulsos(); for (const k in pulso) pulso[k] = false; }
  function ajustar(op) {
    if (op.dataset.cal) { const orden = ["auto", 0, 1, 2]; elegirCalidad(orden[(orden.indexOf(OP.calidad) + 1) % 4]); pintar(); msg(`Imagen: ${NOMBRE_CALIDAD[OP.calidad]}`); return; }
    if (op.dataset.dif) { OP.dif = (dificultad() + 1) % 3; OP.difElegida = true; guardarOP(); pintar(); msg(`Juego: ${DIFS[dificultad()][1]}`); return; }
    const k = op.dataset.op; OP[k] = !OP[k]; guardarOP(); pintar(); msg(`${NOM[k]}: ${OP[k] ? "sí" : "no"}`);
  }
  // con teclas o control: al abrir Opciones se pasa a la fila de ajustes; arriba o B vuelven a los botones
  function mover(d) { if (est.op >= 0) est.op = (est.op + d + elOps.children.length) % elOps.children.length; else est.sel = (est.sel + d + botones.length) % botones.length; pintar(); }
  function fila(abajo) { if (elOps.classList.contains("ver")) { est.op = abajo ? Math.max(0, est.op) : -1; pintar(); } }
  function aceptar() { if (est.op >= 0) { ajustar(elOps.children[est.op]); return; } const a = botones[est.sel].dataset.a; hacer(a); if (a === "opciones") fila(true); }
  function hacer(a) {
    if (a === "seguir") cerrar();
    else if (a === "ruta") RUTA.abrir();
    else if (a === "trajes") TRAJES.abrir();
    else if (a === "foto") FOTO.abrir();
    else if (a === "album") { const ver = document.getElementById("p-album").classList.toggle("ver"); elObj.style.display = ver ? "none" : ""; elOps.classList.remove("ver"); const n = (P.figus || []).length; msg(document.getElementById("p-album").classList.contains("ver") ? (n ? `Tu álbum: tenés ${n} de 12 figuritas.` : "Tu álbum está vacío. ¡Buscá figuritas por el mundo!") : ""); }
    else if (a === "opciones") { document.getElementById("p-album").classList.remove("ver"); elObj.style.display = ""; elOps.classList.toggle("ver"); msg(elOps.classList.contains("ver") ? "Tocá para prender o apagar." : ""); }
    else if (a === "menu") { if(VISITA)location.assign("./");else if(guardar())location.reload(); }
  }
  alTocar(document.getElementById("b-pausa"), () => (pulso.pausa = true));
  pan.addEventListener("pointerdown", (e) => {
    if (e.target.id === "p-x") { cerrar(); return; }
    const o = e.target.closest("#p-objetos div"), b = e.target.closest("#p-botones div"), op = e.target.closest("#p-ops div"), fg = e.target.closest("#p-album div");
    if (fg) { const f = MAS.FIGUS[+fg.dataset.f]; msg((P.figus || []).includes(f[0]) ? `La figurita de ${f[1]}.` : "Esta figurita todavía no la encontraste."); return; }
    est.op = -1; // con el dedo o el mouse no hace falta marcar cuál está elegido
    if (op) { ajustar(op); return; }
    if (o) { const c = COSAS[+o.dataset.i]; msg(P[c[0]] ? c[2] : "Esto todavía no lo encontraste."); }
    else if (b) { est.sel = botones.indexOf(b); pintar(); hacer(b.dataset.a); }
  });
  addEventListener("keydown", (e) => {
    if (!est.abierta) return;
    if (e.code === "ArrowRight" || e.code === "KeyD") mover(1);
    else if (e.code === "ArrowLeft" || e.code === "KeyA") mover(-1);
    else if (e.code === "ArrowDown" || e.code === "KeyS") fila(true);
    else if (e.code === "ArrowUp" || e.code === "KeyW") fila(false);
    else if (e.code === "Enter" || e.code === "Space" || e.code === "KeyJ") {
      // La misma tecla no debe pulsar el primer botón del diálogo que se acaba de abrir.
      e.preventDefault();
      if (!e.repeat) aceptar();
    }
  });
  function tick() {
    // Si el aviso de orientación tapa la partida, soltar los dedos y esperar a Seguir.
    if (celularVertical.matches && !PRUEBA && jugando && !tienda.abierta && !dlg.abierto && !cine.activa && !pausa) {
      if (!est.abierta) abrir();
      return;
    }
    // el Start del control abre y cierra la pausa (se lee aca, aparte del resto de los botones)
    const gp = (navigator.getGamepads ? [...navigator.getGamepads()] : []).find((g) => g && g.connected);
    const b = gp ? gp.buttons.map((x) => x.pressed) : [], antes = est.antes, r = (i) => b[i] && !antes[i]; // los de antes se apartan primero: r se usa más abajo
    est.antes = b;
    if (gp && (est.abierta || FOTO.abierta || RUTA.abierta || TRAJES.abierta)) mando.antes = b; // el botón que cierra una pantalla no tiene que hacer saltar ni rodar a Santino
    if (FOTO.abierta) { FOTO.mando(r); return; }
    if (RUTA.abierta) { RUTA.mandoRuta(r); return; }
    if (TRAJES.abierta) { TRAJES.mando(r); return; }
    if (r(9)) pulso.pausa = true;
    if (pulso.pausa) {
      pulso.pausa = false;
      if (est.abierta) cerrar();
      else if (jugando && !tienda.abierta && !dlg.abierto && !cine.activa && !pausa) abrir();
    }
    if (!est.abierta || !gp) return;
    // con el control: B cierra, la cruz elige, A aprieta
    if (r(1)) { if (est.op >= 0) hacer("opciones"), pintar(); else cerrar(); }
    else if (r(15)) mover(1);
    else if (r(14)) mover(-1);
    else if (r(13)) fila(true);
    else if (r(12)) fila(false);
    else if (r(0)) aceptar();
  }
  return { tick, abrir, cerrar, get abierta() { return est.abierta; } };
})();
// signo de "!" arriba de quien tiene algo para decirle a Santino
const texAviso = new THREE.TextureLoader().load("hud/sig_aviso.webp"); texAviso.colorSpace = THREE.SRGBColorSpace;
const kioscoMarca = new THREE.Object3D(); kioscoMarca.position.set(LUG.kiosco[0], hT(LUG.kiosco[0], LUG.kiosco[1]), LUG.kiosco[1]); scene.add(kioscoMarca);
const AVISOS = [
  () => P.espada && !P.figuMision ? [kioscoMarca, 3.3] : null,
  () => NPC.papa && (!P.papaHablo || (LISTO.papa() && !P.espada)) ? [NPC.papa.p, NPC.papa.altura + 0.95] : null,
  () => acto2.martina && P.vioEstrella && martinaTiene() ? [acto2.martina, 1.75] : null,
  () => acto3.alena && P.lapiz && (!P.alenaHablo || (!P.regla && P.nums.length >= 10)) ? [acto3.alena, 1.75] : null,
  () => acto4.tobias && P.portonValle && !P.tobiasHablo ? [acto4.tobias, 2.3] : null,
].map((f) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texAviso, transparent: true })); s.scale.set(0.62, 0.58, 1); s.visible = false; s.renderOrder = 5; scene.add(s); return { f, s }; });
const _pa = new THREE.Vector3();
function tickAvisos(t) {
  for (const a of AVISOS) {
    let q = null; try { q = jugando && !enCueva && !cine.activa ? a.f() : null; } catch (e) {}
    const ver = !!q && q[0].visible !== false;
    a.s.visible = ver; if (!ver) continue;
    q[0].getWorldPosition(_pa);
    a.s.position.set(_pa.x, _pa.y + q[1] + Math.sin(t * 3) * 0.08, _pa.z);
  }
}


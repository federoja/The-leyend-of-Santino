// Cada punto representa un obstáculo ya superado. Nunca se reanuda en medio de una animación.
function pasoGuardado() {
  const n = P.pasoCueva;
  return !P.tut && Number.isInteger(n) && n >= 0 && n <= 5 ? n : 0;
}
function colocarEnCueva() {
  const paso = pasoGuardado();
  const z = [3, -2.8, -7.4, -13, -20, -25.5][paso];
  Object.assign(J, { x: CUE.x, z: CUE.z + z, rumbo: Math.PI, alto: 0, vy: 0 });
  Object.assign(PK, { x: J.x + 0.65, z: J.z + 0.82 });
  Object.assign(PL, { x: J.x - 0.65, z: J.z + 0.88 });
  const libre = paso >= 4 || (paso === 3 && P.piedraCueva === true);
  Object.assign(cueva, {
    paso, cajaZ: CZ.muro1 - (paso >= 3 ? 3.2 : 0), cajaLista: paso >= 3,
    kiraEmpujo: libre, hundido: libre, pesadoZ: CZ.muro2, pesadoY: 0,
    rejaAbierta: paso >= 5, tope: 0, saliendo: false, impulso: 0
  });
  cueva.caja.visible = !cueva.cajaLista;
  cueva.pesado.visible = !libre;
  cueva.reja.position.y = cueva.rejaAbierta ? -1.9 : 0;
  cueva.boton.position.y = cueva.rejaAbierta ? 0.01 : 0.08;
  actualizarGuia();
  if (paso === 0) document.body.classList.add("inicia-tutorial");
}
function actualizarGuia() {
  if (!enCueva) { delete hud.dataset.paso; return; }
  hud.dataset.paso = String(cueva.paso);
  if (cueva.paso > 0) document.body.classList.remove("inicia-tutorial");
  const puntos = document.getElementById("pasitos");
  if (puntos) {
    puntos.setAttribute("aria-label", "Paso " + (cueva.paso + 1) + " de 6");
    Array.from(puntos.children).forEach((el, i) => el.className = i < cueva.paso ? "listo" : i === cueva.paso ? "ahora" : "");
  }
}
function guardarPaso() {
  actualizarGuia();
  P.pasoCueva = cueva.paso;
  P.piedraCueva = !!cueva.hundido;
  guardar(true);
}
// Al empujar la caja hasta el final, se hunde igual que la piedra. El centro queda transitable.
function despejarCaja() {
  if (cueva.cajaLista) return;
  cueva.cajaLista = true;
  FX.anillo(CUE.x, CUE.y + 0.15, CUE.z + cueva.cajaZ, 0xffcf59, 1.5, 0.6);
  tw(0.55, k => { cueva.caja.scale.y = Math.max(0.001, 1 - suave(k)); })
    .then(() => { cueva.caja.visible = false; });
}

document.head.insertAdjacentHTML("beforeend", `<style>
body.inicia-tutorial #pasitos::before {content:"Tutorial";font-size:clamp(10px,1.45vw,15px)}
#guardando, #pasitos {
  position:fixed; color:#fff4ce; pointer-events:none; background:rgba(42,27,51,.83);
  border:1px solid #ffd386aa; border-radius:50px; font:700 clamp(11px,1.55vw,15px) system-ui;
  box-shadow:0 2px 6px #14093433; padding:5px 11px;
}
#guardando {
  z-index:105; opacity:0; transition:opacity .28s;
  right:max(14px,env(safe-area-inset-right)); top:max(15px,env(safe-area-inset-top));
}
#guardando.error { top:42%; left:50%; right:auto; transform:translateX(-50%); background:#772e2d; }
#hud[data-paso] #vida, #hud[data-paso] #b-escudo, #hud[data-paso] #b-correr, #hud[data-paso] #b-ataque,
#hud[data-paso="0"] #b-salto, #hud[data-paso="0"] #perras, #hud[data-paso="1"] #perras,
#hud[data-paso="2"] #perras, #hud[data-paso="3"] #perras div+div,
#hud[data-paso="4"] #perras div:first-child, #hud[data-paso="5"] #perras { display:none!important; }
#hud[data-paso] #perras { top:29%; left:max(5.5%, env(safe-area-inset-left)); }
#hud[data-paso] #perras div { width:calc(var(--k)*65px); height:calc(var(--k)*65px); }
#hud[data-paso] #b-salto { bottom:12%; right:10%; width:calc(var(--k)*78px); height:calc(var(--k)*78px); }
#hud[data-paso] #b-pausa { right:18%; }
#pasitos { display:none; top:max(16px,env(safe-area-inset-top)); left:max(4%,env(safe-area-inset-left)); }
body:not(.cine) #hud[data-paso] #pasitos { display:flex; gap:5px; align-items:center; }
#pasitos i { width:clamp(7px,1vw,12px); aspect-ratio:1; border:1px solid #f9d6a993; border-radius:100%; }
#pasitos .listo { background:#ffcc4f; }
#pasitos .ahora { transform:scale(1.2); background:#fff; box-shadow:0 0 6px #ffb049; }
@media(prefers-reduced-motion:reduce) {
  #hud .titila {animation:none;filter:drop-shadow(0 0 6px gold)}
  #mensaje::before, #objetivo.nuevo {animation:none!important}
}
</style>`);
hud.insertAdjacentHTML("beforeend", '<div id="pasitos" role="img">' + '<i></i>'.repeat(6) + '</div>');
for (const [id, nombre] of Object.entries({"joy":"Caminar","b-salto":"Saltar","b-ataque":"Interactuar","b-escudo":"Rodar","b-correr":"Correr"}))
  document.getElementById(id).setAttribute("aria-label", nombre);
elKira.setAttribute("aria-label","Llamar a Kira");
elLola.setAttribute("aria-label","Llamar a Lola");

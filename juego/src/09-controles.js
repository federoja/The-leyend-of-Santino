// ---------- controles ----------
const teclas = new Set();
const pulso = { salto: false, ataque: false, rodar: false, kira: false, lola: false, izq: false, der: false, atras: false };
const ten = { salto: false, ataque: false, mando: [false, false] };   // botones que se mantienen apretados
addEventListener("keydown", (e) => {
  if (e.repeat) return;
  teclas.add(e.code);
  if (e.code === "Space") { pulso.salto = true; e.preventDefault(); }
  if (e.code === "KeyJ" || e.code === "KeyF" || e.code === "Enter") pulso.ataque = true;
  if (e.code === "KeyC" || e.code === "ControlLeft") pulso.rodar = true;
  if (e.code === "KeyK") pulso.kira = true;
  if (e.code === "KeyL") pulso.lola = true;
  if (e.code === "ArrowLeft" || e.code === "KeyA") pulso.izq = true;
  if (e.code === "ArrowRight" || e.code === "KeyD") pulso.der = true;
  if (e.code === "Escape") pulso.atras = true;
  if (e.code === "Escape" || e.code === "KeyP") pulso.pausa = true;
});
addEventListener("keyup", (e) => teclas.delete(e.code));
addEventListener("blur", () => teclas.clear());

// palanca tactil
const joy = document.getElementById("joy"), perilla = joy.querySelector("i");
const palanca = { x: 0, y: 0, id: null };
function moverPalanca(e) {
  const r = joy.getBoundingClientRect(), R0 = r.width / 2;
  let dx = (e.clientX - (r.left + R0)) / R0, dy = (e.clientY - (r.top + R0)) / R0;
  const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
  palanca.x = dx; palanca.y = dy;
  perilla.style.transform = `translate(${dx * R0 * 0.6}px, ${dy * R0 * 0.6}px)`;
}
joy.addEventListener("pointerdown", (e) => { palanca.id = e.pointerId; joy.setPointerCapture(e.pointerId); moverPalanca(e); });
joy.addEventListener("pointermove", (e) => { if (e.pointerId === palanca.id) moverPalanca(e); });
const soltar = (e) => { if (e.pointerId !== palanca.id) return; palanca.id = null; palanca.x = palanca.y = 0; perilla.style.transform = ""; };
joy.addEventListener("pointerup", soltar); joy.addEventListener("pointercancel", soltar);
// botones
const alTocar = (el, fn) => el.addEventListener("pointerdown", (e) => { e.preventDefault(); fn(e); });
const elAtaque = document.getElementById("b-ataque");
alTocar(document.getElementById("b-salto"), () => (pulso.salto = true));
alTocar(elAtaque, () => (pulso.ataque = true));
alTocar(document.getElementById("b-escudo"), () => (pulso.rodar = true));
for (const [el, k] of [[document.getElementById("b-salto"), "salto"], [elAtaque, "ataque"]]) {
  el.addEventListener("pointerdown", (e) => { ten[k] = true; try { el.setPointerCapture(e.pointerId); } catch (x) {} });
  for (const ev of ["pointerup", "pointercancel"]) el.addEventListener(ev, () => (ten[k] = false));
}
const [elKira, elLola] = document.querySelectorAll("#perras .btn");
elKira.textContent = "🐕"; elLola.textContent = "🐶";
alTocar(elKira, () => (pulso.kira = true));
alTocar(elLola, () => (pulso.lola = true));
// arrastrar la pantalla gira la camara
const lienzo = renderer.domElement;
lienzo.style.touchAction = "none";
const arrastre = { id: null, x: 0, y: 0 };
lienzo.addEventListener("pointerdown", (e) => { arrastre.id = e.pointerId; arrastre.x = e.clientX; arrastre.y = e.clientY; lienzo.setPointerCapture(e.pointerId); });
lienzo.addEventListener("pointermove", (e) => {
  if (e.pointerId !== arrastre.id) return;
  cam.yaw -= (e.clientX - arrastre.x) * 0.006; cam.pitch += (e.clientY - arrastre.y) * 0.004;
  arrastre.x = e.clientX; arrastre.y = e.clientY; cam.libre = 2.5;
});
const finArrastre = (e) => { if (e.pointerId === arrastre.id) arrastre.id = null; };
lienzo.addEventListener("pointerup", finArrastre); lienzo.addEventListener("pointercancel", finArrastre);
addEventListener("contextmenu", (e) => e.preventDefault());
// el iPhone no debe hacer zoom con dos dedos (palanca + boton) ni con doble toque
for (const ev of ["gesturestart", "gesturechange", "gestureend", "dblclick"]) document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
document.addEventListener("touchstart", (e) => { if (!e.target.closest("#inicio")) e.preventDefault(); }, { passive: false });
document.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });

const mando = { antes: [], ejeX: 0 };
function leerEntrada(dt) {
  let mx = 0, mz = 0, correr = false;
  if (teclas.has("KeyA") || teclas.has("ArrowLeft")) mx -= 1;
  if (teclas.has("KeyD") || teclas.has("ArrowRight")) mx += 1;
  if (teclas.has("KeyW") || teclas.has("ArrowUp")) mz += 1;
  if (teclas.has("KeyS") || teclas.has("ArrowDown")) mz -= 1;
  if (teclas.has("ShiftLeft") || teclas.has("ShiftRight")) correr = true;
  if (teclas.has("KeyQ")) { cam.yaw += 1.8 * dt; cam.libre = 2.5; }
  if (teclas.has("KeyE")) { cam.yaw -= 1.8 * dt; cam.libre = 2.5; }
  if (palanca.id !== null) { mx = palanca.x; mz = -palanca.y; if (Math.hypot(mx, mz) > 0.88) correr = true; }
  const gp = (navigator.getGamepads ? [...navigator.getGamepads()] : []).find((g) => g && g.connected);
  if (gp) {
    const zona = (v) => (Math.abs(v) < 0.18 ? 0 : v);
    const ax = zona(gp.axes[0] || 0), ay = zona(gp.axes[1] || 0);
    if (ax || ay) { mx = ax; mz = -ay; if (Math.hypot(ax, ay) > 0.88) correr = true; }
    const cx = zona(gp.axes[2] || 0), cy = zona(gp.axes[3] || 0);
    if (cx || cy) { cam.yaw -= cx * 2.4 * dt; cam.pitch += cy * 1.4 * dt; cam.libre = 2.5; }
    const b = gp.buttons.map((x) => x.pressed), a = mando.antes;
    if (b[0] && !a[0]) pulso.salto = true;
    if (b[2] && !a[2]) pulso.ataque = true;
    if (b[1] && !a[1]) { pulso.atras = true; pulso.rodar = true; }
    ten.mando = [!!b[0], !!b[2]];
    if (b[4] && !a[4]) pulso.kira = true;
    if (b[5] && !a[5]) pulso.lola = true;
    if (b[7] || b[6]) correr = true;
    const ladoX = ax > 0.6 ? 1 : ax < -0.6 ? -1 : 0;
    if ((b[14] && !a[14]) || (ladoX === -1 && mando.ejeX !== -1)) pulso.izq = true;
    if ((b[15] && !a[15]) || (ladoX === 1 && mando.ejeX !== 1)) pulso.der = true;
    mando.ejeX = ladoX;
    mando.antes = b;
  }
  const m = Math.hypot(mx, mz);
  if (m > 1) { mx /= m; mz /= m; }
  if (!gp) ten.mando = [false, false];
  return { mx, mz, correr, mag: Math.min(1, m), tenSalto: ten.salto || ten.mando[0] || teclas.has("Space"), tenAtaque: ten.ataque || ten.mando[1] || teclas.has("KeyJ") || teclas.has("KeyF") };
}
const sinPulsos = () => { for (const k in pulso) pulso[k] = false; };


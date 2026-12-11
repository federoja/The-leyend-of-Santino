// Prueba automática de "La aventura de Santino".
// Se abre con ?prueba en la dirección (por ejemplo http://127.0.0.1:8137/juego/?prueba).
// Usa una partida y opciones aparte ("santino-prueba"), así que nunca toca la partida de Santino.
// Recorre el juego solo, como un robot, y muestra una tabla con lo que anduvo y lo que no.

const FASE = "santino-prueba-fase";
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const errores = [];
addEventListener("error", (e) => errores.push(String(e.message)));
addEventListener("unhandledrejection", (e) => errores.push("promesa: " + String((e.reason && e.reason.message) || e.reason)));

// primera vez: se arma una partida de prueba (Santino con los cinco objetos) y se vuelve a cargar
if (!sessionStorage.getItem(FASE)) {
  localStorage.setItem("santino-prueba", JSON.stringify({
    intro: true, tut: true, papaHablo: true, espada: true, mochila: true, mapa: true, capa: true, reloj: true,
    zonas: ["bosque", "valle", "montes", "pueblo", "laguna", "torre"],
  }));
  localStorage.setItem("santino-prueba-opciones", JSON.stringify({ musica: false, voz: false, sonidos: false, dif: 1, calidad: "auto" }));
  sessionStorage.setItem(FASE, "1");
  sessionStorage.setItem("santino-directo", "1");
  location.reload();
} else {
  sessionStorage.removeItem(FASE);
  correr();
}

// ---------- tablero en pantalla ----------
function tablero() {
  const el = document.createElement("div");
  el.id = "prueba";
  el.style.cssText = "position:fixed;left:8px;top:8px;z-index:99;max-height:94vh;overflow:auto;background:rgba(20,24,40,.88);color:#fff;font:12px/1.35 system-ui,sans-serif;padding:8px 12px;border-radius:10px;min-width:280px;pointer-events:auto";
  el.innerHTML = "<b style='font-size:14px'>Prueba automática</b><div id='prueba-l'></div><div id='prueba-fin' style='margin-top:6px;font-weight:bold'></div>";
  document.body.appendChild(el);
  return el.querySelector("#prueba-l");
}

async function correr() {
  const t0 = performance.now();
  while (!window.__juego && performance.now() - t0 < 30000) await esperar(200);
  const g = window.__juego;
  const lista = tablero();
  const resultados = [];
  window.__prueba = { fin: false, resultados, errores };
  if (!g) { lista.textContent = "El juego no arrancó."; window.__prueba.fin = true; return; }
  // la partida de Santino no se tiene que tocar: se compara al final
  const deSantino = localStorage.getItem("santino-aventura-v3");
  await esperar(4000);

  const paso = async (nombre, fn) => {
    const fila = document.createElement("div"); fila.textContent = "⏳ " + nombre; lista.appendChild(fila);
    const e0 = errores.length, t = performance.now();
    let ok = false, detalle = "";
    try { const r = await Promise.race([fn(), esperar(40000).then(() => { throw new Error("tardó demasiado"); })]); ok = r === true || (Array.isArray(r) && r[0] === true); detalle = Array.isArray(r) ? r[1] : ""; }
    catch (e) { detalle = String(e.message || e); }
    if (errores.length > e0) { ok = false; detalle = (detalle ? detalle + " · " : "") + "error: " + errores[e0]; }
    const s = ((performance.now() - t) / 1000).toFixed(1);
    fila.textContent = `${ok ? "✅" : "❌"} ${nombre}${detalle ? " — " + detalle : ""} (${s} s)`;
    fila.style.color = ok ? "#b8f5b0" : "#ffb0a8";
    resultados.push({ nombre, ok, detalle });
  };
  const J = g.J, P = g.P;
  // espera a que no haya escena, diálogo ni pausa (si no, Santino no se mueve)
  const libre = async (max = 20000) => {
    const t = performance.now();
    while (performance.now() - t < max) { const e = g.estado(); if (e.jugando && !e.pausa && !e.dlg && !g.cine.activa && !g.PAUSA.abierta) return true; await esperar(200); }
    return false;
  };
  const ir = async (x, z, mirarX, mirarZ, ms = 1500) => {
    await libre();
    J.x = x; J.z = z; J.alto = 0; J.vy = 0; J.inmune = 999;
    J.rumbo = Math.atan2(mirarX - x, mirarZ - z); g.cam.yaw = J.rumbo + Math.PI; g.cam.libre = 0;
    await esperar(ms);
  };
  const pegar = async (ms = 700) => { g.pulso.ataque = true; await esperar(ms); };
  const tierra = (x, z) => { // un lugar seco y libre cerca de (x, z)
    for (let r = 0; r < 40; r += 2) for (let a = 0; a < 6.28; a += 0.5) {
      const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
      if (g.aguaEn && g.aguaEn(px, pz)) continue;
      if (g.colisiones.some((c) => Math.hypot(c.x - px, c.z - pz) < (c.r || 1) + 1.2)) continue;
      return [px, pz];
    }
    return [x, z];
  };

  await paso("El juego carga sin errores", async () => [errores.length === 0 && g.estado().jugando, errores[0] || ""]);
  await paso("Sale de la cueva", async () => { if (g.enCueva()) { await g.salirCueva(); await esperar(1500); } const ok = await libre(); return [!g.enCueva() && ok, ok ? "" : "quedó una escena abierta"]; });
  await paso("Camina hacia adelante", async () => {
    await ir(0, 5, 0, -20, 800); J.inmune = 0;
    const x0 = J.x, z0 = J.z; g.teclas.add("KeyW"); await esperar(1300); g.teclas.delete("KeyW"); await esperar(200);
    const d = Math.hypot(J.x - x0, J.z - z0); return [d > 2, `${d.toFixed(1)} m`];
  });
  await paso("Salta", async () => {
    await ir(0, 5, 0, -20, 600); let alto = 0; g.pulso.salto = true;
    for (let i = 0; i < 20; i++) { await esperar(40); alto = Math.max(alto, J.alto); }
    await esperar(600); return [alto > 0.6, `${alto.toFixed(2)} m`];
  });
  await paso("Kira y Lola lo siguen", async () => {
    await ir(0, 5, 0, -20, 500); g.teclas.add("KeyW"); await esperar(2500); g.teclas.delete("KeyW"); await esperar(2500);
    const dk = g.kira.position.distanceTo(g.santino.position), dl = g.lola.position.distanceTo(g.santino.position);
    return [dk < 8 && dl < 8, `Kira a ${dk.toFixed(1)} m, Lola a ${dl.toFixed(1)} m`];
  });
  await paso("Rompe una vasija con la espada", async () => {
    const v = g.MUNDO.vasijas.filter((v) => v.piso == null && !v.rota && !v.oro).sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))[0];
    await ir(v.x, v.z + 1.4, v.x, v.z, 1200); await pegar(900); return [v.rota, ""];
  });
  await paso("Corta el pasto alto", async () => {
    const m = g.MUNDO.parches[0].matas.find((m) => !m.cortada);
    await ir(m.x, m.z + 1.3, m.x, m.z, 1000); await pegar(800); return [m.cortada, ""];
  });
  await paso("Junta una moneda", async () => {
    await ir(0, 5, 0, -20, 600); const antes = P.monedas; g.tirar("moneda", J.x, J.z - 1.2, true);
    g.teclas.add("KeyW"); await esperar(700); g.teclas.delete("KeyW"); await esperar(1200);
    const late = document.getElementById("figuritas").classList.contains("late") || P.monedas > antes;
    return [P.monedas > antes && late, `${antes} → ${P.monedas}`];
  });
  await paso("Lo lastiman y los corazones tiemblan", async () => {
    J.inmune = 0; J.rueda = 0; const antes = J.vidas; g.herir(1, 0, 1); await esperar(100);
    const tiembla = document.getElementById("corazones").classList.contains("pierde");
    const ok = J.vidas < antes && tiembla; J.vidas = antes; await esperar(1800); return [ok, `${antes} → ${antes - 1}`];
  });
  await paso("La pausa abre y cierra", async () => {
    J.inmune = 999; g.PAUSA.abrir(); await esperar(500);
    const abierta = document.getElementById("pausa-pan").classList.contains("abierta");
    const texto = document.getElementById("p-cuenta").textContent;
    g.PAUSA.cerrar(); await esperar(300);
    return [abierta && !g.PAUSA.abierta && /de 6/.test(texto), ""];
  });
  await paso("Calidad de imagen Alta, Media y Baja", async () => {
    const r = [];
    for (const n of [0, 1, 2]) { g.elegirCalidad(n); await esperar(500); r.push(`${["Alta", "Media", "Baja"][n]} ×${g.renderer.getPixelRatio()}`); }
    g.elegirCalidad("auto"); await esperar(300);
    return [g.OP.calidad === "auto", r.join(", ")];
  });
  await paso("Sube al crayón y abre el cofre", async () => {
    const cr = g.MUNDO.lugares.crayon, E = cr.escalones;
    const salta = async (desde, hacia) => {
      J.x = desde[0]; J.z = desde[1]; J.alto = 0; J.vy = 0; J.rumbo = Math.atan2(hacia[0] - desde[0], hacia[1] - desde[1]); g.cam.yaw = J.rumbo + Math.PI; g.cam.libre = 0;
      await esperar(400); g.pulso.salto = true; g.teclas.add("KeyW"); await esperar(600); g.teclas.delete("KeyW"); await esperar(600);
    };
    const a = Math.atan2(E[0][1] - cr.z, E[0][0] - cr.x);
    await ir(cr.x + Math.cos(a) * 6, cr.z + Math.sin(a) * 6, E[0][0], E[0][1], 800);
    await salta([J.x, J.z], E[0]);
    for (let k = 0; k < E.length - 1; k++) await salta([E[k][0], E[k][1]], E[k + 1]);
    await salta([E[E.length - 1][0], E[E.length - 1][1]], [cr.x, cr.z]); await esperar(2500);
    const arriba = g.suelo(J.x, J.z) + J.alto - cr.top;
    return [(P.tesoros || []).includes("cima") && Math.abs(arriba) < 0.3, `altura ${arriba.toFixed(2)}`];
  });
  await paso("Torre: espada de fuego y antorchas", async () => {
    g.DUN.malos.forEach((b) => { b.muere = -1; b.g.visible = false; });
    g.DUN.entrar(0); await esperar(2500);
    const bs = g.MUNDO.braseros.filter((b) => b.piso === 0), frente = async (b) => { J.x = b.x; J.z = b.z + 1.5; J.alto = 0; J.rumbo = Math.PI; await esperar(500); await pegar(700); };
    await frente(bs.find((b) => b.prendido));
    const fuego = g.MUNDO.fuego > 0;
    for (const b of bs.filter((b) => !b.prendido)) await frente(b);
    await esperar(1500); const cf = g.MUNDO.cofres.find((c) => c.id === "antorchas"); J.x = cf.x; J.z = cf.z - 1.2; J.alto = 0; await esperar(2500);
    return [fuego && bs.every((b) => b.prendido) && (P.tesoros || []).includes("antorchas"), ""];
  });
  await paso("Torre: los tres cristales a tiempo", async () => {
    g.DUN.entrar(2); await esperar(2500);
    for (const c of g.MUNDO.cristales.filter((c) => c.tipo === "reto")) { J.x = c.x; J.z = c.z + 1.5; J.alto = 0; J.rumbo = Math.PI; await esperar(350); await pegar(500); }
    await esperar(1500); const cf = g.MUNDO.cofres.find((c) => c.id === "cristales"); J.x = cf.x; J.z = cf.z + 1.2; J.alto = 0; await esperar(2500);
    return [(P.tesoros || []).includes("cristales"), ""];
  });
  // recorrido: en cada lugar se mide cuántos cuadros por segundo y cuántos dibujos hace
  const medir = async () => {
    const r = g.renderer, r0 = r.render; let cuadros = 0, dibujos = 0;
    r.render = function (s, c) { const a = r.info.render.calls; r0.call(this, s, c); if (s.isScene) { cuadros++; dibujos += r.info.render.calls - a; } };
    r.info.autoReset = false; r.info.reset(); const t = performance.now(); await esperar(2000);
    r.render = r0; r.info.autoReset = true;
    return [Math.round(cuadros / ((performance.now() - t) / 1000)), Math.round(dibujos / Math.max(1, cuadros))];
  };
  if (g.DUN.dentro) { await g.DUN.salir(); await esperar(1500); }
  for (const z of g.ZONAS.concat([{ nombre: "Pradera", c: [0, -20] }])) {
    await paso(`Recorrido: ${z.nombre}`, async () => {
      const [x, zz] = tierra(z.c[0], z.c[1]); await ir(x, zz, z.c[0], z.c[1] - 30, 2500);
      const [fps, dib] = await medir(); return [true, `${fps} cuadros/s, ${dib} dibujos`];
    });
  }
  await paso("La partida de Santino quedó igual", async () => [localStorage.getItem("santino-aventura-v3") === deSantino && !!localStorage.getItem("santino-prueba"), ""]);
  await paso("Sin errores en toda la prueba", async () => [errores.length === 0, errores.slice(0, 2).join(" | ")]);

  const bien = resultados.filter((r) => r.ok).length;
  document.getElementById("prueba-fin").textContent = `${bien} de ${resultados.length} bien · ${((performance.now() - t0) / 1000).toFixed(0)} s`;
  window.__prueba.fin = true;
}

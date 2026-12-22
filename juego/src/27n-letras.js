// ---------- después del final: las letras de PRIMER GRADO ----------
// Se juntan en orden por todo el mundo y se arman frente a la escuela del Pueblo. Al completarlas llega el guardapolvo.
const LETRAS = (() => {
  const PALABRA = "PRIMERGRADO", COL = ["#e8553f", "#f08a3c", "#d9a514", "#58b85c", "#4a9fe0", "#b06fd8"];
  // un lugar conocido por letra, en un recorrido que arranca en la Torre y termina en la escuela
  const LUGARES = [[4, -279], [-146, -229], [-124, -186], [-31, -70], [62, -128], [146, -180], [215, -55], [8, -46], [3, 0], [-196, -45], [-215.5, -28]];
  const total = PALABRA.length, van = () => Math.min(total, P.letras), activa = () => !!P.final && van() < total;
  let cubo = null, luz = null, cual = -1, sitio = null;
  function preparar() {
    const i = activa() ? van() : -1; if (i === cual) return;
    if (cubo) { scene.remove(cubo); cubo.material.map.dispose(); cubo.material.dispose(); cubo.geometry.dispose(); cubo = null; }
    if (luz) { scene.remove(luz); luz = null; }
    cual = i; if (i < 0) return;
    const [x, z] = fueraDeCol(...LUGARES[i], 1.1); sitio = [x, z];
    cubo = cuboCon(PALABRA[i], COL[i % 6], 1.15); cubo.position.set(x, suelo(x, z) + 1.5, z); luz = faro(x, z, 0.5, 16);
  }
  // el cartel que se va armando en la escuela
  const armadas = [], EN = [-227.4, -20.6];
  function armar() {
    while (armadas.length < (P.final ? van() : 0)) {
      const i = armadas.length, abajo = i >= 6, x = EN[0] - (abajo ? i - 6 + 0.5 : i) * 1.04 + 2.6, m = cuboCon(PALABRA[i], COL[i % 6], 1);
      m.position.set(x, suelo(EN[0], EN[1]) + (abajo ? 0.5 : 1.52), EN[1]); m.rotation.y = Math.PI; lejano(m, x, EN[1]); armadas.push(m);
    }
  }
  async function fiestaEscuela() {
    sonido.fiesta(); rotulo("¡PRIMER GRADO!");
    for (let i = 0; i < 14; i++) { const a = i * 0.9; FX.brillo(J.x + Math.cos(a) * 3, suelo(J.x, J.z) + 2 + i % 4, J.z + Math.sin(a) * 3, [0xffe14a, 0xff7fb0, 0x4aa8ef, 0x8fd66a][i % 4]); await esperar(150); }
    rotulo("");
  }
  function juntar() {
    const l = PALABRA[van()], [x, z] = sitio; P.letras = van() + 1; if (P.letras >= total) P.monedas += 50;
    guardar(); sonido.estrella(); FX.brillo(x, suelo(x, z) + 1.5, z); FX.anillo(x, suelo(x, z) + 0.3, z, 0xffe14a, 2.4, 0.5); gesticular("festejo", 1.1);
    preparar(); armar(); pintarEstrellas();
    if (P.letras >= total) { TRAJES.esperar(5); decir("¡Armaste PRIMER GRADO! ¡50 monedas de premio!"); fiestaEscuela(); }
    else { decir(`¡La letra ${l}! Ahora buscá la ${PALABRA[van()]}.`); SENDEROS.mostrar(); }
  }
  let avisada = false;
  function tick(t) {
    preparar(); armar();
    if (!cubo) return;
    const ver = !enCueva && !DUN.dentro && cine.lugar !== "sala", lejos = Math.hypot(camera.position.x - sitio[0], camera.position.z - sitio[1]);
    cubo.visible = ver && lejos < 120; luz.visible = ver;
    if (!cubo.visible) return;
    const y = suelo(...sitio); cubo.rotation.y = Math.sin(t * 1.3) * 0.6 + Math.atan2(camera.position.x - sitio[0], camera.position.z - sitio[1]); cubo.position.y = y + 1.5 + Math.sin(t * 2.1) * 0.14;
    if (!jugando || pausa || cine.activa || dlg.abierto || tienda.abierta || PAUSA.abierta || AVION.volando || KER.juego || JEFE.activo || batalla) return;
    if (!avisada && !P.letras) { avisada = true; decir("¡El viento desparramó unas letras por el mundo! Seguí las estrellas y juntalas."); SENDEROS.mostrar(); }
    if (Math.hypot(sitio[0] - J.x, sitio[1] - J.z) < 1.8 && J.alto < 2.4) juntar();
  }
  return { PALABRA, LUGARES, COL, tick, van, activa, destino: () => { if (!activa()) return null; preparar(); return sitio; }, objetivo: () => (activa() ? "🔤 Letras de PRIMER GRADO: " + van() + " de 11" : null) };
})();
window.__LETRAS = LETRAS;
if (P.final) pintarEstrellas();

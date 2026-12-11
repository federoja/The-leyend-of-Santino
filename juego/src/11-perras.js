// ---------- perras ----------
const perras = [
  { p: kira, x: 1, z: 3, lado: 1.0, atras: 0.9, rumbo: Math.PI, paso: 13, tarea: null, gesto: 0 },
  { p: lola, x: -1, z: 3.2, lado: -0.9, atras: 1.2, rumbo: Math.PI, paso: 17, tarea: null, gesto: 0 },
];
const [PK, PL] = perras;
// una tarea: la perra va pasando por puntos y hace algo al llegar a cada uno
function mandar(k, pts, alLlegar, fin) { k.tarea = { pts, i: 0, alLlegar, fin, espera: 0 }; }
function llamarKira() {
  if (PK.tarea) return;
  if (enCueva) { cuevaKira(); return; }
  if (secretoKira()) return;
  if (MUNDO.kira()) return;
  if (especialKira()) return;
  sonido.guau(); PK.gesto = 0.6;
  const d = Math.hypot(POZO[0] - J.x, POZO[1] - J.z);
  if (P.mapa || P.cavado) { decir("¡Guau! Kira está re contenta."); return; }
  if (d > 45) { decir("Kira no huele nada por acá. Probá cerca del mirador del abuelo."); return; }
  decir("¡Kira sintió olor a algo! ¡Seguila!");
  mandar(PK, [POZO], () => {
    PK.tarea.espera = 1.7; PK.cava = true;
  }, () => {
    PK.cava = false; P.cavado = true; guardar();
    pozo.visible = false; puf(POZO[0], suelo(...POZO) + 0.3, POZO[1], 0xb98450, 10);
    tirar("pedazo", POZO[0], POZO[1], true); sonido.estrella();
    decir(`💭 ¡Bien, Kira! ¡Encontraste un pedazo del mapa! Ya van ${pedazos()} de 4.`); pintarEstrellas();
  });
}
function llamarLola() {
  if (PL.tarea) return;
  if (enCueva) { cuevaLola(); return; }
  if (secretoLola()) return;
  if ((P.lana || Math.hypot(PASO_LOLA[0][0] - J.x, PASO_LOLA[0][1] - J.z) > 9) && especialLola()) return;
  sonido.guau(); PL.gesto = 0.6;
  if (P.lana) { decir("¡Guau, guau! Lola mueve la colita."); return; }
  if (Math.hypot(PASO_LOLA[0][0] - J.x, PASO_LOLA[0][1] - J.z) > 9) { decir("Lola es chiquitita: se mete por lugares donde vos no entrás."); return; }
  decir("💭 ¡Dale, Lola! ¡Traé la lana de la abuela!");
  // si Lola esta del otro lado de la huerta, primero la rodea por afuera hasta la entrada (lado este)
  const enHuerta = (x, z) => Math.abs(x - HUE.x) < 3.6 && Math.abs(z - HUE.z) < 3.6;
  const cruza = Array.from({ length: 24 }, (_, i) => i / 23).some((f) => enHuerta(PL.x + (PASO_LOLA[0][0] - PL.x) * f, PL.z + (PASO_LOLA[0][1] - PL.z) * f));
  const zz = PL.z > HUE.z ? HUE.z + 4.4 : HUE.z - 4.4;
  const rodeo = !cruza ? [] : PL.x < HUE.x - 3.6 ? [[HUE.x - 4.4, zz], [HUE.x + 3.8, zz]] : [[HUE.x + 3.8, zz]];
  const ida = [...rodeo, PASO_LOLA[0], PASO_LOLA[1], ...ovillos.map((o) => [o.x, o.z]), PASO_LOLA[1], PASO_LOLA[0]];
  mandar(PL, ida, (i) => {
    const o = ovillos[i - 2 - rodeo.length];
    if (o) { o.m.visible = false; sonido.estrella(); puf(o.x, o.m.position.y, o.z, 0xffffff, 6, 0.6); }
  }, () => {
    P.lana = true; guardar(); sonido.fiesta();
    for (let i = 0; i < 3; i++) tirar("lana", PL.x, PL.z, true);
    decir("💭 ¡Bien ahí, Lola! ¡Trajiste toda la lana!"); pintarEstrellas();
  });
}


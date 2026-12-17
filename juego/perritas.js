// ---------- el cuerpo de Kira y Lola: patas, cola y orejas que se mueven ----------
// Los modelos de las perras son una sola malla sin esqueleto. En vez de huesos de verdad, cada perra tiene hasta
// 8 "huesos de mentira": una zona de la malla (caja con bordes suaves) que gira alrededor de un punto.
// El giro se hace en la placa de video, y el contorno y la sombra usan la misma cuenta para que no se despeguen.
// Medidas en el espacio del pivote de cada perra (adelante = +Z, arriba = +Y), tomadas de los modelos en el navegador.
import * as THREE from "three";
export function animarPerritas(kira,lola) {
  const N = 8;
  const GLSL = `
uniform mat4 uM; uniform mat4 uMi;
uniform vec3 uPiv[${N}]; uniform vec3 uEje[${N}]; uniform float uAng[${N}];
uniform vec3 uCen[${N}]; uniform vec3 uMed[${N}]; uniform vec4 uGra[${N}];
vec3 rotarPerra(vec3 v, vec3 e, float a) { float c = cos(a), s = sin(a); return v * c + cross(e, v) * s + e * dot(e, v) * (1.0 - c); }
float cajaPerra(vec3 p, vec3 c, vec3 m) { vec3 d = abs(p - c) - m; vec3 w = 1.0 - smoothstep(vec3(0.0), m * 0.35 + 0.004, d); return w.x * w.y * w.z; }
void deformarPerra(inout vec3 p, inout vec3 n) {
  vec3 q = (uM * vec4(p, 1.0)).xyz; vec3 qn = mat3(uM) * n;
  for (int i = 0; i < ${N}; i++) {
    if (uAng[i] == 0.0) continue;
    float w = cajaPerra(q, uCen[i], uMed[i]);
    if (uGra[i].w > 0.0) w *= smoothstep(0.0, 1.0, dot(q - uPiv[i], uGra[i].xyz) / uGra[i].w);
    if (w <= 0.0) continue;
    float a = uAng[i] * w;
    q = uPiv[i] + rotarPerra(q - uPiv[i], uEje[i], a); qn = rotarPerra(qn, uEje[i], a);
  }
  p = (uMi * vec4(q, 1.0)).xyz; n = normalize(mat3(uMi) * qn);
}`;
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
  // hueso: [nombre, pivote, eje, centro de la zona, medio tamaño de la zona, gradiente [dx,dy,dz,largo] (0 = sin gradiente)]
  const pata = (nombre, x, yPiv, z, hx, hz, yPie) => [nombre, v3(x, yPiv, z), v3(1, 0, 0), v3(x, yPiv / 2, z), v3(hx, yPiv / 2 + 0.01, hz), [0, -1, 0, yPiv - yPie]];
  const HUESOS_PERRA = {
    kira: [
      pata("dI", 0.085, 0.17, 0.09, 0.04, 0.05, 0.06), pata("dD", -0.085, 0.17, 0.09, 0.04, 0.05, 0.06),
      pata("tI", 0.085, 0.19, -0.215, 0.04, 0.045, 0.06), pata("tD", -0.085, 0.19, -0.215, 0.04, 0.045, 0.06),
      ["cola", v3(0, 0.25, -0.222), v3(0, 1, 0), v3(0, 0.262, -0.245), v3(0.045, 0.045, 0.028), [0, 0, -1, 0.03]],
      ["orI", v3(0.06, 0.385, 0.13), v3(0, 0, 1), v3(0.095, 0.425, 0.13), v3(0.05, 0.045, 0.06), [0, 1, 0, 0.06]],
      ["orD", v3(-0.06, 0.385, 0.13), v3(0, 0, 1), v3(-0.095, 0.425, 0.13), v3(0.05, 0.045, 0.06), [0, 1, 0, 0.06]],
      ["cabeza",v3(0,.245,.10),v3(0,0,1),v3(0,.364,.188),v3(.17,.12,.133),[0,1,0,.087]],
    ],
    lola: [
      pata("dI", 0.035, 0.09, 0.11, 0.033, 0.04, 0.03), pata("dD", -0.035, 0.09, 0.115, 0.033, 0.04, 0.03),
      pata("tI", 0.035, 0.09, -0.11, 0.033, 0.035, 0.03), pata("tD", -0.035, 0.09, -0.105, 0.033, 0.035, 0.03),
      ["cola", v3(0, 0.2, -0.13), v3(0, 1, 0), v3(0, 0.255, -0.18), v3(0.075, 0.06, 0.055), [0, 0, 0, 0]],
      ["orI", v3(0.1, 0.26, 0.14), v3(1, 0, 0), v3(0.112, 0.19, 0.142), v3(0.03, 0.075, 0.06), [0, -1, 0, 0.07]],
      ["orD", v3(-0.1, 0.26, 0.14), v3(1, 0, 0), v3(-0.112, 0.19, 0.142), v3(0.03, 0.075, 0.06), [0, -1, 0, 0.07]],
      ["cabeza",v3(0,.146,.085),v3(0,0,1),v3(0,.24,.135),v3(.175,.115,.12),[0,1,0,.059]],
    ],
  };
  // el cuerpo animado de una perra: uniformes compartidos por la malla, su contorno y su sombra
  function preparar(pivote, nombre) {
    let malla = null; pivote.traverse((o) => { if (!malla && o.isMesh && o.material.isMeshToonMaterial) malla = o; });
    if (!malla) return null;
    pivote.updateMatrixWorld(true);
    const M = pivote.matrixWorld.clone().invert().multiply(malla.matrixWorld);
    const lista = HUESOS_PERRA[nombre], U = {
      uM: { value: M }, uMi: { value: M.clone().invert() },
      uPiv: { value: [] }, uEje: { value: [] }, uAng: { value: new Array(N).fill(0) }, uCen: { value: [] }, uMed: { value: [] }, uGra: { value: [] },
    };
    for (let i = 0; i < N; i++) {
      const h = lista[i];
      U.uPiv.value.push(h ? h[1] : v3(0, 0, 0)); U.uEje.value.push(h ? h[2].clone().normalize() : v3(1, 0, 0));
      U.uCen.value.push(h ? h[3] : v3(0, -9, 0)); U.uMed.value.push(h ? h[4] : v3(0, 0, 0));
      U.uGra.value.push(h ? new THREE.Vector4(...h[5]) : new THREE.Vector4());
    }
    const enchufar = (mat, clave, tambienNormal) => {
      mat.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, U);
        sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\n" + GLSL);
        if (tambienNormal) sh.vertexShader = sh.vertexShader
          .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nvec3 pPerra = position; deformarPerra(pPerra, objectNormal);")
          .replace("#include <begin_vertex>", "vec3 transformed = pPerra;");
        else sh.vertexShader = sh.vertexShader
          .replace("#include <begin_vertex>", "vec3 pPerra = position; vec3 nPerra = vec3(0.0, 1.0, 0.0); deformarPerra(pPerra, nPerra); vec3 transformed = pPerra;");
      };
      mat.customProgramCacheKey = () => clave;
      mat.needsUpdate = true;
    };
    enchufar(malla.material, "perra-cuerpo", true);
    // la sombra: la misma deformacion en el material de profundidad
    malla.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    enchufar(malla.customDepthMaterial, "perra-sombra", false);
    // el contorno: un casco propio (el comun lo comparten otros modelos) que se deforma igual
    const borde = malla.children.find((o) => o.material && o.material.isShaderMaterial);
    if (borde) {
      borde.material = new THREE.ShaderMaterial({
        side: THREE.BackSide, uniforms: { ...U, th: { value: borde.material.uniforms.th.value } },
        vertexShader: `uniform float th;\n${GLSL}\nvoid main(){ vec3 p = position; vec3 n = normal; deformarPerra(p, n); gl_Position = projectionMatrix * modelViewMatrix * vec4(p + normalize(n) * th, 1.0); }`,
        fragmentShader: `void main(){ gl_FragColor = vec4(0.0153,0.0085,0.006,1.0);
#include <colorspace_fragment>
}`,
      });
    }
    const nombres = lista.map((h) => h[0]);
    return { U, i: Object.fromEntries(nombres.map((n, k) => [n, k])), fase: Math.random() * 6, oreja: 0, vOreja: 0, cola: 0 };
  }
  const C = { kira: kira && preparar(kira, "kira"), lola: lola && preparar(lola, "lola") };
  const ZANCADA = { kira: 0.3, lola: 0.21 }, AMPLITUD = { kira: 0.6, lola: 0.75 };
  // desfase de cada pata: al trote van en diagonal; a toda velocidad, galope (las de adelante juntas, las de atras juntas)
  const TROTE = { dI: 0, dD: Math.PI, tI: Math.PI, tD: 0 }, GALOPE = { dI: 0, dD: 0.35, tI: Math.PI, tD: Math.PI + 0.35 };
  // k: la perra (de perras), v: velocidad real, contenta: 0..1 (mueve la cola rapido), cava: escarba con las de adelante
  function tick(k, nombre, v, dt, t, contenta, cava) {
    const c = C[nombre]; if (!c) return 0;
    const A = c.U.uAng.value, i = c.i;
    const zancada = ZANCADA[nombre] * (1 + v * 0.09);
    c.fase += (v * dt / zancada) * Math.PI * 2;
    const amp = Math.min(1, v / 2.5) * AMPLITUD[nombre], galope = Math.max(0, Math.min(1, (v - 4.5) / 2.5));
    for (const p of ["dI", "dD", "tI", "tD"]) A[i[p]] = amp * Math.sin(c.fase + TROTE[p] + (GALOPE[p] - TROTE[p]) * galope);
    if (cava) { A[i.dI] = 0.75 * Math.sin(t * 24); A[i.dD] = 0.75 * Math.sin(t * 24 + Math.PI); A[i.tI] = A[i.tD] = -0.15; }
    // la cola: despacio cuando espera, rapidisimo cuando esta contenta, cortita al correr
    const fCola = v > 0.5 ? 12 : 7 + contenta * 11, aCola = v > 0.5 ? 0.18 : 0.22 + contenta * 0.35;
    c.cola += fCola * dt; A[i.cola] = Math.sin(c.cola) * aCola * (nombre === "kira" ? 1.6 : 1);
    // las orejas: un resorte que las tira para atras al correr y las hace rebotar con cada paso
    const quiere = Math.min(1, v / 6) * 0.5 + Math.sin(c.fase * 2) * 0.06 * Math.min(1, v / 2);
    c.vOreja += ((quiere - c.oreja) * 160 - c.vOreja * 9) * dt; c.oreja += c.vOreja * dt;
    if (nombre === "kira") { A[i.orI] = -0.04 - c.oreja * 0.6; A[i.orD] = 0.04 + c.oreja * 0.6; }
    else { A[i.orI] = 0.05 + c.oreja * 0.45 + Math.sin(t * 2.2) * 0.04; A[i.orD] = 0.05 + c.oreja * 0.45 + Math.sin(t * 2.2 + 1) * 0.04; }
    // Reacción al llamado. La inclinación desaparece al trotar o cavar.
    const quieta=cava?0:1-Math.min(1,v/.9),kiraActiva=nombre==="kira";
    const pulso=Math.sin(t*(kiraActiva?1.34:1.09)+(kiraActiva?0:2));
    const escucha=quieta*(.6*contenta+Math.max(0,Math.abs(pulso)-.78)*1.45);
    const objetivo=escucha*(kiraActiva?-.25:.32)*Math.tanh(4*pulso);
    A[i.cabeza]+=(objetivo-A[i.cabeza])*(1-Math.exp(-dt*6));
    A[i.orI]+=escucha*(kiraActiva?.27:-.42);
    A[i.orD]+=escucha*(kiraActiva?-.15:.18);
    return c.fase;
  }
  return { tick, C };
}

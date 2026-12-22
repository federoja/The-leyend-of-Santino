// ---------- etapa 3: luz y efectos ----------
// La escena se dibuja en una textura con colores "de más de 1" (HDR). Solo lo que se marca como brillante
// pasa de 1 y se ilumina alrededor (brillo selectivo). Al final se corrige el color según la zona.
// Si el aparato no da (calidad 2) o no puede dibujar en HDR, se vuelve a dibujar directo como antes.
const LUZ = (() => {
  const gl = renderer.getContext();
  const puede = !!(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"));
  let activo = puede, composer = null, bloom = null, grado = null, escena = null;
  if (puede) {
    const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: LIVIANO ? 0 : 4 });
    composer = new EffectComposer(renderer, rt);
    escena = new RenderPass(scene, camera);
    composer.addPass(escena);
    bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.4, 0.5, 1.0);
    composer.addPass(bloom);
    grado = new ShaderPass(new THREE.ShaderMaterial({
      uniforms: { tDiffuse: { value: null }, sat: { value: 1.08 }, tinte: { value: new THREE.Vector3(1, 1, 1) }, sombra: { value: new THREE.Vector3(0.012, 0.006, 0.03) }, contraste: { value: 0.14 }, vin: { value: 0.2 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform sampler2D tDiffuse; uniform float sat; uniform float contraste; uniform float vin; uniform vec3 tinte; uniform vec3 sombra; varying vec2 vUv;
        void main(){
          vec3 c = texture2D(tDiffuse, vUv).rgb;
          float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
          c = max(mix(vec3(l), c, sat), 0.0) * tinte;
          c += sombra * (1.0 - smoothstep(0.0, 0.3, l));              // las sombras con un poco de color, no grises
          vec3 s = sRGBTransferOETF(vec4(min(c, vec3(1.0)), 1.0)).rgb;
          s = mix(s, s * s * (3.0 - 2.0 * s), contraste);               // un poco más de contraste, sin quemar
          vec2 d = vUv - 0.5; s *= 1.0 - vin * dot(d, d) * 1.5;       // viñeta suave
          s += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0; // sin escalones en el cielo
          gl_FragColor = vec4(s, 1.0);
        }`,
    }));
    composer.addPass(grado);
  }
  function tam() { if (!composer) return; composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(innerWidth, innerHeight); }
  tam(); addEventListener("resize", tam);

  // --- lo que brilla: materiales anotados en BRILLA y todo lo que se suma con luz (aditivo)
  const brillan = [], vistos = new Set();
  function anotar(m, k) {
    if (!m || vistos.has(m)) return; vistos.add(m);
    brillan.push({ m, k, c: m.color ? m.color.clone() : null, e: m.emissive ? m.emissiveIntensity : null });
    poner(brillan[brillan.length - 1], activo);
  }
  function poner(b, on) {
    if (b.e !== null) b.m.emissiveIntensity = on ? b.e * (1 + (b.k - 1) * 1.6) : b.e;
    if (b.c) b.m.color.copy(b.c).multiplyScalar(on && b.e === null ? b.k : 1);
  }
  const propios = new Set();
  function buscar() {
    for (const [m, k] of BRILLA) anotar(m, k);
    scene.traverse((o) => {
      const m = o.material;
      if (m && !Array.isArray(m) && m.blending === THREE.AdditiveBlending && !propios.has(m)) anotar(m, 1.35);
    });
  }

  // --- color y brillo de cada zona
  const GRADO = {
    base: { sat: 1.1, t: [1.02, 1.0, 0.97], b: 0.32, u: 1.15 },
    valle: { sat: 1.09, t: [1.06, 1.01, .96], b: .38, u: 1.1 },
    torre: { sat: 1.12, t: [1.04, .98, 1.09], b: .54, u: 1.08 },
    bosque: { sat: 1.14, t: [0.93, 0.97, 1.1], b: 0.8, u: 1.05 },
    montes: { sat: 1.0, t: [0.97, 1.0, 1.05], b: 0.28, u: 1.12 },
    laguna: { sat: 1.15, t: [1.03, 0.98, 1.04], b: 0.45, u: 1.15 },
    pueblo: { sat: 1.12, t: [1.06, 1.0, 0.92], b: 0.35, u: 1.15 },
    cueva: { sat: 1.12, t: [0.98, 0.95, 1.1], b: 0.55, u: 1.3 },
  };
  const g = { sat: 1.1, t: new THREE.Vector3(1, 1, 1), b: 0.32, u: 1.15 };
  function zona(real) {
    const obj = { sat: 0, t: [0, 0, 0], b: 0, u: 0 }; let suma = 0;
    const sumar = (z, w) => { if (w <= 0) return; const q = GRADO[z]; obj.sat += q.sat * w; obj.b += q.b * w; obj.u += q.u * w; for (let i = 0; i < 3; i++) obj.t[i] += q.t[i] * w; suma += w; };
    if (enCueva) sumar("cueva", 1);
    else { let resto = 1; for (const a of AMBIENTES) { const w = Math.min(resto, a.w); sumar(a.id, w); resto -= w; } sumar("base", resto); }
    const k = Math.min(1, real * 2);
    g.sat += (obj.sat / suma - g.sat) * k; g.b += (obj.b / suma - g.b) * k; g.u += (obj.u / suma - g.u) * k;
    g.t.x += (obj.t[0] / suma - g.t.x) * k; g.t.y += (obj.t[1] / suma - g.t.y) * k; g.t.z += (obj.t[2] / suma - g.t.z) * k;
  }

  // --- chispas: rayitas de luz que saltan al golpear y al juntar cosas
  const NC = 140, dc = [];
  const texChispa = (() => {
    const c = document.createElement("canvas"); c.width = 16; c.height = 64; const x = c.getContext("2d");
    const gr = x.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.35, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = gr; x.beginPath(); x.ellipse(8, 32, 7, 31, 0, 0, 7); x.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const matChispa = new THREE.MeshBasicMaterial({ map: texChispa, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  propios.add(matChispa); propios.add(PART.mat);
  const chispas = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), matChispa, NC);
  chispas.frustumCulled = false; chispas.renderOrder = 6; chispas.count = NC; scene.add(chispas);
  const CERO = new THREE.Matrix4().makeScale(0, 0, 0), C = new THREE.Color(), V = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4();
  for (let i = 0; i < NC; i++) { dc.push({ vida: 0 }); chispas.setMatrixAt(i, CERO); chispas.setColorAt(i, C.set(0)); }
  let ic = 0;
  function chispa(x, y, z, vx, vy, vz, color, vida, ancho = 0.05) {
    const d = dc[ic]; ic = (ic + 1) % NC;
    Object.assign(d, { x, y, z, vx, vy, vz, vida, vida0: vida, ancho, col: color });
  }
  function saltar(x, y, z, n, color = 0xffe08a, fuerza = 1) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, h = 0.3 + Math.random() * 0.7, v = (4 + Math.random() * 5) * fuerza;
      chispa(x, y, z, Math.cos(a) * v * (1 - h * 0.5), v * h, Math.sin(a) * v * (1 - h * 0.5), i % 3 ? color : 0xffffff, 0.25 + Math.random() * 0.25);
    }
  }
  function tickChispas(real) {
    const cam = camera.position;
    for (let i = 0; i < NC; i++) {
      const d = dc[i]; if (d.vida <= 0) continue;
      d.vida -= real; d.vy -= 16 * real; const fr = Math.exp(-real * 2.5); d.vx *= fr; d.vz *= fr;
      d.x += d.vx * real; d.y += d.vy * real; d.z += d.vz * real;
      if (d.vida <= 0) { chispas.setMatrixAt(i, CERO); continue; }
      const k = d.vida / d.vida0;
      V.set(d.vx, d.vy, d.vz); const rap = V.length(); Y.copy(V).divideScalar(rap || 1);
      Z.set(cam.x - d.x, cam.y - d.y, cam.z - d.z).normalize(); X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y);
      const largo = 0.06 + rap * 0.032, ancho = d.ancho * (0.5 + 0.5 * k);
      M.makeBasis(X.multiplyScalar(ancho), Y.multiplyScalar(largo), Z).setPosition(d.x, d.y, d.z);
      chispas.setMatrixAt(i, M); chispas.setColorAt(i, C.set(d.col).multiplyScalar((activo ? 3.2 : 1) * Math.min(1, k * 2)));
    }
    chispas.instanceMatrix.needsUpdate = true; if (chispas.instanceColor) chispas.instanceColor.needsUpdate = true;
  }

  // --- se suman a los efectos que ya había
  const imp0 = FX.impacto, est0 = FX.estallido, bri0 = FX.brillo, taj0 = FX.tajo, hoj0 = FX.hojas;
  FX.impacto = (x, y, z, c) => { imp0(x, y, z, c); saltar(x, y + 0.2, z, 10, 0xffd75a); };
  FX.estallido = (x, y, z, s = 1) => { est0(x, y, z, s); saltar(x, y + 0.3, z, 22, 0xffc94a, 1.2 * Math.min(1.6, s)); };
  FX.brillo = (x, y, z, c = 0xffe14a) => { bri0(x, y, z, c); saltar(x, y, z, 6, c, 0.6); };
  FX.hojas = (x, y, z) => { hoj0(x, y, z); saltar(x, y, z, 4, 0xd8ff8a, 0.5); };
  // estela de la espada: puntitos de luz por donde pasa la punta del tajo
  let estela = -1;
  FX.tajo = () => { taj0(); estela = 0; };
  function tickEstela(real) {
    if (estela < 0) return;
    estela += real; const k = (estela - 0.1) / 0.3;
    if (k >= 1) { estela = -1; return; }
    if (k <= 0) return;
    const r = P.crayon ? 2.4 : 1.85, a = J.rumbo + 1.35 - Math.min(1, k * 1.5) * 2.7, y = suelo(J.x, J.z) + J.alto + 0.72;
    for (let i = 0; i < 2; i++) {
      const x = J.x + Math.sin(a) * r * (0.75 + Math.random() * 0.3), z = J.z + Math.cos(a) * r * (0.75 + Math.random() * 0.3);
      chispa(x, y + (Math.random() - 0.5) * 0.2, z, Math.cos(a) * 1.5 * (Math.random() - 0.5), 0.6 + Math.random(), -Math.sin(a) * 1.5 * (Math.random() - 0.5), P.crayon ? [0xff7ad0, 0x7ad8ff, 0xfff07a][i + (Math.random() * 2 | 0)] : 0xfff0b0, 0.3, 0.04);
    }
  }

  // --- encender y apagar todo junto
  function prender(on) {
    activo = on && puede;
    for (const b of brillan) poner(b, activo);
    FX.matTajo.uniforms.hdr.value = activo ? 1 : 0;
  }
  let reloj = 0;
  const colLuci = new THREE.Color(0xfff27a), BLANCO = new THREE.Color(1, 1, 1);
  const dia = AMB0.hemi * 0.45 + AMB0.sol * 0.55, ref = AMB0.solC.clone().lerp(BLANCO, 0.55);
  function render(real, t) {
    LAGUNA.reflejar(camera);
    if ((reloj -= real) <= 0) { reloj = 3; buscar(); }
    tickChispas(real); tickEstela(real);
    // el pasto no usa las luces de la escena: se le pasa cuánta luz hay en el lugar
    const k = Math.max(0.3, Math.min(1.05, (hemi.intensity * 0.45 + sun.intensity * 0.55) / dia));
    { const L = grassMat.uniforms.luz.value.copy(sun.color).lerp(BLANCO, 0.55); L.setRGB(L.r / ref.r * k, L.g / ref.g * k, L.b / ref.b * k); }
    // lo que cambia de color cada cuadro: luciérnagas y motas
    if (activo) {
      if (PART.modo === "luciernagas") PART.mat.color.copy(colLuci).multiplyScalar(3.2);
      FX.matMotas.color.multiplyScalar(enCueva ? 2.4 : 1.25);
      FX.estrellitas.material.color.setScalar(1.6);
      if (PERRAS_AYUDAN.huellas.material.color.r < 1.5) PERRAS_AYUDAN.huellas.material.color.multiplyScalar(2.6);
    } else if (PERRAS_AYUDAN.huellas.material.color.r > 1.5) { PERRAS_AYUDAN.huellas.material.color.multiplyScalar(1 / 2.6); FX.estrellitas.material.color.setScalar(1); }
    if (!activo) { renderer.render(scene, camera); return; }
    zona(real);
    const u = grado.uniforms;
    u.sat.value = g.sat; u.tinte.value.copy(g.t);
    bloom.strength = g.b; bloom.threshold = g.u; bloom.radius = 0.55;
    composer.render(real);
  }
  // En pausa se conserva la iluminación de la región sin avanzar partículas ni relojes.
  function estatica(vista) {
    LAGUNA.reflejar(vista);
    if (!activo) return renderer.render(scene, vista);
    const anterior=escena.camera;
    try { escena.camera=vista; composer.render(0); }
    finally { escena.camera=anterior; }
  }
  // Deja listos los materiales sin trabar la pantalla (se hace atrás del menú).
  function preparar() {
    const antes = renderer.getRenderTarget(); let lista;
    try { if (activo) renderer.setRenderTarget(composer.readBuffer); lista = renderer.compileAsync(scene, camera); }
    catch (e) { console.warn("Materiales", e); }
    finally { renderer.setRenderTarget(antes); }
    return Promise.race([Promise.resolve(lista).catch(() => {}), new Promise((r) => setTimeout(r, 10000))]);
  }
  function calidad(n) { if (n >= 2 && activo) prender(false); }
  prender(puede);
  return { render, estatica, preparar, calidad, prender, tam, saltar, chispa, get activo() { return activo; }, get puede() { return puede; }, composer, bloom, grado, g };
})();

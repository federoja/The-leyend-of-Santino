// ---------- pulido: efectos, golpes con peso y vida en el ambiente ----------
const FX = (() => {
  const Q = new THREE.Quaternion(), QZ = new THREE.Quaternion(), EJEZ = new THREE.Vector3(0, 0, 1), S = new THREE.Vector3(), M = new THREE.Matrix4(), C = new THREE.Color(), P0 = new THREE.Vector3();
  const lienzo = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d")); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const CRAYONES = [0xe8553f, 0x4a9fe0, 0x58b85c, 0xb06fd8, 0xf08a3c, 0xffd84a];

  // -- gotas: bolitas con gravedad, todas en un solo dibujo
  const NG = 180, dg = [];
  const gotas = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ fog: false }), NG);
  gotas.frustumCulled = false; gotas.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < NG; i++) { dg.push({ vida: 0 }); gotas.setColorAt(i, C.set(0xffffff)); gotas.setMatrixAt(i, M.makeScale(0, 0, 0)); }
  scene.add(gotas);
  let ig = 0;
  function gota(x, y, z, vx, vy, vz, color, tam, vida, grav = 12) {
    Object.assign(dg[ig], { x, y, z, vx, vy, vz, tam, vida, vida0: vida, grav });
    gotas.setColorAt(ig, C.set(color)); gotas.instanceColor.needsUpdate = true;
    ig = (ig + 1) % NG;
  }

  // -- estrellitas: carteles que miran a la camara, con borde oscuro
  const texEstrella = lienzo(128, 128, (x) => {
    x.translate(64, 64); x.beginPath();
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 24 : 54; x[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
    x.closePath(); x.lineJoin = "round"; x.lineWidth = 12; x.strokeStyle = "#3a2a14"; x.stroke(); x.fillStyle = "#fff"; x.fill();
  });
  const NS = 56, ds = [];
  const estrellitas = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: texEstrella, alphaTest: 0.5, fog: false, side: THREE.DoubleSide }), NS);
  estrellitas.frustumCulled = false; estrellitas.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < NS; i++) { ds.push({ vida: 0 }); estrellitas.setColorAt(i, C.set(0xffffff)); estrellitas.setMatrixAt(i, M.makeScale(0, 0, 0)); }
  scene.add(estrellitas);
  let is = 0;
  function estrellita(x, y, z, vx, vy, vz, color, tam, vida) {
    Object.assign(ds[is], { x, y, z, vx, vy, vz, tam, vida, vida0: vida, giro: Math.random() * 6, vg: (Math.random() - 0.5) * 9 });
    estrellitas.setColorAt(is, C.set(color)); estrellitas.instanceColor.needsUpdate = true;
    is = (is + 1) % NS;
  }

  // -- anillos en el piso
  const anillos = [];
  const geoAnillo = new THREE.RingGeometry(0.8, 1, 40);
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(geoAnillo, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); anillos.push({ m, vida: 0 });
  }
  let ia = 0;
  function anillo(x, y, z, color, radio, dur = 0.4) {
    const a = anillos[ia]; ia = (ia + 1) % anillos.length;
    a.m.position.set(x, y, z); a.m.material.color.set(color); a.m.visible = true; Object.assign(a, { vida: dur, dur, radio });
  }

  // -- estallido de historieta en el punto del golpe
  const texPum = lienzo(256, 256, (x) => {
    x.translate(128, 128); x.beginPath();
    for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, r = i % 2 ? 62 : 116 - (i % 4) * 8; x[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
    x.closePath(); x.lineJoin = "round"; x.lineWidth = 14; x.strokeStyle = "#3a2a14"; x.stroke(); x.fillStyle = "#ffe14a"; x.fill();
    x.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + 0.2, r = i % 2 ? 30 : 62; x[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
    x.closePath(); x.fillStyle = "#fff"; x.fill();
  });
  const pums = [];
  for (let i = 0; i < 4; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: texPum, transparent: true, depthWrite: false, fog: false })); m.visible = false; scene.add(m); pums.push({ m, vida: 0 }); }
  let ip = 0;
  function pum(x, y, z, tam) {
    const p = pums[ip]; ip = (ip + 1) % pums.length;
    p.m.position.set(x, y, z); p.m.material.rotation = Math.random() * 6; p.m.visible = true; Object.assign(p, { vida: 0.24, tam });
  }

  // -- aviso "!" cuando un borron te ve
  const texAviso = lienzo(128, 128, (x) => {
    x.font = "900 112px 'Arial Black', Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
    x.lineWidth = 16; x.strokeStyle = "#3a2a14"; x.strokeText("!", 64, 70); x.fillStyle = "#ffd23a"; x.fillText("!", 64, 70);
  });
  const avisos = [];
  for (let i = 0; i < 4; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: texAviso, transparent: true, depthWrite: false, fog: false })); m.visible = false; scene.add(m); avisos.push({ m, vida: 0 }); }
  let iv = 0;
  function aviso(x, y, z) {
    const a = avisos[iv]; iv = (iv + 1) % avisos.length;
    a.m.position.set(x, y, z); a.m.visible = true; a.vida = 0.7; a.y = y; bip(880, 0.07, "square", 0.05); bip(1180, 0.09, "square", 0.05, 0.07);
  }

  // -- el tajo de la espada: una cinta curva que barre de un lado al otro
  const geoTajo = new THREE.BufferGeometry();
  {
    const N = 28, pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, a = 1.35 - u * 2.7;
      for (const [r, v] of [[0.75, 0], [2.05, 1]]) { pos.push(Math.sin(a) * r, Math.sin(u * Math.PI) * 0.16 * v, Math.cos(a) * r); uv.push(u, v); }
      if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    geoTajo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geoTajo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geoTajo.setIndex(idx);
  }
  const matTajo = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { p: { value: 0 }, c1: { value: new THREE.Color(0xfff6c8) }, c2: { value: new THREE.Color(0xffc93a) }, arco: { value: 0 }, hdr: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float p; uniform float arco; uniform float hdr; uniform vec3 c1; uniform vec3 c2; varying vec2 vUv;
      vec3 iris(float h){ return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
      void main(){
        float cabeza = p * 1.5;                       // la punta avanza a lo largo del arco
        float cola = cabeza - vUv.x;                  // cuanto hace que paso la punta
        if (cola < 0.0 || cola > 0.62) discard;
        float largo = 1.0 - cola / 0.62;              // se afina hacia atras
        float ancho = vUv.y - (1.0 - largo) * 0.75;   // la cinta se angosta contra el borde de afuera
        if (ancho < 0.0) discard;
        float filo = step(0.72, vUv.y) * step(0.45, largo);
        vec3 col = mix(c2, c1, filo);
        if (arco > 0.5) col = mix(iris(vUv.x * 0.9 + vUv.y * 0.2), vec3(1.0), filo * 0.75);
        float a = smoothstep(0.0, 0.12, ancho) * smoothstep(0.0, 0.25, largo) * (1.0 - smoothstep(0.8, 1.0, p));
        gl_FragColor = vec4(col * (1.0 + hdr * (0.25 + filo * 0.75)), a * 0.92);
        #include <colorspace_fragment>
      }`,
  });
  const tajoM = new THREE.Mesh(geoTajo, matTajo); tajoM.visible = false; tajoM.frustumCulled = false; tajoM.renderOrder = 5; scene.add(tajoM);
  let tajoT = -1;
  function tajo() { tajoT = 0; const T = COSAS.TAJO[COSAS.cualEspada()], u = matTajo.uniforms; u.arco.value = T?.arco || 0; u.c1.value.set(T?.c?.[0] ?? 0xfff6c8); u.c2.value.set(T?.c?.[1] ?? 0xffc93a); }

  // -- motas en el aire: polen afuera, polvo dorado en la cueva
  const NM = 90, motas = new Float32Array(NM * 3), semillas = [];
  for (let i = 0; i < NM; i++) { semillas.push([Math.random() * 30, Math.random() * 6, Math.random() * 30, Math.random() * 6.28]); }
  const geoMotas = new THREE.BufferGeometry(); geoMotas.setAttribute("position", new THREE.BufferAttribute(motas, 3));
  const texMota = lienzo(32, 32, (x) => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.5, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 32, 32); });
  const matMotas = new THREE.PointsMaterial({ map: texMota, size: 0.16, transparent: true, opacity: 0.8, depthWrite: false, color: 0xfffbe0, fog: false });
  const puntos = new THREE.Points(geoMotas, matMotas); puntos.frustumCulled = false; scene.add(puntos);

  // -- mariposas
  const mariposas = [];
  {
    const geoAla = new THREE.PlaneGeometry(0.2, 0.26); geoAla.translate(0.1, 0, 0);
    [0xff9de0, 0xffe14a, 0x7fe8ff, 0xffffff, 0xffa24a].forEach((c, i) => {
      const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide });
      const a = new THREE.Mesh(geoAla, mat), b = new THREE.Mesh(geoAla, mat); b.scale.x = -1;
      const cuerpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.16, 2, 6), new THREE.MeshBasicMaterial({ color: 0x3a2a14 })); cuerpo.rotation.x = Math.PI / 2;
      g.add(a, b, cuerpo); a.rotation.x = b.rotation.x = -Math.PI / 2; scene.add(g);
      mariposas.push({ g, a, b, cx: 6 + i * 5, cz: -10 - i * 7, f: i * 1.7, r: 2.2 + i * 0.5 });
    });
  }

  // -- temblor de camara, pausa del golpe y destello rojo
  let trauma = 0, freno = 0;
  const tembl = new THREE.Vector3();
  document.body.insertAdjacentHTML("beforeend", `<div id="golpe"></div>`);
  document.head.insertAdjacentHTML("beforeend", `<style>
    #golpe { position: fixed; inset: 0; pointer-events: none; z-index: 4; opacity: 0; transition: opacity .45s;
      background: radial-gradient(ellipse at center, rgba(255,60,50,0) 52%, rgba(255,60,50,.55) 100%); }
    #golpe.ya { opacity: 1; transition: none; }
    #b-ataque:active, #b-salto:active { transform: scale(.9); }
  </style>`);
  const elGolpe = document.getElementById("golpe");
  // temblor medido (etapa 4): golpes seguidos suman poco (tope 0.9), lejos de Santino tiembla menos,
  // gira apenas la camara en vez de moverla, y con un mando conectado tambien vibra
  const menosMov = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.4 : 1;
  function vibrar(n) {
    if (n < 0.15) return;
    try {
      const gp = navigator.getGamepads ? [...navigator.getGamepads()].find((g) => g && g.connected && g.vibrationActuator) : null;
      if (gp) gp.vibrationActuator.playEffect("dual-rumble", { duration: Math.round(80 + n * 200), strongMagnitude: Math.min(1, n * 0.8), weakMagnitude: Math.min(1, n * 1.1) }).catch(() => {});
    } catch (e) {}
  }
  const sacudir = (n, x, z) => {
    if (x !== undefined) n *= Math.max(0, 1 - Math.hypot(x - J.x, z - J.z) / 30);
    if (n <= 0) return;
    trauma = Math.min(0.9, Math.max(trauma, n) + n * 0.3); vibrar(n);
  };
  const qTem = new THREE.Quaternion(); let hayTem = false;
  const ruidoT = (t, f, s) => Math.sin(t * f + s) * 0.6 + Math.sin(t * f * 1.71 + s * 2.3) * 0.4;
  const frenar = (s) => (freno = Math.max(freno, s));

  function impacto(x, y, z, color = 0x4a3f6e) {
    pum(x, y + 0.2, z, 1.5); sacudir(0.28); frenar(0.05);
    for (let i = 0; i < 7; i++) { const a = Math.random() * 6.28; gota(x, y, z, Math.cos(a) * 3, 2 + Math.random() * 3, Math.sin(a) * 3, color, 0.09 + Math.random() * 0.06, 0.55); }
    for (let i = 0; i < 3; i++) { const a = Math.random() * 6.28; estrellita(x, y + 0.2, z, Math.cos(a) * 2.2, 2.4, Math.sin(a) * 2.2, 0xffffff, 0.3, 0.45); }
  }
  function estallido(x, y, z, s = 1) {
    pum(x, y + 0.3, z, 2.3 * s); sacudir(0.45); frenar(0.09);
    anillo(x, y - 0.4 * s, z, 0x4a3f6e, 2.6 * s, 0.45); anillo(x, y - 0.38 * s, z, 0xffffff, 1.7 * s, 0.3);
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28, v = 3 + Math.random() * 2.5; gota(x, y, z, Math.cos(a) * v, 2.5 + Math.random() * 4, Math.sin(a) * v, i % 3 ? 0x4a3f6e : 0x2b2344, (0.1 + Math.random() * 0.1) * s, 0.7); }
    for (let i = 0; i < 10; i++) { const a = Math.random() * 6.28; gota(x, y + 0.3, z, Math.cos(a) * 1.8, 4.5 + Math.random() * 3, Math.sin(a) * 1.8, CRAYONES[i % 6], 0.07, 1.0, 9); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; estrellita(x, y + 0.3, z, Math.cos(a) * 2.6, 3 + Math.random() * 2, Math.sin(a) * 2.6, i % 2 ? 0xffe14a : 0xffffff, 0.42, 0.7); }
  }
  function hojas(x, y, z) {
    sacudir(0.12);
    for (let i = 0; i < 12; i++) { const a = Math.random() * 6.28; gota(x, y, z, Math.cos(a) * 2.6, 2 + Math.random() * 3.5, Math.sin(a) * 2.6, i % 3 ? 0x58b85c : 0x8fd46a, 0.08 + Math.random() * 0.06, 0.8, 8); }
  }
  function brillo(x, y, z, color = 0xffe14a) {
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; estrellita(x, y, z, Math.cos(a) * 1.5, 1.8 + Math.random(), Math.sin(a) * 1.5, i % 2 ? color : 0xffffff, 0.3, 0.5); }
  }
  function dolor() { sacudir(0.6); frenar(0.07); elGolpe.classList.add("ya"); requestAnimationFrame(() => requestAnimationFrame(() => elGolpe.classList.remove("ya"))); }
  function polvo(x, y, z, n, color) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28; gota(x + Math.cos(a) * 0.15, y + 0.05, z + Math.sin(a) * 0.15, Math.cos(a) * 1.1, 0.7 + Math.random() * 0.8, Math.sin(a) * 1.1, color, 0.07 + Math.random() * 0.05, 0.4, 1.5); }
  }

  const ant = { x: 0, z: 0, alto: 0, paso: 0 };
  function tick(real, dt, t) {
    // gotas
    for (let i = 0; i < NG; i++) {
      const d = dg[i]; if (d.vida <= 0) continue;
      d.vida -= real; d.vy -= d.grav * real; d.x += d.vx * real; d.y += d.vy * real; d.z += d.vz * real;
      const k = Math.max(0, d.vida / d.vida0), e = d.vida <= 0 ? 0 : d.tam * (0.35 + 0.65 * k);
      gotas.setMatrixAt(i, M.makeScale(e, e, e).setPosition(d.x, d.y, d.z));
    }
    gotas.instanceMatrix.needsUpdate = true;
    // estrellitas
    for (let i = 0; i < NS; i++) {
      const d = ds[i]; if (d.vida <= 0) continue;
      d.vida -= real; d.vy -= 5 * real; d.x += d.vx * real; d.y += d.vy * real; d.z += d.vz * real; d.giro += d.vg * real;
      const k = Math.max(0, d.vida / d.vida0), e = d.vida <= 0 ? 0 : d.tam * Math.min(1, (1 - k) * 6) * (0.3 + 0.7 * k);
      Q.copy(camera.quaternion).multiply(QZ.setFromAxisAngle(EJEZ, d.giro));
      estrellitas.setMatrixAt(i, M.compose(P0.set(d.x, d.y, d.z), Q, S.setScalar(e)));
    }
    estrellitas.instanceMatrix.needsUpdate = true;
    for (const a of anillos) {
      if (a.vida <= 0) continue;
      a.vida -= real; const k = 1 - Math.max(0, a.vida / a.dur), e = a.radio * (0.2 + 0.8 * (1 - (1 - k) * (1 - k)));
      a.m.scale.setScalar(e); a.m.material.opacity = (1 - k) * 0.85; if (a.vida <= 0) a.m.visible = false;
    }
    for (const p of pums) {
      if (p.vida <= 0) continue;
      p.vida -= real; const k = 1 - Math.max(0, p.vida / 0.24), e = p.tam * (k < 0.3 ? 0.4 + k * 2.6 : 1.18 - (k - 0.3) * 0.25);
      p.m.scale.set(e, e, 1); p.m.material.opacity = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4; if (p.vida <= 0) p.m.visible = false;
    }
    for (const a of avisos) {
      if (a.vida <= 0) continue;
      a.vida -= real; const k = 1 - Math.max(0, a.vida / 0.7), e = k < 0.15 ? k / 0.15 * 1.1 : 0.9;
      a.m.scale.set(e, e, 1); a.m.position.y = a.y + k * 0.35; a.m.material.opacity = k > 0.75 ? (1 - k) * 4 : 1; if (a.vida <= 0) a.m.visible = false;
    }
    // tajo
    if (tajoT >= 0) {
      tajoT += real;
      const k = (tajoT - 0.1) / 0.3;
      tajoM.visible = k > 0 && k < 1;
      if (tajoM.visible) { matTajo.uniforms.p.value = k; tajoM.position.set(J.x, suelo(J.x, J.z) + J.alto + 0.72, J.z); tajoM.rotation.set(0.12, J.rumbo, -0.22, "YXZ"); tajoM.scale.setScalar(P.crayon ? 1.3 : 1); }
      if (k >= 1) tajoT = -1;
    }
    // pasos y aterrizaje
    if (jugando && !cine.activa && dt > 0) {
      const mov = Math.hypot(J.x - ant.x, J.z - ant.z), piso = suelo(J.x, J.z), col = enCueva ? 0xd9d0ea : 0xf3ead0;
      if (J.alto > 0) ant.pico = Math.max(ant.pico || 0, J.alto);
      if (ant.alto > 0 && J.alto === 0) { if (ant.pico > 0.3) { polvo(J.x, piso, J.z, 9, col); anillo(J.x, piso + 0.05, J.z, 0xffffff, 0.9, 0.28); } ant.pico = 0; }
      if (J.alto === 0 && mov < 1 && mov / dt > 5.2) { ant.paso -= dt; if (ant.paso <= 0) { ant.paso = 0.17; polvo(J.x, piso, J.z, 2, col); } }
    }
    ant.x = J.x; ant.z = J.z; ant.alto = J.alto;
    // motas alrededor de la camara
    const bx = camera.position.x, by = enCueva ? CUE.y : suelo(J.x, J.z), bz = camera.position.z;
    for (let i = 0; i < NM; i++) {
      const s = semillas[i], w = t * 0.25;
      motas[i * 3] = bx + ((((s[0] + Math.sin(w + s[3]) * 1.5 - bx) % 30) + 30) % 30) - 15;
      motas[i * 3 + 1] = by + 0.3 + ((s[1] + t * 0.12 + Math.sin(w * 2 + s[3]) * 0.3) % (enCueva ? 5.5 : 6));
      motas[i * 3 + 2] = bz + ((((s[2] + Math.cos(w + s[3]) * 1.5 - bz) % 30) + 30) % 30) - 15;
    }
    geoMotas.attributes.position.needsUpdate = true;
    matMotas.color.set(enCueva ? 0xffe9a0 : 0xffffff); matMotas.size = enCueva ? 0.11 : 0.15;
    puntos.visible = cine.lugar !== "sala";
    // mariposas: dan vueltas cerca; si Santino se aleja, se mudan adelante suyo
    for (const m of mariposas) {
      if (Math.hypot(m.cx - J.x, m.cz - J.z) > 26) { m.cx = J.x + Math.sin(J.rumbo + m.f) * 12; m.cz = J.z + Math.cos(J.rumbo + m.f) * 12; }
      const a = t * 0.7 + m.f, x = m.cx + Math.sin(a) * m.r + Math.sin(a * 2.3) * 0.6, z = m.cz + Math.cos(a * 0.8) * m.r;
      m.g.visible = !enCueva && cine.lugar !== "sala";
      m.g.rotation.y = Math.atan2(x - m.g.position.x, z - m.g.position.z);
      m.g.position.set(x, hT(x, z) + 1.1 + Math.sin(t * 2 + m.f) * 0.35, z);
      const ala = Math.sin(t * 22 + m.f) * 1.0; m.a.rotation.y = -ala; m.b.rotation.y = ala;
    }
    trauma = Math.max(0, trauma - real * 1.9);
  }
  return {
    gota, estrellita, anillo, tajo, matTajo, estrellitas, matMotas, impacto, estallido, hojas, brillo, dolor, polvo, aviso, sacudir, frenar, tick,
    dt(dt, real) { if (freno > 0) { freno -= real; return 0; } return dt; },
    antes(t) {
      const a = trauma * trauma * menosMov; hayTem = a > 0.0004;
      if (!hayTem) { tembl.set(0, 0, 0); return; }
      tembl.set(ruidoT(t, 61, 1), ruidoT(t, 67, 2), ruidoT(t, 57, 3) * 0.5).multiplyScalar(a * 0.065);
      camera.position.add(tembl); qTem.copy(camera.quaternion);
      camera.rotateX(ruidoT(t, 53, 4) * a * 0.017); camera.rotateY(ruidoT(t, 47, 5) * a * 0.017); camera.rotateZ(ruidoT(t, 43, 6) * a * 0.028);
    },
    despues() { camera.position.sub(tembl); if (hayTem) camera.quaternion.copy(qTem); },
    trauma: () => trauma,
  };
})();

// brillo de borde en los personajes: los despega del fondo
{
  const borde = (shader) => {
    // Reducir apenas el desenfoque de los detalles sin desactivar los mipmaps.
    const dibujo = THREE.ShaderChunk.map_fragment.replace("texture2D( map, vMapUv )","texture2D( map, vMapUv, -0.32 )");
    shader.fragmentShader = shader.fragmentShader.replace("#include <map_fragment>", dibujo);
    shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>",
      `float bordeLuz = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
       outgoingLight += diffuseColor.rgb * smoothstep(0.6, 0.68, bordeLuz) * 0.3;
       #include <opaque_fragment>`);
  };
  const conBorde = (raiz) => raiz && raiz.traverse((o) => { if (o.isMesh && o.material && o.material.isMeshToonMaterial && o.material.map) { const previo = o.material.onBeforeCompile; o.material.onBeforeCompile = (sh, r) => { previo.call(o.material, sh, r); borde(sh); }; o.material.needsUpdate = true; } });
  [santino, kira, lola].forEach(conBorde);
  for (const k in NPC) conBorde(NPC[k] && NPC[k].p);
  AL_VESTIR.push(conBorde);
}

// los borrones con cara de traviesos y una mancha de tinta debajo
{
  const matMancha = new THREE.MeshBasicMaterial({ color: 0x241c3a, transparent: true, opacity: 0.32, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const geoMancha = new THREE.CircleGeometry(0.78, 20); geoMancha.rotateX(-Math.PI / 2);
  for (const b of borrones) {
    const m = new THREE.Mesh(geoMancha, matMancha); m.position.y = 0.04; b.g.add(m);
  }
}

// la cueva, con mas vida: piso pintado, cristales que brillan, hongos y rayos de luz
const cuevaViva = { halos: [], rayos: [] };
{
  const g = new THREE.Group(); g.position.copy(CUE); scene.add(g);
  const az = mulberry32(11), A = (a, b) => a + (b - a) * az();
  const W = 384, H = 1216, aX = (x) => (x + 5.7) / 11.4 * W, aZ = (z) => (z + 29) / 36 * H;
  const GRUPOS = [[-4.6, 3, 0x7fe8ff], [4.5, -2, 0xff9de0], [-4.5, -8, 0xfff07a], [4.6, -14, 0xa6ff9d], [-4.6, -20.5, 0xff9de0], [4.5, -26, 0x7fe8ff], [-4.4, -27, 0xfff07a]];
  const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  x.fillStyle = "#a79bbd"; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { x.fillStyle = ["rgba(120,108,150,.35)", "rgba(190,180,214,.35)", "rgba(96,86,128,.28)"][i % 3]; x.beginPath(); x.ellipse(A(0, W), A(0, H), A(8, 34), A(5, 20), A(0, 3), 0, 7); x.fill(); }
  // caminito de piedras claras por el medio
  for (let z = 5; z > -29; z -= 1.15) { x.fillStyle = "rgba(226,219,242,.8)"; x.strokeStyle = "rgba(84,74,112,.55)"; x.lineWidth = 3; x.beginPath(); x.ellipse(aX(Math.sin(z * 0.9) * 0.5), aZ(z), A(15, 21), A(10, 13), A(-0.4, 0.4), 0, 7); x.fill(); x.stroke(); }
  // la luz de los cristales y de la salida, pintada en el piso
  const charco = (px, pz, r, col) => { const gr = x.createRadialGradient(aX(px), aZ(pz), 0, aX(px), aZ(pz), r); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(aX(px) - r, aZ(pz) - r, r * 2, r * 2); };
  for (const [px, pz, col] of GRUPOS) charco(px, pz, 120, "#" + new THREE.Color(col).getHexString() + "aa");
  charco(0, -28, 230, "rgba(255,247,200,.95)");
  // rayuela y garabatos de tiza
  x.strokeStyle = "rgba(255,255,255,.75)"; x.lineWidth = 5; x.lineCap = "round";
  for (let i = 0; i < 5; i++) x.strokeRect(aX(-3.4), aZ(1.6 - i * 0.9), 30, 28);
  const tPiso = new THREE.CanvasTexture(c); tPiso.colorSpace = THREE.SRGBColorSpace; tPiso.anisotropy = 4;
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 36), new THREE.MeshToonMaterial({ map: tPiso, gradientMap }));
  acabado(piso.material,"piedra");
  piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0.012, -11); piso.receiveShadow = true; g.add(piso);
  // racimos de cristales con halo
  const texHalo = (() => { const k = document.createElement("canvas"); k.width = k.height = 64; const y = k.getContext("2d"); const gr = y.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,.9)"); gr.addColorStop(0.35, "rgba(255,255,255,.35)"); gr.addColorStop(1, "rgba(255,255,255,0)"); y.fillStyle = gr; y.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(k); })();
  GRUPOS.forEach(([px, pz, col], i) => {
    const mat = new THREE.MeshBasicMaterial({ color: col }), claro = new THREE.MeshBasicMaterial({ color: new THREE.Color(col).lerp(new THREE.Color(0xffffff), 0.55) }); BRILLA.push([mat, 1.45], [claro, 1.45]);
    for (let j = 0; j < 4; j++) {
      const h = A(0.7, 1.7) * (j ? 0.7 : 1.15), m = new THREE.Mesh(new THREE.ConeGeometry(h * 0.2, h, 5), j % 2 ? claro : mat);
      m.position.set(px + A(-0.45, 0.45), h / 2 - 0.05, pz + A(-0.5, 0.5)); m.rotation.set(A(-0.35, 0.35), A(0, 3), A(-0.35, 0.35)); g.add(m);
      m.add(new THREE.Mesh(m.geometry, outlineMat(0.03)));
    }
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    halo.position.set(px * 0.93, 0.9, pz); halo.scale.setScalar(4.2); g.add(halo); cuevaViva.halos.push({ m: halo, f: i * 1.3 });
  });
  // hongos de colores
  const sombrero = new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  [[-3.9, 0.5, 0xe8553f], [3.6, 4.2, 0xf08a3c], [3.9, -7, 0xe8553f], [-3.8, -13.5, 0xb06fd8], [-2.9, -15.2, 0xe8553f], [3.9, -20.5, 0xf08a3c], [-3.7, -25.2, 0xb06fd8], [2.6, -27.6, 0xe8553f]].forEach(([px, pz, col], i) => {
    const s = 0.75 + (i % 3) * 0.28, h = new THREE.Group();
    part(h, new THREE.CylinderGeometry(0.1, 0.14, 0.42, 8), 0xfff4dc, [0, 0.21, 0]);
    part(h, sombrero, col, [0, 0.38, 0], { s: [0.36, 0.28, 0.36] });
    for (let j = 0; j < 4; j++) { const a = j * 1.57 + i; part(h, sph(0.05), 0xffffff, [Math.cos(a) * 0.2, 0.56, Math.sin(a) * 0.2], { outline: false }); }
    h.position.set(px, 0, pz); h.scale.setScalar(s); g.add(h);
  });
  // rayos de luz que entran por la salida
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5 + i * 0.25, 11), new THREE.MeshBasicMaterial({ color: 0xfff3b8, transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    m.position.set(-1.2 + i * 0.8, 1.9, CZ.fin + 5.2); m.rotation.set(-Math.PI / 2 + 0.16, 0, (i - 1.5) * 0.12); g.add(m); cuevaViva.rayos.push({ m, f: i * 2.1 });
  }
}
function animarCueva(t) {
  for (const h of cuevaViva.halos) h.m.material.opacity = 0.55 + Math.sin(t * 1.6 + h.f) * 0.2;
  for (const r of cuevaViva.rayos) r.m.material.opacity = 0.09 + Math.sin(t * 0.9 + r.f) * 0.05;
}


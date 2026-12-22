// ---------- escena ----------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
const HORIZON = new THREE.Color(0xcfeeff);
scene.fog = new THREE.Fog(HORIZON, 70, 560);
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 1500);

// luces
scene.add(new THREE.HemisphereLight(0xe5f3ff, 0xc3a592, 1.56));
const sun = new THREE.DirectionalLight(0xffefd4, 2.35);
sun.position.set(-28, 46, 14);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 140 });
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.03;
scene.add(sun);

// sombreado de dibujo animado
const steps = new Uint8Array([105, 165, 225, 255]);
const gradientMap = new THREE.DataTexture(steps, 4, 1, THREE.RedFormat);
gradientMap.minFilter = gradientMap.magFilter = THREE.NearestFilter;
gradientMap.needsUpdate = true;
// lo que brilla con el posproceso (etapa 3): [material, cuanto]
const BRILLA = [];
const matCache = new Map();
function toon(color, extra) {
  if (extra) return new THREE.MeshToonMaterial({ color, gradientMap, ...extra });
  if (!matCache.has(color)) matCache.set(color, new THREE.MeshToonMaterial({ color, gradientMap }));
  return matCache.get(color);
}
// contorno oscuro (casco invertido)
// se comparte uno por grosor: nadie le cambia el grosor después, así no se crean materiales repetidos
const outlineCache = new Map();
function outlineMat(th) {
  if (!outlineCache.has(th)) outlineCache.set(th, outlineNuevo(th));
  return outlineCache.get(th);
}
function outlineNuevo(th) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { th: { value: th } },
    vertexShader: `#include <common>
#include <skinning_pars_vertex>
#include <morphtarget_pars_vertex>
uniform float th;
void main(){
  vec3 transformed = position;
  #include <morphtarget_vertex>
  transformed += normalize(normal) * th;
  #include <skinbase_vertex>
  #include <skinning_vertex>
  gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed,1.0);
}`,
    fragmentShader: `void main(){ gl_FragColor = vec4(0.0153,0.0085,0.006,1.0);
#include <colorspace_fragment>
}`,
  });
}
// el mismo borde, para piezas que se dibujan repetidas (InstancedMesh)
function bordeInst(th) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms: { th: { value: th } },
    vertexShader: `uniform float th;
void main(){
  vec4 p = vec4(position + normalize(normal) * th, 1.0);
  #ifdef USE_INSTANCING
  p = instanceMatrix * p;
  #endif
  gl_Position = projectionMatrix * modelViewMatrix * p;
}`,
    fragmentShader: `void main(){ gl_FragColor = vec4(0.0153,0.0085,0.006,1.0);
#include <colorspace_fragment>
}`,
  });
}
const OUT = outlineMat(0.014);
function part(parent, geo, color, pos, opt = {}) {
  const m = new THREE.Mesh(geo, typeof color === "number" ? toon(color) : color);
  m.position.set(...pos);
  if (opt.s) m.scale.set(...opt.s);
  if (opt.r) m.rotation.set(...opt.r);
  m.castShadow = true; m.receiveShadow = true;
  if (opt.outline !== false) m.add(new THREE.Mesh(geo, opt.outlineMat || OUT));
  parent.add(m);
  return m;
}
const sph = (r) => r < .18 ? new THREE.SphereGeometry(r, 9, 6) : r < .65 ? new THREE.SphereGeometry(r, 15, 10) : new THREE.SphereGeometry(r, 24, 16);
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 8, 20);

// ---------- cielo ----------
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(1200, 48, 24),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(0x2f7fe6) }, mid: { value: new THREE.Color(0x7cc4f7) }, hor: { value: HORIZON }, sunDir: { value: sun.position.clone().normalize() } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 top; uniform vec3 mid; uniform vec3 hor; uniform vec3 sunDir; varying vec3 vDir;
      void main(){ float h = clamp(vDir.y, 0.0, 1.0);
        vec3 c = mix(hor, mid, smoothstep(0.0, 0.22, h)); c = mix(c, top, smoothstep(0.18, 0.800, h));
        float s = max(dot(normalize(vDir), sunDir), 0.0); c += vec3(1.0,0.900,0.600) * pow(s, 24.0) * 0.350;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
scene.add(sky);

// nubes
const cloudMat = toon(0xffffff, { fog: false });
for (let i = 0; i < 16; i++) {
  const g = new THREE.Group();
  const n = 4 + Math.floor(rnd() * 4);
  for (let j = 0; j < n; j++) {
    const m = new THREE.Mesh(sph(1), cloudMat);
    m.position.set(R(-1.800, 1.800) * 1.300, R(-0.2, 0.350), R(-0.600, 0.600));
    m.scale.setScalar(R(0.700, 1.300));
    g.add(m);
  }
  let off = R(0.220, 1.250); if (i % 2) off = -off;
  const a = off - Math.PI / 2, d = R(480, 820);
  g.position.set(Math.cos(a) * d, R(150, 250), Math.sin(a) * d);
  g.scale.set(R(22, 40), R(9, 14), R(16, 26));
  scene.add(g);
}

// ---------- terreno ----------
{
  const geo = new THREE.PlaneGeometry(1200, 1200, 280, 280);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  const col = new Float32Array(p.count * 3);
  const cA = new THREE.Color(0x458e47), cB = new THREE.Color(0x9fc657), cS = new THREE.Color(0xe9dc9f), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), h = hT(x, z);
    p.setY(i, h);
    const n = 0.5 + 0.5 * Math.sin(x * 0.05 + Math.sin(z * 0.04) * 2);
    c.copy(cA).lerp(cB, n);
    c.lerp(cS, 1 - smooth(-8.200, -6.200, h));
    tintaSuelo(x, z, h, c);
    col.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap }));
  acabado(ground.material,"pasto");
  ground.receiveShadow = true;
  scene.add(ground);

  // Bandas turquesas en el mar. Solo cambia un uniforme y no se renderiza la escena dos veces.
  const mar = new THREE.ShaderMaterial({
    transparent:true, depthWrite:false, uniforms:{reloj:{value:0}, cielo:{value:HORIZON}, ondas:{value:muestras("mancha")}},
    vertexShader:`varying vec3 mundo;
      void main(){vec4 p=modelMatrix*vec4(position,1.); mundo=p.xyz; gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`varying vec3 mundo;uniform float reloj;uniform vec3 cielo;uniform sampler2D ondas;
      void main(){
        vec2 p=mundo.xz;float d=length(cameraPosition-mundo);
        float r=sin(p.y*.61 + 1.7*sin(p.x*.22+reloj*.66)+reloj*.71);
        float s=sin(p.x*.7+sin(p.y*.54-reloj*.92)+reloj*.48);
        float brillo=smoothstep(1.6,1.91,r+s);
        brillo+=texture2D(ondas,(p+vec2(r,s)*.55)/13.+reloj*vec2(.021,.027)).b*.78;
        vec3 tinta=mix(vec3(.028,.31,.59),vec3(.062,.56,.67),.53+.3*s+.17*r);
        vec3 vista=normalize(cameraPosition-mundo);
        tinta=mix(tinta,cielo,.38*pow(1.-clamp(vista.y,0.,1.),4.));
        float cresta=sin(p.x*.52+p.y*1.54+reloj*1.8+s*1.2);
        brillo+=.53*smoothstep(.88,.99,cresta)*smoothstep(.36,.88,r);
        tinta+=vec3(.33,.36,.28)*brillo*(1.-smoothstep(25.,124.,d));
        gl_FragColor=vec4(mix(tinta,cielo,smoothstep(86.,540.,d)),.92);
        #include <colorspace_fragment>
      }`
  });
  scene.userData.mar=mar;
  const water = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400),mar);
  water.rotation.x = -Math.PI / 2; water.position.y = -6.93; // justo donde Santino ya no puede pasar: lo frena el agua, no una pared invisible
  scene.add(water);
}

// camino de tierra
const trazoCamino = caminoPintado();
{
  const pos = [], idx = [], uv = [];
  let k = 0;
  for (let z = 14; z >= -260; z -= 1) {
    const x = pathX(z), w = 1.64 + 0.064 * Math.sin(z*1.11) + 0.083 * Math.cos(z*0.48);
    uv.push(0,k/8,1,k/8);
    pos.push(x - w, hT(x - w, z) + 0.13, z, x + w, hT(x + w, z) + 0.13, z);
    if (k > 0) { const a = (k - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    k++;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, toon(0xffffff, { map: trazoCamino, side: THREE.DoubleSide }));
  m.receiveShadow = true;
  scene.add(m);
}


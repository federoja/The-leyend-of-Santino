// ---------- animacion por huesos, encima de los clips: salto, inclinacion, miradas y saludos ----------
const HUESOS = (() => {
  const q = new THREE.Quaternion(), qp = new THREE.Quaternion(), qd = new THREE.Quaternion(), eje = new THREE.Vector3(), qPiv = new THREE.Quaternion();
  const NOMBRES = ["Head", "NeckTwist01", "Spine01", "Spine02", "R_Upperarm", "R_Forearm", "R_Hand", "L_Upperarm", "L_Forearm", "L_Thigh", "R_Thigh", "L_Calf", "R_Calf", "L_Foot", "R_Foot"];
  const de = (raiz) => raiz.userData.hs || (raiz.userData.hs = Object.fromEntries(NOMBRES.map((n) => [n, raiz.getObjectByName(n)])));
  // gira un hueso alrededor de un eje del personaje: X = su izquierda, Y = arriba, Z = adelante
  function girar(raiz, hueso, ex, ey, ez, ang) {
    if (!hueso || !ang) return;
    raiz.getWorldQuaternion(qPiv); eje.set(ex, ey, ez).applyQuaternion(qPiv);
    qd.setFromAxisAngle(eje, ang);
    hueso.parent.getWorldQuaternion(qp);
    q.copy(qp).invert().multiply(qd).multiply(qp);
    hueso.quaternion.premultiply(q);
  }
  const S = { aire: 0, estira: 0, vEstira: 0, inclina: 0, rolido: 0, rumbo: 0, alto: 0, x: 0, z: 0, zancada: 0, vel: 0, esp: 0, vEsp: 0 };
  // pose de reposo de cada hueso (antes de cualquier animacion): sirve para agrandar el balanceo de las piernas
  santino.traverse((b) => { if (b.isBone) b.userData.q0 = b.quaternion.clone(); });
  const qa = new THREE.Quaternion(), qi = new THREE.Quaternion();
  // El mezclador omite canales constantes. Restaurar TODOS los huesos
  // retocados evita que un gesto se acumule incluso al quedar quieto.
  const cuerpo=santino.userData.modelo;
  const postura=["Head","Spine01","Spine02","L_Forearm","R_Forearm","L_Upperarm","R_Upperarm","L_Thigh","R_Thigh","L_Calf","R_Calf","L_Foot","R_Foot"]
    .map(k=>de(santino)[k]).filter(Boolean).map(h=>[h,new THREE.Quaternion()]);
  let baseY=0,aplicada=false;
  S.contacto=0;S.impacto=0;S.torsion=0;S.quieto=1;
  const posesFamilia=[];
  let escucha=0,asiente=0;
  function restaurar(){
    if(aplicada){
      for(const [h,base] of postura)h.quaternion.copy(base);
      cuerpo.position.y=baseY;aplicada=false;
    }
    // Algunos clips no animan el cuello. Evitar sumar la mirada al cuadro anterior.
    for(const [h,q] of posesFamilia)h.quaternion.copy(q);
    posesFamilia.length=0;
  }
  // Al tocar tierra las rodillas avanzan y los tobillos compensan la
  // rotación. Bajar sólo la malla lo que subió el pie que apoya.
  const pie=new THREE.Vector3();
  function apoyo(h){
    const izq=santino.worldToLocal(h.L_Foot.getWorldPosition(pie)).y;
    return Math.min(izq,santino.worldToLocal(h.R_Foot.getWorldPosition(pie)).y);
  }
  function amortiguar(h,f){
    if(f<.002||!h.L_Foot||!h.R_Foot)return;
    const y=apoyo(h);
    for(const lado of ["L","R"]){
      girar(santino,h[lado+"_Thigh"],1,0,0,-.39*f);
      girar(santino,h[lado+"_Calf"],1,0,0,.82*f);
      girar(santino,h[lado+"_Foot"],1,0,0,-.43*f);
    }
    cuerpo.position.y+=THREE.MathUtils.clamp(y-apoyo(h),-.055,.018);
    girar(santino,h.Spine02,1,0,0,.135*f);
    girar(santino,h.Head,1,0,0,-.085*f);
    girar(santino,h.L_Upperarm,0,0,1,.19*f);
    girar(santino,h.R_Upperarm,0,0,1,-.19*f);
  }
  // multiplica cuanto se aparta un hueso de su reposo (k > 1: el mismo movimiento, mas grande)
  function ampliar(hueso, k) {
    const q0 = hueso && hueso.userData.q0; if (!q0) return;
    qa.copy(q0).invert().multiply(hueso.quaternion); qi.identity().slerp(qa, k);
    hueso.quaternion.copy(q0).multiply(qi);
  }
  // Rodada: se hace una bolita y da una vuelta entera alrededor de la panza, sin despegarse del piso.
  const adelante=new THREE.Vector3();
  function rodada(h,k){
    const f=THREE.MathUtils.smoothstep(k,0,.2)*(1-THREE.MathUtils.smoothstep(k,.78,1)), ang=Math.PI*2*THREE.MathUtils.smoothstep(k,.03,.97), alto=.5-.13*f+.24*Math.sin(ang/2)**2;
    for(const l of ["L","R"]){
      girar(santino,h[l+"_Thigh"],1,0,0,-1.75*f);girar(santino,h[l+"_Calf"],1,0,0,2*f);girar(santino,h[l+"_Foot"],1,0,0,.3*f);
      girar(santino,h[l+"_Upperarm"],1,0,0,-.75*f);girar(santino,h[l+"_Forearm"],1,0,0,-.7*f);
    }
    girar(santino,h.Spine01,1,0,0,.3*f);girar(santino,h.Spine02,1,0,0,.35*f);girar(santino,h.Head,1,0,0,.4*f);
    santino.rotation.set(ang,santino.rotation.y,0,"YXZ");
    adelante.set(Math.sin(santino.rotation.y),0,Math.cos(santino.rotation.y));
    santino.position.y+=alto-.5*Math.cos(ang);santino.position.addScaledVector(adelante,-.5*Math.sin(ang));
  }
  // Espadazos 1 y 2: el cuerpo toma envión, gira con la espada y da un paso; después vuelve.
  function espadazo(h,k){
    const s=THREE.MathUtils.smoothstep, envion=s(k,0,.09)*(1-s(k,.09,.17)), corte=s(k,.1,.2)*(1-s(k,.24,J.durAtq)), g=J.combo===1?1.25:1;
    const y=apoyo(h), giro=(.5*corte-.36*envion)*g;
    girar(santino,h.R_Thigh,1,0,0,-.42*corte);girar(santino,h.R_Calf,1,0,0,.34*corte);
    girar(santino,h.L_Thigh,1,0,0,.3*corte);girar(santino,h.L_Calf,1,0,0,.16*corte);
    cuerpo.position.y+=THREE.MathUtils.clamp(y-apoyo(h),-.06,.02);
    girar(santino,h.Spine01,0,1,0,giro*.5);girar(santino,h.Spine02,0,1,0,giro*.7);girar(santino,h.Spine02,1,0,0,.16*corte-.1*envion);
    girar(santino,h.Head,0,1,0,-giro*.95);
  }
  // Salto: una rodilla arriba al subir, piernas que buscan el piso al bajar y estiradas para atrás al planear.
  function enElAire(h,a){
    const sube=THREE.MathUtils.smoothstep(J.vy,-4.5,2)*a*(1-S.planea), baja=THREE.MathUtils.smoothstep(-J.vy,1.5,6)*a*(1-S.planea), planea=S.planea*a;
    girar(santino,h.L_Thigh,1,0,0,-1.3*sube-.62*baja+.45*planea);girar(santino,h.L_Calf,1,0,0,1.45*sube+.4*baja+.35*planea);
    girar(santino,h.R_Thigh,1,0,0,.5*sube-.3*baja+.62*planea);girar(santino,h.R_Calf,1,0,0,.95*sube+.5*baja+.2*planea);
    girar(santino,h.L_Foot,1,0,0,.25*sube);girar(santino,h.R_Foot,1,0,0,.4*sube+.4*planea);
    girar(santino,h.L_Upperarm,0,0,1,.1*sube);girar(santino,h.R_Upperarm,0,0,1,-.1*sube);
    girar(santino,h.Spine02,1,0,0,-.1*sube+.1*baja);
  }
  // Juntar algo: la mano izquierda (la de la espada no) baja a buscarlo y lo lleva al morral. Va encima de lo
  // que esté haciendo: corriendo es apenas un manotazo, parado se agacha. Nunca frena a Santino.
  function juntar(h,k,quieto){
    const s=THREE.MathUtils.smoothstep, baja=s(k,0,.32)*(1-s(k,.42,.85)), guarda=s(k,.38,.62)*(1-s(k,.72,1)), f=.45+.55*quieto;
    if(quieto>.05)amortiguar(h,1.5*baja*quieto);
    girar(santino,h.Spine01,1,0,0,.34*baja*f);girar(santino,h.Spine02,1,0,0,.36*baja*f);girar(santino,h.Spine02,0,1,0,-.22*baja+.2*guarda);
    girar(santino,h.Head,1,0,0,-.2*baja*f);
    girar(santino,h.L_Upperarm,1,0,0,-.95*baja-.35*guarda);girar(santino,h.L_Forearm,1,0,0,-.25*baja-1.35*guarda);
  }
  const ejeEsp = new THREE.Vector3(1, 0, 0), qEsp = new THREE.Quaternion();
  // Los chicos: elige la animacion segun lo que estan haciendo y suma los giros que pide el juego (cabeza, brazos al dibujar o levantar la mano)
  let cuadro = 0; const RECTO = Math.PI / 2;
  function animarNene(n, i, real, dt, t) {
    const u = n.userData; if (!u.mix) return;
    const m = n.matrixWorld.elements, d = Math.hypot(camera.position.x - m[12], camera.position.z - m[14]), ver = d < DIST.nenes;
    if (u.cuerpo.visible !== ver) u.cuerpo.visible = ver;
    const vel = dt > 0 && u.px !== undefined ? Math.hypot(n.position.x - u.px, n.position.z - u.pz) / dt : 0; u.px = n.position.x; u.pz = n.position.z;
    u.vel = (u.vel || 0) + ((vel < 14 ? vel : 0) - (u.vel || 0)) * Math.min(1, real * 12);
    if (!ver || !n.visible) return;
    const conBorde = d < DIST.bordes; if (u.conBorde !== conBorde) { u.conBorde = conBorde; for (const o of u.bordes) o.visible = conBorde; }
    const sentado = u.piernas[0].rotation.x < -1.2, [bd, bi] = u.brazos, derecha = bd.rotation.x < -2 && !sentado, izquierda = bi.rotation.z > 1, fiesta = izquierda && bd.rotation.z < -1;
    let est = sentado ? "sentado" : u.vel > 0.7 ? "correr" : fiesta ? "festejo" : derecha || izquierda ? "saludo" : dlg.abierto && elDlgQuien.textContent === u.nombre ? "charla" : "quieto";
    if (!u.acc[est]) est = "quieto"; if (!u.acc[est]) return;
    if (est !== u.accAhora) { u.acc[est].reset().setEffectiveWeight(1).fadeIn(0.22).play(); if (u.acc[u.accAhora]) u.acc[u.accAhora].fadeOut(0.22); u.accAhora = est; }
    if (est === "correr") u.acc.correr.timeScale = Math.max(0.7, Math.min(2.2, u.vel / (2.2 * u.altura)));
    // de lejos alcanza con moverlos un cuadro de cada tres
    u.debe = (u.debe || 0) + real; if (d > 30 && (cuadro + i) % 3) return;
    u.rostro?.antes?.();
    if (u.tocados) for (const [h, q0] of u.tocados) h.quaternion.copy(q0);
    u.mix.update(u.debe); u.debe = 0;
    const h = de(n); u.tocados = u.tocados || ["Head", "L_Upperarm", "R_Upperarm", "L_Forearm", "R_Forearm"].filter((k) => h[k]).map((k) => [h[k], new THREE.Quaternion()]);
    for (const [b, q0] of u.tocados) q0.copy(b.quaternion);
    const mod = n.userData.modelo; if (u.y0 === undefined) u.y0 = mod.position.y; mod.position.y = u.y0 + (sentado ? 0.09 / n.scale.y : 0);
    const c = u.cabeza.rotation; girar(n, h.Head, 1, 0, 0, c.x); girar(n, h.Head, 0, 1, 0, c.y); girar(n, h.Head, 0, 0, 1, c.z);
    if (sentado) {
      // los brazos salen de la pose en T del modelo: se bajan y despues van para adelante lo que pide la escena
      const dib = cine.lugar === "sala" && clase.dibujan && !u.charla && !u.mano;
      [["R", bd, -1, dib ? -0.85 : u.mano > 0 ? -0.1 : -0.35], ["L", bi, 1, dib ? -0.7 : -0.35]].forEach(([l, b, s, codo], k2) => {
        if (u.fijos.includes(l)) return; const ar = h[l + "_Upperarm"], an = h[l + "_Forearm"];
        u.codos[k2].rotation.x += (codo - u.codos[k2].rotation.x) * Math.min(1, real * 8);
        ar.quaternion.copy(ar.userData.q0); an.quaternion.copy(an.userData.q0);
        girar(n, ar, 0, 0, 1, -s * (RECTO - 0.3)); girar(n, ar, 1, 0, 0, b.rotation.x); girar(n, an, 1, 0, 0, u.codos[k2].rotation.x);
      });
    } else if (est === "saludo" && u.fijos === "R") { girar(n, h.L_Upperarm, 0, 0, 1, 1.9); girar(n, h.L_Forearm, 0, 0, 1, 0.35 + Math.sin(t * 9) * 0.35); }
    else if (d < DIST.detalle) {
      const quiere = Math.hypot(J.x - m[12], J.z - m[14]) < 7 && est !== "correr" ? Math.max(-0.9, Math.min(0.9, difAng(Math.atan2(J.x - m[12], J.z - m[14]), Math.atan2(m[8], m[10])))) : 0;
      u.mira = (u.mira || 0) + (quiere - (u.mira || 0)) * Math.min(1, real * 5); girar(n, h.Head, 0, 1, 0, u.mira * 0.7);
    }
    if (u.rostro?.tick && d < DIST.detalle) {
      const habla = dlg.abierto && elDlgQuien.textContent === u.nombre;
      const saluda = est === "saludo";
      const animo = apertura.animo(u.nombre) || (habla ? expresionSantino() || "alegría" : saluda || est === "festejo" || est === "correr" ? "alegría" : "");
      u.rostro.tick(t, Math.min(.07,real), habla ? nivelDialogo(t) : 0, animo, sentado ? c.y : u.mira || 0, saluda, habla);
    }
  }
  function tick(real, dt, t) {
    const k = (v) => Math.min(1, real * v);
    // --- Santino
    if (jugando && !cine.activa) {
      const h = de(santino), enAire = J.alto > 0.03;
      for(const [hueso,base] of postura)base.copy(hueso.quaternion);
      baseY=cuerpo.position.y;aplicada=true;
      // paso mas largo al caminar y trotar: el clip de Santino da pasitos cortos para lo que avanza
      const anda = (animActual === "caminar" || animActual === "correr") && !enAire;
      S.zancada += ((anda ? 1 : 0) - S.zancada) * k(10);
      if (S.zancada > 0.01) {
        const f = S.zancada; ampliar(h.L_Thigh, 1 + 0.45 * f); ampliar(h.R_Thigh, 1 + 0.45 * f); ampliar(h.L_Calf, 1 + 0.2 * f); ampliar(h.R_Calf, 1 + 0.2 * f);
      }
      if (enAire && S.alto <= 0.03) S.vEstira += 1.65;
      if (enAire) S.pico = Math.max(S.pico || 0, J.alto);
      if (!enAire && S.alto > 0.03 && S.pico > 0.25){
        S.contacto=.32;
        S.impacto=Math.min(1,.33+S.pico*.57)*Math.min(1,Math.abs(S.caida||0)/5);
        S.vEstira-=1.45*S.impacto;
      }
      S.caida=J.vy;
      if (!enAire) S.pico = 0;
      // El resorte no debe dar un tirón al recuperar la pestaña.
      const paso = Math.min(real,.05);
      S.vEstira += (-S.estira * 150 - S.vEstira * 13) * paso; S.estira += S.vEstira * paso;
      S.estira = Math.max(-.14, Math.min(.14, S.estira));
      S.aire += ((enAire ? 1 : 0) - S.aire) * k(14);
      // Una reaparición o un cambio de lugar no son una aceleración.
      const avance=Math.hypot(J.x-S.x,J.z-S.z);
      const mov = dt > 0 && avance<1.2 ? avance / dt : 0, giro = dt > 0 && avance<1.2 ? difAng(J.rumbo, S.rumbo) / dt : 0;
      const ritmo = THREE.MathUtils.smoothstep(mov,0,6.4);
      S.inclina += (.09*ritmo - S.inclina) * (1-Math.exp(-9*paso));
      S.rolido += (Math.max(-0.22, Math.min(0.22, -giro * 0.05)) * (mov > 0.5 ? 1 : 0) - S.rolido) * k(8);
      // Acompañar la trayectoria y el contacto de la espada sin alterar el alcance.
      const vuelo = J.planea ? .09 : -.1*Math.tanh(J.vy*.32);
      const golpe = J.ataque>0 ? Math.sin(Math.PI*Math.min(1,(J.durAtq-J.ataque)/.4)) : 0;
      // El peso va hacia adelante respecto al cuerpo incluso al correr hacia la cámara.
      if(!(J.rueda>0&&!acciones.golpe1))
        santino.rotation.set(S.inclina+S.aire*vuelo+.085*golpe,santino.rotation.y,S.rolido+(J.combo===1?-.055:.055)*golpe,"YXZ");
      // Seguir la altura de los ojos del otro y asentir una vez al escuchar cada frase.
      const plano=CAMS.plano, atento=plano&&elDlgQuien.textContent!=="Santino";
      const edad=(performance.now()-dlg.desde)/1000;
      const mirada=plano?Math.atan2(plano.otro.position.y+plano.altura-.23-santino.position.y-1.09,Math.max(.9,Math.hypot(plano.dx,plano.dz)*2)):0;
      const gestoOir=atento&&edad>.42&&edad<1.05 ? .14*Math.sin((edad-.42)*Math.PI/.63)**2 : 0;
      escucha+=(-THREE.MathUtils.clamp(mirada,-.18,.26)-escucha)*(1-Math.exp(-paso*8));
      asiente+=(gestoOir-asiente)*(1-Math.exp(-paso*16));
      girar(santino,h.Head,1,0,0,escucha+asiente);
      // Contrapeso del torso según el apoyo real del clip. La mirada
      // acompaña la curva sin arrastrar la cámara ni las colisiones.
      const clip=acciones[animActual];
      const fase=anda ? clip.time/clip.getClip().duration : 0;
      const vaiven=anda&&!acciones.golpe1 ? Math.sin(fase*4*Math.PI)*(animActual==="correr"?-.105:.067) : 0; // los clips de KayKit ya mueven el torso
      S.torsion+=(vaiven-S.torsion)*(1-Math.exp(-27*dt));
      girar(santino,h.Spine02,0,1,0,S.torsion);
      girar(santino,h.Head,0,1,0,-S.torsion*.78-S.rolido*S.zancada*.63);
      if(enAire||J.ataque>0||J.giro>0||J.rueda>0)S.contacto=0;
      if(S.contacto>0){
        S.contacto=Math.max(0,S.contacto-dt);
        const u=.32-S.contacto;
        amortiguar(h,S.impacto*THREE.MathUtils.smoothstep(u,0,.085)*(1-THREE.MathUtils.smoothstep(u,.085,.32)));
      }
      santino.scale.set(1 - S.estira * 0.5, 1 + S.estira, 1 - S.estira * 0.5);
      const a = S.aire;
      S.planea=(S.planea||0)+((J.planea?1:0)-(S.planea||0))*k(9);
      if(acciones.golpe1&&J.rueda>0)rodada(h,1-J.rueda/.45);
      else if(acciones.golpe1&&J.ataque>0&&J.combo<2)espadazo(h,J.durAtq-J.ataque);
      else if(a>.01&&J.ataque<=0&&J.giro<=0&&acciones.saltar)enElAire(h,a);
      else if (a > 0.01 && J.ataque <= 0 && !acciones.saltar) {
        girar(santino, h.L_Thigh, 1, 0, 0, -1.0 * a); girar(santino, h.L_Calf, 1, 0, 0, 1.25 * a);
        girar(santino, h.R_Thigh, 1, 0, 0, 0.45 * a); girar(santino, h.R_Calf, 1, 0, 0, 0.6 * a);
        girar(santino, h.L_Upperarm, 0, 0, 1, 1.1 * a); girar(santino, h.R_Upperarm, 0, 0, 1, -0.25 * a);
        girar(santino, h.Spine02, 1, 0, 0, -0.12 * a);
      }
      if(J.junta>0){
        J.junta=Math.max(0,J.junta-dt);S.quieto+=((mov<.4?1:0)-S.quieto)*k(12);
        if(a<.2&&J.ataque<=0&&J.giro<=0&&J.rueda<=0&&!J.planea&&gestoT<=0)juntar(h,1-J.junta/.55,S.quieto);
      }else S.quieto=mov<.4?1:0;
      // la espada se bambolea un poco al arrancar, frenar y girar (resorte), salvo cuando pega
      const acel = dt > 0 ? (mov - S.vel) / dt : 0; S.vel = mov;
      const empuje = J.ataque > 0 || J.giro > 0 ? 0 : Math.max(-0.5, Math.min(0.5, -acel * 0.012 + giro * 0.02));
      S.vEsp += ((empuje - S.esp) * 90 - S.vEsp * 7) * paso; S.esp += S.vEsp * paso; S.esp = Math.max(-0.45, Math.min(0.45, S.esp));
      if (espada.parent && espada.userData.q0) { qEsp.setFromAxisAngle(ejeEsp, S.esp); espada.quaternion.copy(espada.userData.q0).multiply(qEsp); }
      CAPA.tick(real, t, mov, S.aire); MORRAL.tick(real, t, mov);
      S.rumbo = J.rumbo; S.alto = J.alto; S.x = J.x; S.z = J.z;
    } else { santino.scale.set(1, 1, 1); S.contacto=S.alto=S.pico=S.torsion=S.zancada=0; S.estira = S.vEstira = S.aire = escucha = asiente = 0; }
    // --- la familia: mueve las manos cuando habla, y de lejos esta haciendo sus cosas
    for (const key in NPC) {
      const n = NPC[key], u = n.p.userData; if (!n.p.visible || !u.acc) continue;
      const d = Math.hypot(J.x - n.x, J.z - n.z); if (d > 12) u.lejos = true; else if (d < 9.5) u.lejos = false;
      ponerNPC(n.p, (!cine.activa || (apertura.paso && key==="seno")) && dlg.abierto && elDlgQuien.textContent === n.nombre ? "charla" : u.lejos && !cine.activa && !dlg.abierto && u.acc.ocupado ? "ocupado" : "brazos");
    }
    // --- la familia: te sigue con la mirada y te saluda cuando llegas
    if (!cine.activa) for (const key in NPC) {
      const n = NPC[key]; if (!n.p.visible || !n.p.userData.modelo) continue;
      const h = de(n.p); if (!h.Head) continue;
      n.huesosMirada??=[h.Head,h.NeckTwist01,h.Spine02,h.R_Upperarm,h.R_Forearm]
        .filter(Boolean).map(b=>[b,new THREE.Quaternion()]);
      for(const par of n.huesosMirada){par[1].copy(par[0].quaternion);posesFamilia.push(par);}
      const d = Math.hypot(J.x - n.x, J.z - n.z);
      const enCharla=CAMS.plano?.otro===n.p;
      if(enCharla){
        n.p.rotation.y+=difAng(Math.atan2(J.x-n.x,J.z-n.z),n.p.rotation.y)*(1-Math.exp(-6*real));
        if(n.saludo>0){n.ola?.fadeOut(.23);n.saludo=0;n.olaYa=false;}
        n.cerca=true;
      }
      const quiere = d < 11 ? Math.max(-1.1, Math.min(1.1, difAng(Math.atan2(J.x - n.x, J.z - n.z), n.p.rotation.y))) : 0;
      n.mira = (n.mira || 0) + (quiere - (n.mira || 0)) * k(5);
      girar(n.p, h.Spine02, 0, 1, 0, n.mira * 0.25); girar(n.p, h.NeckTwist01, 0, 1, 0, n.mira * 0.25); girar(n.p, h.Head, 0, 1, 0, n.mira * 0.4);
      if (d < 8.5 && !n.cerca) { n.cerca = true; n.saludo = duracionSaludo(key); } else if (d > 12) n.cerca = false;
      if (n.saludo > 0 && n.ola) {
        // saludo de KayKit: se cruza con el quieto y vuelve
        if (!n.olaYa) { n.olaYa = true; n.ola.reset().setEffectiveWeight(1).fadeIn(0.25).play(); n.ola.timeScale = n.ola.getClip().duration / duracionSaludo(key); }
        n.saludo -= real;
        if (n.saludo <= 0.3 && n.olaYa === true) { n.olaYa = 2; n.ola.fadeOut(0.3); }
        if (n.saludo <= 0) n.olaYa = false;
      } else if (n.saludo > 0) {
        n.saludo -= real;
        const e = suave(Math.max(0, Math.min(1, n.saludo * 3, (duracionSaludo(key) - n.saludo) * 4)));
        girar(n.p, h.R_Upperarm, 0, 0, 1, -2.2 * e);
        girar(n.p, h.R_Forearm, 0, 0, 1, (0.35 + Math.sin(t * 11) * 0.42) * e);
        girar(n.p, h.Head, 0, 0, 1, Math.sin(t * 5.5) * 0.05 * e);
      }
    }
    // --- los chicos, Tobias y el kiosquero
    cuadro++;
    NENES.forEach((n, i) => animarNene(n, i, real, dt, t));
    VIENTO.value = t;
  }
  return { tick, girar, de, S, restaurar };
})();

// camara (etapa 4): se suaviza igual a cualquier velocidad de cuadro, mira un poco hacia donde va Santino,
// no pega tirones con los saltos, se abre un poquito al correr y hace un rebotecito al caer de alto
const CAMS = { ok: false, yaw: 0, pitch: 0.26, dist: 4.3, cx: 0, cz: 0, my: 0, vx: 0, vz: 0, vy: 0, lx: 0, lz: 0, piso: 0, fov: 50, bache: 0, vBache: 0, alto: 0, jx: 0, jz: 0, agarre: 6 };
// resorte sin rebote (como SmoothDamp): la velocidad de la camara sube y baja de a poco, aunque Santino arranque de golpe
function resorte(x, meta, v, w, dt) {
  const k = w * dt, e = 1 / (1 + k + 0.48 * k * k + 0.235 * k * k * k), dif = x - meta, tmp = (CAMS[v] + w * dif) * dt;
  CAMS[v] = (CAMS[v] - w * tmp) * e;
  return meta + (dif + tmp) * e;
}
function fovCamara(quiere, dt) {
  CAMS.fov += (quiere - CAMS.fov) * (1 - Math.exp(-3 * dt));
  if (Math.abs(camera.fov - CAMS.fov) > 0.02) { camera.fov = CAMS.fov; camera.updateProjectionMatrix(); }
}
function distanciaCamara(cx,cz,py,dxCam,dzCam,h) {
  let libreCam=h;
  if(!enCueva && jugando){
    // El mismo árbol puede aparecer en varias celdas del tramo. Evaluarlo una sola vez.
    const vistos = CAMS.vistos ??= new Set();
    vistos.clear();
    for(let i=0;i<=Math.ceil(h);i++){
      for(const c of colCerca(cx+dxCam*i,cz+dzCam*i)){
        if(vistos.has(c))continue;
        vistos.add(c);
        if(c.r<=0 || c.tipo==="roca" || (c.tope!==undefined&&py>c.tope))continue;
        const dx=c.x-cx,dz=c.z-cz,proy=dx*dxCam+dz*dzCam;
        if(proy<=0)continue;
        const margen=c.r+(c.tipo==="arbol" ? .74 : .28), lateral=Math.abs(dx*dzCam-dz*dxCam);
        if(lateral>=margen)continue;
        const limite=Math.max(1.08,proy-Math.sqrt(margen*margen-lateral*lateral));
        // Suavizar el roce lateral sin atravesar el tronco al girar.
        const roce=THREE.MathUtils.smoothstep(lateral,c.r+.14,margen);
        libreCam=Math.min(libreCam,limite+(h-limite)*roce);
      }
    }
  }
  return jugando&&!enCueva?CASAS.despejar(cx,cz,dxCam,dzCam,libreCam):libreCam;
}
// Al empezar un diálogo, elegir una sola vez el lado desde el que se ven las dos caras.
// El ángulo del jugador queda intacto y se recupera cuando termina la charla.
function planoDialogo(){
  if(!dlg.abierto||!jugando||cine.activa||enCueva||DUN.dentro||batalla||KER.juego||JEFE.activo)return null;
  const nombre=elDlgQuien.textContent;
  if(CAMS.plano?.fin===dlg.fin && (CAMS.plano.nombre===nombre||nombre==="Santino"))return CAMS.plano;
  let otro=null,altura=0,d=9;
  function probar(p,h){
    if(!p.visible||p.parent!==scene)return;
    const r=Math.hypot(p.position.x-J.x,p.position.z-J.z);
    if(r<.25||r>=d||Math.abs(p.position.y-santino.position.y)>1.8)return;
    otro=p;altura=h;d=r;
  }
  for(const n of Object.values(NPC))if(n.nombre===nombre)probar(n.p,n.altura);
  for(const n of NENES)if(n.userData.nombre===nombre)probar(n,n.userData.altura);
  if(!otro)return null;
  const dx=otro.position.x-J.x,dz=otro.position.z-J.z;
  const x=J.x+dx*.5,z=J.z+dz*.5;
  // Reservar la parte inferior de la pantalla para el texto y el retrato.
  const y=(otro.position.y+altura+santino.position.y+1.32)*.5-.91;
  const distancia=Math.max(2.9,1.65+d*.58,d*1.16/camera.aspect);
  const eje=Math.atan2(dx,dz)+Math.PI;
  let angulo,mejor=-Infinity;
  for(const lado of [-1,1]){
    for(const separacion of [1.44,1.13]){
      const a=eje+lado*separacion;
      const libre=distanciaCamara(x,z,y,Math.sin(a),Math.cos(a),distancia);
      const puntos=Math.min(1,libre/distancia)*4+.45*separacion-.34*Math.abs(difAng(a,CAMS.yaw));
      if(puntos>mejor){angulo=a;mejor=puntos;}
    }
  }
  const tapaban=[...etiquetasMundo,...postesGuia,...AVISOS.map(a=>a.s),...sueltos.filter(s=>s.directo).map(s=>s.m)];
  return {fin:dlg.fin,nombre,otro,altura,angulo,distancia,y,dx:dx*.5,dz:dz*.5,tapaban};
}
function ponerCamara(dt, t) {
  if(PLAZA.camara()||DUN.camara(dt)||AVION.camara(dt)||KER.camara(dt))return;
  const amort = (v) => 1 - Math.exp(-v * dt);
  if (cine.activa) {
    const k = amort(7);
    camera.position.lerp(cine.pos, k); cine.miraAhora.lerp(cine.mira, k);
    camera.lookAt(cine.miraAhora);
    sun.target.position.copy(cine.lugar === "sala" ? SAL : santino.position); sun.position.copy(sun.target.position).add(solOff);
    CAMS.ok = false; fovCamara(50, dt);
    return;
  }
  if (!iniciado) cam.yaw = Math.sin(t * 0.25) * 0.5;
  cam.libre -= dt;
  if (enCueva && cam.libre <= 0 && arrastre.id === null && J.vel > 0.1 && Math.cos(J.rumbo) < -0.25) {
    cam.yaw += difAng(0, cam.yaw) * amort(2.3);
    cam.pitch += (0.29 - cam.pitch) * amort(2.1);
  }
  cam.pitch = Math.min(1.05, Math.max(0.08, cam.pitch));
  const py = suelo(J.x, J.z) + J.alto * 0.6 + 1.05;
  // recien vuelve de una cinematica: arranca de donde esta; si Santino aparecio en otro lado, salta derecho
  const salto = CAMS.ok && Math.hypot(J.x - CAMS.jx, J.z - CAMS.jz) > 6;
  if (!CAMS.ok || salto) {
    Object.assign(CAMS, { ok: true, yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist, cx: J.x, cz: J.z, my: py, vx: 0, vz: 0, vy: 0, lx: 0, lz: 0, bache: 0, vBache: 0, alto: J.alto, agarre: salto ? 200 : 5 });
    CAMS.piso = (enCueva ? CUE.y : hT(J.x, J.z)) + 0.5;
    CAMS.radioLibre = cam.dist;
  }
  CAMS.jx = J.x; CAMS.jz = J.z;
  CAMS.agarre += (200 - CAMS.agarre) * amort(1.5);
  const charla=CAMS.plano;
  const mirada=charla?.angulo??cam.yaw;
  CAMS.yaw += difAng(mirada, CAMS.yaw) * amort(charla||CAMS.conversando?6.4:16);
  CAMS.conversando=!!charla||(CAMS.conversando&&Math.abs(difAng(mirada,CAMS.yaw))>.05);
  CAMS.pitch += ((charla ? .16 : cam.pitch) - CAMS.pitch) * amort(charla?6:14);
  const corre = J.corre && J.vel > 5;
  // Dar aire a los dos rivales durante un combo sin girar la palanca del jugador.
  let rival=null,cerca=5;
  if(!charla&&jugando&&!enCueva&&!KER.juego&&!dlg.abierto&&(J.ataque>0||J.comboT>0||J.giro>0)){
    for(const b of borrones){
      if(b.muere||b.dormido||!b.g.visible)continue;
      const d=Math.hypot(b.x-J.x,b.z-J.z);
      if(d<cerca){rival=b;cerca=d;}
    }
  }
  CAMS.combate=((CAMS.combate||0)*(1-amort(5)))+(rival?amort(5):0);
  CAMS.dist += ((charla?.distancia??cam.dist) + (corre ? 0.4 : 0) + CAMS.combate*.92 - CAMS.dist) * amort(charla?5:corre?1.4:2.5);
  // mira un poco adelante de Santino cuando camina o corre
  const ade = (enCueva ? 0.45 : 0.9) * Math.min(1, (J.vel || 0) / 7) * (KER.juego ? 0 : 1);
  const ax = charla?.dx??(rival?(rival.x-J.x)*.33:Math.sin(J.rumbo)*ade);
  const az = charla?.dz??(rival?(rival.z-J.z)*.33:Math.cos(J.rumbo)*ade);
  const rAde = charla||CAMS.conversando ? 9 : rival||CAMS.combate>.05?5:ade >= Math.hypot(CAMS.lx, CAMS.lz) ? 2.2 : 0.9;
  CAMS.lx += (ax - CAMS.lx) * amort(rAde); CAMS.lz += (az - CAMS.lz) * amort(rAde);
  CAMS.cx = resorte(CAMS.cx, J.x + CAMS.lx, "vx", 10, dt); CAMS.cz = resorte(CAMS.cz, J.z + CAMS.lz, "vz", 10, dt);
  // en el aire sube mas despacio; en el piso sigue pegada (rampas, plataformas)
  CAMS.my = resorte(CAMS.my, charla?.y??py, "vy", charla?8:J.alto > 0 ? 6 : 14, dt);
  // rebotecito al caer de alto
  // CAMS.alto: lo mas alto que llego en este salto
  if (J.alto > 0) CAMS.alto = Math.max(CAMS.alto, J.alto);
  else { if (CAMS.alto > 1.2) CAMS.vBache -= Math.min(1.4, CAMS.alto * 0.45); CAMS.alto = 0; }
  CAMS.vBache += (-CAMS.bache * 120 - CAMS.vBache * 13) * dt; CAMS.bache = Math.max(-0.14, Math.min(0.14, CAMS.bache + CAMS.vBache * dt));
  const h = Math.cos(CAMS.pitch) * CAMS.dist;
  // Acercar la cámara frente a una copa baja o un tronco sin atravesarlo.
  const dxCam=Math.sin(CAMS.yaw), dzCam=Math.cos(CAMS.yaw);
  const libreCam=distanciaCamara(CAMS.cx,CAMS.cz,py,dxCam,dzCam,h);
  // Retirar la cámara despacio al dejar atrás una pared.
  const radioCam=CAMS.radioLibre=Math.min(libreCam,CAMS.radioLibre+(h-CAMS.radioLibre)*amort(4.5));
  let cx=CAMS.cx+dxCam*radioCam,cz=CAMS.cz+dzCam*radioCam;
  if (enCueva) { cx = Math.min(CUE.x + 5.1, Math.max(CUE.x - 5.1, cx)); cz = Math.min(CUE.z + 6.8, cz); }
  // el piso debajo de la camara: si sube, sube enseguida; si baja, baja suave
  const piso = (enCueva ? CUE.y : hT(cx, cz)) + 0.5;
  CAMS.piso = piso > CAMS.piso ? piso : CAMS.piso + (piso - CAMS.piso) * amort(5);
  let cy = Math.max(CAMS.my + Math.sin(CAMS.pitch) * CAMS.dist, CAMS.piso) + CAMS.bache;
  if(!enCueva && radioCam<2.2)cy+=.57*(1-THREE.MathUtils.smoothstep(radioCam,1.08,2.2));
  if (enCueva) cy = Math.min(CUE.y + 6.6, cy);
  const k = Math.min(1, amort(CAMS.agarre));
  camera.position.x += (cx - camera.position.x) * k;
  camera.position.y += (cy - camera.position.y) * k;
  camera.position.z += (cz - camera.position.z) * k;
  const ajuste=Math.max(0,1-radioCam/Math.max(.1,h));
  camera.lookAt(CAMS.cx, CAMS.my + 0.25 + CAMS.bache * 0.5 - ajuste*.82, CAMS.cz);
  fovCamara(50 + (corre ? 3.5 : 0) + (J.rueda > 0 ? 2.5 : 0), dt);
  // el sol (y su sombra) acompanan a Santino
  sun.target.position.set(J.x, py, J.z);
  sun.position.copy(sun.target.position).add(solOff);
}

santino.position.set(J.x, suelo(J.x, J.z), J.z); santino.rotation.y = J.rumbo;
for (const k of perras) { k.p.position.set(k.x, suelo(k.x, k.z), k.z); k.p.rotation.y = k.rumbo; }
animar("quieto");
camera.position.set(J.x, suelo(J.x, J.z) + 3, J.z + 6);
const calidad = { nivel: 0, n: 0, suma: 0, ms: 0, rapidas: 0, espera: 2 };
window.__juego = { MINIMAPA, anim: () => animActual, PORLUGAR, MOLDES, elegirCalidad: (v) => elegirCalidad(v), HABLA, SON, tocarSon: (i, v) => tocarSon(i, v), get escenaMusica() { return escenaMusica; }, set escenaMusica(v) { escenaMusica = v; }, get audio() { return audio; }, get amb() { return SENTIR; }, voz: (...a) => voz(...a), archivoVoz: (t, q) => archivoVoz(t, q), get NIVELES() { return NIVELES; }, DIST, MUNDO, SENTIR, MEZ, CAMS, CUERPO_PERRA, CAPA, PERRAS_AYUDAN, LUZ, FX, AMBIENTES, roboNumeros, finNumeros, soltarNumeros, caeTrompo, finValle, abrirPorton, abrirCandados, VALLE, PUENTES_TIERRA, acto3, acto4, acto5, aplicarActos2, KER, DUN, hablarConMartina, presentarGarabato, lluviaDeEstrellas, tormenta, premioLapiz, puenteRoto, entrarCueva, CHISPA, ayuda, destino, textoAyuda, cueva, animar: (n) => animar(n, true), toma, viaje, MAS, DUN, JEFE, KER, PAUSA, mostrarPremio, hablar, pintarEstrellas, MENU, OP, SECRETOS, MUSICA, abrirSecreto, enParque, bloqueAlto, PASO2, aguaEn, TIERRAS, AMBIENTES, J, cam, borrones, estrellas, pulso, teclas, acciones, NPC, santino, kira, lola, espada, escudo, P, AMIGOS, sueltos, arbustos, manzanos, maderas, piedras,
  perras, tienda, LUG, golpear, herir, tintas, especialKira, especialLola, ten, acto2, acto3, acto4, acto5, finalTorre, aplicarActos2, PISOS, suelo, tormenta, lluviaDeEstrellas, presentar, ZONAS, nube, estado2: () => zonaActual, hT, pathX, colisiones, HUESOS, NENES, kiosquero: () => kiosquero, calidad, FX, renderer, scene, camera, cueva, CUE, CZ, salirCueva, entrarCueva, enCueva: () => enCueva, cine, dib, tirar, entregar, guardar, aplicarObjetos, abrirTienda, comprar, toma, SAL, clase, cinematica,
  estado: () => ({ jugando, pausa, dlg: dlg.abierto, texto: elDlgTexto.textContent, quien: elDlgQuien.textContent, cartel: cartel.textContent }) };

const timer = new THREE.Timer();
timer.connect(document);
renderer.setAnimationLoop(() => {
  timer.update();
  const real = Math.min(0.5, timer.getDelta()), dt = FX.dt(Math.min(0.05, real), real), t = timer.getElapsed();
  if (VIDEO.cubierto) { MUSICA.tick(); return; } // con un video tapando todo no se dibuja el mundo
  PAUSA.tick(); raton.tick(real); RUTA.tick();
  if (PAUSA.abierta) return;
  if(tienda.abierta){KIOSCO.tick(real,t);return;} // el mundo espera quieto mientras se elige
  if(CASAS.activa){CASAS.tick(dt,t);return;}
  CASAS.anunciar();
  tickAvisos(t);
  if (jugando && !PAUSA.abierta) { actualizar(dt, t); tickActos(dt, t); tickActos2(dt, t); KER.tick(dt, t); JEFE.tick(dt, t); DUN.tick(dt, t); MAS.tick(dt, t); PERRAS_AYUDAN.tick(dt, t); }
  else if (dlg.abierto) { leerEntrada(dt); if (pulso.salto || pulso.ataque) avanzarDlg(); sinPulsos(); }
  CHISPA.tick(dt, t); tickPunto(t);
  for (let i = tweens.length - 1; i >= 0; i--) {
    const o = tweens[i]; o.t += real;
    const k = Math.min(1, o.t / o.dur); o.fn(k);
    if (k >= 1) { tweens.splice(i, 1); o.res(); }
  }
  tickFlores(real);
  for (let i = humos.length - 1; i >= 0; i--) {
    const h = humos[i]; h.vida -= real;
    h.m.position.x += h.vx * real; h.m.position.y += h.vy * real; h.m.position.z += h.vz * real;
    h.m.material.opacity = Math.max(0, h.vida / 0.7); h.m.scale.setScalar(1 + (0.7 - h.vida) * 2);
    if (h.vida <= 0) { scene.remove(h.m); h.m.material.dispose(); humos.splice(i, 1); }
  }
  if (cine.lugar === "sala") animarClase(t, real);
  apertura.restaurar();
  for(const a of retratosVivos.values())a.antes?.();
  HUESOS.restaurar();
  mezclarPosturas(dt);
  mixer.update(dt);
  for (const m of mixers) m.update(dt);
  const plano=planoDialogo();
  if(!!plano!==!!CAMS.plano)hud.classList.toggle("conversacion",!!plano);
  CAMS.plano=plano;
  HUESOS.tick(real, dt, t);
  animarRetratos(t,dt);
  apertura.tick(t,dt);
  PASO2.tick(real, dt, t);
  if(PASEO)actualizarPaseo?.(real);
  nubeAmiga.tick(t);DUN.animarRelojes(t,real);
  scene.userData.tormentaTorre.visible=!P.final;
  AVION.tick(dt,t); TRAJES.tick(t); COSAS.tick(dt,t); LETRAS.tick(t);
  ponerCamara(real, t);
  JEFE.despejar(real);
  PAISAJES.tick(t);
  SENTIR.tick(real, dt, t);
  MUNDO.tick(real, dt, t);
  grassMat.uniforms.time.value = t; scene.userData.mar.uniforms.reloj.value = t;
  FX.tick(real, dt, t); if (enCueva) animarCueva(t);
  { scene.userData.pasto.visible = !enCueva && cine.lugar !== "sala"; const lejos = enCueva ? 90 : 1500; if (camera.far !== lejos) { camera.far = lejos; camera.updateProjectionMatrix(); } }
  const radio = [82, 66, 48][calidad.nivel];
  grassMat.uniforms.caminante.value.set(J.x, J.z);
  grassMat.uniforms.limite.value = radio;
  recortarPasto(scene.userData.pasto, radio);
  recortarPasto(scene.userData.pasto2, radio);
  recortarPasto(scene.userData.pasto3, radio);
  ALDEA.tick(t,dt); BOSQUE.tick(t,dt); MONTES.tick(t,dt); RECREO.tick(t,dt); PUEBLO.tick(t,dt); CUENTO.tick(t,dt); SENDEROS.tick(t,dt);
  FX.antes(t); PORLUGAR.tick(performance.now());
  recortarBordes(t);
  if (enMenu && !PRUEBA) { /* el dibujo del menú tapa el mundo: no hace falta pintarlo */ }
  else if(plano){
    const ocultos=plano.tapaban.filter(o=>o.visible);
    for(const o of ocultos)o.visible=false;
    try{LUZ.render(real,t);}
    finally{for(const o of ocultos)o.visible=true;}
  }else LUZ.render(real,t);
  FX.despues();
  // la cueva y la salita están aparte (lejos del mundo): no se dibujan si no se las mira
  aparte();
  evaluarCalidad(real);
});
// El borde negro de dibujo de algo lejano mide menos de medio píxel: no se ve y no vale la pena dibujarlo.
// Los personajes tienen su propio corte (DIST.bordes). Se usa la capa 31 para no pisar .visible.
const BORDES = { t: -9, l: [] }, centroBorde = new THREE.Vector3();
function recortarBordes(t) {
  if (Math.abs(t - BORDES.t) > 2) { // los modelos llegan de a poco: se rearma la lista cada tanto
    BORDES.t = t; BORDES.l = [];
    scene.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && o.material.side === THREE.BackSide && o.material.uniforms?.th) BORDES.l.push(o); });
  }
  const porPixel = renderer.domElement.height * camera.zoom / (0.8 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  for (const o of BORDES.l) {
    const caja = o.isInstancedMesh ? o : o.geometry;
    if (!caja.boundingSphere) caja.computeBoundingSphere();
    const e = o.matrixWorld.getMaxScaleOnAxis();
    centroBorde.copy(caja.boundingSphere.center).applyMatrix4(o.matrixWorld);
    const cerca = camera.position.distanceTo(centroBorde) - caja.boundingSphere.radius * e;
    o.layers.set(cerca > o.material.uniforms.th.value * e * porPixel ? 31 : 0);
  }
}
// Ventanas de unos 2,5 s. Bajamos pronto, pero hacen falta cuatro buenas
// para recuperar detalle. No aprender de una pausa, pestaña oculta o cinemática.
function evaluarCalidad(real) {
  if (!jugando || document.hidden || OP.calidad !== "auto" || PAUSA.abierta || pausa || cine.activa || real >= 0.4 || real <= 0) {
    calidad.n = calidad.suma = calidad.rapidas = 0; return;
  }
  if (calidad.espera > 0) { calidad.espera -= real; return; }
  calidad.suma += Math.min(real, 0.12);
  if (++calidad.n < 35 || calidad.suma < 2.5) return;
  calidad.ms = 1000 * calidad.suma / calidad.n;
  calidad.n = calidad.suma = 0;
  calidad.rapidas = calidad.ms < 18.4 ? calidad.rapidas + 1 : 0;
  if (calidad.ms > 26 && calidad.nivel < 2) ponerCalidad(calidad.nivel + 1);
  else if (calidad.rapidas >= 4 && calidad.nivel > (LIVIANO ? 1 : 0)) ponerCalidad(calidad.nivel - 1);
}
// 0 alta, 1 media, 2 baja
const NIVELES = [
  { pr: 2, pasto: 1, pasto2: 1, sombra: 2048, hdr: true, lejos: 195, nenes: 110, detalle: 24, bordes: 12 },
  { pr: 1.5, pasto: 0.75, pasto2: 0.65, sombra: 2048, hdr: true, lejos: 195, nenes: 85, detalle: 18, bordes: 10 },
  { pr: 1, pasto: 0.45, pasto2: 0.4, sombra: 1024, hdr: false, lejos: 160, nenes: 50, detalle: 12, bordes: 7 },
];
const NOMBRE_CALIDAD = { auto: "Automática", 0: "Alta", 1: "Media", 2: "Baja" };
function ponerCalidad(n) {
  const L = NIVELES[n], ud = scene.userData;
  Object.assign(calidad, { nivel: n, n: 0, suma: 0, rapidas: 0, espera: 4 });
  if (calidad.base === undefined) calidad.base = ud.pasto.count;
  renderer.setPixelRatio(Math.min(devicePixelRatio, L.pr)); LUZ.prender(L.hdr); LUZ.tam();
  ud.pasto.count = Math.round(calidad.base * L.pasto);
  if (ud.pasto2) ud.pasto2.count = Math.round(PASO2.nPasto * L.pasto2);
  if (ud.pasto3) ud.pasto3.count = Math.round(PASO2.nPasto3 * L.pasto2);
  if (sun.shadow.mapSize.x !== L.sombra) { sun.shadow.mapSize.set(L.sombra, L.sombra); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  DIST.lejos = L.lejos; DIST.nenes = L.nenes; DIST.detalle = L.detalle; DIST.bordes = L.bordes;
}
function elegirCalidad(v) { OP.calidad = v; guardarOP(); calidad.n = 0; calidad.suma = 0; ponerCalidad(v === "auto" ? (LIVIANO ? 2 : 0) : v); }
// solo los grupos grandes de la cueva (abajo) y de la salita (arriba, al fondo); se miran una vez
const APARTE = { n: -1, l: [] };
function aparte() {
  if (APARTE.n !== scene.children.length) {
    APARTE.n = scene.children.length;
    APARTE.l = scene.children.filter((o) => { if (o.userData.aparte === undefined) { let n = 0; o.traverse((m) => { if (m.isMesh) n++; }); o.userData.aparte = n < 20 ? "" : o.position.y < -100 ? "cueva" : o.position.y > 200 && o.position.z > 400 ? "sala" : ""; } return o.userData.aparte; });
  }
  const verC = !jugando || enCueva || cine.lugar === "cueva", verS = !jugando || cine.lugar === "sala";
  for (const o of APARTE.l) {
    const ver = o.userData.aparte === "cueva" ? verC : verS;
    if (!ver && o.visible) { o.visible = false; o.userData.aparteOff = true; } else if (ver && o.userData.aparteOff) { o.visible = true; o.userData.aparteOff = false; }
  }
}
if (OP.calidad === 0 || OP.calidad === 1 || OP.calidad === 2) ponerCalidad(OP.calidad); else { OP.calidad = "auto"; if (LIVIANO) ponerCalidad(2); }
// En el celu, los dibujos hechos con código (calles, murales, carteles, maderas) quedaban enteros en la memoria
// además de su copia en la placa de video. Con el menú ya en pantalla se guardan comprimidos, de a uno.
// Los que se siguen pintando llevan userData.viva.
const COMPACTAR = { hechas: 0, mb: 0, async todo() {
  const vistas = new Map(), espera = FIRMES.espera || []; FIRMES.espera = null;
  for (const [t, alfa] of espera) if (t.source.data?.width) vistas.set(t.source, { t, alfa, mb: t.source.data.width * t.source.data.height * 4e-6 });
  scene.traverse((o) => { for (const m of [].concat(o.material || [])) for (const k of ["map", "emissiveMap", "alphaMap"]) {
    const t = m[k], c = t?.source?.data;
    if (!(c instanceof HTMLCanvasElement) || t.userData.viva || c.width * c.height < 128 * 128) continue;
    vistas.set(t.source, { t, alfa: vistas.get(t.source)?.alfa || m.transparent || m.alphaTest > 0 || k === "alphaMap", mb: c.width * c.height * 4e-6 });
  } });
  for (const { t, alfa, mb } of [...vistas.values()].sort((a, b) => b.mb - a.mb)) {
    imagenFirme(t, alfa); this.hechas++; this.mb += mb;
    for (let i = 0; i < 40 && FIRMES.van; i++) await new Promise((r) => setTimeout(r, 25));
  }
} };
if(PRUEBA)window.__juego.companeros = NENES.filter(n=>typeof MODELO_DE[n.userData.nombre]==="string");
if(PRUEBA)window.__juego.pintarVidas=pintarVidas;
if(PRUEBA)window.__juego.bosqueTest={alturas:{suelo,hT,CAMINITOS},PART,coronas:BOSQUE?.coronas,
  CORRER,palanca,flor,flores,imagenFirme,COMPACTAR,FIRMES,KAYKIT,acciones,tirar,HABLA,cargarVoz,despertarAudio,PANTALLA,LAGUNA,PUEBLO,CASAS,MESAS,SENDEROS,AVION,TRAJES,COSAS,KIOSCO,ARTICULOS,tienda,elegirTienda,elegirEstante,comprar,abrirTienda,cerrarTienda,listaTienda,CAPA,santino,LETRAS,MORRAL,VIDEO,GALERIA,hablarVecino,RECREO,MONTES,PASARELA,omitir:LLEGADA.omitir,lugarEstable,completarDiez,
  siguiente:sigLinea, aplicar:aplicarActos,puente:PUENTE,
  camino(){
    let muestras=0;
    for(const ps of [...LIBROS,[PUENTE.a,PUENTE.b]]){
      const curva=new THREE.CatmullRomCurve3(ps.map(([x,z])=>new THREE.Vector3(x,0,z)));
      for(const {x,z} of curva.getSpacedPoints(Math.ceil(curva.getLength()*4))){
        muestras++;
        if(suelo(x,z)<-6.88||colisiones.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+.36))
          return [false,"Punto bloqueado "+x.toFixed(1)+", "+z.toFixed(1)];
      }
    }
    return [true,muestras+" puntos"];
  }
};
// El menú es un dibujo que tapa el mundo: aparece enseguida y las zonas siguen llegando atrás (07b-zonas).
if (PRUEBA || PASEO || VISITA) await PORLUGAR.todo();
{ const c = document.getElementById("carga"); if (c) { c.classList.add("sale"); setTimeout(() => c.remove(), 700); } }
PORLUGAR.preparado = new Promise((r) => setTimeout(() => LUZ.preparar().then(r), 60));
PORLUGAR.preparado.then(() => setTimeout(SINRED.arrancar, 1500));
if (CELU) PORLUGAR.preparado.then(() => setTimeout(() => COMPACTAR.todo(), 900));
if (PRUEBA) import("./prueba.js?" + Date.now()).catch((e) => console.error("prueba", e));

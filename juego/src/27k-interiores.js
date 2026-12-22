// Visitas dentro de las casas. El mundo se queda detenido en la puerta.
// La posición de la sala nunca llega al mapa, las misiones ni los guardados.
const CASAS=(()=>{
  const puertas=[],muros=[],familia={papa:"Taller de Papá",mama:"Cocina de Mamá",abuela:"Casa de la Abuela",
    abuelo:"Casa del Abuelo",tio:"Relojería del Tío",molino:"Molino"};
  function muro(x,z,a,w,d){
    muros.push({x,z,c:Math.cos(a),s:Math.sin(a),w:w*.5+.19,d:d*.5+.19});
  }
  function puerta(id,nombre,x,z,a,d,tipo=id){
    puertas.push({id,nombre,x:x+Math.sin(a)*d,z:z+Math.cos(a)*d,a,tipo});
    if(id.startsWith("vecino"))muro(x,z,a,8,6);
    else if(!familia[id])muro(x,z,a,11,7);
  }
  for(const [id,x,z,a,r,w,d] of ALDEA.sitios||[]){
    puerta(id,familia[id],x,z,a,d?d/2+.93:r+.85);
    if(w)muro(x,z,a,w,d);
  }
  muro(PC[0]-3,PC[1]+34,Math.PI,23.2,8.4);
  muro(156,-178,-1.38,7.35,5.45);
  // Intersección del recorrido de cámara con cada fachada en sus propios ejes.
  function despejar(x,z,dx,dz,libre){
    for(const m of muros){
      const u=x-m.x,v=z-m.z;
      if(Math.abs(u)>libre+14||Math.abs(v)>libre+14)continue;
      const a=u*m.c-v*m.s,b=u*m.s+v*m.c;
      const rx=(dx*m.c-dz*m.s)||1e-8,rz=(dx*m.s+dz*m.c)||1e-8;
      const i=(-m.w-a)/rx,j=(m.w-a)/rx,k=(-m.d-b)/rz,l=(m.d-b)/rz;
      const entrada=Math.max(Math.min(i,j),Math.min(k,l));
      const salida=Math.min(Math.max(i,j),Math.max(k,l));
      if(entrada<salida&&salida>0&&entrada<libre)libre=Math.min(libre,Math.max(.68,entrada));
    }
    return libre;
  }
  for(const [id,nombre,x,z,a] of PUEBLO.locales)puerta(id,nombre,x+PC[0],z+PC[1],a,4.65);
  const vecinos=["Casa del sol","Casa de los cuentos","Casa del tren","Casa de las flores","Casa del pan","Casa del mar",
    "Casa del arcoíris","Casa de la música","Casa de los pinceles","Casa de las estrellas","Casa del jardín"];
  const temas=["papa","libreria","jugueteria","abuela","panaderia","abuelo","mama","tio","papa","abuelo","abuela"];
  PUEBLO.casas.forEach(([x,z,a],i)=>puerta("vecino"+i,vecinos[i],PC[0]+x,PC[1]+z,a,4,temas[i]));
  const estilos=document.createElement("style");
  estilos.textContent=`
    #hud.visitaCasa > :not(#joy,#b-pausa,#b-ataque,#b-correr,#visitar,#rotuloCasa,#mesaTexto),#hud.enMesa #b-correr,
    #hud.visitaCasa #b-ataque:not([data-m=jugar],[data-m=mirar],[data-m=salir]){display:none!important}
    #hud.visitaCasa #b-ataque{filter:none;opacity:1}
    body.compu #hud.visitaCasa #b-ataque::before{content:"Enter"}
    #visitar{position:absolute;z-index:7;left:max(3%,env(safe-area-inset-left));bottom:calc(var(--k)*14px);width:calc(var(--k)*64px);height:calc(var(--k)*64px);
      border:0;padding:0;background:url(hud/bt_volver.webp) center/contain no-repeat;pointer-events:auto;touch-action:manipulation}
    #visitar:active{transform:scale(.9)}
    #rotuloCasa{position:absolute;z-index:7;top:calc(var(--k)*8px);left:50%;transform:translateX(-50%);box-sizing:border-box;width:max-content;max-width:47%;text-align:center;pointer-events:none;
      color:#4a2a10;font:bold calc(var(--k)*15px) "Trebuchet MS",sans-serif;padding:calc(var(--k)*4px) calc(var(--k)*6px);filter:drop-shadow(0 2px 2px #0004);
      border:solid transparent;border-width:calc(var(--k)*8px) calc(var(--k)*36px);border-image:url(hud/cartel_objetivo.webp) 26 120 fill/calc(var(--k)*8px) calc(var(--k)*36px) stretch}
    #visitar[hidden],#rotuloCasa[hidden]{display:none!important}
    #veloCasa{position:fixed;inset:0;pointer-events:none;background:#162341;z-index:60;opacity:0}
  `;
  document.head.append(estilos);
  function control(id,tag="button"){
    const el=document.createElement(tag);el.id=id;el.hidden=true;hud.append(el);return el;
  }
  const boton=control("visitar"),titulo=control("rotuloCasa","div");boton.setAttribute("aria-label","Dejar el juego");
  const accion=m=>{if(elAtaque.dataset.m!==m){elAtaque.dataset.m=m;elAtaque.textContent="";}};
  const velo=document.createElement("div");velo.id="veloCasa";document.body.append(velo);
  const sala=new THREE.Scene(),vista=new THREE.PerspectiveCamera(44,2,.05,50);
  sala.background=new THREE.Color(0x30304d);
  const luz=new THREE.DirectionalLight(0xffe7c6,1.67);luz.position.set(4,7,4);
  const ventana=new THREE.PointLight(0xffe5a4,8,6.5,1.6);
  ventana.position.set(-.3,2.96,-2.4);
  sala.add(luz,ventana,new THREE.HemisphereLight(0xfff6eb,0xffceaf,1.45));
  const cubo=new THREE.BoxGeometry(),bola=new THREE.SphereGeometry(1,12,8);
  const cono=new THREE.ConeGeometry(1,1,12);
  const tubo=new THREE.CylinderGeometry(1,1,1,20);
  const madera=tablones();madera.repeat.set(2,2);
  const piso=new THREE.Mesh(new THREE.PlaneGeometry(10,8),new THREE.MeshLambertMaterial({map:madera}));
  piso.rotation.x=-Math.PI/2;sala.add(piso);
  const sombra=new THREE.Mesh(new THREE.CircleGeometry(.45,27),new THREE.MeshBasicMaterial({color:0x422443,transparent:true,opacity:.33,depthWrite:false}));
  sombra.rotation.x=-Math.PI/2;sala.add(sombra);
  const paleta=[0xd65042,0x247399,0xda932c,0x278571,0x9861b3,0xda6086];
  let adentro=null,candidata=null,objetos,adorno,llamador,invita=0,interes=null,detalle=0,anterior;
  const topes=[],pistas=[];
  // Felpudo con una flecha: muestra la salida. El botón de salir aparece en todo el borde de adelante.
  {
    const l=lotePaisaje(),c=(...a)=>l.pieza(cubo,...a);
    c(0x713e34,0,.014,2.78,1.7,.02,.86);c(0xda932c,0,.02,2.78,1.56,.02,.72);
    c(0xffedbb,0,.03,2.69,.13,.02,.36);
    for(const s of [-1,1])c(0xffedbb,.115*s,.031,2.9,.13,.02,.36,0,-.8*s);
    l.armar(sala,false,null);
  }
  let recien=0;
  const manchas=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({
    color:0x4d2632,transparent:true,opacity:.17,depthWrite:false}),24);
  manchas.frustumCulled=false;sala.add(manchas);
  function armar(casa){
    for(const o of [objetos,adorno])if(o){sala.remove(o);o.geometry.dispose();o.material.dispose();}
    topes.length=pistas.length=manchas.count=0;
    const n=puertas.indexOf(casa),tema=casa.tipo;
    const acento=paleta[n%6],otro=paleta[(n+3)%6],leche=0xffedbb,oro=0xffbb42,nogal=0x713e34,miel=0xb96d42;
    const lote=lotePaisaje(),p=lote.pieza;
    const caja=(...a)=>p(cubo,...a),ovalo=(...a)=>p(bola,...a),disco=(...a)=>p(tubo,...a);
    const mueble=(x,z,w,d)=>{
      topes.push([x,z,w/2+.24,d/2+.24]);
      const base=new THREE.Object3D();base.rotation.x=-Math.PI/2;
      for(const ancho of [.05,.24]){
        base.scale.set(w+ancho,d+ancho,1);base.position.set(x-.06,.008,z+.04);base.updateMatrix();
        manchas.setMatrixAt(manchas.count++,base.matrix);
      }
      manchas.instanceMatrix.needsUpdate=true;
    };
    const pista=(x,z,texto)=>pistas.push({x,z,texto});
    // Boiserie, vigas y alfombra con un sol tejido en el centro.
    const pared=[0xffdfac,0xffdfc5,0xc6eadc,0xcce6f3][n%4];
    caja(pared,0,2.5,-4,10,5,.22);
    for(const s of [-1,1]){
      caja(pared,5*s,2.5,0,.2,5,8);
      // Cuadros en relieve y lámparas de pared.
      caja(nogal,4.83*s,2.37,-1.55,.14,1.57,1.82);
      caja(leche,4.74*s,2.37,-1.55,.09,1.43,1.69);
      caja(otro,4.68*s,2.37,-1.55,.08,1.25,1.5);
      for(let k=0;k<5;k++)p(cono,oro,4.61*s,2.37+.26*Math.cos(k*1.257),-1.55+.26*Math.sin(k*1.257),.09,.51,.2,k*1.257);
      caja(nogal,4.66*s,2.53,.81,.56,.1,.1);
      disco(oro,4.41*s,2.36,.81,.08,.38,.08);
      p(cono,acento,4.41*s,2.15,.81,.36,.51,.36);
      ovalo(0xffeca8,4.41*s,1.92,.81,.19,.17,.19);
      caja(acento,4.86*s,.49,0,.12,1,8);
      caja(nogal,4.78*s,1,0,.14,.11,8);
      for(const z of [-3.7,.1,3.87])caja(miel,s*4.76,2.4,z,.28,4.8,.25);
      caja(acento,s*4.58,2.75,-3.62,.32,4.7,.32);
    }
    caja(acento,0,.5,-3.85,9.9,1,.16);
    for(const y of [.12,1,4.28])caja(nogal,0,y,-3.68,9.85,.16,.22);
    for(const [i,col] of [nogal,leche,acento,oro,acento].entries())
      disco(col,0,.012+i*.005,.42,2.36-i*.091,.009,1.79-i*.071);
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8;
      caja(leche,1.78*Math.cos(a),.042,.42+1.22*Math.sin(a),.145,.012,.145,0,a+.78);
    }
    disco(oro,0,.046,.42,.49,.009,.49);
    for(let j=0;j<12;j++)caja(oro,Math.sin(j*.524)*.68,.045,.42+Math.cos(j*.524)*.68,.1,.009,.24,0,j*.524);
    // Ventana con paisaje, maceta y cortinas.
    caja(nogal,0,2.47,-3.72,3.4,2.55,.16);
    const noche=tema==="tio"||tema==="abuelo"||tema==="libreria";
    caja(noche?0x293a7b:0x80dbfa,0,2.47,-3.61,3.15,2.33,.08);
    ventana.color.setHex(noche?0xafcbff:0xffe5a4);
    ovalo(noche?0xfff5cf:0xffde66,.72,2.99,-3.52,.39,.39,.04);
    if(noche){
      ovalo(0x293a7b,.85,3.1,-3.46,.35,.35,.04);
      for(let j=0;j<9;j++)ovalo(leche,-1.17+.261*j,2.79+.66*Math.sin(j*4),-3.41,.036,.04,.025);
    }
    for(let i=0;i<3;i++)ovalo([0x6baa76,0x77c665,0x99df71][i],i-1,1.73,-3.48+i*.046,.77,.52+(i%2)*.27,.05);
    caja(leche,0,2.48,-3.29,.105,2.4,.12);caja(leche,0,2.48,-3.29,3.24,.11,.12);
    for(const s of [-1,1]){
      for(let i=0;i<3;i++)ovalo(i===1?otro:acento,(1.34+i*.18)*s,2.47,-3.21,.22,1.36,.17);
      caja(oro,s*1.53,2.15,-3.01,.66,.12,.09);
    }
    caja(miel,0,1.25,-3.29,3.86,.17,.79);
    const flor=(x,y,z)=>{
      disco(0xd26043,x,y+.17,z,.24,.34,.24);disco(oro,x,y+.32,z,.27,.09,.27);
      for(let i=-1;i<=1;i++){
        ovalo(0x468e51,x+i*.14,y+.55,z,.09,.34,.086,0,0,-i*.5);
        ovalo(i===0?0xffad18:0xff5271,x+i*.29,y+.84-Math.abs(i)*.13,z,.14,.14,.14);
      }
    };
    flor(-.84,1.34,-3.2);
    // Estantería, mesa de trabajo, banqueta y aparador.
    for(const s of [-1,1]){
      caja(nogal,3.22*s,1.55,-3.59,2.18,3.1,.2);
      for(const x of [-1,1])caja(miel,3.22*s+x,1.55,-3.16,.13,3.1,.89);
      for(let i=0;i<5;i++)caja(miel,3.22*s,.15+i*.74,-3.13,2.27,.11,1);
      mueble(3.22*s,-3.21,2.3,1.15);
    }
    for(let j=0;j<4;j++)for(let i=0;i<8;i++){
      const h=.33+.23*(.5+.5*Math.sin(i*34+j));
      const x=-4+i*.22,y=.21+j*.74;
      caja(paleta[(i+j+n)%6],x,y+h/2,-2.88,.19,h,.43);
      caja(leche,x,y+.12,-2.659,.17,.039,.019);
    }
    pista(-3.2,-2.21,["Un cuento de un dragón que tenía miedo al fuego.","Este libro tiene un mapa dibujado por Santino.","¡Entre las páginas hay un trébol de cuatro hojas!"][n%3]);
    for(const s of [-1,1])for(const l of [-1,1])caja(nogal,3.2+s*.91,.43,l*.49,.16,.86,.16);
    caja(miel,3.2,.9,0,2.3,.18,1.36);
    caja(otro,3.2,.99,0,.88,.035,1.42);mueble(3.2,0,2.3,1.36);
    const x=-3.58;
    const negocio=["jugueteria","libreria","panaderia"].includes(casa.id);
    if(negocio){
      // Mostrador de venta, caja registradora y productos en exhibición.
      caja(miel,x,.52,.11,1.46,1.03,2.88);
      caja(leche,x,1.06,.11,1.71,.14,3.08);
      for(let i=0;i<10;i++)caja(i%2?acento:leche,x+.75,.68,-1.16+i*.284,.06,.43,.28);
      caja(acento,x,1.44,-.84,.75,.58,.76);
      caja(0x223950,x+.396,1.51,-.84,.05,.27,.59);
      for(let j=0;j<3;j++)for(let i=0;i<2;i++){
        const X=x-.31+i*.59,Z=.06+j*.5;
        if(tema==="panaderia"){
          disco(miel,X,1.26,Z,.19,.23,.19);ovalo(i?0xffd4ba:0xff9da3,X,1.41,Z,.24,.13,.24);
          ovalo(0xbc274b,X,1.55,Z,.07,.07,.07);
        }else caja(paleta[2*j+i],X,1.35,Z,.41,.4,.41);
      }
    }else{
    caja(acento,x,.41,.11,1.59,.63,2.62);
    caja(otro,x-.67,.88,.11,.38,1.18,2.7);
    for(const s of [-1,1]){
      caja(acento,x,.74,.11+s*1.22,1.66,.58,.29);
      ovalo(leche,x+.1,.72,.11+s*.53,.62,.17,.57);
      ovalo(s===1?oro:otro,x-.35,.99,.11+s*.53,.27,.41,.46,.16,0,.23);
    }
    }
    mueble(x,.11,1.65,negocio?3.08:2.78);
    flor(-4.12,0,2.38);mueble(-4.12,2.38,.57,.57);
    pista(-3,1.13,negocio?"¡El mostrador está lleno de colores!":"Un rincón para descansar después de la aventura.");
    // Colecciones y piezas propias de cada oficio.
    const comida=["mama","molino","panaderia"].includes(tema);
    const mensaje={
      mama:"¡Mmm! Mamá dejó una torta con frutillas.",panaderia:"El pan recién horneado todavía está calentito.",
      molino:"El trigo del molino se convierte en harina para la panadería.",abuela:"Con estos ovillos la Abuela teje capas para volar.",
      papa:"Martillo, una regla y lápices para dibujar nuevas aventuras.",tio:"¡Tic, tac! El Tío arregla los relojes del pueblo.",
      abuelo:"El globo del Abuelo marca el camino a la Laguna.",libreria:"Un libro para cada color del arcoíris.",jugueteria:"¡Un tren en miniatura como el que pasa por el pueblo!"
    };
    pista(2.08,0,mensaje[tema]);pistas.at(-1).mesa=true;
    for(let j=0;j<4;j++)for(let i=0;i<3;i++){
      const x=2.62+i*.6,y=.21+j*.74,col=paleta[(j+i+n)%6];
      if(comida){
        disco(col,x,y+.21,-2.98,.19,.37,.19);disco(oro,x,y+.43,-2.98,.2,.09,.2);
        caja(leche,x,y+.2,-2.79,.19,.14,.02);
      }else if(tema==="abuela"||tema==="jugueteria")ovalo(col,x,y+.245,-2.99,.26,.25,.26);
      else {caja(col,x,y+.2,-2.98,.47,.4,.47);caja(oro,x,y+.23,-2.73,.15,.07,.033);}
    }
    objetos=lote.armar(sala,false,null);
    // Lo de arriba de la mesa va aparte: se guarda mientras se juega.
    const encima=lotePaisaje();
    adornar(encima.pieza,tema,comida,{leche,nogal,oro,acento});
    adorno=encima.armar(sala,false,null);
  }
  function adornar(p,tema,comida,{leche,nogal,oro,acento}){
    const caja=(...a)=>p(cubo,...a),ovalo=(...a)=>p(bola,...a),disco=(...a)=>p(tubo,...a);
    if(comida){
      disco(leche,3.2,1.04,0,.59,.075,.58);
      if(tema==="mama"){
        disco(0xe28952,3.2,1.22,0,.5,.36,.5);disco(0xffeee4,3.2,1.42,0,.52,.13,.52);
        for(let j=0;j<7;j++)ovalo(0xe43f50,3.2+.37*Math.cos(.898*j),1.56,.37*Math.sin(.898*j),.1,.12,.1);
      }else for(let i=-1;i<=1;i++){
        ovalo(0xdf8a3b,3.2,1.18,.31*i,.46,.18,.16);
        for(let j=-1;j<=1;j++)ovalo(0xffdf90,3.2+.18*j,1.33,i*.31,.04,.025,.097,0,.32);
      }
    }else if(tema==="papa"){
      caja(nogal,3.1,1.065,.26,1.22,.12,.12,0,-.23);
      caja(0x51617c,3.66,1.16,.38,.31,.31,.65,0,-.23);
      for(let i=0;i<5;i++)caja(paleta[i],2.91,1.07,-.47+i*.1,1,.07,.081,0,.1);
    }else if(tema==="tio"){
      for(const [i,c] of [nogal,oro,leche].entries())disco(c,3.2,1.61,i*.08,.63-i*.07,.14,.63-i*.07,Math.PI/2);
      caja(nogal,3.2,1.81,.27,.066,.41,.05);caja(acento,3.34,1.57,.28,.35,.06,.05,0,0,-.45);
    }else if(tema==="abuelo"){
      disco(nogal,3.2,1.12,0,.31,.2,.31);ovalo(0x42bade,3.2,1.81,0,.62,.62,.62);
      for(let j=0;j<7;j++)ovalo(0x77bd54,3.2+.51*Math.sin(j*2),1.81+.26*Math.sin(j*4),.5*Math.cos(j*2),.18,.28,.19);
    }else if(tema==="jugueteria"){
      for(let j=0;j<3;j++){
        const x=2.5+j*.7;
        caja(paleta[j],x,1.32,0,.66,.35,.54);
        for(const l of [-1,1])disco(nogal,x+.17*l,1.18,.3,.14,.09,.14,Math.PI/2);
      }
      disco(nogal,3.93,1.67,0,.13,.42,.13);
    }else for(let j=0;j<5;j++){
      if(tema==="abuela")ovalo(paleta[j],2.65+j*.27,1.28,(j%2-.5)*.5,.27,.28,.27);
      else caja(paleta[j],3.22,1.1+j*.15,0,.95,.14,.68,0,j*.15);
    }
  }
  function fundir(){
    if(!matchMedia("(prefers-reduced-motion: reduce)").matches)
      velo.animate([{opacity:.96},{opacity:0}],{duration:370,easing:"ease-out"});
  }
  function disponible(){
    return jugando&&!enCueva&&!PASEO&&!cine.activa&&!dlg.abierto&&!tienda.abierta&&!pausa&&!PAUSA.abierta&&!KER.juego&&!batalla&&!DUN.dentro&&!JEFE.activo&&J.alto===0&&J.ataque<=0&&J.rueda<=0&&J.giro<=0;
  }
  function cerca(){
    if(!disponible())return null;
    return puertas.find(p=>Math.hypot(p.x-J.x,p.z-J.z)<2.32);
  }
  function anunciar(){
    candidata=cerca();
  }
  // Distancia a la puerta que se puede abrir (Infinity si no hay). Con un borrón persiguiendo queda la espada.
  function entrada(){
    if(!candidata||borrones.some(b=>!b.dormido&&b.muere===0&&b.alerta&&Math.hypot(b.x-J.x,b.z-J.z)<7))return Infinity;
    return Math.hypot(candidata.x-J.x,candidata.z-J.z);
  }
  function visitar(){
    if(PAUSA.abierta)return;
    if(MESAS.activa){MESAS.cerrar();return;}
    if(adentro){
      HUESOS.restaurar();
      scene.add(santino);
      santino.position.copy(anterior.pos);santino.rotation.copy(anterior.rot);
      santino.scale.copy(anterior.escala);santino.visible=anterior.visible;Object.assign(cam,anterior.cam);
      adentro=null;candidata=null;titulo.hidden=boton.hidden=true;
      hud.classList.remove("visitaCasa");
      soltarControles();animar("quieto");fundir();
      return;
    }
    const c=cerca();if(!c)return;
    armar(c);
    HUESOS.restaurar();soltarControles();
    anterior={pos:santino.position.clone(),rot:santino.rotation.clone(),escala:santino.scale.clone(),visible:santino.visible,
      cam:{yaw:cam.yaw,pitch:cam.pitch,libre:cam.libre}};
    adentro=c;interes=null;detalle=0;recien=1.4;
    hud.classList.add("visitaCasa");
    sala.add(santino);santino.visible=true;santino.position.set(0,.04,2.43);santino.rotation.set(0,Math.PI,0);
    santino.scale.setScalar(1);animar("quieto");
    titulo.textContent=c.nombre;titulo.hidden=false;boton.hidden=true;accion("");
    fundir();
    // Una estrella salta sobre la mesa hasta que se juega por primera vez.
    if(!llamador){llamador=new THREE.Group();estrellaSobre(llamador);sala.add(llamador);}
    llamador.visible=!MESAS.hecha(c);
    invita=llamador.visible?5.5:0;if(invita){titulo.textContent=MESAS.de(c).invita;voz(titulo.textContent,1.5,.95,"Chispa");}
  }
  function estrellaSobre(g){
    const s=new THREE.Shape();
    for(let i=0;i<10;i++){const r=i%2?.11:.25,a=i*Math.PI/5;s[i?"lineTo":"moveTo"](Math.sin(a)*r,Math.cos(a)*r);}
    const m=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.07,bevelEnabled:false}),new THREE.MeshBasicMaterial({color:0xffd23c}));
    m.position.z=-.035;g.add(m);
  }
  function jugar(){
    adorno.visible=llamador.visible=false;accion("");boton.hidden=false;
    MESAS.abrir(adentro,sala,()=>{adorno.visible=true;llamador.visible=!MESAS.hecha(adentro);boton.hidden=true;titulo.textContent=adentro.nombre;detalle=invita=0;});
  }
  function observar(){
    if(!interes||!adentro||PAUSA.abierta||MESAS.activa)return;
    if(interes.mesa){jugar();return;}
    detalle=4;titulo.textContent=interes.texto;
    if(acciones.saludo){aTiempo("saludo",1.2);animar("saludo",true,.2);}
  }
  // Buscar un ángulo libre al abrir una postal. Sólo se elige una vez
  // para respetar después los giros manuales del jugador.
  function encuadre(foco,angulo,radio){
    let mejor=angulo,puntos=-Infinity;
    for(let i=0;i<24;i++){
      const cambio=(i%2?1:-1)*Math.ceil(i/2)*Math.PI/12;
      const a=angulo+cambio;
      let libre=.14;
      for(;libre<radio;libre+=.12){
        const x=foco.x+Math.sin(a)*libre,z=foco.z+Math.cos(a)*libre;
        if(Math.abs(x)>4.54||z< -3.03||topes.some(([u,v,w,h])=>Math.abs(x-u)<w-.11&&Math.abs(z-v)<h-.11))break;
      }
      const valor=libre-.37*Math.abs(cambio)+.105*Math.cos(a);
      if(valor>puntos){puntos=valor;mejor=a;}
    }
    return mejor;
  }
  boton.onclick=visitar;
  addEventListener("keydown",e=>{
    if(e.code==="KeyR"&&!e.repeat&&(adentro||candidata)){e.preventDefault();visitar();}
  });
  function tick(dt,t){
    const e=leerEntrada(dt);
    if(pulso.atras){visitar();return;}
    if(MESAS.activa){
      MESAS.tick(dt,t,vista);
      const cara=retratosVivos.get("santino");
      cara?.antes?.();mezclarPosturas(dt);mixer.update(dt);cara?.tick(t,dt,0,MESAS.sesion?.fin?"alegría":"");
      sombra.position.set(santino.position.x,.067,santino.position.z);encuadrar();if(MESAS.activa)MESAS.camara(vista);
      renderer.render(sala,vista);return;
    }
    if(pulso.ataque&&!interes&&elAtaque.dataset.m==="salir"){sinPulsos();visitar();return;}
    if(pulso.ataque||pulso.salto)observar();
    sinPulsos();
    if(MESAS.activa)return;
    const pos=santino.position,clamp=THREE.MathUtils.clamp;
    const dx=pos.x,dz=pos.z;
    if(e.mag>.15){
      const vel=e.correr?3.86:2.26;
      const libre=(x,z)=>!topes.some(([a,b,w,h])=>Math.abs(x-a)<w&&Math.abs(z-b)<h);
      const x=clamp(dx+e.mx*vel*dt,-4.32,4.32),z=clamp(dz-e.mz*vel*dt,-2.93,3.29);
      if(libre(x,dz))pos.x=x;
      if(libre(pos.x,z))pos.z=z;
      santino.rotation.y+=difAng(Math.atan2(e.mx,-e.mz),santino.rotation.y)*(1-Math.exp(-16*dt));
    }
    const mov=Math.hypot(pos.x-dx,pos.z-dz)/Math.max(.001,dt);
    if(mov>.15){
      animar(mov>3?"correr":"caminar",false,.14);
      acciones[animActual].timeScale=Math.min(3.2,Math.max(.65,mov/(PASO_NATURAL[animActual]||1)/santino.scale.y));
      detalle=0;
    }else if(detalle<=2.8)animar("quieto");
    detalle=Math.max(0,detalle-dt);
    interes=pistas.find(o=>Math.hypot(pos.x-o.x,pos.z-o.z)<1.66);
    if(pos.z<1.9)recien=0;else recien=Math.max(0,recien-dt);
    accion(interes?interes.mesa?"jugar":"mirar":pos.z>2.05&&!recien?"salir":"");
    invita=Math.max(0,invita-dt);llamador.position.set(3.2,2.25+Math.abs(Math.sin(t*3))*.16,0);llamador.rotation.y=t*2;
    if(!detalle&&!invita&&titulo.textContent!==adentro.nombre)titulo.textContent=adentro.nombre;
    const cara=retratosVivos.get("santino");
    cara?.antes?.();mezclarPosturas(dt);mixer.update(dt);cara?.tick(t,dt,0,detalle?"alegría":"");
    sombra.position.set(pos.x,.067,pos.z);
    encuadrar();
    renderer.render(sala,vista);
  }
  function encuadrar(){
    const pos=santino.position;
    vista.aspect=camera.aspect;vista.fov=THREE.MathUtils.clamp(78/vista.aspect,43,64);vista.updateProjectionMatrix();
    vista.position.set(pos.x*.64,4.39,6.93+pos.z*.62);
    vista.lookAt(pos.x*.64,.94,pos.z*.62-.57);
  }
  return {entrada,
    // Al terminar el cuadro: si no, lo que queda de "actualizar" vuelve a poner a Santino en el mundo.
    entrar:()=>queueMicrotask(()=>{if(!adentro&&candidata)visitar();}),anunciar,tick,puertas,despejar,encuadre,get activa(){return !!adentro},get nombre(){return adentro?.nombre},
    foto:(camara=vista)=>renderer.render(sala,camara)};
})();

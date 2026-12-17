// Entrada al mundo del dibujo. Una malla por conjunto de piezas de colores.
const CUENTO = (() => {
  const r=mulberry32(1954), azar=(a,b)=>a+(b-a)*r(), forma=new THREE.Object3D(), tono=new THREE.Color();
  function lote() {
    const vertices=[], colores=[], normales=[];
    function pieza(geo,col,x,y,z,sx=1,sy=1,sz=1,ax=0,ay=0,az=0) {
      forma.position.set(x,y,z); forma.scale.set(sx,sy,sz); forma.rotation.set(ax,ay,az);
      forma.updateMatrix(); tono.set(col);
      const n=new THREE.Matrix3().getNormalMatrix(forma.matrix), p=new THREE.Vector3();
      for(let i=0;i<(geo.index?geo.index.count:geo.attributes.position.count);i++) {
        const j=geo.index?geo.index.getX(i):i;
        p.fromBufferAttribute(geo.attributes.position,j).applyMatrix4(forma.matrix);
        vertices.push(p.x,p.y,p.z);
        p.fromBufferAttribute(geo.attributes.normal,j).applyNormalMatrix(n);
        normales.push(p.x,p.y,p.z); colores.push(tono.r,tono.g,tono.b);
      }
    }
    function armar(padre, sombra=true) {
      const geo=new THREE.BufferGeometry();
      for(const [nombre,datos] of [["position",vertices],["color",colores],["normal",normales]])
        geo.setAttribute(nombre,new THREE.Float32BufferAttribute(datos,3));
      const o=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
      o.receiveShadow=true; o.castShadow=sombra; padre.add(o);
      return o;
    }
    return {pieza,armar};
  }
  const campo=new THREE.Group(), cubo=new THREE.BoxGeometry(), bola=new THREE.IcosahedronGeometry(1,0);
  const cilindro=new THREE.CylinderGeometry(1,1,1,10), punta=new THREE.ConeGeometry(1,1,10);
  const gama=[0xdb524d,0xffbd34,0x57bdb5,0x4894ce,0x996bc0,0xf48640];
  scene.add(campo);
  const arco=lote(), pi=Math.PI;
  // Lápices gigantes y guirnalda de banderines de papel.
  const z0=-3, centro=pathX(z0);
  for(const s of [-1,1]) {
    const x=centro+s*3.47, y=hT(x,z0), color=s<0?0x328dc1:0xe95842;
    arco.pieza(cilindro,color,x,y+1.95,z0,.185,4.2,.185);
    for(const h of [.18,.31,3.33,3.47]) arco.pieza(cilindro,0xffcf65,x,y+h,z0,.2,.078,.2);
    arco.pieza(punta,0xf7cb8d,x,y+4.38,z0,.187,.68,.187);
    arco.pieza(punta,color,x,y+4.62,z0,.077,.28,.077);
    colisiones.push({x,z:z0,r:.19});
  }
  const curva=x=>2.97+.047*x*x;
  for(let i=0;i<18;i++){
    const x=-3.47+(i+.5)*6.94/18;
    arco.pieza(cubo,0x774125,centro+x,curva(x),z0,.411,.024,.022,0,0,Math.atan(.094*x));
  }
  arco.armar(campo);
  const tiras=lote(), triangulo=new THREE.ConeGeometry(1,1,3);
  for(let i=0;i<14;i++) {
    const x=-3.15+i*.485;
    tiras.pieza(triangulo,gama[i%6],centro+x,curva(x)-.218,z0,.24,.47,.011,pi,0,-Math.atan(.094*x));
  }
  const cinta=tiras.armar(campo,false);
  // Molinetes de cuatro aspas. La velocidad responde a la misma brisa del pasto.
  const molinos=[];
  const varillas=lote();
  for(const [x,z] of [[-4.4,1.25],[2.5,-1.3],[-3.6,-9],[2,-14],[-9,-20],[-11,-32],[-14,-46],[1,-53]]) {
    const y=hT(x,z)+1.25;
    varillas.pieza(cilindro,0xc18645,x,y-.7,z,.042,1.45,.042);
    const a=lote();
    for(let j=0;j<4;j++){
      const w=j*pi*.5;
      a.pieza(triangulo,gama[(j+molinos.length)%6],.155*Math.sin(w),.155*Math.cos(w),.025,.162,.36,.06,0,.25,pi-w+.26);
    }
    a.pieza(bola,0xffcf47,0,0,.097,.084,.084,.067);
    const rotor=a.armar(campo,false); rotor.position.set(x,y,z+.06);
    molinos.push(rotor);
  }
  varillas.armar(campo,false);
  // Flores al borde del sendero: una sola geometría de pétalos se reutiliza en todas.
  const flor=lote(), brote=new THREE.CylinderGeometry(.021,.026,.53,4);
  flor.pieza(brote,0x508447,0,.26,0);
  flor.pieza(bola,0x75ac38,.09,.25,0,.15,.042,.067,0,.2,.6);
  flor.pieza(bola,0x538f3c,-.09,.18,0,.15,.035,.07,0,-.3,-.42);
  for(let j=0;j<6;j++){
    const a=j*pi/3;
    flor.pieza(bola,0xfffbf4,Math.cos(a)*.088,.535,Math.sin(a)*.088,.091,.046,.061,0,-a,.25);
  }
  flor.pieza(bola,0xffac24,0,.556,0,.083,.063,.083);
  const modelo=flor.armar(new THREE.Group(),false);
  const flores=new THREE.InstancedMesh(modelo.geometry,modelo.material,540), colores=[0xfffcf3,0xffb6d8,0xffe779,0xc5bafa,0xffce9d];
  let f=0;
  for(let i=0;i<108;i++){
    const z=azar(-90,8), x=pathX(z)+(i%2?1:-1)*azar(2.12,6.2);
    for(let j=0;j<5;j++){
      const X=x+azar(-.48,.48), Z=z+azar(-.53,.53);
      if(enCamino(X,Z,.07)) continue;
      forma.position.set(X,hT(X,Z)-.02,Z); forma.rotation.set(azar(.18,.6),azar(-.4,.4),azar(-.48,.48));
      forma.scale.setScalar(azar(.81,1.39)); forma.updateMatrix();
      flores.setMatrixAt(f,forma.matrix); flores.setColorAt(f,tono.set(colores[i%5])); f++;
    }
  }
  flores.count=f; campo.add(flores);
  // Sendero a las casas. Las caras conocidas permiten seguirlo incluso antes de saber leer.
  const postes=lote();
  for(const [clave,z,lado] of [["papa",-15,1],["mama",-31,-1],["kiosquero",-48,1],["abuela",-71,-1],["abuelo",-84,1],["tio",-103,1]]) {
    const x=pathX(z)+lado*2.04,y=hT(x,z);
    postes.pieza(cubo,0x80502e,x,y+.76,z,.135,1.78,.148);
    postes.pieza(cubo,0xb6713d,x,y+1.48,z,1.21,.58,.125);
    postes.pieza(cubo,0xffd176,x,y+1.78,z,1.25,.068,.145);
    postes.pieza(cubo,0xffdf9a,x+lado*.24,y+1.48,z+.074,.37,.079,.024);
    for(const s of [-1,1]) postes.pieza(cubo,0xffdf9a,x+lado*.37,y+1.48+s*.095,z+.076,.29,.088,.026,0,0,-s*lado*.79);
    const retrato=new THREE.TextureLoader().load("hud/ret_"+clave+".webp"); retrato.colorSpace=THREE.SRGBColorSpace;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(.84,.84),new THREE.MeshBasicMaterial({map:retrato,alphaTest:.4}));
    m.position.set(x-lado*.32,y+1.53,z+.09); campo.add(m);
    colisiones.push({x,z,r:.12});
  }
  postes.armar(campo);
  // Sombras de contacto suaves bajo personajes, incluso en calidad baja.
  const sombra=pintura(64,64,2,(c)=>{
    const gr=c.createRadialGradient(32,32,0,32,32,31);
    gr.addColorStop(0,"#24152ba0");gr.addColorStop(.45,"#231a3350");gr.addColorStop(1,"#231a3300");
    c.fillStyle=gr; c.fillRect(0,0,64,64);
  });
  const pies=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:sombra,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),3);
  pies.frustumCulled=false; scene.add(pies);
  const actores=[J,PK,PL];
  function tick(t,dt) {
    campo.visible=!enCueva && !DUN.dentro && cine.lugar!=="sala" && cine.lugar!=="cueva" && Math.hypot(camera.position.x,camera.position.z+44)<143;
    if(campo.visible){
      cinta.rotation.x=Math.sin(t*1.85)*.043;
      for(let i=0;i<molinos.length;i++)molinos[i].rotation.z-=dt*(1.68+Math.sin(t*1.36+i*.5));
    }
    scene.userData.animarArbustos();
    pies.visible=jugando && !cine.activa;
    if(!pies.visible)return;
    for(let i=0;i<3;i++){
      const a=actores[i],s=i===0?1.08/(1+.42*J.alto):(a.p.visible ? .8 : 0);
      const alto=(x,z)=>enCueva?CUE.y:suelo(x,z);
      const y=alto(a.x,a.z),dx=alto(a.x+.15,a.z)-y,dz=alto(a.x,a.z+.15)-y;
      forma.position.set(a.x,y+.032,a.z);
      forma.rotation.set(-pi/2-Math.atan(dz/.15),0,0);
      forma.scale.set(s,s*.77,1); forma.updateMatrix();
      forma.matrix.elements[1]=s*Math.max(-.45,Math.min(.45,dx/.15));
      pies.setMatrixAt(i,forma.matrix);
    }
    pies.instanceMatrix.needsUpdate=true;
  }
  return {tick};
})();

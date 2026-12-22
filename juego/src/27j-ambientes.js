// Detalles del paisaje por región. Ninguno agrega obstáculos ni usa el azar
// de las misiones. Las siluetas de los animales se dibujan por grupos.
const PAISAJES=(()=>{
  const az=mulberry32(789),pi=Math.PI;
  const bola=new THREE.SphereGeometry(1,9,6),cubo=new THREE.BoxGeometry(),cono=new THREE.ConeGeometry(1,1,9);
  const tallo=new THREE.CylinderGeometry(.75,1,1,6),tonos=[0xfe987b,0xffbf32,0x6fe4df,0xd1b0ff];
  const grupos=[];
  function grupo(x,z,r){
    const g=new THREE.Group();scene.add(g);grupos.push({g,x,z,r});return g;
  }
  const pradera=grupo(0,-23,104),bosque=grupo(-125,-182,88),valle=grupo(62,-128,77);
  const pueblo=grupo(...PC,95),laguna=grupo(...LC,90),torre=grupo(...TORRE,119);
  const alpino=grupo(142,-192,115);
  // Setas de distintos tamaños, helechos y pequeñas colonias de flores.
  function jardin(padre,sitios,setas=false){
    const l=lotePaisaje(),p=l.pieza;
    for(const [x,z] of sitios){
      for(let j=0;j<9;j++){
        const a=j*2.4,d=az()*1.35,X=x+d*Math.cos(a),Z=z+d*Math.sin(a),y=hT(X,Z),h=.31+az()*.42;
        p(bola,0x43935e,X-.095,y+.13,Z,.084,.31,.09,0,a,.69);
        p(bola,0x93cc49,X+.1,y+.14,Z,.096,.31,.07,0,a,-.62);
        if(j%3===0)continue;
        if(setas){
          p(tallo,0xffefd5,X,y+h*.38,Z,.12,h*.86,.12);
          p(bola,j%2?0x9861d4:0xe6535a,X,y+h*.81,Z,h*.54,h*.35,h*.54);
          for(let k=0;k<4;k++)p(bola,0xffebc2,X+Math.sin(k*1.57)*h*.32,y+h*1.08,Z+Math.cos(k*1.57)*h*.32,.052,.037,.052);
        }else{
          p(tallo,0x41834f,X,y+h*.5,Z,.023,h,.023);
          for(let k=0;k<5;k++)p(bola,tonos[j%4],X+.105*Math.cos(k*1.257),y+h,Z+.098*Math.sin(k*1.257),.102,.068,.101);
          p(bola,0xffdf43,X,y+h+.06,Z,.08,.08,.08);
        }
      }
    }
    l.armar(padre,false,null);
  }
  jardin(pradera,[[-4,-5],[3.4,-8],[-5,-19],[8,-27],[-21,-29],[9,-33],[-6,-35]]);
  jardin(bosque,[[-116,-178],[-122,-172],[-131,-176],[-123,-185],[-135,-209],[-148,-221]],true);
  jardin(pueblo,[[3,-26],[18,-26],[-22,-6],[-36,-5],[29,26],[15.7,26],[-8,26],[4,5],[-4,-5]].map(([x,z])=>[x+PC[0],z+PC[1]]));
  // Cornisas de granito, con vetas frías, grupos de piedras y nieve acumulada.
  const macizo=lotePaisaje();
  for(let i=0;i<28;i++){
    const a=i*2.4,r=25.6+az()*2.6,x=142+Math.sin(a)*r,z=-192+Math.cos(a)*r;
    if(z>-178||Math.abs(z+192)<4)continue;
    for(let j=0;j<3;j++){
      const k=(2.9-j*.8)*(.55+az()*.73),X=x+j*1.43,Z=z-.69*j;
      macizo.pieza(KIT.piedras[0],0xa2beee,X,COTA-.6,Z,k,k*1.29,k*.79,.17,a,.16);
      macizo.pieza(bola,0xe6f8fe,X,COTA+k*1.24-.59,Z,k*.91,.49*k,k*.66,.09,a,.12);
    }
  }
  macizo.armar(alpino,false,null);
  // Barriletes en la feria, con colas de moños atadas a la empalizada.
  const cometas=lotePaisaje();
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const x=62+s*(10+3*i),z=-144+i*6,y=hT(x,z);
    const h=8+az()*4;
    cometas.pieza(tallo,0xffedbe,x,y+h*.5,z,.019,h,.019);
    for(let j=0;j<5;j++)cometas.pieza(cubo,tonos[j%4],x,y+h-1.1-j*.49,z,.52,.1,.1,0,0,.39*(j%2?1:-1));
    cometas.pieza(cubo,tonos[i],x,y+h,z,1.57,1.57,.06,.1,-s*.64,.785);
    cometas.pieza(cubo,0xfff5ab,x,y+h,z+.08,.63,.63,.087,.1,-s*.64,.785);
  }
  cometas.armar(valle,false,null);
  // Dos familias de patos con estelas, sin invadir la fila de nenúfares.
  const pato=lotePaisaje();
  pato.pieza(bola,0xffe498,0,.21,0,.34,.25,.5);
  pato.pieza(bola,0xffde69,0,.56,.28,.26,.27,.27);
  pato.pieza(bola,0xff8531,0,.51,.55,.17,.065,.14);
  for(const s of [-1,1]){
    pato.pieza(bola,0x33293f,.153*s,.61,.471,.037,.05,.034);
    pato.pieza(bola,0xf3ac47,.27*s,.23,-.04,.112,.16,.285);
    pato.pieza(bola,0xcafcfe,.38*s,.021,-.48,.031,.015,.46,0,-s*.34);
  }
  // Conejitos y mariposas de la pradera.
  const conejo=lotePaisaje();
  conejo.pieza(bola,0xffeddc,0,.28,0,.28,.3,.33);
  conejo.pieza(bola,0xfff4e5,0,.53,.23,.27,.25,.25);
  conejo.pieza(bola,0xff9587,0,.5,.485,.054,.04,.032);
  conejo.pieza(bola,0xfffaf7,0,.32,-.33,.13,.13,.13);
  for(const s of [-1,1]){
    conejo.pieza(bola,0xfff4e5,s*.135,.84,.18,.091,.286,.072,0,0,-s*.22);
    conejo.pieza(bola,0xfaacac,s*.135,.86,.223,.059,.212,.052,0,0,-s*.22);
    conejo.pieza(bola,0x3c2936,s*.141,.563,.442,.034,.05,.034);
    conejo.pieza(bola,0xffeee0,s*.187,.1,.13,.117,.1,.21);
  }
  function instancias(padre,lote,n){
    const base=lote.armar(new THREE.Group(),false,null);
    const m=new THREE.InstancedMesh(base.geometry,base.material,n);
    m.frustumCulled=false;padre.add(m);return m;
  }
  const patos=instancias(laguna,pato,8),saltos=instancias(pradera,conejo,4);
  const ala=lotePaisaje();
  ala.pieza(bola,0xfffbdb,.122,0,.063,.14,.027,.097,0,-.32);
  ala.pieza(bola,0xffbe9c,.097,0,-.078,.108,.023,.073,0,.25);
  const alas=instancias(pradera,ala,32);
  for(let i=0;i<32;i++)alas.setColorAt(i,new THREE.Color(tonos[Math.floor(i/2)%4]));
  const aux=new THREE.Object3D();
  function poner(m,i,x,y,z,a,s,rot=0,inclina=0){
    aux.position.set(x,y,z);aux.rotation.set(inclina,a,rot,"YXZ");aux.scale.setScalar(s);
    aux.updateMatrix();m.setMatrixAt(i,aux.matrix);
  }
  const madrigueras=[[-3,-7],[5.2,-13],[8.6,-26],[-21,-32]];
  const mariposas=Array.from({length:16},(_,i)=>[(i%2?-1:1)*(2.4+az()*2.75),5-az()*34]);
  // Estrellas de latón que giran alrededor de la torre, y semillas luminosas
  // entre los árboles del Bosque de las Letras.
  const estrella=lotePaisaje();
  for(let k=0;k<5;k++){
    const a=k*2*pi/5;
    estrella.pieza(cono,0xffd453,.29*Math.sin(a),.29*Math.cos(a),0,.25,.68,.17,0,0,-a);
  }
  const astros=instancias(torre,estrella,32);
  astros.material.emissive.setHex(0x8e460d);
  const motas=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.038,1),new THREE.MeshBasicMaterial({color:0xfff68a}),72);
  motas.frustumCulled=false;bosque.add(motas);
  const semillas=Array.from({length:72},()=>[-121+az()*24-12,-180+az()*18-9]);
  function tick(t){
    for(const {g,x,z,r} of grupos)g.visible=!enCueva&&cine.lugar!=="sala"&&!DUN.dentro&&Math.hypot(camera.position.x-x,camera.position.z-z)<r;
    if(laguna.visible){
      for(let i=0;i<8;i++){
        const j=i%4,b=i<4?-1:1,a=t*.32-j*.21+b*2;
        poner(patos,i,LC[0]-20+Math.cos(a)*6,AGUA+.059+.024*Math.sin(t*4-i),LC[1]+b*7+Math.sin(a)*2.28,Math.atan2(-6*Math.sin(a),2.28*Math.cos(a)),j?.62:1.13);
      }
      patos.instanceMatrix.needsUpdate=true;
    }
    if(pradera.visible){
      madrigueras.forEach(([x,z],i)=>{
        const a=t*.67+i*2,f=(t+1.7*i)%5.1,u=Math.min(1,f/1.36),fase=u*u*(3-2*u);
        const angulo=i*1.8+(fase+Math.floor((t+1.7*i)/5.1))*1.7;
        const X=x+Math.cos(angulo)*.82,Z=z+Math.sin(angulo)*.82;
        const h=u<1?Math.abs(Math.sin(u*3*pi)):0;
        poner(saltos,i,X,hT(X,Z)+h*.34,Z,-angulo+.31*Math.sin(a),.89,0,-h*.16);
      });
      mariposas.forEach(([x,z],i)=>{
        const X=x+.92*Math.cos(t+i),Z=z+.61*Math.sin(t*1.42+i),y=hT(X,Z)+1.02+.35*Math.sin(2*t+i);
        for(let j=0;j<2;j++)poner(alas,i*2+j,X,y,Z,t+i+j*pi,.93,.44+.72*Math.sin(t*13+i));
      });
      saltos.instanceMatrix.needsUpdate=alas.instanceMatrix.needsUpdate=true;
    }
    if(torre.visible){
      for(let i=0;i<32;i++){
        const a=t*.13+i*.93,r=15.8+3*Math.sin(i);
        poner(astros,i,TORRE[0]+r*Math.sin(a),10+i*1.82+.61*Math.sin(t+i),TORRE[1]+r*Math.cos(a),a,.8+i%3*.53,t*.44+i);
      }
      astros.instanceMatrix.needsUpdate=true;
    }
    if(bosque.visible){
      semillas.forEach(([x,z],i)=>{
        const k=THREE.MathUtils.smoothstep(Math.hypot(x-camera.position.x,z-camera.position.z),1.5,5);
        poner(motas,i,x+Math.cos(i+t),hT(x,z)+1.9+Math.sin(t+i),z+.4*Math.sin(t*.83+i),0,k*(1+.77*Math.cos(2*t+i)));
      });
      motas.instanceMatrix.needsUpdate=true;
    }
  }
  return {tick};
})();

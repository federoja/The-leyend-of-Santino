// Las piezas estáticas de cada conjunto comparten geometría y material.
function lotePaisaje() {
    const forma=new THREE.Object3D(), tono=new THREE.Color();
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
        normales.push(p.x,p.y,p.z);
        const c=geo.attributes.color;
        if(c)colores.push(tono.r*c.getX(j),tono.g*c.getY(j),tono.b*c.getZ(j));
        else colores.push(tono.r,tono.g,tono.b);
      }
    }
    function armar(padre, sombra=true, tipo='pueblo') {
      const geo=new THREE.BufferGeometry();
      for(const [nombre,datos] of [["position",vertices],["color",colores],["normal",normales]])
        geo.setAttribute(nombre,new THREE.Float32BufferAttribute(datos,3));
      const o=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
      if(tipo)acabado(o.material,tipo);
      o.receiveShadow=true; o.castShadow=sombra; padre.add(o);
      return o;
    }
    return {pieza,armar};
  }

// Las coordenadas de los árboles siguen siendo las de sus troncos y colisiones.
// El perfil se dibuja una vez por especie y se instancia con diferentes proporciones.
function plantarArboleda(padre,lista,tipo){
  if(!lista.length)return;
  const az=mulberry32(579+tipo),grupo=lotePaisaje(),p=grupo.pieza;
  const jac=tipo===4,pino=tipo===2;
  const corte=new THREE.CylinderGeometry(.63,1,1,8);
  const tona=[0x90452c,0x814433,0x764533,0x804228,0x723b45][tipo];
  const copa=[0x83c343,0x43ab79,0x299077,0xb4d54e,0xcc87ea][tipo];
  const claro=[0xbbe554,0x9bd954,0x64c88d,0xf4da59,0xffb7f3][tipo];
  const hoja=bulto(23+tipo,{w:11,h:8,fuerza:.24,ruido:.055,abajo:0xa296ac,arriba:0xfffbe3});
  p(KIT.tronco,tona,0,0,0,.96,.93,.96);
  for(let i=0;i<5;i++){
    const a=i*2.4,h=1.88+i*.13;
    p(corte,tona,.48*Math.cos(a),h,.48*Math.sin(a),.16,1.65,.16,0,-a,-.81);
    p(corte,tona,.42*Math.cos(a),.14,.42*Math.sin(a),.15,.89,.19,0,-a,-2.04);
  }
  if(pino){
    for(let i=0;i<3;i++)p(KIT.pino[i],0x9fdcfa,0,2.3+i*1.16,0,1.95-i*.41,1.52,1.95-i*.41,0,i,.035*i);
  }else{
    const ancho=jac?1.17:tipo===1?.77:1;
    for(let j=0;j<7;j++){
      const a=j*2.4,radio=(j<5?1.13:.36)*ancho,h=j<5?3.07+az()*.88:4.27+az()*.34;
      const k=(1+az()*.32)*ancho;
      p(hoja,j>=5?claro:copa,radio*Math.cos(a),h,radio*Math.sin(a),k,tipo===1?1.72:1.02,k*.89,.12,a,.12);
    }
    const fruto=new THREE.IcosahedronGeometry(1,0);
    if(jac||tipo===0)for(let i=0;i<43;i++){
      const a=(i%5)*2.4+(az()-.5)*.65,d=(1.84+az()*.23)*ancho;
      p(fruto,jac?i%2?0xffdafc:0xad63de:0xff8135,d*Math.cos(a),3.21+az()*.62,d*Math.sin(a),.104,.113,.104);
    }
  }
  const modelo=grupo.armar(new THREE.Group(),false,null);
  modelo.material.onBeforeCompile=sh=>{
    sh.uniforms.brisa=VIENTO;
    sh.vertexShader="uniform float brisa;\n"+sh.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      float vaiven=brisa*1.32+instanceMatrix[3].x*.24+position.y*.67;
      transformed.x+=sin(vaiven)*smoothstep(1.45,5.2,position.y)*.123;
      transformed.z+=cos(vaiven*.93)*smoothstep(1.45,5.2,position.y)*.065;
    `);
  };
  acabado(modelo.material);
  const arboles=new THREE.InstancedMesh(modelo.geometry,modelo.material,lista.length);
  const aux=new THREE.Object3D();
  lista.forEach(([x,y,z,giro,alto],i)=>{
    const escala=alto/5.95;
    aux.position.set(x,y,z);aux.rotation.y=giro;
    aux.scale.set(escala*(.84+az()*.29),escala,escala*(.84+az()*.29));aux.updateMatrix();
    arboles.setMatrixAt(i,aux.matrix);
    arboles.setColorAt(i,new THREE.Color().setHSL(.12+az()*.19,.21,.89+az()*.1));
  });
  arboles.castShadow=arboles.receiveShadow=true;padre.add(arboles);
}

// Cordillera. Cada cresta continúa de un anillo a otro y la nieve baja por
// las hendiduras. El horizonte queda fuera de la meseta transitable.
function cordillera(){
  const puntos=[],colores=[],c=new THREE.Color(),az=mulberry32(418);
  const picos=[[-42,-68,39,54],[-1,-90,58,93],[38,-75,46,63],[100,-53,54,79],[134,2,59,53],[-6,-51,28,36],[24,-44,20,32]];
  for(const [x,z,r,h] of picos){
    const n=39,anillos=[],inclinacion=az()*.51-.28;
    const rayos=Array.from({length:n},(_,i)=>{
      const a=i*2*Math.PI/n, arista=Math.cos(7*a+h)*.12+Math.sin(3*a)*.14+az()*.15;
      return {a,arista,nieve:.57+az()*.145+arista*.19};
    });
    for(let j=0;j<=13;j++){
      const nivel=rayos.map(({a,arista,nieve})=>{
        const t=j<8?nieve*j/8:nieve+(1-nieve)*(j-8)/5;
        const v=a+.12*Math.sin(t*6), d=r*(1+arista+.08*Math.cos(16*t+a*4))*(1-t)**.76;
        return [x+Math.cos(v)*d+r*t*inclinacion,h*t-14,z+Math.sin(v)*d*.84+r*.14*t];
      });
      anillos.push(nivel);
      if(!j)continue;
      const anterior=anillos[j-1];
      for(let i=0;i<n;i++){
        const l=(i+1)%n;
        c.set(j>8?0xe6f6ff:0x536896).lerp(new THREE.Color(j>8?0xffffff:0xa1bad3),j>8?az():.12+.46*j/8);
        c.multiplyScalar(.93+.13*az()+rayos[i].arista*.48);
        for(const v of [anterior[i],nivel[i],anterior[l],anterior[l],nivel[i],nivel[l]]){
          puntos.push(...v);colores.push(c.r,c.g,c.b);
        }
      }
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(puntos,3));
  g.setAttribute("color",new THREE.Float32BufferAttribute(colores,3));
  g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:0x211a36}));
  m.position.set(142,COTA,-192);scene.add(m);
}

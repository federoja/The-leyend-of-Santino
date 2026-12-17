// Une piezas de color opaco sin textura. Reservado para adornos rígidos:
// los objetos que se recogen o se mueven conservan su propia transformación.
function fundirColor(grupo) {
  grupo.updateWorldMatrix(true,true);
  const inversa=grupo.matrixWorld.clone().invert(), geos=[];
  grupo.traverse(o=>{
    if(!o.isMesh || !o.material.isMeshToonMaterial || o.material.map) return;
    const geo = new THREE.BufferGeometry();
    geo.setIndex(o.geometry.index ? o.geometry.index.clone() : Array.from({length:o.geometry.attributes.position.count},(_,i)=>i));
    for(const k of ["position","normal"])geo.setAttribute(k,o.geometry.attributes[k].clone());
    geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inversa,o.matrixWorld));
    const color=new Float32Array(geo.attributes.position.count*3);
    for(let i=0;i<color.length;i+=3)o.material.color.toArray(color,i);
    geo.setAttribute("color",new THREE.BufferAttribute(color,3)); geos.push(geo);
  });
  const geo=mergeGeometries(geos);
  if(!geo)return;
  const m=new THREE.Mesh(geo,toon(0xffffff,{vertexColors:true}));
  m.castShadow=m.receiveShadow=true;
  grupo.clear(); grupo.add(m);
  for(const g of geos)g.dispose();
  return m;
}

// The structural pieces never move. Bake their transforms once, keeping the
// fallback skyline under its own visibility switch. Glass still sorts separately.
export function hallStructure(T,scene,geometries){
  const block=new T.BoxGeometry(),pole=new T.CylinderGeometry(1,1,1,6);
  geometries.add(block);geometries.add(pole);
  function box(w,h,d,material,x,y,z){
    const piece=new T.Mesh(block,material);
    piece.scale.set(w,h,d);piece.position.set(x,y,z);scene.add(piece);
    return piece;
  }
  const up=new T.Vector3(0,1,0);
  function rod(a,b,r,material){
    const start=new T.Vector3(...a),delta=new T.Vector3(...b).sub(start);
    const piece=new T.Mesh(pole,material);
    piece.scale.set(r,delta.length(),r);
    piece.position.copy(start).addScaledVector(delta,.5);
    piece.quaternion.setFromUnitVectors(up,delta.normalize());
    scene.add(piece);return piece;
  }
  function bake(parent){
    const groups=new Map();
    for(const o of parent.children){
      if((o.geometry!==block&&o.geometry!==pole)||o.material.transparent||o.receiveShadow||o.castShadow)continue;
      const key=o.geometry.id+'-'+o.material.id;
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(o);
    }
    for(const pieces of groups.values()){
      if(pieces.length<2)continue;
      const batch=new T.InstancedMesh(pieces[0].geometry,pieces[0].material,pieces.length);
      pieces.forEach((piece,i)=>{
        piece.updateMatrix();batch.setMatrixAt(i,piece.matrix);parent.remove(piece);
      });
      batch.computeBoundingSphere();parent.add(batch);
    }
  }
  return {box,rod,bake};
}

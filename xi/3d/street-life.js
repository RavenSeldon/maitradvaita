import { createCrowd } from './crowd.js';
// Original procedural street cast. All parts are instanced; no external models or animation loops.
export function createStreetLife({ THREE, scene, carCount, walkerCount }) {
  const root = new THREE.Group(); scene.add(root);
  const matrix = new THREE.Matrix4(), base = new THREE.Matrix4(), local = new THREE.Matrix4();
  const position = new THREE.Vector3(), scale = new THREE.Vector3(), rotation = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), right = new THREE.Vector3(1, 0, 0);
  const mat = (color, roughness = .7, metalness = .05) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const paint = mat('#ffffff', .38, .45), glass = mat('#14232c', .2, .55), rubber = mat('#080a10'), chrome = mat('#7b8790', .3, .65);
  const box = new THREE.BoxGeometry(1, 1, 1);
  const tyre = new THREE.CylinderGeometry(1, 1, 1, 14); tyre.rotateZ(Math.PI / 2);
  function batch(geometry, material, count) { const mesh = new THREE.InstancedMesh(geometry, material, count); mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false; root.add(mesh); return mesh; }
  // Cross-sections give the canopy sloped glass, an inset roof and a continuous
  // windscreen even when a danfo is scaled taller. All the glass shares a draw.
  function bodywork(rows){
    const pos=[],indices=[];
    for(const [j,[y,w,front,rear]] of rows.entries()){
      const corners=[[w-.16,front],[w,front-.15],[w,rear+.15],[w-.16,rear],
        [-w+.16,rear],[-w,rear+.15],[-w,front-.15],[-w+.16,front]];
      for(const [i,[x,z]] of corners.entries()){
        pos.push(x,y,z);
        if(j){const a=(j-1)*8+i,b=(j-1)*8+(i+1)%8;indices.push(a,b,b+8,a,b+8,a+8);}
      }
    }
    const top=(rows.length-1)*8;
    for(let i=1;i<7;i++)indices.push(0,i+1,i,top,top+i,top+i+1);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setIndex(indices);g.computeVertexNormals();return g;
  }
  const hullGeo=bodywork([[.25,.82,1.92,-1.94],[.37,.94,2.05,-2.04],[.68,.96,2,-2],
    [.76,.94,1.94,-1.99],[.87,.89,1.32,-1.58],[.90,.88,1.26,-1.5]]);
  const canopy=bodywork([[.89,.875,1.27,-1.53],[1.32,.756,.64,-1.07],[1.36,.73,.57,-1.01]]);
  glass.userData.ink=true;glass.emissive.set('#102334');
  const hull=batch(hullGeo,paint,carCount*2),windows=batch(canopy,glass,carCount);
  const wheels=batch(tyre,rubber,carCount*4),hubs=batch(tyre,chrome,carCount*4);
  const trim=batch(box,new THREE.MeshBasicMaterial({color:'#ffffff'}),carCount*10);
  const shadows=batch(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({
    color:'#020308',transparent:true,opacity:.5,depthWrite:false}),carCount);
  const crowd=createCrowd(THREE,scene,walkerCount);
  const carColors = ['#80353d','#46586a','#24272e','#688184','#563c54'].map(c=>new THREE.Color(c));
  const gold = new THREE.Color('#d0a246');
  const paintIndex=new Int8Array(carCount).fill(-1);
  const details=['#11131c','#141723','#c4e4fa','#c4e4fa','#ff3040','#ff3040','#202432','#202432','#363241','#363241'].map(c=>new THREE.Color(c));
  for(let i=0;i<carCount;i++)details.forEach((color,j)=>trim.setColorAt(i*10+j,color));
  function begin(x,z,yaw) { position.set(x,0,z);rotation.setFromAxisAngle(up,yaw);scale.set(1,1,1);base.compose(position,rotation,scale); }
  function part(mesh,i,x,y,z,sx,sy,sz,rx=0) { position.set(x,y,z);rotation.setFromAxisAngle(right,rx);scale.set(sx,sy,sz);local.compose(position,rotation,scale);matrix.multiplyMatrices(base,local);mesh.setMatrixAt(i,matrix); }
  return {
    car(i,c) {
      begin(c.x,c.z,c.yaw);const h=c.danfo?1.32:1,l=c.danfo?1.16:1;
      const bus=Number(Boolean(c.danfo));
      if(paintIndex[i]!==bus){
        paintIndex[i]=bus;
        const color=bus?gold:carColors[i%carColors.length];
        hull.setColorAt(i*2,color);hull.setColorAt(i*2+1,color);hull.instanceColor.needsUpdate=true;
      }
      part(hull,i*2,0,0,0,1,h,l);
      part(hull,i*2+1,0,1.374*h,-.22*l,1.48,.064*h,1.66*l);
      part(windows,i,0,0,0,1,h,l);
      for(let side=0;side<2;side++) for(let end=0;end<2;end++) { const j=i*4+side*2+end,x=(side?1:-1)*.92,z=(end?1:-1)*1.28*l;part(wheels,j,x,.35,z,.23,.34,.34);part(hubs,j,x+(side?1:-1)*.12,.35,z,.025,.16,.16); }
      const k=i*10;
      part(trim,k,0,.56*h,2.005*l,1.6,.182*h,.066*l);
      part(trim,k+1,0,.61*h,-2.016*l,1.62,.177*h,.066*l);
      for(let n=0;n<2;n++){
        const side=n?1:-1;
        part(trim,k+2+n,side*.57,.623*h,2.045*l,.43,.049*h,.026*l);
        part(trim,k+4+n,side*.55,.65*h,-2.045*l,.48,.063*h,.028*l);
        part(trim,k+6+n,side*.952,.656*h,0,.038,.05*h,3.53*l);
        part(trim,k+8+n,side*.818,1.115*h,-.12*l,.125,.455*h,.091);
      }
      part(shadows,i,0,.018,0,2.2,4.4*l,1,-Math.PI/2);
    },
    walker(i,w) {
      crowd.walk(i,w.x,w.z,w.yaw,w.phase,w.hop,w.still,w.id);
    },
    commit(visible=walkerCount) {crowd.commit(visible);root.children.forEach(m=>{m.instanceMatrix.needsUpdate=true;});},
    get drawCalls(){return root.children.length+crowd.drawCalls;},
  };
}

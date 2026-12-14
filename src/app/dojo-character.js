import * as THREE from '../../xi/vendor/three.min.js';

// Original anime character art, constructed as continuous surfaces and ink shapes.
// Facial features are fitted to the cheek plane; hair wedges share one draw.
function geometry(positions,indices){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
function plane(points){
  const shape=new THREE.Shape();shape.moveTo(...points[0]);points.slice(1).forEach(p=>shape.lineTo(...p));shape.closePath();return new THREE.ShapeGeometry(shape);
}
function merge(parts){
  const vertices=[],indices=[];
  for(const part of parts){const offset=vertices.length/3,p=part.attributes.position;for(let i=0;i<p.count;i++)vertices.push(p.getX(i),p.getY(i),p.getZ(i));for(const index of part.index.array)indices.push(index+offset);part.dispose();}
  return geometry(vertices,indices);
}
export function animeHeadGeometry(){
  // Front section is intentionally broad: eyes sit on the face, not a sphere.
  const section=[[0,1],[.48,.97],[.83,.79],[1,.32],[.92,-.49],[.55,-.89],[0,-1],[-.55,-.89],[-.92,-.49],[-1,.32],[-.83,.79],[-.48,.97]];
  const rings=[[-.163,.040,.055,.035],[-.142,.068,.069,.028],[-.105,.103,.084,.017],[-.055,.131,.102,.005],[.005,.135,.108,0],[.062,.134,.106,0],[.12,.127,.102,-.004],[.165,.095,.077,-.012],[.185,.035,.035,-.018]];
  const p=[],ix=[],n=section.length;
  for(const [y,w,d,z]of rings)for(const [sx,sz]of section)p.push(sx*w,y,sz*d+z);
  for(let row=0;row<rings.length-1;row++)for(let i=0;i<n;i++){const a=row*n+i,b=row*n+(i+1)%n,c=a+n,d=b+n;ix.push(a,b,d,a,d,c);}
  for(let i=1;i<n-1;i++){ix.push(0,i+1,i);const t=(rings.length-1)*n;ix.push(t,t+i,t+i+1);}
  return geometry(p,ix);
}
export function animeHairGeometry(rival=false){
  const dark=[],silver=[];
  // Close-cropped sides leave the ears and neck clear. No hanging locks.
  const p=[],ix=[],n=24;
  for(const [row,[y,w,d]]of [[.07,.141,.119],[.125,.139,.119],[.17,.105,.090],[.217,.025,.025]].entries())for(let i=0;i<n;i++){
    const a=i/n*Math.PI*2,front=Math.cos(a),line=row===0?-.10*(1-front):row===1?-.004*(1-front):0;p.push(Math.sin(a)*w,y+line,front*d-.009);
  }
  for(let row=0;row<3;row++)for(let i=0;i<n;i++){const a=row*n+i,b=row*n+(i+1)%n,c=a+n,d=b+n;ix.push(a,b,d,a,d,c);}
  for(let i=1;i<n-1;i++)ix.push(3*n,3*n+i,3*n+i+1);dark.push(geometry(p,ix));
  function blade(base,tip,width,depth,accent=false){
    const [x,y,z]=base,[tx,ty,tz]=tip;
    // Wide roots sit beneath the neighbouring blade. A raised central ridge
    // catches light as one swept plane rather than a faceted helmet.
    const points=[x-width,y,z,x,y+.021,z+depth,x+width,y,z,x,y-.015,z-depth,tx,ty,tz];
    const faces=[0,1,4,1,2,4,2,3,4,3,0,4,0,3,2,0,2,1];
    // Each closed wedge must face out, including fringe that sweeps downward.
    // Centre the volume calculation at its root for translation independence.
    let volume=0;
    const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),origin=new THREE.Vector3(x,y,z);
    for(let i=0;i<faces.length;i+=3){
      a.fromArray(points,faces[i]*3).sub(origin);b.fromArray(points,faces[i+1]*3).sub(origin);c.fromArray(points,faces[i+2]*3).sub(origin);
      volume+=a.dot(b.cross(c));
    }
    if(volume<0)for(let i=0;i<faces.length;i+=3)[faces[i+1],faces[i+2]]=[faces[i+2],faces[i+1]];
    (accent?silver:dark).push(geometry(points,faces));
  }
  if(rival){
    for(const [x,y,z,tx,ty,tz,w]of [[-.09,.13,0,-.15,.22,-.055,.07],[0,.16,.015,-.045,.28,-.065,.08],[.09,.13,.025,.04,.26,-.075,.07],[-.065,.1,.075,-.115,.075,.135,.055],[.035,.12,.075,.11,.065,.12,.055]])blade([x,y,z],[tx,ty,tz],w,.028);
  }else{
    for(const [x,y,z,tx,ty,tz,w,a]of [
      [-.10,.135,-.045,-.17,.205,-.10,.055,0],[-.05,.17,-.055,-.09,.255,-.10,.065,0],
      [.02,.17,-.06,.055,.28,-.08,.067,0],[.09,.135,-.03,.17,.24,-.02,.055,0],
      [-.085,.15,.047,-.14,.12,.13,.045,0],[-.03,.17,.064,.02,.225,.13,.062,1],
      [.035,.17,.065,.135,.225,.09,.065,1],[.09,.12,.066,.18,.15,.07,.048,0],
      [-.055,.10,.09,-.02,.045,.13,.044,0],[.035,.13,.099,.12,.07,.11,.052,1]
    ])blade([x,y,z],[tx,ty,tz],w,.026,!!a);
  }
  const a=merge(dark),b=silver.length?merge(silver):null;
  if(!b)return a;
  const countA=a.index.count,countB=b.index.count,out=merge([a,b]);out.addGroup(0,countA,0);out.addGroup(countA,countB,1);return out;
}

export function createAnimeHead(parent,{cel,rival=false}){
  const head=new THREE.Group();head.name='head';parent.add(head);
  const skin=cel(rival?'#9c664c':'#80533e',{skin:true});
  const ink=new THREE.MeshBasicMaterial({color:'#12151e'}),white=new THREE.MeshBasicMaterial({color:'#e4e6d6'});
  const iris=new THREE.MeshBasicMaterial({color:rival?'#d5ac65':'#96d9c1'}),light=new THREE.MeshBasicMaterial({color:'#f3fff4'});
  const dark=cel('#131f2b',{edge:true,edgeStrength:.38}),silver=cel('#b9d6d4');
  const mesh=(g,m,at=[0,0,0],parentNode=head)=>{const o=new THREE.Mesh(g,m);o.position.set(...at);parentNode.add(o);return o;};
  const shell=mesh(animeHeadGeometry(),skin);
  const contour=new THREE.Mesh(shell.geometry,new THREE.MeshBasicMaterial({color:'#070d17',side:THREE.BackSide}));contour.scale.setScalar(1.018);shell.add(contour);
  for(const side of [-1,1]){
    const ear=mesh(new THREE.SphereGeometry(1,10,8),skin,[side*.135,-.015,-.004]);ear.scale.set(.016,.030,.016);
    const eye=new THREE.Group();eye.position.set(side*.066,.013,.110);eye.rotation.y=side*.25;eye.scale.y=.72;head.add(eye);
    const shape=(pts,mat,z)=>mesh(plane(pts.map(([x,y])=>[x*side,y])),mat,[0,0,z],eye);
    shape([[-.047,-.003],[-.027,.023],[.023,.030],[.047,.014],[.023,-.016],[-.022,-.016]],ink,0);
    shape([[-.037,-.002],[-.024,.016],[.022,.021],[.034,.011],[.018,-.009],[-.019,-.009]],white,.0015);
    const pupil=mesh(new THREE.CircleGeometry(.017,12),iris,[-side*.002,.005,.003],eye);pupil.scale.set(.82,1,1);
    const centre=mesh(new THREE.CircleGeometry(.009,12),ink,[-side*.002,.005,.004],eye);centre.scale.set(.6,1,1);
    mesh(new THREE.CircleGeometry(.0038,8),light,[-side*.006,.012,.005],eye);
    shape([[-.044,.037],[-.026,.048],[.036,.052],[.044,.040],[-.023,.039]],ink,.001);
    shape([[-.032,-.029],[-.009,-.032],[.020,-.025],[.021,-.027],[-.008,-.035]],ink,-.001);
  }
  const nose=geometry([-.012,.025,.108,.012,.025,.108,-.016,-.049,.123,0,-.045,.144,.016,-.049,.123],[0,2,3,0,3,1,1,3,4,2,4,3]);mesh(nose,skin);
  mesh(plane([[-.016,-.052],[0,-.056],[.012,-.051],[0,-.053]]),ink,[0,0,.125]);
  const mouth=mesh(plane([[-.033,-.101],[-.007,-.098],[.015,-.101],[.033,-.096],[.017,-.104],[-.009,-.102]]),ink,[0,0,.105]);mouth.name='quiet mouth';
  const lip=mesh(plane([[-.014,-.113],[.016,-.112],[.006,-.115]]),cel('#b78065',{skin:true}),[0,0,.105]);
  lip.name='lower lip plane';
  // An original, restrained toothy grin belongs to the existing Laugh action.
  // Kept on the face plane; this is not a glow or a floating badge.
  const grin=new THREE.Group();grin.name='SDZ grin';grin.position.set(0,-.097,.113);grin.visible=false;head.add(grin);
  mesh(plane([[-.045,.009],[-.017,.001],[.018,.004],[.045,.018],[.032,-.014],[.006,-.027],[-.023,-.018]]),ink,[0,0,0],grin);
  mesh(plane([[-.037,.004],[-.015,-.003],[.018,0],[.037,.011],[.026,-.010],[.006,-.018],[-.020,-.012]]),white,[0,0,.001],grin);
  for(const x of [-.013,.011])mesh(plane([[x,-.002],[x+.001,-.002],[x+.001,-.014],[x,-.014]]),ink,[0,0,.002],grin);

  const hair=mesh(animeHairGeometry(rival),rival?dark:[dark,silver]);hair.name='swept anime hair';
  const hairContour=new THREE.Mesh(hair.geometry,new THREE.MeshBasicMaterial({color:'#060b16',side:THREE.BackSide}));hairContour.scale.set(1.018,1.015,1.018);hair.add(hairContour);
  // A single tapered temple inlay, integrated into the face silhouette.
  if(!rival){const mark=mesh(plane([[.116,.042],[.123,.040],[.124,-.013],[.116,-.043],[.119,-.010]]),iris,[0,0,.067]);mark.name='jade temple inlay';}
  return head;
}

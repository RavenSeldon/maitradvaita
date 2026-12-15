import * as THREE from '../../xi/vendor/three.min.js';

// All raised topstitches share one skinned draw and the torso's shoulder weights.
export function jacketStitchGeometry(){
  const paths=[
    [[-.140,.43,.166],[-.110,.35,.166],[-.050,.18,.166],[.035,-.020,.166]],
    [[.158,.43,.184],[.119,.34,.184],[.075,.25,.184],[-.014,.17,.184]],
    [[-.165,.34,-.159],[-.158,.22,-.159],[-.150,.03,-.159]],
    [[.165,.34,-.159],[.158,.22,-.159],[.150,.03,-.159]],
  ];
  const positions=[],indices=[];
  for(const points of paths){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),length=curve.getLength();
    for(let distance=0;distance+.007<length;distance+=.016){
      const a=curve.getPointAt(distance/length),b=curve.getPointAt((distance+.007)/length);
      const part=new THREE.TubeGeometry(new THREE.LineCurve3(a,b),1,.0014,4,false);
      const offset=positions.length/3;positions.push(...part.attributes.position.array);
      for(const index of part.index.array)indices.push(index+offset);part.dispose();
    }
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  g.setIndex(indices);g.computeVertexNormals();return g;
}


// Original low-profile training boot: raised toe seam and four laced bridges.
// Follow the existing faceted upper rather than floating a flat decal above it.
export function bootUpperDetailGeometry(){
  const rings=[[-.13,.058,.075],[-.09,.071,.125],[.015,.076,.115],[.095,.084,.063],[.19,.07,.045],[.215,.035,.035]];
  function surface(x,z){
    const index=rings.findIndex((r,i)=>i<rings.length-1&&z>=r[0]&&z<=rings[i+1][0]);
    const a=rings[Math.max(0,index)],b=rings[Math.max(0,index)+1],t=(z-a[0])/(b[0]-a[0]);
    const w=THREE.MathUtils.lerp(a[1],b[1],t),h=THREE.MathUtils.lerp(a[2],b[2],t),u=Math.abs(x)/w;
    const crown=u<=.72?1-.15*u/.72:.85-.57*(u-.72)/.28;
    return new THREE.Vector3(x,crown*h-.055+.0025,z);
  }
  const paths=[
    [[-.056,.074],[-.036,.102],[0,.115],[.036,.102],[.056,.074]],
    [[-.043,-.095],[-.046,-.047],[-.046,.016],[-.040,.055]],
    [[.043,-.095],[.046,-.047],[.046,.016],[.040,.055]],
  ];
  for(const z of [.022,.046,.070,.094])paths.push([[-.028,z-.006],[0,z+.004],[.028,z-.006]]);
  const positions=[],indices=[];
  for(const [i,points]of paths.entries()){
    const path=new THREE.CatmullRomCurve3(points.map(([x,z])=>new THREE.Vector3(x,0,z)));
    const points3=path.getPoints(24).map(p=>surface(p.x,p.z));
    const line=new THREE.CatmullRomCurve3(points3),part=new THREE.TubeGeometry(line,i<3?16:8,i<3?.0013:.002,4,false);
    const offset=positions.length/3;positions.push(...part.attributes.position.array);
    for(const index of part.index.array)indices.push(index+offset);part.dispose();
  }
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();return geometry;
}

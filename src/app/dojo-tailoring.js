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

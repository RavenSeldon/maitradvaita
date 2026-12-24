import {jacketDepth} from './dojo-anatomy.js';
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
      const offset=positions.length/3,verts=part.attributes.position;
      for(let i=0;i<verts.count;i++){
        const x=verts.getX(i),y=verts.getY(i),z=verts.getZ(i);
        positions.push(x,y,z<0?-jacketDepth(x,y)-.011+z+.159:z);
      }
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

// A closed, folded fabric strip. The belt edge stays fixed while the lower
// vertices bend; it replaces the old rigid extruded sash with the same draw.
export function createFoldedSashGeometry(){
  const vertices=[],indices=[],rows=6,columns=3;
  for(let r=0;r<rows;r++){
    const t=r/(rows-1),width=.043*(1-.68*t*t),centre=-.12*t*t;
    for(let c=0;c<columns;c++){
      const u=c/(columns-1);
      vertices.push(centre+(u*2-1)*width,r===0?0:-.36*t,.10*Math.sin(t*Math.PI/2)+.008*Math.sin(u*Math.PI)*Math.sin(t*Math.PI));
    }
  }
  const count=vertices.length/3;
  for(let r=0;r<rows-1;r++)for(let c=0;c<columns-1;c++){
    const a=r*columns+c,b=a+1,d=b+columns,e=a+columns;
    indices.push(a,e,d,a,d,b);
  }
  const face=indices.slice();
  for(let i=0;i<count;i++)vertices.push(vertices[i*3],vertices[i*3+1],vertices[i*3+2]-.006);
  for(let i=0;i<face.length;i+=3)indices.push(face[i]+count,face[i+2]+count,face[i+1]+count);
  const edges=new Map();
  for(let i=0;i<face.length;i+=3)for(const [a,b]of [[face[i],face[i+1]],[face[i+1],face[i+2]],[face[i+2],face[i]]]){
    const key=[Math.min(a,b),Math.max(a,b)].join(':');if(edges.has(key))edges.delete(key);else edges.set(key,[a,b]);
  }
  for(const [a,b]of edges.values())indices.push(b,a,a+count,b,a+count,b+count);
  const geometry=new THREE.BufferGeometry(),position=new THREE.Float32BufferAttribute(vertices,3);
  position.setUsage(THREE.DynamicDrawUsage);geometry.setAttribute('position',position);geometry.setIndex(indices);geometry.computeVertexNormals();
  const rest=position.array.slice();let lastBend=0,lastTurn=0;
  function pose(bend,turn){
    bend=Math.max(-1,Math.min(1,bend));turn=Math.max(-1,Math.min(1,turn));
    if(bend===lastBend&&turn===lastTurn)return;
    lastBend=bend;lastTurn=turn;
    for(let i=0;i<position.count;i++){
      const x=rest[i*3],y=rest[i*3+1],t=-y/.36,weight=t*t;
      position.setXYZ(i,x+.045*turn*weight,y+.018*Math.abs(bend)*weight,rest[i*3+2]+.12*bend*weight);
    }
    position.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingSphere();
  }
  return {geometry,pose};
}

// Flex the existing closed coat panel below its sewn belt edge. Both faces get
// the same displacement, preserving the lining thickness and existing topology.
// The caller owns time and damping; this helper only applies a bounded pose.
export function createCoatFlex(geometry,length){
  const position=geometry.attributes.position,rest=position.array.slice();
  position.setUsage(THREE.DynamicDrawUsage);
  let lastBend=0,lastTurn=0;
  return {pose(bend,turn){
    bend=Math.max(-1,Math.min(1,bend));turn=Math.max(-1,Math.min(1,turn));
    if(bend===lastBend&&turn===lastTurn)return;
    lastBend=bend;lastTurn=turn;
    for(let i=0;i<position.count;i++){
      const x=rest[i*3],y=rest[i*3+1],z=rest[i*3+2];
      const t=Math.max(0,Math.min(1,-y/length)),weight=t*t;
      position.setXYZ(i,x+length*.13*turn*weight,
        y+length*.035*Math.abs(bend)*weight,z+length*.22*bend*weight);
    }
    position.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingSphere();
  }};
}

// A fitted shield of fabric, with two inset channels pointing to the belt.
export function backWeave(stripes=false){
  const v=[],ix=[];
  for(const side of stripes?[-1,1]:[0]){
    const across=stripes?1:14,offset=v.length/3;
    for(let j=0;j<=12;j++){
      const t=j/12;
      for(let i=0;i<=across;i++){
        const u=i/across;
        const x=stripes?side*(.096+.073*t+.008*u):(.153+.055*t)*(2*u-1);
        const y=stripes?.09+.28*t:-.083+.50*t+.097*(1-t)*Math.abs(2*u-1)-.036*t*Math.abs(2*u-1);
        v.push(x,y,-jacketDepth(x,y)-(stripes?.014:.007));
        if(i&&j){
          const b=offset+j*(across+1)+i,a=b-across-1;
          if(side<0)ix.push(a-1,a,b,b,b-1,a-1);
          else ix.push(a-1,b,a,b,a-1,b-1);
        }
      }
    }
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
  g.setIndex(ix);g.computeVertexNormals();return g;
}

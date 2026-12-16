// Original Raven surfaces. Small indexed meshes keep the existing articulated rig.
function faceCurve(THREE){
 return new THREE.SplineCurve([[-.19,0],[-.17,.07],[-.125,.113],[-.07,.144],[.005,.16],[.075,.161],[.13,.139],[.177,.075],[.19,0]].map(([y,r])=>new THREE.Vector2(r,y)));
}
export function sculptedFace(THREE){
 const g=new THREE.LatheGeometry(faceCurve(THREE).getPoints(24).map(p=>new THREE.Vector2(Math.max(0,p.x),p.y)),24);
 const p=g.attributes.position;
 // Lift the cheek plane and taper the jaw without inflating the cranium.
 // The eye sockets remain at the authored eye height; no separate cheek blobs.
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),front=Math.max(0,z)/.16;
  const cheek=Math.exp(-(((y+.035)/.045)**2))*Math.exp(-(((Math.abs(x)-.09)/.06)**2));
  const jaw=Math.exp(-(((y+.13)/.04)**2));
  p.setXYZ(i,x*(1-.085*jaw),y,z+front*(.014*cheek+.008*jaw));
 }
 g.computeVertexNormals();return g;
}
export function sculptedNose(THREE){
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute([-.012,.036,.136,.012,.036,.136,-.022,-.049,.14,.022,-.049,.14,0,-.045,.182,-.028,-.067,.145,.028,-.067,.145,0,-.073,.158],3));
 g.setIndex([0,2,4,0,4,1,1,4,3,2,5,4,3,4,6,5,7,4,4,7,6,0,1,2,1,3,2,2,3,5,3,6,5,5,6,7]);g.computeVertexNormals();return g;
}
export function sculptedPalm(THREE){
 return new THREE.LatheGeometry([[.018,0],[.012,.026],[-.006,.039],[-.027,.051],[-.052,.053],[-.071,.042],[-.08,.024],[-.083,0]].reverse().map(([y,r])=>new THREE.Vector2(r,y)),14);
}
export function taperedFinger(THREE,length,radius=.012){
 const pos=[],indices=[],sides=8,rings=7;
 for(let row=0;row<rings;row++){
  const t=row/(rings-1),r=radius*(row===0||row===rings-1?0:1-.35*t);
  for(let i=0;i<=sides;i++){const a=i/sides*Math.PI*2;pos.push(Math.cos(a)*r,-t*length,Math.sin(a)*r+.018*t*t);}
 }
 for(let row=0;row<rings-1;row++)for(let i=0;i<sides;i++){const a=row*(sides+1)+i,b=a+sides+1;indices.push(a,a+1,b,a+1,b+1,b);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
export function drapedCloth(THREE,rows,{depth=.012,bend=.035,fold=.018}={}){
 const pos=[],indices=[],across=4,down=8,count=(across+1)*(down+1);
 for(const back of [false,true])for(let j=0;j<=down;j++){
  const t=j/down,f=t*(rows.length-1),k=Math.min(rows.length-2,Math.floor(f)),v=f-k;
  const [y,left,right]=rows[k].map((n,i)=>n+(rows[k+1][i]-n)*v);
  for(let i=0;i<=across;i++){
   const u=i/across;
   pos.push(left+(right-left)*u,y,bend*t*t+fold*Math.sin(u*Math.PI*2+t*.8)*(.3+.7*Math.sin(Math.PI*t))+(back?-depth:0));
  }
 }
 for(let j=0;j<down;j++)for(let i=0;i<across;i++){
  const a=j*(across+1)+i,b=a+1,c=a+across+1,d=c+1;
  indices.push(a,c,b,b,c,d,a+count,b+count,c+count,b+count,d+count,c+count);
 }
 const edge=[];for(let i=0;i<=across;i++)edge.push(i);for(let j=1;j<=down;j++)edge.push(j*(across+1)+across);for(let i=across-1;i>=0;i--)edge.push(down*(across+1)+i);for(let j=down-1;j>0;j--)edge.push(j*(across+1));
 for(let i=0;i<edge.length;i++){const a=edge[i],b=edge[(i+1)%edge.length];indices.push(a,b,a+count,b,b+count,a+count);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(indices);g.computeVertexNormals();return g;
}

export function croppedHair(THREE){
 const contour=faceCurve(THREE).getPoints(24),pos=[],indices=[],sides=24,rings=10;
 const radius=y=>{if(y>=.19)return 0;const i=contour.findIndex(p=>p.y>=y),a=contour[Math.max(0,i-1)],b=contour[Math.max(0,i)];return a.x+(b.x-a.x)*(y-a.y)/Math.max(.00001,b.y-a.y);};
 for(let j=0;j<=rings;j++)for(let i=0;i<=sides;i++){
  const angle=i/sides*Math.PI*2,bottom=.025+.095*Math.cos(angle),y=bottom+(.195-bottom)*j/rings;
  const r=j===rings?0:Math.max(0,radius(y))+.006;
  pos.push(r*Math.sin(angle),y,r*Math.cos(angle)*.84);
 }
 for(let j=0;j<rings;j++)for(let i=0;i<sides;i++){const a=j*(sides+1)+i,b=a+sides+1;indices.push(a,a+1,b,a+1,b+1,b);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(indices);g.computeVertexNormals();return g;
}

// Four fingers share one morphing draw per hand. GPU morphing keeps every curl
// attached to the palm without allocating or rebuilding geometry during play.
export function articulatedFingers(THREE){
 const positions=[],closed=[],indices=[];
 for(let f=0;f<4;f++){
  const length=[.057,.073,.068,.05][f],g=taperedFinger(THREE,length),p=g.attributes.position,offset=positions.length/3;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=-y/length,angle=2.65+(f-1.5)*.08;
   const bend=angle*t,radial=z-.018*t*t;
   positions.push(x+(f-1.5)*.024,y-.062,z+.004);
   closed.push(x+(f-1.5)*.022,-Math.sin(bend)*length/angle-.062+Math.sin(bend)*radial,
     (1-Math.cos(bend))*length/angle+.004+Math.cos(bend)*radial);
  }
  indices.push(...Array.from(g.index.array,i=>i+offset));g.dispose();
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();
 const target=g.clone();target.setAttribute('position',new THREE.Float32BufferAttribute(closed,3));target.computeVertexNormals();
 g.morphAttributes.position=[target.attributes.position.clone()];g.morphAttributes.normal=[target.attributes.normal.clone()];target.dispose();return g;
}

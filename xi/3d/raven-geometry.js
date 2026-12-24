// Cross sections in head space. The front flattens across the eyes and turns
// more sharply at the temples. Skin, silver crop and inlays share this profile.
const skull = [
  [-.184,.019,.026,.076],[-.18,.044,.048,.069],[-.17,.067,.066,.059],[-.156,.089,.076,.049],[-.142,.102,.083,.044],
  [-.128,.115,.093,.036],[-.116,.119,.099,.035],[-.103,.123,.106,.032],
  [-.089,.126,.111,.026],[-.072,.133,.118,.019],[-.055,.14,.125,.013],
  [-.032,.148,.134,.005],[-.015,.15,.135,.002],[0,.151,.135,0],[.015,.151,.135,0],
  [.031,.15,.134,0],[.044,.15,.137,-.001],
  [.055,.149,.138,-.002],[.09,.148,.136,-.005],[.123,.142,.125,-.007],
  [.148,.127,.108,-.009],[.17,.098,.083,-.011],[.185,.058,.05,-.012],[.192,0,0,-.012]
];
function section(y) {
  const k=skull.findIndex(row=>row[0]>=y);
  if(k<=0)return skull[k===0?0:skull.length-1];
  const a=skull[k-1],b=skull[k],t=(y-a[0])/(b[0]-a[0]);
  return a.map((v,i)=>v+(b[i]-v)*t);
}
// All details use the same section through the skull. Vary the mandible
// without distorting the orbit, ears or hairline when changing character.
function jawWidth(w,y,jaw){
  const t=Math.min(1,Math.max(0,(-y-.038)/.112));
  return w*(1+jaw*t*t*(3-2*t));
}
export function faceDepth(x,y,jaw=0) {
  const [,w,d,z]=section(y),ax=Math.abs(x);
  const u=Math.min(1,ax/Math.max(.0001,jawWidth(w,y,jaw)));
  const plane=(cx,cy,rx,ry)=>Math.exp(-(((ax-cx)/rx)**2+((y-cy)/ry)**2));
  const cheek=.011*plane(.089,-.035,.04,.034)-.005*plane(.096,-.082,.033,.027);
  const orbit=-.009*plane(.063,.016,.043,.023)+.006*plane(.064,.048,.062,.019);
  const muzzle=.009*plane(0,-.098,.066,.026)-.003*plane(0,-.082,.009,.015);
  const lips=.006*plane(.016,-.098,.022,.006)+.009*plane(.008,-.112,.031,.006);
  const chin=.008*plane(0,-.155,.052,.022)-.004*plane(0,-.129,.04,.012);
  return z+(d+cheek+orbit+muzzle+lips+chin)*Math.sqrt(1-u**2.65);
}
function surface(T,points,indices) {
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setIndex(indices);g.computeVertexNormals();return g;
}
function shell(T,rows,sides,sample) {
  const p=[],ix=[];
  for(let r=0;r<rows-1;r++)for(let j=0;j<sides;j++){
    p.push(...sample(r,j*2*Math.PI/sides));
    if(!r)continue;
    const a=(r-1)*sides+j,b=(r-1)*sides+(j+1)%sides;
    ix.push(a,b,b+sides,a,b+sides,a+sides);
  }
  // Weld the crown to a single pole so its normals stay continuous.
  const pole=p.length/3;
  p.push(...sample(rows-1,0));
  for(let j=0;j<sides;j++)ix.push(pole-sides+j,pole-sides+(j+1)%sides,pole);
  for(let j=1;j<sides-1;j++)ix.push(0,j+1,j);
  return surface(T,p,ix);
}
// Keep the crop on the occiput through the curve down into the neck.
function skullDepth(y,d,z,front){
  const nape=.046*Math.exp(-(((y+.107)/.051)**2));
  return z+d*front-nape*front*front;
}
export function sculptedFace(T,jaw=0){
  return shell(T,skull.length,40,(i,a)=>{
    const [y,w,d,z]=skull[i],x=jawWidth(w,y,jaw)*Math.sin(a);
    const front=Math.cos(a);
    return [x,y,front>0?faceDepth(x,y,jaw):skullDepth(y,d,z,front)];
  });
}
export function croppedHair(T,jaw=0){
  const levels=[0,.055,.14,.28,.43,.59,.73,.84,.92,.97,1];
  return shell(T,levels.length,32,(i,a)=>{
    const front=Math.cos(a),t=levels[i];
    const hairline=.021+.104*front-.017*Math.exp(-(((front-.43)/.17)**2))
      -.009*Math.cos(a*5)*Math.max(0,front);
    const y=hairline+(.192-hairline)*t,[,w,d,z]=section(y);
    const raise=(i===0 ? .003 : .008)*(1-t**6);
    const x=jawWidth(w,y,jaw)*Math.sin(a),depth=front>0?faceDepth(x,y,jaw):skullDepth(y,d,z,front);
    return [x+raise*Math.sin(a),y+.01*t,depth+raise*front];
  });
}
export function sculptedNose(T,width=1,jaw=0){
  const p=[],ix=[],n=12;
  // Bridge, tip, alar wings and columella meet the same cheek plane.
  const profile=[[.043,.017,0,0],[.018,.014,.009,0],[-.018,.017,.021,0],
    [-.04,.025,.031,.003],[-.047,.03,.034,.008],[-.053,.033,.034,.011],[-.06,.035,.027,.015],
    [-.065,.032,.019,.009],[-.071,.021,.009,0],[-.076,.012,0,0]];
  for(const [r,[y,w,depth,wing]] of profile.entries())for(let i=0;i<=n;i++){
    const u=i*2/n-1,x=u*w*width,ala=Math.exp(-(((Math.abs(u)-.7)/.205)**2));
    p.push(x,y,faceDepth(x,y,jaw)+depth*(1-u*u)**2+wing*ala-.001);
    if(r&&i){const k=p.length/3-1;ix.push(k-n-2,k-1,k,k-n-2,k,k-n-1);}
  }
  return surface(T,p,ix);
}
export function sculptedPalm(THREE,sides=12){
 // From the knuckle shelf to a narrow wrist that extends inside the sleeve.
 const g=new THREE.LatheGeometry([[-.081,0],[-.075,.038],[-.064,.047],[-.042,.051],
   [-.019,.048],[.002,.038],[.032,.037],[.041,0]].map(([y,r])=>new THREE.Vector2(r,y)),sides);
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const pad=THREE.MathUtils.smoothstep(-y,.002,.06);
   p.setZ(i,z*(1-.31*pad)+pad*.002*Math.abs(z)/.05);
   p.setY(i,y+pad*x*x*2.2);
 }
 g.computeVertexNormals();return g;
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
 const pos=[],uv=[],indices=[],across=6,down=10,count=(across+1)*(down+1);
 for(const back of [false,true])for(let j=0;j<=down;j++){
  const t=j/down,f=t*(rows.length-1),k=Math.min(rows.length-2,Math.floor(f)),v=f-k;
  const [y,left,right]=rows[k].map((n,i)=>n+(rows[k+1][i]-n)*v);
  for(let i=0;i<=across;i++){
   const u=i/across;uv.push(u,t);
   pos.push(left+(right-left)*u,y,bend*t*t+fold*Math.sin(u*Math.PI*2+t*.8)*(.3+.7*Math.sin(Math.PI*t))+(back?-depth:0));
  }
 }
 for(let j=0;j<down;j++)for(let i=0;i<across;i++){
  const a=j*(across+1)+i,b=a+1,c=a+across+1,d=c+1;
  indices.push(a,c,b,b,c,d,a+count,b+count,c+count,b+count,d+count,c+count);
 }
 const edge=[];for(let i=0;i<=across;i++)edge.push(i);for(let j=1;j<=down;j++)edge.push(j*(across+1)+across);for(let i=across-1;i>=0;i--)edge.push(down*(across+1)+i);for(let j=down-1;j>0;j--)edge.push(j*(across+1));
 for(let i=0;i<edge.length;i++){const a=edge[i],b=edge[(i+1)%edge.length];indices.push(a,b,a+count,b,b+count,a+count);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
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

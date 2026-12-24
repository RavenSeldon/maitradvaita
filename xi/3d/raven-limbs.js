// Each row is longitudinal distance, half width, depth and forward offset.
// Width and depth change separately through the deltoid, biceps, extensor
// mass, quadriceps and calf. The cuff and boot cover the terminal rings.
const sleeve=[
  [-.069,.024,.03,0],[-.054,.06,.055,0],[-.021,.083,.078,0],
  [.03,.092,.087,0],[.082,.09,.084,-.002],[.121,.082,.078,-.003],
  [.18,.078,.081,.003],[.214,.073,.077,.003],[.251,.068,.068,-.002],
  [.285,.065,.068,-.004],[.319,.064,.066,-.002],[.353,.071,.07,0],
  [.396,.072,.069,.003],[.456,.062,.061,.004],[.514,.051,.05,0],[.565,.047,.045,0]
];
const trouser=[
  [-.045,.065,.069,-.013],[-.018,.1,.11,-.012],[.042,.121,.126,-.006],
  [.109,.12,.127,.002],[.181,.114,.123,.01],[.246,.107,.116,.012],
  [.315,.094,.101,.01],[.372,.085,.085,.004],[.4,.081,.082,.004],
  [.43,.08,.088,.01],[.461,.078,.077,.001],[.493,.078,.074,-.004],
  [.551,.085,.089,-.013],[.602,.087,.093,-.019],[.661,.078,.084,-.017],
  [.748,.061,.066,-.008],[.823,.053,.058,0],[.865,.057,.055,0]
];

// A single closed surface follows the existing joint frames. Interpolating
// rotations instead of positions retains the volume on the outside of a
// bent elbow. Only the inside of the fold compresses on a deep bend.
const fittedSleeve=[[-.055,.014,.015,0],[-.036,.041,.038,0],[-.021,.062,.057,0],[.03,.083,.078,0],...sleeve.slice(4)];
const fittedTrouser=[[-.033,.048,.048,-.012],[-.003,.081,.088,-.008],[.044,.104,.109,-.004],...trouser.slice(3)];
export function createLimbSurface(T,joint,arm,side,fine=false){
  const rows=fine ? (arm?fittedSleeve:fittedTrouser) : (arm?sleeve:trouser);
  const pivot=-joint.position.y,n=fine?30:14;
  const g=new T.BufferGeometry(),idx=[],rest=[],colors=[],pattern=[];
  const points=new T.BufferAttribute(new Float32Array(rows.length*n*3),3);
  points.setUsage(T.DynamicDrawUsage);
  const suit=new T.Color('#131726'),jacket=new T.Color('#283044');
  for(const [i,[d,w,r,z]] of rows.entries()){
    const cap=arm?1-T.MathUtils.smoothstep(d,-.069,.066):0;
    const cloth=arm&&d<pivot?jacket:suit;
    const inner=arm ? .034*cap : 0;
    for(let k=0;k<n;k++){
      const a=k*2*Math.PI/n,x=Math.sin(a),front=Math.cos(a);
      pattern.push(side*x,d,front,arm?0:side);
      rest.push(new T.Vector3(x*w-side*inner,0,front*r+z));
      const shade=.9+.12*front+.08*side*x;
      colors.push(cloth.r*shade,cloth.g*shade,cloth.b*shade);
      if(i){
        const l=(i-1)*n+k,h=(i-1)*n+(k+1)%n;
        idx.push(l,l+n,h,h,l+n,h+n);
      }
    }
  }
  const last=(rows.length-1)*n;
  for(let i=1;i<n-1;i++)idx.push(0,i,i+1,last,last+i+1,last+i);
  g.setAttribute('pattern',new T.Float32BufferAttribute(pattern,4));
  g.setIndex(idx);g.setAttribute('position',points);
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.boundingSphere=new T.Sphere(new T.Vector3(0,-pivot,0),arm ? .46 : .59);
  const prev=new T.Quaternion(),turn=new T.Quaternion(),dir=new T.Vector3();
  const v=new T.Vector3(),center=new T.Vector3();
  let scale;
  function update(){
    const q=joint.quaternion;
    if(prev.equals(q)&&scale===joint.scale.y)return;
    scale=joint.scale.y;prev.copy(q);
    dir.set(0,-1,0).applyQuaternion(q);
    const bend=Math.acos(T.MathUtils.clamp(-dir.y,-1,1));
    dir.y=0;dir.normalize();
    const fold=T.MathUtils.smoothstep(bend,.42,2.47);
    const span=arm ? .087 : .108;
    for(let i=0;i<rows.length;i++){
      const d=rows[i][0]-pivot;
      const t=T.MathUtils.smoothstep(d,-span,span);
      turn.identity().slerp(q,t);
      center.set(0,-d,0);
      if(d>0)center.multiplyScalar(scale).applyQuaternion(q);
      center.add(joint.position);
      const compression=.73*fold*(1-T.MathUtils.smoothstep(Math.abs(d),0,span*1.4));
      for(let k=i*n;k<(i+1)*n;k++){
        v.copy(rest[k]);
        v.addScaledVector(dir,-compression*Math.max(0,v.dot(dir)));
        v.applyQuaternion(turn).add(center);
        points.setXYZ(k,v.x,v.y,v.z);
      }
    }
    points.needsUpdate=true;g.computeVertexNormals();
  }
  update();
  return {geometry:g,update};
}

// Coordinates are sewn into the rest surface so the ivory inset and gold
// stitching stay flush even during deep knee flexion and smear frames.
export function fitInlays(material){
  const shade=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'-inlays';
  material.onBeforeCompile=shader=>{
    shade(shader);
    shader.vertexShader='attribute vec4 pattern; varying vec4 cloth;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n cloth=pattern;');
    shader.fragmentShader='varying vec4 cloth;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      if(abs(cloth.w)>.5){
        float end=cloth.w<0. ? .376 : .291;
        float t=cloth.y/end;
        float cut=.62-.33*t-.21*t*t;
        float x=cloth.x-.19;
        float border=min(min(cut-abs(x),cloth.z-.38),min((1.-t)*2.,(t+.075)*3.));
        float aa=clamp(fwidth(border)*.57,.005,.21);
        float panel=smoothstep(-aa,aa,border);
        vec3 linen=vec3(.61,.53,.43)*(.88+.12*cos(x*7.));
        vec2 cell=vec2(x*2.8,t*5.4);
        float diamond=abs(fract(cell.x+.5)-.5)+abs(fract(cell.y+.5)-.5);
        float emboss=1.-smoothstep(.012,.032+aa,abs(diamond-.43));
        linen+=.075*emboss*(1.-smoothstep(.05,.2,aa));
        float braid=1.-smoothstep(.012,.033+aa,abs(border-.053));
        float crest=abs(x)+abs(t-.29)*1.57;
        braid=max(braid,1.-smoothstep(.016,.039+aa,abs(crest-.192)));
        vec3 brass=vec3(.84,.43,.104);
        linen=mix(linen,brass,braid*(1.-smoothstep(.04,.19,aa)));
        diffuseColor.rgb=mix(diffuseColor.rgb,linen,panel);
        vec2 knee=vec2(cloth.x,(cloth.y-.431)*11.);
        float guard=abs(knee.y)+.66*abs(knee.x);
        float plate=(1.-smoothstep(.71,.78,guard))*smoothstep(.43,.64,cloth.z);
        float welt=smoothstep(.5,.61,guard)*(1.-smoothstep(.61,.68,guard));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.031,.035,.061)+welt*vec3(.056,.046,.042),plate);
        float seam=abs(cloth.z-.047);
        float stitch=(1.-smoothstep(.032,.066+fwidth(seam),seam))*smoothstep(.89,.95,cloth.x);
        stitch*=smoothstep(.03,.06,cloth.y)*(1.-smoothstep(.715,.74,cloth.y));
        diffuseColor.rgb=mix(diffuseColor.rgb,brass,stitch*.8);
      }`);
  };
  return material;
}

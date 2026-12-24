import { eyePaint } from './portrait-light.js';
import { faceDepth, sculptedFace, sculptedNose, croppedHair } from './raven-geometry.js';

// A single curved patch per eye. The lid clips the iris and both catchlights,
// even in profile, instead of balancing individual spheres in front of the face.
export function eyePatch(T,half=.044,center=.063) {
  const p=[],uv=[],ix=[],width=16,rows=4;
  for(const side of [-1,1])for(let j=0;j<=rows;j++)for(let i=0;i<=width;i++){
    const u=i*2/width-1,v=j*2/rows-1,x=side*(center+half*u),y=.01+.025*v;
    p.push(x,y,faceDepth(x,y)+.002+.002*(1-u*u));uv.push(u,v);
    if(!i||!j)continue;
    const d=p.length/3-1,c=d-1,b=d-width-1,a=b-1;
    if(side===1)ix.push(a,b,d,a,d,c);else ix.push(a,d,b,a,c,d);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(ix);g.computeVertexNormals();
  return g;
}
function eyes(T){
  const g=eyePatch(T);
  const material=new T.ShaderMaterial({
    uniforms:{aperture:{value:1},gaze:{value:0}},
    vertexShader:`
      varying vec2 eye;
      varying float side;
      void main(){
        eye=uv;
        side=sign(position.x);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 eye;
      varying float side;
      uniform float aperture,gaze;
      ${eyePaint}
      void main(){
        gl_FragColor=vec4(paintEye(eye,side,aperture,gaze,.135,-1.),1.);
        #include <colorspace_fragment>
      }`
  });
  return new T.Mesh(g,material);
}

// Variable-width strokes lie on the cheek and brow planes. Subdivide along
// each stroke to keep even the outer tips on the receding temple.
function stroke(T,points,lift) {
  const p=[],ix=[];
  for(const [i,[x,y,w]] of points.entries()){
    for(const v of [-1,1])p.push(x,y+v*w,faceDepth(x,y+v*w)+lift);
    if(!i)continue;
    const a=i*2-2;
    if(x>points[i-1][0])ix.push(a,a+2,a+3,a,a+3,a+1);
    else ix.push(a,a+3,a+2,a,a+1,a+3);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
  return g;
}

export function buildPortrait(T,head,mesh,mats){
  mesh(head,sculptedFace(T),mats.face,undefined,undefined,false,true);
  mesh(head,sculptedNose(T),mats.face);
  const gaze=eyes(T);gaze.name='amethyst eyes';head.add(gaze);
  const shadow=new T.MeshBasicMaterial({color:'#502023'});
  const line=(pts,mat,lift=.003)=>mesh(head,stroke(T,pts,lift),mat);
  for(const s of [-1,1]){
    const mark=(pts,...args)=>line(pts.map(([x,y,w])=>[s*x,y,w]),...args);
    mark([[.021,.038,.001],[.039,.046,.005],[.062,.055,.0055],[.083,.059,.005],[.102,.055,.003],[.121,.045,0]],mats.black);
    mark([[.029,.024,0],[.049,.032,.001],[.074,.036,.0015],[.102,.032,.0006],[.114,.027,0]],shadow);
    mark([[.032,-.004,0],[.057,-.009,.001],[.076,-.009,.001],[.098,-.004,0]],shadow);
    mark([[.01,-.067,0],[.016,-.064,.0018],[.022,-.063,.0016],[.028,-.065,0]],shadow,.014);
    mark([[0,-.084,0],[.013,-.084,.002],[.024,-.086,.0027],[.034,-.088,.0025],[.046,-.088,.0015],[.056,-.086,0]],mats.black,.006);
    mesh(head,new T.SphereGeometry(1,10,7),mats.skin,[s*.15,-.027,-.008],[.023,.046,.022]);
    mesh(head,new T.SphereGeometry(1,8,5),shadow,[s*.16,-.024,.009],[.009,.026,.005]);
    const hoop=mesh(head,new T.TorusGeometry(.032,.005,6,20),mats.gold,[s*.16,-.092,.001]);
    hoop.rotation.y=s*.35;
  }
  // A rolled helix and inner fold turn with the cheek in profile.
  for(const s of [-1,1]){
    const arc=mesh(head,new T.TorusGeometry(.017,.0038,5,17),mats.skin,[s*.157,-.023,.009],[.87,1.92,1]);
    arc.rotation.set(-.13,s*.57,-s*.13);
    mesh(head,new T.SphereGeometry(1,7,5),mats.skin,[s*.156,-.031,.013],[.006,.011,.006]);
  }
  const mark=mesh(head,new T.TorusGeometry(.021,.0035,5,22,Math.PI*1.64),mats.gold,[0,.089,.134]);
  mark.rotation.z=.6;mark.rotation.x=-.16;
  mesh(head,croppedHair(T),mats.hair,undefined,undefined,false,true);
  const uniform=gaze.material.uniforms;
  return (phase,focus,turn)=>{
    const blink=Math.max(0,1-Math.abs(phase%4.85-3.7)/.085);
    uniform.aperture.value=(1-.24*focus)*(1-blink*blink);
    uniform.gaze.value=Math.max(-.09,Math.min(.09,turn*.18));
  };
}

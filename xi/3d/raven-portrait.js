import { faceDepth, sculptedFace, sculptedNose, croppedHair } from './raven-geometry.js';

// A single curved patch per eye. The lid clips the iris and both catchlights,
// even in profile, instead of balancing individual spheres in front of the face.
function eyes(T) {
  const p=[],uv=[],ix=[],width=16,rows=4;
  for(const side of [-1,1])for(let j=0;j<=rows;j++)for(let i=0;i<=width;i++){
    const u=i*2/width-1,v=j*2/rows-1,x=side*(.068+.05*u),y=.01+.027*v;
    p.push(x,y,faceDepth(x,y)+.002+.002*(1-u*u));uv.push(u,v);
    if(!i||!j)continue;
    const d=p.length/3-1,c=d-1,b=d-width-1,a=b-1;
    if(side===1)ix.push(a,b,d,a,d,c);else ix.push(a,d,b,a,c,d);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(ix);g.computeVertexNormals();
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
      void main(){
        float x=eye.x, y=eye.y-.15*x;
        float bow=max(0.,1.-x*x);
        float top=bow*(.785*aperture-.31);
        float bottom=-.31*bow;
        float width=min(.22,fwidth(y)*.42);
        if(y>top+.17*bow||y<bottom-.085*bow)discard;
        vec2 q=vec2((x+.065)*side-gaze,y*.54-.045);
        float r=length(q);
        float aa=clamp(fwidth(r)*.5,.003,.13);
        vec3 ink=vec3(.009,.004,.012);
        vec3 iris=mix(vec3(.97,.56,.12),vec3(.20,.055,.012),smoothstep(-.18,.1,q.y));
        iris=mix(ink,iris,smoothstep(.10-aa,.10+aa,r)*(1.-smoothstep(.19-aa,.19+aa,r)));
        vec3 col=mix(iris,vec3(.84,.75,.65),smoothstep(.259-aa,.259+aa,r));
        col*=1.-.45*smoothstep(top-.24,top,y);
        float glint=length(q-vec2(-.077,.078));
        col=mix(col,vec3(1.),1.-smoothstep(.043-aa,.055+aa,glint));
        col=mix(ink,col,smoothstep(0.,max(width,.001),min(top-y,y-bottom)));
        gl_FragColor=vec4(col,1.);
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
  mesh(head,sculptedFace(T),mats.skin,undefined,undefined,true);
  mesh(head,sculptedNose(T),mats.skin);
  const gaze=eyes(T);gaze.name='amber eyes';head.add(gaze);
  const shadow=new T.MeshBasicMaterial({color:'#502023'});
  const line=(pts,mat,lift=.003)=>mesh(head,stroke(T,pts,lift),mat);
  for(const s of [-1,1]){
    const mark=(pts,...args)=>line(pts.map(([x,y,w])=>[s*x,y,w]),...args);
    mark([[.021,.038,.001],[.039,.046,.005],[.062,.055,.0055],[.083,.059,.005],[.102,.055,.003],[.121,.045,0]],mats.black);
    mark([[.029,.024,0],[.049,.032,.001],[.074,.036,.0015],[.102,.032,.0006],[.114,.027,0]],shadow);
    mark([[.032,-.004,0],[.057,-.009,.001],[.076,-.009,.001],[.098,-.004,0]],shadow);
    mark([[.011,-.066,0],[.017,-.064,.0018],[.022,-.063,.0015],[.027,-.064,0]],shadow,.01);
    mark([[0,-.085,.001],[.014,-.087,.003],[.031,-.09,.003],[.048,-.091,.002],[.059,-.088,0]],mats.hair,.005);
    mesh(head,new T.SphereGeometry(1,10,7),mats.skin,[s*.15,-.027,-.008],[.023,.046,.022]);
    mesh(head,new T.SphereGeometry(1,8,5),shadow,[s*.16,-.024,.009],[.009,.026,.005]);
    const hoop=mesh(head,new T.TorusGeometry(.032,.005,6,20),mats.gold,[s*.16,-.092,.001]);
    hoop.rotation.y=s*.35;
  }
  line([[-.045,-.105,0],[-.024,-.108,.005],[0,-.111,.007],[.023,-.107,.005],[.045,-.101,0]],mats.lip);
  line([[-.048,-.104,0],[-.026,-.104,.002],[0,-.105,.0024],[.023,-.104,.002],[.047,-.10,0]],mats.black,.005);
  line([[-.023,-.123,0],[0,-.126,.0016],[.019,-.122,0]],shadow);
  const mark=mesh(head,new T.TorusGeometry(.021,.0035,5,22,Math.PI*1.64),mats.gold,[0,.089,.134]);
  mark.rotation.z=.6;mark.rotation.x=-.16;
  mesh(head,croppedHair(T),mats.hair,undefined,undefined,true);
  const uniform=gaze.material.uniforms;
  return (phase,focus,turn)=>{
    const blink=Math.max(0,1-Math.abs(phase%4.85-3.7)/.085);
    uniform.aperture.value=(1-.24*focus)*(1-blink*blink);
    uniform.gaze.value=Math.max(-.09,Math.min(.09,turn*.18));
  };
}

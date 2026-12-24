import {sculptedFace,sculptedNose,croppedHair,faceDepth,sculptedPalm} from './raven-geometry.js';
import {runningBoot} from './raven-tailoring.js';
import {handSurface,poseHand} from './hand-surface.js';

// Body measurements are in metres. The street and rooftop share these rest
// landmarks. Each piece is sewn into one indexed, vertex-coloured skin.
export const cuts=[
  {name:'Hibiscus',cloth:'#70173b',lining:'#c92e50',trouser:'#291d36',trim:'#ffc173',skin:'#834339',hair:'#2b1422',glint:'#ed6572',width:.91,height:1.02},
  {name:'Ivory',cloth:'#efe0bf',lining:'#234648',trouser:'#193338',trim:'#c08438',skin:'#683c2f',hair:'#dfc9ad',glint:'#62e9df',width:1.06,height:1.08},
  {name:'Indigo',cloth:'#163759',lining:'#168183',trouser:'#1b2134',trim:'#ffcd77',skin:'#aa6344',hair:'#151320',glint:'#80ffd6',width:1,height:.98}
];
// Alternate dye lots, hair and fittings share the same three patterns.
cuts.push(
  {...cuts[0],name:'Marigold',cloth:'#a65318',lining:'#411f37',skin:'#643326',hair:'#171326',trim:'#ffe5a1',width:1.01,height:.95},
  {...cuts[1],name:'Night market',cloth:'#30253f',lining:'#c26734',hair:'#24142a',skin:'#96503c',trim:'#efa763',width:1.08,height:1},
  {...cuts[2],name:'Verdigris',cloth:'#174d47',lining:'#a2bd89',skin:'#603428',hair:'#693448',glint:'#ffe394',width:.95,height:1.06}
);
export const joints=[
  ['pelvis',-1,0,.892,0],['chest',0,0,.105,0],['head',1,0,.55,.01],['eyes',2,0,.006,0],
  ...[-1,1].flatMap((s,i)=>[
    ['shoulder',1,s*.201,.323,0],['elbow',4+6*i,0,-.289,0],['wrist',5+6*i,0,-.258,0],
    ['hip',0,s*.099,0,0],['knee',7+6*i,0,-.414,0],['ankle',8+6*i,0,-.414,0]
  ])
];
const ink='#130f1e',boot='#191925';
export function residentGeometry(T,index,guard=false){
  const dye=cuts[index],{cloth,lining,trim,skin,hair,glint}=dye;
  const alternate=index>=3;
  index%=3;
  const points=[],colors=[],indices=[],bones=[],weights=[],pigment=new T.Color();
  const origins=[];
  for(const [,parent,x,y,z] of joints)origins.push(new T.Vector3(x,y,z).add(origins[parent]||new T.Vector3()));
  // Seam rows at the elbow and knee share weights so steep bends stay closed.
  function add(bone,geo,tint,at=[0,0,0],scale=[1,1,1],tilt=[0,0,0],blend){
    const offset=points.length/3,p=geo.attributes.position;
    const rotation=new T.Quaternion().setFromEuler(new T.Euler(...tilt));
    const v=new T.Vector3(),s=new T.Vector3(...scale),a=new T.Vector3(...at);
    pigment.set(tint);
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).multiply(s).applyQuaternion(rotation).add(a);
      const w=blend?blend(v.y):0;
      v.add(origins[bone]);points.push(v.x,v.y,v.z);
      colors.push(pigment.r,pigment.g,pigment.b);
      bones.push(bone,w?bone+1:0,0,0);weights.push(1-w,w,0,0);
    }
    if(geo.index)for(const i of geo.index.array)indices.push(offset+i);
    else for(let i=0;i<p.count;i++)indices.push(offset+i);
    geo.dispose();
  }
  function shape(b,rows,c,n=12,blend){
    const p=[],ix=[];
    for(const [j,[y,w,d,z=0,x=0]] of rows.entries())for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n;
      p.push(x+w*Math.sin(a),y,z+d*Math.cos(a));
      if(j){const l=(j-1)*n+i,r=(j-1)*n+(i+1)%n;ix.push(l,r,r+n,l,r+n,l+n);}
    }
    const k=(rows.length-1)*n;
    for(let i=1;i<n-1;i++)ix.push(0,i+1,i,k,k+i,k+i+1);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);
    add(b,g,c,undefined,undefined,undefined,blend);
  }
  const line=(b,pts,r,c,n=8)=>add(b,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),n,r,5,false),c);
  const oval=(b,c,at,size,tilt)=>add(b,new T.SphereGeometry(1,10,7),c,at,size,tilt);
  const ring=(b,c,at,r,t,tilt)=>add(b,new T.TorusGeometry(r,t,5,16),c,at,undefined,tilt);

  // Fitted jacket, standing collar, woven sash and twin swept lapels.
  const waist=index===0 ? .14 : .162,chest=index===1 ? .216 : .197;
  const pattern=[[-.094,.166,.119],[-.078,.164,.118],[-.035,waist,.112],[.075,waist+.006,.111],
    [.19,chest-.012,.133,.009],[.26,chest,.138,.008],[.32,.215,.116],[.37,.157,.086],[.403,.089,.075]];
  shape(0,[[-.112,.158,.092],[-.074,.192,.119],[-.014,.19,.122],[.034,.173,.112],[.064,.143,.101]],dye.trouser,20);
  shape(1,pattern,cloth,24);
  function surface(y,x){
    let i=1;while(i<pattern.length-1&&y>pattern[i][0])i++;
    const a=pattern[i-1],b=pattern[i],t=T.MathUtils.clamp((y-a[0])/(b[0]-a[0]),0,1);
    const mix=k=>(a[k]||0)*(1-t)+(b[k]||0)*t;
    return mix(3)+mix(2)*Math.sqrt(Math.max(0,1-(x/mix(1))**2));
  }
  shape(1,[[.33,.066,.066],[.43,.059,.062],[.53,.066,.065]],skin);
  shape(1,[[.357,.113,.093],[.386,.099,.083],[.413,.084,.073]],lining,18);
  shape(1,[[.406,.089,.078],[.415,.087,.076]],trim,18);
  shape(1,[[-.102,.18,.136],[-.068,.17,.127],[-.038,waist+.02,.122]],lining,18);
  shape(1,[[-.077,.176,.134],[-.065,.174,.132]],trim,18);
  for(const s of [-1,1]){
    const decorate=(xy,r,color)=>line(1,xy.map(([x,y])=>[s*x,y,surface(y,x)+.005]),r,color,xy.length*2);
    decorate([[.061,.38],[.102,.31],[.071,.205],[.021,.09],[.014,-.045]],.012,lining);
    decorate([[.051,.38],[.096,.31],[.065,.205],[.017,.09],[.012,-.045]],.0036,trim);
    if(index===1){
      // Mirrored copper vines turn over the ribs and end under the lapel.
      for(const y of [.016,.125,.223]){
        const path=[];
        for(let j=0;j<=18;j++){
          const t=j/18,a=t*8,r=.038*(1-t*.87);
          path.push([.104+.21*y+Math.sin(a)*r,y+.045-Math.cos(a)*r]);
        }
        decorate(path,.0028,'#613c38');
        decorate(path.map(([x,y])=>[x-.005,y-.005]),.0021,trim);
      }
    }else for(let j=0;j<3;j++){
      const y=.03+.068*j,x=.093+.012*j;
      decorate([[x,y],[x-.021,y+.031],[x,y+.059],[x+.021,y+.031],[x,y]],.0035,trim);
    }
    line(1,[[0,.33,-.12],[.118*s,.245,-.11],[.09*s,.14,-.11],[0,.055,-.12]],.006,trim);
    line(1,[[0,.24,-.143],[.046*s,.193,-.14],[0,.14,-.139]],.007,glint);
  }
  if(index===2){
    shape(1,[[.258,.25,.153],[.323,.252,.143],[.38,.167,.103],[.444,.114,.087]],lining,20);
    shape(1,[[.252,.252,.154],[.263,.253,.155]],glint,20);
    shape(1,[[.372,.175,.111],[.422,.145,.114],[.47,.124,.098,-.014]],cloth,20);
  }
  for(let j=0;j<4;j++){
    const y=.036+j*.071;
    oval(1,trim,[0,y,surface(y,0)+.007],[.014,.012,.008]);
  }
  // Cheek and eyelid detail follow a shared curved surface. Eye whites, pupils
  // and catchlights sit on an independent blink bone under the eyebrows.
  // The cheek taper, lip bow and outer canthus vary with each face.
  const h=.71,face=sculptedFace(T),vertices=face.attributes.position;
  for(let i=0;i<vertices.count;i++){
    const y=vertices.getY(i),amount=T.MathUtils.smoothstep(-y,.02,.155);
    vertices.setX(i,vertices.getX(i)*(1+[-.12,.14,-.04][index]*amount));
  }
  add(2,face,skin,undefined,[h,h,h]);
  add(2,sculptedNose(T),skin,undefined,[h*(index===0 ? .86 : 1.02),h,h]);
  // Curved ink and pigment strips, clipped to the planes of the face.
  function ribbon(b,rows,lift,c){
    const p=[],ix=[];
    for(const [i,[x,y,w]] of rows.entries()){
      for(const sign of [-1,1]){
        const v=y+w*sign;
        p.push(x*h,v*h-(b===3 ? .006 : 0),faceDepth(x,v)*h+lift);
      }
      if(i){
        const a=i*2-2;
        if(x>rows[i-1][0])ix.push(a,a+2,a+3,a,a+3,a+1);
        else ix.push(a,a+3,a+2,a,a+1,a+3);
      }
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);add(b,g,c);
  }
  for(const s of [-1,1]){
    oval(2,skin,[s*.106,-.019,0],[.016,.031,.015]);
    oval(2,'#53282a',[s*.112,-.019,.011],[.006,.018,.007]);
    ring(2,trim,[s*.113,-.068,.002],index===1 ? .013 : .022,.0035,[0,s*.83,0]);
    const wing=[.012,-.001,.007][index];
    const arc=(b,p,z,c)=>ribbon(b,p.map(([x,y,w])=>[x*s,y+wing*(x-.065)*10,w]),z,c);
    arc(2,[[.023,.04,.002],[.04,.047,.006],[.08,.053,index===1 ? .008 : .005],[.104,.051,.004],[.123,.043,0]],.003,ink);
    arc(3,[[.018,.006,0],[.039,.01,.012],[.068,.014,.017],[.092,.017,.013],[.127,.024,0]],.003,ink);
    arc(3,[[.025,.006,0],[.041,.009,.009],[.067,.011,.012],[.091,.014,.009],[.11,.019,0]],.004,'#f4dfc9');
    const x=.064*s,z=faceDepth(x,.009)*h;
    oval(3,ink,[x*h,.002,z+.005],[.009,.009,.003],[0,s*.29,0]);
    oval(3,index===1?'#ba853f':'#7f5142',[x*h,.002,z+.0067],[.007,.007,.0025],[0,s*.29,0]);
    oval(3,ink,[x*h,.003,z+.008],[.0046,.005,.002]);
    oval(3,'#fffeed',[x*h-.002,.006,z+.01],[.0018,.0018,.001]);
    arc(2,[[.034,.029,0],[.065,.035,.0015],[.098,.034,0]],.002,'#551c22');
    if(index!==1)arc(2,[[.083,-.014,0],[.108,-.011,.002],[.119,-.006,0]],.003,trim);
    arc(2,[[.011,-.067,0],[.018,-.066,.002],[.026,-.066,0]],.007,'#441a21');
  }
  const lip=index===1?'#803a34':'#ac4654';
  ribbon(2,[[-.049,-.101,0],[-.019,-.098,.006],[0,-.101,.004],[.019,-.097,.005],[.049,-.1,0]],.003,'#65212f');
  ribbon(2,[[-.046,-.103,0],[-.024,-.109,.005],[0,-.11,.008],[.022,-.108,.006],[.046,-.1,0]],.003,lip);
  ribbon(2,[[-.048,-.101,0],[-.015,-.104,.002],[.01,-.105,.002],[.032,-.102,.0015],[.049,-.099,0]],.005,ink);
  ribbon(2,[[-.02,-.113,0],[.002,-.114,.0016],[.014,-.113,0]],.005,'#e38d79');
  add(2,croppedHair(T),hair,undefined,[h,h,h]);
  if(alternate&&index===0){
    // Paired coils held by narrow brass bands above the ears.
    for(const s of [-1,1]){
      oval(2,hair,[s*.097,.093,-.052],[.065,.072,.073]);
      ring(2,trim,[s*.095,.093,-.052],.071,.003,[0,.9*s,.33]);
    }
  }else if(index===0){
    oval(2,hair,[0,.142,-.071],[.09,.081,.089]);
    ring(2,trim,[0,.115,-.066],.084,.005,[1.32,0,0]);
    for(let j=-3;j<=3;j++){
      const k=j/3;
      line(2,[[.084*k,.079-.028*k*k,.085-.026*k*k],[.081*k,.129-.029*k*k,.057],[.046*k,.174,-.018],[.057*k,.213,-.095]],.014,j%2?'#882642':'#4f1835');
    }
  }else if(index===1){
    for(let j=-3;j<=3;j++){
      const k=j/3;
      line(2,[[.082*k,.081-.017*k*k,.066-.024*k*k],[.076*k-.022,.143-.035*k*k,.081],[.073*k+.017,.152-.03*k*k,-.023],[.072*k,.08,-.075]],.023,j%2?'#b59d80':hair);
    }
    if(!alternate){
      for(const s of [-1,1])ring(2,trim,[s*.047,.007,.103],.034,.0026,[0,s*.25,0]);
      line(2,[[-.014,.012,.11],[0,.016,.112],[.014,.012,.11]],.0025,trim);
    }
  }else{
    for(let j=-5;j<=5;j++){
      const a=j*.31,x=.12*Math.sin(a),z=-.11*Math.cos(a);
      line(2,[[x*.4,.127,z*.46],[x,.074,z],[x*1.04,-.03,z-.014],[x*.88,-.155+.04*(j%2),z-.046]],.018,j%3?hair:'#373054');
      if(j%2===0)oval(2,trim,[x*.88,-.15,z-.046],[.019,.014,.018]);
    }
  }
  for(let k=0;k<2;k++){
    const a=4+6*k,s=k?1:-1;
    if(index===0){
      shape(a,[[-.139,.061,.073],[-.115,.085,.084],[-.046,.088,.092],[.026,.079,.083],[.048,.044,.049]],lining);
      shape(a,[[-.144,.069,.077],[-.132,.072,.078]],trim);
    }
    const seam=y=>1-T.MathUtils.smoothstep(y,-.337,-.239);
    shape(a,[[-.52,.04,.041],[-.438,.051,.055],[-.383,.056,.061],[-.323,.052,.053],[-.288,.051,.053],
      [-.24,.057,.059],[-.144,.065,.072],[-.04,.081,.082],[.009,.078,.076],[.045,.058,.061],[.058,.028,.033]],cloth,12,seam);
    shape(a,[[-.113,.075,.08],[-.089,.08,.082],[-.078,.081,.083]],lining);
    shape(a,[[-.088,.081,.084],[-.08,.082,.085]],trim);
    shape(a+1,[[-.266,.04,.04],[-.194,.05,.054],[-.178,.047,.052]],lining);
    for(const y of [-.248,-.203])shape(a+1,[[y,.049,.051],[y+.009,.05,.052]],trim);
    add(a+2,sculptedPalm(T),skin,undefined,[.89,.9,.58]);
    const g=handSurface(T,-s),hand=new T.Mesh(g);
    poseHand(hand,guard ? .96 : .27);
    const v=new T.Vector3(),p=g.attributes.position;
    for(let j=0;j<p.count;j++)hand.getVertexPosition(j,v).toArray(p.array,j*3);
    hand.material.dispose();
    add(a+2,g,skin,[0,-.026,0],[.89,.91,.9],[0,0,Math.PI]);
    const trouser=y=>1-T.MathUtils.smoothstep(y,-.48,-.35);
    shape(a+3,[[-.77,.053,.051],[-.62,.067,.067,-.009],[-.52,.077,.075,-.013],[-.452,.068,.068],
      [-.411,.066,.073,.004],[-.368,.071,.077],[-.237,.089,.1],[-.11,.097,.105],[-.04,.101,.102],[.002,.091,.081],[.012,.055,.054]],dye.trouser,12,trouser);
    shape(a+4,[[-.406,.061,.063],[-.353,.065,.064],[-.238,.079,.076]],boot);
    shape(a+4,[[-.257,.081,.078],[-.245,.081,.078]],trim);
    for(const sole of [true,false])add(a+5,runningBoot(T,sole),sole?lining:boot,undefined,[.76,.63,.76]);
  }
  const g=new T.BufferGeometry();
  for(const [key,values,n] of [['position',points,3],['color',colors,3],['skinWeight',weights,4]])g.setAttribute(key,new T.Float32BufferAttribute(values,n));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4));g.setIndex(indices);g.computeVertexNormals();
  g.boundingSphere=new T.Sphere(new T.Vector3(0,.95,0),1.42);
  return g;
}

import * as THREE from '../../xi/vendor/three.min.js';

// Original anime character art, constructed as continuous surfaces and ink shapes.
// Facial features are fitted to the cheek plane; hair surfaces share one draw.
function geometry(positions,indices){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
function plane(points){
  const shape=new THREE.Shape();shape.moveTo(...points[0]);points.slice(1).forEach(p=>shape.lineTo(...p));shape.closePath();return new THREE.ShapeGeometry(shape);
}
// Round the authored eye corners without shifting their fit on the face.
// Four samples per quadratic keep the silhouette smooth at close camera range.
function curvedEyePlane(points){
  const shape=new THREE.Shape();
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const n=points.length,entry=i=>mix(points[i],points[(i+n-1)%n],.18);
  shape.moveTo(...entry(0));
  for(let i=0;i<n;i++){
    const exit=mix(points[i],points[(i+1)%n],.18);
    shape.quadraticCurveTo(...points[i],...exit);
    shape.lineTo(...entry((i+1)%n));
  }
  shape.closePath();
  return new THREE.ShapeGeometry(shape,4);
}
function merge(parts){
  const vertices=[],indices=[];
  for(const part of parts){const offset=vertices.length/3,p=part.attributes.position;for(let i=0;i<p.count;i++)vertices.push(p.getX(i),p.getY(i),p.getZ(i));for(const index of part.index.array)indices.push(index+offset);part.dispose();}
  return geometry(vertices,indices);
}
export function animeHeadGeometry(rival=false){
  // Front section is intentionally broad: eyes sit on the face, not a sphere.
  const controls=[[0,1],[.48,.97],[.83,.79],[1,.32],[.92,-.49],[.55,-.89],[0,-1],[-.55,-.89],[-.92,-.49],[-1,.32],[-.83,.79],[-.48,.97]];
  // Round the section between authored landmarks, retaining the broad eye plane.
  const contour=new THREE.CatmullRomCurve3(controls.map(([x,z])=>new THREE.Vector3(x,0,z)),true,'catmullrom',.3);
  const section=Array.from({length:24},(_,i)=>{const p=contour.getPoint(i/24);return [p.x,p.z];});
  // Brow, cheekbone, jaw angle and chin have distinct profiles. A broader
  // author jaw and narrower rival face keep the two heads from reading as clones.
  const rings=[[-.163,rival?.040:.047,.055,.035],[-.142,rival?.066:.079,.069,.028],
    [-.105,rival?.098:.108,.084,.017],[-.075,rival?.116:.123,.095,.010],
    [-.035,rival?.128:.133,.105,.004],[.005,.132,.108,0],
    [.048,.131,.109,-.001],[.083,.130,.105,-.003],
    [.12,.125,.102,-.004],[.165,.095,.077,-.012],[.185,.035,.035,-.018]];
  // Bounded cubic midpoints soften cheek/jaw transitions without moving the
  // fitted eyes, nose, hairline or original silhouette landmarks.
  const profile=[];
  for(let i=0;i<rings.length;i++){
    profile.push(rings[i]);if(i>=7)continue; // The hidden crown keeps its original rings.
    profile.push(rings[i].map((b,k)=>{
      const c=rings[i+1][k],a=rings[Math.max(0,i-1)][k],d=rings[Math.min(rings.length-1,i+2)][k];
      return THREE.MathUtils.clamp((9*b+9*c-a-d)/16,Math.min(b,c),Math.max(b,c));
    }));
  }
  const p=[],ix=[],n=section.length;
  for(const [y,w,d,z]of profile)for(const [sx,sz]of section){
    const cheek=Math.exp(-(((y+.045)/.036)**2))*Math.exp(-(((Math.abs(sx)-.64)/.32)**2));
    const temple=Math.exp(-(((y-.065)/.043)**2))*Math.abs(sx)**3;
    p.push(sx*w*(1-.035*temple),y,sz*d+z+.008*cheek*Math.max(0,sz));
  }
  for(let row=0;row<profile.length-1;row++)for(let i=0;i<n;i++){const a=row*n+i,b=row*n+(i+1)%n,c=a+n,d=b+n;ix.push(a,b,d,a,d,c);}
  for(let i=1;i<n-1;i++){ix.push(0,i+1,i);const t=(profile.length-1)*n;ix.push(t,t+i,t+i+1);}
  return geometry(p,ix);
}
function hairScalpGeometry(){
  // Close-cropped sides leave the ears and neck clear. No hanging locks.
  const p=[],ix=[],n=24;
  for(const [row,[y,w,d]]of [[.07,.141,.119],[.125,.139,.119],[.17,.105,.090],[.217,.025,.025]].entries())for(let i=0;i<n;i++){
    const a=i/n*Math.PI*2,front=Math.cos(a),line=row===0?-.10*(1-front):row===1?-.004*(1-front):0;p.push(Math.sin(a)*w,y+line,front*d-.009);
  }
  for(let row=0;row<3;row++)for(let i=0;i<n;i++){const a=row*n+i,b=row*n+(i+1)%n,c=a+n,d=b+n;ix.push(a,b,d,a,d,c);}
  for(let i=1;i<n-1;i++)ix.push(3*n,3*n+i,3*n+i+1);return geometry(p,ix);
}
export function animeHairGeometry(rival=false){
  const dark=[],silver=[];
  dark.push(hairScalpGeometry());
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

// A continuous close-cut crown with small curl relief, rather than overlapping
// balls. The shaped temple/hairline exposes the brow and keeps the crop attached.
export function naturalHairGeometry(){
  const positions=[],indices=[],radial=64,rows=20;
  for(let row=0;row<rows-1;row++){
    const t=row/(rows-1),width=.139*Math.pow(1-t**4,.25)*(1+.08*Math.sin(t*Math.PI));
    for(let i=0;i<radial;i++){
      const a=i/radial*Math.PI*2,front=Math.cos(a),side=Math.sin(a);
      const hairline=.020+.058*Math.max(0,front)-.080*Math.max(0,-front);
      const relief=.0065*Math.sin(a*17+t*31)*Math.sin(a*11-t*27)
        +.003*Math.sin(a*7+t*15);
      const swell=1+relief/.14;
      positions.push(side*width*swell,
        hairline*(1-t)+.238*t+.016*Math.sin(a-.5)*Math.sin(t*Math.PI)
          +relief*Math.sin(t*Math.PI),
        front*width*.87*swell-.012);
    }
  }
  // The crown closes on a single vertex, avoiding coincident cap triangles.
  const tip=positions.length/3;positions.push(0,.238,-.012);
  for(let row=0;row<rows-2;row++)for(let i=0;i<radial;i++){
    const a=row*radial+i,b=row*radial+(i+1)%radial,c=a+radial,d=b+radial;
    indices.push(a,b,d,a,d,c);
  }
  const top=(rows-2)*radial;
  for(let i=0;i<radial;i++)indices.push(top+i,top+(i+1)%radial,tip);
  return geometry(positions,indices);
}

export function sweptHairGeometry(){
  const parts=[hairScalpGeometry()];
  const locks=[
    [[-.09,.11,.07],[-.14,.20,.02],[-.12,.235,-.12],.052],
    [[-.035,.14,.09],[-.06,.245,.02],[.015,.275,-.14],.062],
    [[.035,.14,.09],[.065,.23,.02],[.12,.245,-.12],.057],
    [[.095,.10,.065],[.15,.16,.01],[.16,.15,-.12],.040],
    [[-.09,.11,.09],[-.12,.085,.13],[-.135,.055,.11],.034]
  ];
  for(const [start,control,end,width] of locks){
    const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(...start),new THREE.Vector3(...control),new THREE.Vector3(...end));
    const points=[],faces=[],sections=8,radial=8,normal=new THREE.Vector3(),binormal=new THREE.Vector3(),across=new THREE.Vector3(1,0,0);
    for(let row=0;row<sections;row++){
      const t=row/sections,c=curve.getPoint(t),axis=curve.getTangent(t).normalize();
      normal.crossVectors(across,axis).normalize();binormal.crossVectors(axis,normal).normalize();
      const w=width*Math.pow(1-t,.72),d=.025*(1-t);
      for(let i=0;i<radial;i++){
        const a=i/radial*Math.PI*2,v=c.clone().addScaledVector(binormal,Math.sin(a)*w).addScaledVector(normal,Math.cos(a)*d);
        points.push(...v.toArray());
      }
    }
    const tip=points.length/3;points.push(...end);
    for(let row=0;row<sections-1;row++)for(let i=0;i<radial;i++){
      const a=row*radial+i,b=row*radial+(i+1)%radial,c=a+radial,d=b+radial;faces.push(a,b,d,a,d,c);
    }
    for(let i=0;i<radial;i++)faces.push((sections-1)*radial+i,(sections-1)*radial+(i+1)%radial,tip);
    for(let i=1;i<radial-1;i++)faces.push(0,i+1,i);
    parts.push(geometry(points,faces));
  }
  return merge(parts);
}

// A rounded bridge, alar wings and tip replace the single triangular nose.
// All rows join one surface, retaining a broad author profile and narrower rival.
export function animeNoseGeometry(rival=false){
  const p=[],ix=[],across=[-1,-.85,-.65,-.35,0,.35,.65,.85,1],width=rival?.80:1;
  const rows=[[.030,.012,.108,.005],[-.010,.014,.110,.018],
    [-.036,.021,.117,.032],[-.046,.025,.117,.027],
    [-.055,.020,.114,.012],[-.058,.010,.111,.004]];
  // Insert bounded cubic half-rings: a smoother bridge and tip, while all
  // original landmarks, width and nose projection remain exactly authored.
  const profile=[];
  for(let i=0;i<rows.length;i++){
    profile.push(rows[i]);
    if(i===rows.length-1)continue;
    profile.push(rows[i].map((b,k)=>{
      const c=rows[i+1][k],a=rows[Math.max(0,i-1)][k],d=rows[Math.min(rows.length-1,i+2)][k];
      return THREE.MathUtils.clamp((9*b+9*c-a-d)/16,Math.min(b,c),Math.max(b,c));
    }));
  }
  for(const [y,w,z,depth]of profile)for(const x of across)p.push(x*w*width,y,z+depth*Math.pow(1-x*x,1.3));
  for(let row=0;row<profile.length-1;row++)for(let i=0;i<across.length-1;i++){
    const a=row*across.length+i,b=a+1,c=a+across.length,d=c+1;ix.push(a,d,b,a,c,d);
  }
  return geometry(p,ix);
}
function lipGeometry(){
  return geometry([-.029,-.104,.105,-.014,-.105,.110,0,-.105,.112,.015,-.104,.110,.030,-.100,.105,
    -.019,-.114,.105,0,-.119,.105,.020,-.112,.105,0,-.111,.114],
    [0,5,8,0,8,1,1,8,2,2,8,3,3,8,4,4,8,7,7,8,6,6,8,5]);
}
function irisGeometry(color){
  const p=[0,0,.0006],ix=[],colors=[],segments=32,radii=[.0095,.014,.017];
  const base=new THREE.Color(color),edge=new THREE.Color('#253034');
  colors.push(base.r,base.g,base.b);
  for(const [ring,radius] of radii.entries())for(let i=0;i<segments;i++){
    const a=i/segments*Math.PI*2,x=Math.cos(a),y=Math.sin(a);
    p.push(x*radius,y*radius,0);
    // Irregular radial fibres and a warm inner ring remain vertex colour, with
    // no extra material pass, texture fetch or time-dependent sparkle.
    const fibre=.07*Math.sin(a*23)+.045*Math.sin(a*17+.7);
    const pigment=ring===2?edge:base.clone().multiplyScalar(.70+.25*Math.max(0,-y)+fibre+(ring===0?.12:0));
    colors.push(pigment.r,pigment.g,pigment.b);
  }
  for(let i=0;i<segments;i++)ix.push(0,1+i,1+(i+1)%segments);
  for(let ring=0;ring<radii.length-1;ring++)for(let i=0;i<segments;i++){
    const a=1+ring*segments+i,b=1+ring*segments+(i+1)%segments,c=a+segments,d=b+segments;
    ix.push(a,c,d,a,d,b);
  }
  const g=geometry(p,ix);g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));return g;
}

// Plaits gather into an off-centre crown above the back of the head.
// Skin, eyebrows and eyelids stay on the original expression rig.
function knottedPlaits(){
  const parts=[hairScalpGeometry()];
  for(let i=-4;i<=4;i++){
    const x=i/4,edge=Math.abs(x);
    const curve=new THREE.CatmullRomCurve3([
      new THREE.Vector3(.122*x,.100-edge*.032,.088-edge*edge*.07),
      new THREE.Vector3(.130*x,.153-edge**2*.063,.07),
      new THREE.Vector3(.108*x,.205-edge**2*.067,-.016),
      new THREE.Vector3(.048*x,.18,-.112)
    ]);
    parts.push(new THREE.TubeGeometry(curve,10,.018,6,false));
  }
  const bun=new THREE.SphereGeometry(1,14,10);
  const v=bun.attributes.position;
  for(let i=0;i<v.count;i++){
    const x=v.getX(i),y=v.getY(i),z=v.getZ(i),r=1+.1*Math.cos(Math.atan2(z,x)*7+y*2);
    v.setXYZ(i,.105*x*r,.217+.104*y,-.136+.099*z*r);
  }
  parts.push(bun);return merge(parts);
}

// A single fluted silhouette. Short coils catch a narrow band of moonlight.
function silverCrown(){
  const p=[],ix=[],n=40,rows=17;
  for(let j=0;j<rows;j++){
    const t=j/rows,lat=-1.06+t*(Math.PI/2+1.06);
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n,f=Math.cos(a),r=(1+.046*Math.sin(a*10+t*4)*Math.sin(t*Math.PI))*Math.cos(lat);
      p.push(.199*r*Math.sin(a),.136+.144*Math.sin(lat)+(.075*f-.029)*(1-t)**2,
        -.032+.183*r*f);
    }
  }
  const top=p.length/3;p.push(0,.28,-.032);
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
    const a=j*n+i,b=j*n+(i+1)%n;
    if(j===rows-1)ix.push(a,b,top);
    else ix.push(a,b,b+n,a,b+n,a+n);
  }
  return merge([hairScalpGeometry(),geometry(p,ix)]);
}

export function createAnimeHead(parent,{cel,rival=false}){
  const head=new THREE.Group();head.name='head';parent.add(head);
  const expression={eyes:[],brows:[],gazes:[]};head.userData.expression=expression;
  const skin=cel(rival?'#9c664c':'#80533e',{skin:true});
  const ink=new THREE.MeshBasicMaterial({color:'#12151e'}),white=new THREE.MeshBasicMaterial({color:'#cfd5c6'});
  const iris=new THREE.MeshBasicMaterial({color:rival?'#b89b65':'#839b76'}),light=new THREE.MeshBasicMaterial({color:'#f3fff4'});
  const dark=cel(rival?'#1e2b39':'#be2944',{edge:true,edgeStrength:.32,hair:rival?'swept':'crop'});
  const irisSurface=irisGeometry(rival?'#c2a16b':'#aa6bff'),irisPigment=new THREE.MeshBasicMaterial({vertexColors:true});
  const mesh=(g,m,at=[0,0,0],parentNode=head)=>{const o=new THREE.Mesh(g,m);o.position.set(...at);parentNode.add(o);return o;};
  const shell=mesh(animeHeadGeometry(rival),skin);
  const shadow=cel(rival?'#78513f':'#654534',{skin:true});
  const contour=new THREE.Mesh(shell.geometry,new THREE.MeshBasicMaterial({color:'#070d17',side:THREE.BackSide}));contour.scale.setScalar(1.018);shell.add(contour);
  for(const side of [-1,1]){
    const ear=mesh(new THREE.SphereGeometry(1,10,8),skin,[side*.135,-.015,-.004]);ear.scale.set(.016,.030,.016);
    const concha=mesh(new THREE.SphereGeometry(1,8,6),shadow,[side*.143,-.015,.008]);concha.scale.set(.006,.018,.006);concha.name='inner ear fold';
    const eye=new THREE.Group();eye.position.set(side*.066,.013,.110);eye.rotation.y=side*.25;eye.scale.y=.72;head.add(eye);expression.eyes.push(eye);
    const shape=(pts,mat,z,rounded=false)=>mesh((rounded?curvedEyePlane:plane)(pts.map(([x,y])=>[x*side,y])),mat,[0,0,z],eye);
    // Narrow almond eyes and a heavier upper lid read as focused, rather than
    // wide hexagonal stickers. The lower lid is deliberately lighter and shorter.
    shape([[-.042,-.002],[-.024,.017],[.016,.022],[.041,.010],[.020,-.011],[-.019,-.012]],ink,0,true);
    shape([[-.034,-.001],[-.021,.011],[.015,.015],[.031,.008],[.018,-.007],[-.017,-.008]],white,.0015,true);
    const gaze=new THREE.Group();gaze.name='bounded eye gaze';eye.add(gaze);expression.gazes.push(gaze);
    const pupil=mesh(irisSurface,irisPigment,[-side*.002,.005,.003],gaze);pupil.scale.set(.88,.68,1);
    const centre=mesh(new THREE.CircleGeometry(.009,12),ink,[-side*.002,.005,.004],gaze);centre.scale.set(.66,.78,1);
    mesh(new THREE.CircleGeometry(.0038,8),light,[-side*.006,.009,.005],gaze);
    const brow=shape([[-.041,.036],[-.025,.046],[.023,.043],[.040,.035],[.021,.038],[-.024,.039]],ink,.001);
    brow.name='expressive brow';expression.brows.push({brow,side});
    const lowerLid=plane([[-.027,-.022],[-.008,-.026],[.015,-.021],[.006,-.024],[-.009,-.028]].map(([x,y])=>[x*side,y]));
    const crease=new THREE.CatmullRomCurve3([[-.033,.023,.001],[-.014,.029,.003],[.015,.030,.003],[.033,.020,.001]].map(([x,y,z])=>new THREE.Vector3(x*side,y,z)));
    const lid=mesh(merge([lowerLid,new THREE.TubeGeometry(crease,16,.0018,4,false)]),shadow,[0,0,-.001],eye);lid.name='sculpted lid crease';
  }
  mesh(animeNoseGeometry(rival),skin).name='sculpted nose';
  const nostrils=[];
  for(const side of [-1,1]){const g=plane([[-.005,0],[0,.0015],[.005,0],[.002,-.002],[-.003,-.002]]);g.translate(side*(rival?.011:.014),-.052,.129);nostrils.push(g);}
  mesh(merge(nostrils),ink).name='nostril accents';
  const mouth=mesh(plane([[-.033,-.101],[-.007,-.098],[.015,-.101],[.033,-.096],[.017,-.104],[-.009,-.102]]),ink,[0,0,.105]);mouth.name='quiet mouth';
  const lip=mesh(lipGeometry(),cel(rival?'#a97059':'#95604c',{skin:true}));
  lip.name='lower lip plane';
  // An original, restrained toothy grin belongs to the existing Laugh action.
  // Kept on the face plane; this is not a glow or a floating badge.
  const grin=new THREE.Group();grin.name='SDZ grin';grin.position.set(0,-.097,.113);grin.visible=false;head.add(grin);
  mesh(plane([[-.045,.009],[-.017,.001],[.018,.004],[.045,.018],[.032,-.014],[.006,-.027],[-.023,-.018]]),ink,[0,0,0],grin);
  mesh(plane([[-.037,.004],[-.015,-.003],[.018,0],[.037,.011],[.026,-.010],[.006,-.018],[-.020,-.012]]),white,[0,0,.001],grin);
  for(const x of [-.013,.011])mesh(plane([[x,-.002],[x+.001,-.002],[x+.001,-.014],[x,-.014]]),ink,[0,0,.002],grin);

  const hair=mesh(rival?sweptHairGeometry():naturalHairGeometry(),dark);hair.name=rival?'swept anime hair':'natural coiled hair';
  const hairContour=new THREE.Mesh(hair.geometry,new THREE.MeshBasicMaterial({color:'#060b16',side:THREE.BackSide}));hairContour.scale.set(1.018,1.015,1.018);hair.add(hairContour);
  if(rival){
    const styles=[hair,mesh(knottedPlaits(),dark),mesh(silverCrown(),cel('#bdb5aa',{edge:true,edgeStrength:.32,hair:'crop'}))];
    styles[1].name='knotted plaits';styles[2].name='silver crown';
    for(const style of styles.slice(1)){
      const edge=new THREE.Mesh(style.geometry,hairContour.material);
      edge.scale.copy(hairContour.scale);style.add(edge);style.visible=false;
    }
    const gold=new THREE.MeshStandardMaterial({color:'#ffc164',metalness:.42,roughness:.35});
    const cuff=mesh(new THREE.TorusGeometry(.082,.009,6,24),gold,[0,.158,-.106]);
    cuff.rotation.x=.98;cuff.visible=false;
    // Fine copper braids sweep from the brow into the knot. Silver wings
    // are mounted just under each outer brow, clear of the moving pupils.
    const strands=[],wings=[];
    for(const side of [-1,1]){
      for(const i of [1,2,3]){
        const x=side*i/4,k=x*x;
        const line=new THREE.CatmullRomCurve3([
          new THREE.Vector3(.122*x,.094-k*.026,.118-k*.057),
          new THREE.Vector3(.132*x,.160-k*.065,.088),
          new THREE.Vector3(.113*x,.222-k*.067,-.016),
          new THREE.Vector3(.051*x,.194,-.11)
        ]);
        strands.push(new THREE.TubeGeometry(line,14,.005,5,false));
      }
      const wing=plane([[.065,.028],[.104,.032],[.123,.046],[.104,.026],[.085,.029]].map(([x,y])=>[x*side,y]));
      const attr=wing.attributes.position;
      for(let j=0;j<attr.count;j++)attr.setZ(j,.114-(Math.abs(attr.getX(j))-.066)*.30);
      wings.push(wing);
      for(let j=0;j<3;j++){
        const star=new THREE.OctahedronGeometry(.0036-.00045*j);
        star.translate(side*(.025+.011*j),.049+.006*j,.125-.004*j);
        star.setIndex(Array.from({length:star.attributes.position.count},(_,i)=>i));
        wings.push(star);
      }
    }
    const thread=mesh(merge(strands),new THREE.MeshStandardMaterial({color:'#e35349',metalness:.23,roughness:.56}));
    const paint=mesh(merge(wings),new THREE.MeshBasicMaterial({color:'#ffebdc',side:THREE.DoubleSide}));
    thread.visible=paint.visible=false;
    const jewels=[];
    for(const side of [-1,1]){
      const hoop=new THREE.TorusGeometry(.026,.004,5,16);
      hoop.rotateY(side*1.3);hoop.translate(side*.151,-.054,.004);jewels.push(hoop);
    }
    const hoops=mesh(merge(jewels),gold);hoops.visible=false;
    const base=shell.geometry.attributes.position.array.slice();
    head.userData.dress=(round,dyes)=>{
      // Change the jaw below the eye sockets, keeping the skin under the lids.
      const pos=shell.geometry.attributes.position;
      for(let i=0;i<pos.count;i++){
        const weight=THREE.MathUtils.smoothstep(-pos.getY(i),.015,.14);
        pos.setX(i,base[3*i]*(1+weight*[0,-.11,.21][round-1]));
      }
      pos.needsUpdate=true;shell.geometry.computeVertexNormals();shell.geometry.computeBoundingSphere();
      expression.aperture=[.67,.78,.57][round-1];
      expression.brows.forEach(({side,brow},i)=>{
        const eye=expression.eyes[i];
        eye.rotation.z=side*[.055,.135,-.036][round-1];
        eye.scale.x=[1,1.04,.95][round-1];
        brow.scale.y=[1.1,.95,1.25][round-1];
      });
      mouth.scale.x=lip.scale.x=[1,1.14,.88][round-1];
      irisPigment.color.set(['#ffc87e','#dfb1ff','#96fffa'][round-1]);
      irisPigment.color.multiplyScalar(round===1?1:1.45);
      for(const gaze of expression.gazes)gaze.scale.x=round===2?1.18:1.08;
      styles.forEach((style,i)=>style.visible=i===round-1);
      skin.color.set(dyes.skin);shadow.color.set(dyes.shadow);lip.material.color.set(dyes.lip);
      styles[round-1].material.color.set(dyes.hair);thread.visible=paint.visible=cuff.visible=round===2;hoops.visible=round>1;
    };
  }
  if(!rival){
    // Fine round frames from Ben's supplied portrait. Open lenses preserve the
    // eyes and avoid transparent sorting; one combined mesh holds both rims.
    const frameParts=[];
    function wire(points,radius=.0023,closed=false){
      const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),closed);
      return new THREE.TubeGeometry(curve,closed?32:12,radius,5,closed);
    }
    for(const side of [-1,1]){
      const rim=wire(Array.from({length:32},(_,i)=>{const a=i/32*Math.PI*2;return [Math.cos(a)*.054,Math.sin(a)*.043,0];}),.0023,true);
      rim.rotateY(side*.25);rim.translate(side*.065,.009,.130);frameParts.push(rim);
      frameParts.push(wire([[side*.116,.018,.117],[side*.143,.025,.085],[side*.145,.015,-.006],[side*.137,-.003,-.022]],.002));
    }
    frameParts.push(wire([[-.012,.017,.140],[0,.024,.149],[.012,.017,.140]],.002));
    const frames=mesh(merge(frameParts),new THREE.MeshStandardMaterial({color:'#c4a779',metalness:.62,roughness:.38}));frames.name='round wire glasses';
    const facialInk=cel('#392e29',{skin:true});
    mesh(plane([[-.035,-.089],[-.023,-.081],[-.010,-.083],[0,-.087],[.010,-.083],[.025,-.081],[.036,-.088],[.025,-.090],[.008,-.089],[0,-.091],[-.013,-.088],[-.027,-.091]]),facialInk,[0,0,.111]).name='soft moustache';
    mesh(plane([[-.028,-.132],[-.015,-.137],[.015,-.137],[.028,-.132],[.020,-.147],[0,-.154],[-.020,-.147]]),facialInk,[0,0,.099]).name='chin detail';
  }
  // A single tapered temple inlay, integrated into the face silhouette.
  if(!rival){const mark=mesh(plane([[.116,.042],[.123,.040],[.124,-.013],[.116,-.043],[.119,-.010]]),iris,[0,0,.067]);mark.name='jade temple inlay';}
  return head;
}

// Driven by the rig's existing action blends: no independent clock or idle blink.
export function poseDojoFace(head,{focus=0,hurt=0,laugh=0,gaze=0,impact=0}={}){
  const clamp=x=>Math.max(0,Math.min(1,x));
  focus=clamp(focus);hurt=clamp(hurt);laugh=clamp(laugh);impact=clamp(impact);
  for(const eye of head.userData.expression.gazes)eye.position.x=Math.max(-1,Math.min(1,gaze))*.004;
  for(const eye of head.userData.expression.eyes)eye.scale.y=(head.userData.expression.aperture??.72)*Math.max(.12,1-.18*focus-.55*hurt-.22*laugh-.12*impact);
  for(const {brow,side} of head.userData.expression.brows){
    brow.rotation.z=side*(-.13*focus+.10*hurt+.09*laugh);
    brow.position.y=-.003*focus+.003*hurt+.006*laugh;
  }
}

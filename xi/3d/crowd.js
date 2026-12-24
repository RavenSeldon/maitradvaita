import {cuts} from './city-wardrobe.js';
// A shared pedestrian rig for both scales of ÌLÚ. Each section describes
// [height, width radius, depth radius, forward offset, pigment]. One material,
// six instanced draws regardless of crowd size. All distances are in metres.
export function createCrowd(T, scene, capacity) {
  const material=new T.MeshLambertMaterial({vertexColors:true});
  material.userData.ink=true;
  const parts=[];
  function batch(name,profiles,count,sides=8) {
    const pos=[],indices=[],colors=[];
    for(const rows of profiles){
      const start=pos.length/3;
      for(const [j,[y,w,d,z=0,hex='#ffffff']] of rows.entries()){
        const color=new T.Color(hex);
        for(let i=0;i<sides;i++){
          const a=i*2*Math.PI/sides;
          pos.push(w*Math.sin(a),y,z+d*Math.cos(a));
          colors.push(color.r,color.g,color.b);
          if(!j)continue;
          const b=start+(j-1)*sides+i,c=start+(j-1)*sides+(i+1)%sides;
          indices.push(b,c,c+sides,b,c+sides,b+sides);
        }
      }
      const top=start+(rows.length-1)*sides;
      for(let i=1;i<sides-1;i++)indices.push(start,start+i+1,start+i,top,top+i,top+i+1);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(indices);g.computeVertexNormals();
    const m=new T.InstancedMesh(g,material,capacity*count);
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;
    m.name=name;scene.add(m);parts.push({m,count});return m;
  }
  const ink='#151423', slate='#414055', hem='#c5aca1';
  const jackets=batch('high-collared jackets',[[[-.082,.204,.146,0,ink],[-.058,.203,.143],
    [.075,.18,.124],[.16,.164,.117],[.35,.21,.146,.011],[.443,.238,.114],
    [.498,.125,.101,-.012,slate],[.56,.107,.092,-.012,ink],[.568,.108,.092,-.012,hem]]],1,10);
  const heads=batch('faces and visors',[
    [[.49,.063,.065],[.59,.065,.063],[.61,.067,.086,.036],[.663,.107,.109,.01],
      [.704,.114,.122,.004],[.714,.118,.126,.004,ink],[.752,.12,.126,.004,ink],
      [.76,.119,.123,.004],[.808,.106,.104]],
    [[.648,.018,.022,.121],[.66,.022,.024,.12],[.71,.012,.011,.117]]
  ],1,10);
  const hair=batch('swept crowns',[[[0,.126,.134,-.01],[.034,.135,.14,-.016],
    [.084,.113,.115,-.022],[.123,.056,.072,-.035],[.129,.028,.027,-.035]]],1,10);
  // Segments run down from the pivot. Rounded ends overlap at the hinge.
  const limbs=[[[-1.05,.046,.047],[-.92,.063,.061],[-.33,.083,.079],[-.07,.086,.083],[.09,.056,.053]]];
  const legs=batch('trousers',limbs,4);
  const arms=batch('sleeves and cuffs',[[[-1.08,.034,.036,0,ink],[-.965,.047,.05,0,ink],
    [-.89,.054,.054,0,hem],[-.85,.055,.055],[-.28,.069,.07],[.01,.064,.065],[.13,.036,.037]]],4);
  const shoes=batch('walking shoes',[[[-.085,.072,.138,.05,hem],[-.058,.074,.141,.053,hem],
    [-.035,.072,.131,.045,slate],[.006,.063,.092,.014,ink],[.069,.056,.06,0,ink]]],2);
  const color=new T.Color(),outfits=new Int8Array(capacity).fill(-1);
  function dress(i,id){
    const index=id%cuts.length;
    if(outfits[i]===index)return;
    outfits[i]=index;
    const dye=cuts[index];
    jackets.setColorAt(i,color.set(dye.cloth));
    for(let k=0;k<4;k++)arms.setColorAt(4*i+k,color);
    heads.setColorAt(i,color.set(dye.skin));
    hair.setColorAt(i,color.set(dye.hair));
    for(let k=0;k<4;k++)legs.setColorAt(4*i+k,color.set(dye.trouser));
    for(const m of [jackets,heads,hair,arms,legs])m.instanceColor.needsUpdate=true;
  }
  for(let i=0;i<capacity;i++)dress(i,i);
  const origin=new T.Matrix4(),joint=new T.Matrix4(),result=new T.Matrix4();
  function set(m,index,x,y,z,w,h,d,angle=0){
    joint.makeRotationX(angle);
    const e=joint.elements;
    e[0]*=w;e[5]*=h;e[6]*=h;e[9]*=d;e[10]*=d;
    joint.setPosition(x,y,z);m.setMatrixAt(index,result.multiplyMatrices(origin,joint));
  }
  function walk(i,x,z,yaw,phase,hop=0,still=false,id=i){
    dress(i,id);
    origin.makeRotationY(yaw);origin.setPosition(x,hop,z);
    const {width,height}=cuts[id%cuts.length];
    const swing=still?0:Math.sin(phase),hip=.881-.03*swing*swing;
    set(jackets,i,0,hip,0,width,height,1);
    set(heads,i,0,hip,0,1,height,1);
    set(hair,i,0,hip+.768*height,0,1,id%3===0?1.45:1,1);
    for(let k=0;k<2;k++){
      const side=k?1:-1,b=4*i+2*k,stride=swing*side,footZ=.242*stride;
      const footY=.085+(still?0:.093*Math.max(0,Math.cos(phase)*side));
      // Two equal-length bones reach the planted heel, folding forward on lift.
      const pitch=Math.atan2(footZ,hip-footY);
      const bend=Math.acos(Math.min(1,Math.hypot(footZ,hip-footY)/.806));
      const thigh=-pitch-bend,shin=-pitch+bend,legX=side*.099*width;
      set(legs,b,legX,hip,0,1.12,.403,1.14,thigh);
      set(legs,b+1,legX,hip-.403*Math.cos(thigh),-.403*Math.sin(thigh),.86,.403,.87,shin);
      set(shoes,2*i+k,legX,footY,footZ,1,1,1);
      const sleeve=.31*stride+.08,shoulder=hip+.41*height,armX=.236*width*side;
      set(arms,b,armX,shoulder,0,1.07,.29,1.1,sleeve);
      set(arms,b+1,armX,shoulder-.29*Math.cos(sleeve),-.29*Math.sin(sleeve),.86,.31,.88,sleeve-.33);
    }
  }
  function commit(visible=capacity){
    for(const {m,count} of parts){m.count=visible*count;m.instanceMatrix.needsUpdate=true;}
  }
  return {walk,commit,drawCalls:parts.length};
}

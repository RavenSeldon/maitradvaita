// One reusable set of panels, fittings and running lights per vehicle type.
// The +X axis is the direction of travel in the street simulation.
export function coachwork(T,type,length,width){
  const bus=type==='danfo',bike=type==='okada';
  const paint=[],trim=[],light=[],rubber='#0c0a14',steel='#9da2ae',glass='#1d3347';
  function part(layer,g,c,x=0,y=0,z=0){
    g.translate(x,y,z);
    layer.push({g,c:new T.Color(c)});
  }
  function box(layer,c,x,y,z,w,h,d){
    part(layer,new T.BoxGeometry(w,h,d),c,x,y,z);
  }
  function join(layer){
    const p=[],colors=[],normals=[],ix=[];
    for(const {g,c} of layer){
      const offset=p.length/3;
      p.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);
      for(let i=0;i<g.attributes.position.count;i++)colors.push(c.r,c.g,c.b);
      for(const j of g.index.array)ix.push(offset+j);
      g.dispose();
    }
    const g=new T.BufferGeometry();
    for(const [key,values] of [['position',p],['normal',normals],['color',colors]])
      g.setAttribute(key,new T.Float32BufferAttribute(values,3));
    g.setIndex(ix);return g;
  }
  // Horizontal sections taper independently at the hood, belt and canopy.
  function panel(layer,c,rows){
    const p=[],ix=[];
    for(const [i,[y,rear,nose,w]] of rows.entries()){
      const a=rear*length,b=nose*length,r=w*width,d=Math.min(.12,r*.4);
      for(const [j,[x,z]] of [[b-d,r],[b,r-d],[b,-r+d],[b-d,-r],[a+d,-r],[a,-r+d],[a,r-d],[a+d,r]].entries()){
        p.push(x,y,z);
        if(i){
          const l=(i-1)*8+j,k=(i-1)*8+(j+1)%8;
          ix.push(l,k,k+8,l,k+8,l+8);
        }
      }
    }
    const top=(rows.length-1)*8;
    for(let i=1;i<7;i++)ix.push(0,i+1,i,top,top+i,top+i+1);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setIndex(ix);g.computeVertexNormals();part(layer,g,c);
  }
  const white='#ffffff',red='#ff2147',ice='#baffff';
  if(bike){
    panel(paint,white,[[.18,-.33,.33,.24],[.37,-.43,.37,.43],[.53,-.27,.35,.3],[.64,.1,.3,.15]]);
    panel(trim,rubber,[[.44,-.39,.13,.25],[.56,-.37,.08,.24],[.58,-.35,.07,.2]]);
    part(trim,new T.CylinderGeometry(.018,.018,.37,8).rotateZ(.45),steel,.365,.67,0);
    box(trim,rubber,.283,.835,0,.045,.04,.59);
    box(trim,steel,.034,.12,0,.087,.026,.744);
    for(const side of [-1,1])box(trim,steel,.283,.835,side*.293,.05,.046,.014);
    box(light,ice,.52,.49,0,.04,.054,.21);
    box(light,red,-.59,.39,0,.037,.044,.22);
  }else{
    panel(paint,white,[[.17,-.44,.43,.42],[.235,-.496,.5,.48],[.42,-.5,.49,.5],
      [.535,-.467,bus ? .47 : .38,.484],[bus ? .635 : .563,-.425,bus ? .46 : .22,.443]]);
    const top=bus?1.26:.908,rear=bus?-.42:-.207,front=bus ? .354 : .116;
    panel(trim,glass,[[.546,bus?-.44:-.397,bus ? .454 : .296,.43],[top-.045,rear,front,.38],[top,rear+.016,front-.02,.35]]);
    panel(paint,white,[[top-.04,rear,front,.39],[top+.01,rear+.012,front-.014,.369],[top+.036,rear+.065,front-.059,.294]]);
    for(const s of [-1,1]){
      box(trim,steel,0,.494,s*width*.497,length*.82,.014,.012);
      box(trim,rubber,0,.233,s*width*.49,length*.62,.046,.024);
      for(const x of bus?[-.26,-.08,.1,.27]:[-.04]){
        box(trim,rubber,x*length,(top+.54)/2,s*width*.4,.036,top-.55,.068);
      }
      if(bus)box(trim,rubber,0,.402,s*width*.499,length*.916,.062,.014);
      box(trim,steel,length*.135,.648,s*width*.47,.105,.041,.12);
      box(trim,rubber,-length*.11,.444,s*width*.503,.112,.018,.018);
      box(light,ice,length*.494,.403,s*width*.276,.027,.034,width*.27);
      box(light,red,-length*.501,.405,s*width*.263,.019,.042,width*.297);
    }
    box(trim,rubber,length*.498,.279,0,.03,.075,width*.61);
    box(trim,steel,-length*.5,.288,0,.016,.077,width*.249);
    box(light,red,-length*.501,.415,0,.017,.013,width*.255);
  }
  // Concentric hubs have no spoke angle to alias under street lights.
  const r=bike ? .218 : bus ? .246 : .215;
  for(const axle of [-1,1])for(const side of bike?[0]:[-1,1]){
    const x=length*axle*(bike ? .35 : .313),z=width*side*.471;
    part(trim,new T.CylinderGeometry(r,r,.148,24).rotateX(Math.PI/2),rubber,x,r,z);
    for(const sign of bike?[-1,1]:[side]){
      const face=z+sign*.078;
      part(trim,new T.TorusGeometry(r*.692,.015,5,24),steel,x,r,face);
      part(trim,new T.CylinderGeometry(.088,.088,.024,16).rotateX(Math.PI/2),'#485366',x,r,face);
      part(light,new T.TorusGeometry(.056,.007,4,16),bike?ice:'#f29b61',x,r,face+sign*.014);
    }
  }
  return {paint:join(paint),trim:join(trim),light:join(light)};
}

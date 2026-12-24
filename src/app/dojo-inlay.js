// The wheel and the folded diamonds are shared with Raven's embroidery.
// Bake the markings and broken reflections once. The actual attack indicators
// are drawn separately, above this floor, with their original timing.
export function paintMat(ctx) {
  const size=1024;
  ctx.canvas.width=ctx.canvas.height=size;
  let seed=71;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const shade=ctx.createLinearGradient(0,0,0,size);
  shade.addColorStop(0,'#414355');shade.addColorStop(.55,'#2c3040');shade.addColorStop(1,'#151828');
  ctx.fillStyle=shade;ctx.fillRect(0,0,size,size);
  for(const [x,w,color] of [[128,24,'#d14758'],[203,15,'#eca459'],[300,46,'#695ea2'],
    [412,22,'#e7b276'],[536,35,'#8358b6'],[654,26,'#518aad'],[776,24,'#ffc578'],[865,32,'#3eafbd']]){
    const glow=ctx.createLinearGradient(x-w*2,0,x+w*2,0);
    for(const [at,alpha] of [[0,'00'],[.35,'44'],[.5,'b0'],[.65,'44'],[1,'00']])glow.addColorStop(at,color+alpha);
    ctx.fillStyle=glow;
    for(let y=0;y<size;y+=2){
      ctx.globalAlpha=(.25+.75*noise())*(.16+.8*(1-y/size)**3);
      ctx.save();ctx.translate((noise()-.5)*w*.7,0);ctx.fillRect(x-w*2,y,w*4,2);ctx.restore();
    }
  }
  ctx.globalAlpha=1;
  for(let y=0;y<size;y+=4){ctx.fillStyle=y%64?'#1118271e':'#05091588';ctx.fillRect(0,y,size,1);}
  for(let x=0;x<size;x+=128){ctx.fillStyle='#0a101970';ctx.fillRect(x,0,1,size);}
  ctx.translate(512,512);
  function ring(r,width,tint){
    ctx.lineWidth=width;ctx.strokeStyle=tint;ctx.beginPath();ctx.arc(0,0,r,0,2*Math.PI);ctx.stroke();
  }
  ring(137,2,'#ce915e');ring(151,1,'#eac27b');ring(391,2,'#7b8497');
  ring(403,1,'#d39d62');ring(466,3,'#d39d62');
  for(let i=0;i<64;i++){
    ctx.rotate(Math.PI/32);
    ctx.fillStyle=i%8?'#b19d8470':'#ecc48d';ctx.fillRect(-1,365,2,i%8?13:26);
    ctx.strokeStyle=i%4?'#ad8a62':'#ffcd85';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(-21,433);ctx.lineTo(0,405);ctx.lineTo(21,433);ctx.lineTo(0,464);ctx.closePath();ctx.stroke();
    if(i%4===0){ctx.fillStyle='#e8ac62';ctx.fillRect(-5,429,10,10);}
    ctx.fillStyle='#dbab6c';ctx.fillRect(-1,139,2,i%4?5:11);
  }
}

// A folded bronze and obsidian relief. Mirrored facets share a single draw.
export function sentinel(T){
  const p=[],colors=[];
  for(const side of [-1,1]){
    const facet=(hex,a,b,c)=>{
      const pigment=new T.Color(hex);
      for(const [x,y,z] of side===1?[a,b,c]:[a,c,b]){
        p.push(side*x,y,z);colors.push(pigment.r,pigment.g,pigment.b);
      }
    };
    const crown=[0,.62,.1],ear=[.74,.79,0],temple=[.66,.27,.03],brow=[.34,.41,.17],
      cheek=[.58,-.08,.14],socket=[.17,.05,.30],bridge=[0,.17,.31],nose=[0,-.19,.43],
      lip=[.17,-.32,.35],jaw=[.39,-.41,.12],chin=[0,-.68,.12],muzzle=[0,-.45,.29];
    facet('#393350',crown,brow,bridge);facet('#19172a',crown,ear,brow);
    facet('#987047',ear,temple,brow);facet('#29253b',bridge,brow,socket);
    facet('#070915',socket,brow,temple);facet('#171729',socket,temple,cheek);
    facet('#594561',socket,cheek,jaw);facet('#261d35',jaw,lip,socket);
    facet('#8e604c',bridge,socket,nose);facet('#181527',nose,socket,lip);
    facet('#151320',lip,jaw,chin);facet('#604258',lip,muzzle,chin);
    facet('#30263a',nose,lip,muzzle);
    facet('#ffc970',[0,.62,.11],[.038,.38,.244],[0,.245,.31]);
    facet('#ffdf85',[.17,.093,.32],[.52,.288,.15],[.344,.122,.25]);
    facet('#d29859',[.58,-.08,.155],[.29,-.31,.264],[.39,-.41,.14]);
    facet('#ce9561',[0,-.17,.44],[.132,-.216,.406],[0,-.293,.413]);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();return g;
}

// Local garment coordinates keep the embroidery attached as the cloth moves.
// Both sides of a panel use the same hem and the same folded length.
export function embroidered(material, scarf=false){
  const shade=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'-brocade-'+scarf;
  material.onBeforeCompile=shader=>{
    shade(shader);
    shader.vertexShader='varying vec2 panelUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n panelUV=uv;');
    shader.fragmentShader='varying vec2 panelUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 p=panelUV;
      float border=min(p.x,1.-p.x);
      float hem=1.-p.y;
      float fade=smoothstep(0.,.18,p.y);
      vec2 cell=vec2((p.x-.5)*4.,p.y*11.);
      float aa=clamp(length(fwidth(cell))*.5,.012,.45);
      float diamond=abs(fract(cell.x+.5)-.5)+abs(fract(cell.y+.5)-.5);
      float weave=(1.-smoothstep(.018,.05+aa,abs(diamond-.45)))*(1.-smoothstep(.18,.45,aa));
      float fold=sin(9.42*p.x+2.*p.y);
      diffuseColor.rgb*=.78+.22*fold+.19*weave;
      float lineDist=min(abs(border-.074),abs(hem*3.-.11));
      float stitch=1.-smoothstep(.011,.027+aa*.16,lineDist);
      vec2 seal=vec2(p.x-.5,(p.y-.785)*3.);
      float lozenge=abs(seal.x)+abs(seal.y);
      float crest=min(abs(lozenge-.30),abs(lozenge-.18));
      float star=1.-smoothstep(.008,.022+aa*.15,crest);
      float brass=max(star,stitch)*fade*(1.-smoothstep(.22,.45,aa));
      vec3 inlay=${scarf?'vec3(.99,.48,.17)':'vec3(.83,.53,.24)'};
      diffuseColor.rgb=mix(diffuseColor.rgb,inlay,brass*.84);
      diffuseColor.rgb+=vec3(.015,.021,.034)*weave*fade;`);
  };
  return material;
}

export function silverCrop(material){
  const shade=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'-silver';
  material.onBeforeCompile=shader=>{
    shade(shader);
    shader.vertexShader='varying vec3 hair;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n hair=position;');
    shader.fragmentShader='varying vec3 hair;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 grain=vec2(hair.x+.66*hair.z,hair.y-.52*hair.z)*136.;
      float aa=length(fwidth(grain));
      grain.x+=.5*mod(floor(grain.y),2.);
      float fleck=fract(sin(dot(floor(grain),vec2(21.86,77.52)))*2823.54);
      float curl=1.-smoothstep(.06,.23,abs(length(fract(grain)-.5+.23*(fleck-.5))-.21));
      float fiber=(fleck+curl-.85)*(1.-smoothstep(.28,.84,aa));
      diffuseColor.rgb*=mix(vec3(.29,.31,.45),vec3(1.),smoothstep(-.04,.18,hair.y))+.13*fiber;`);
  };
  return material;
}

// Curved, asymmetric strips. Each row is [height, left edge, right edge].
export function facing(T,rows,depth){
  const p=[],ix=[],n=8;
  for(const [j,[y,left,right]] of rows.entries())for(let i=0;i<=n;i++){
    const x=left+(right-left)*i/n;
    p.push(x,y,depth(x,y));
    if(!i||!j)continue;
    const k=p.length/3-1;ix.push(k-n-2,k-1,k,k-n-2,k,k-n-1);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setIndex(ix);g.computeVertexNormals();return g;
}

// Heel, ankle, instep and toe share one upper. Sole follows the same last.
export function runningBoot(T,sole=false) {
  const rows=sole ? [[-.165,.08,.153,.061],[-.158,.094,.177,.065],[-.133,.095,.178,.065],[-.127,.09,.17,.064]]
    : [[-.14,.088,.17,.066],[-.119,.094,.174,.066],[-.086,.092,.159,.058],
      [-.068,.088,.141,.043],[-.042,.079,.109,.019],[.002,.073,.083,-.003],[.046,.072,.074,-.006]];
  const p=[],ix=[],n=16;
  for(const [j,[y,w,d,z]] of rows.entries())for(let i=0;i<n;i++){
    const a=i/n*2*Math.PI,u=Math.cos(a),v=Math.sin(a);
    const round=t=>Math.sign(t)*Math.pow(Math.abs(t),.78);
    p.push(w*round(v)*(1+.09*u),y+.016*Math.max(0,u)**5,z+d*round(u));
    if(j){const b=(j-1)*n+i,c=(j-1)*n+(i+1)%n;ix.push(b,c,c+n,b,c+n,b+n);}
  }
  const top=(rows.length-1)*n;
  for(let i=1;i<n-1;i++)ix.push(0,i+1,i,top,top+i,top+i+1);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setIndex(ix);g.computeVertexNormals();return g;
}

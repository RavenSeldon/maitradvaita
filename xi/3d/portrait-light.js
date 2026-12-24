// Values are in unscaled head space. The surface moves with the skeleton,
// including the fine pigment around the eyes and the two planes of the lip.
export const eyePaint=`
vec3 paintEye(vec2 eye,float side,float aperture,float gaze,float slope,float hue){
  float x=eye.x,y=eye.y-slope*x;
  float bow=max(0.,1.-x*x);
  float top=bow*(.875*aperture-.32+.085*x);
  float bottom=-.32*bow;
  float aa=clamp(fwidth(y)*.5,.01,.25);
  if(y>top+.18*bow||y<bottom-.073*bow)discard;
  vec2 q=vec2((x+.096)*side-gaze,y*.54-.09);
  float r=length(q);
  float edge=clamp(fwidth(r)*.5,.003,.11);
  vec3 ink=vec3(.008,.003,.009);
  vec3 gold=mix(vec3(.86,.39,.082),vec3(.26,.128,.071),hue);
  float grain=sin(atan(q.y,q.x+.00001)*31.+r*19.);
  vec3 iris=mix(gold,vec3(.095,.022,.012),smoothstep(-.21,.15,q.y));
  if(hue<0.)iris=mix(vec3(.65,.31,1.),vec3(.14,.029,.29),smoothstep(-.23,.16,q.y));
  iris*=1.+.105*grain*(1.-smoothstep(.019,.051,edge));
  iris=mix(ink,iris,smoothstep(.119-edge,.119+edge,r)*(1.-smoothstep(.236-edge,.266+edge,r)));
  vec3 sclera=mix(vec3(.86,.743,.63),vec3(.39,.19,.17),smoothstep(.46,1.,abs(x)));
  vec3 col=mix(iris,sclera,smoothstep(.297-edge,.297+edge,r));
  col*=1.-.54*smoothstep(top-.41,top,y);
  float glint=length(q-vec2(-.093,.089));
  col=mix(col,vec3(1.),1.-smoothstep(.048-edge,.061+edge,glint));
  col+=vec3(.68,.48,.29)*(1.-smoothstep(.016-edge,.026+edge,length(q-vec2(.107,-.136))));
  return mix(ink,col,smoothstep(0.,aa,min(top-y,y-bottom)));
}`;

const pigment=`
float spot(vec2 xy,vec2 center,vec2 size){
  vec2 q=(xy-center)/size;
  return exp(-dot(q,q));
}
vec3 pigment(vec3 base,vec3 point,float style){
  vec2 p=vec2(abs(point.x),point.y);
  float fade=smoothstep(.042,.114,point.z);
  float socket=spot(p,vec2(.068,.021),vec2(.052,.026));
  float shade=spot(p,vec2(.085,-.081),vec2(.037,.044));
  float cheek=spot(p,vec2(.092,-.036),vec2(.039,.024));
  float ridge=spot(p,vec2(.003,-.023),vec2(.012,.051));
  float light=spot(p,vec2(.078,-.026),vec2(.037,.009));
  vec3 skin=base*(1.-.39*socket-.17*shade+.17*ridge+.15*light);
  skin*=1.+vec3(.22,-.042,.015)*cheek;
  skin*=1.-.28*spot(p,vec2(0.,-.131),vec2(.036,.008));
  skin*=1.-.32*spot(p,vec2(.023,-.066),vec2(.013,.005));
  skin+=vec3(.071,.037,.02)*spot(p,vec2(.005,-.048),vec2(.011,.006));
  // A shallow cupid's bow and a rolled lower lip. Keep a slight asymmetry.
  float u=p.x/(.048+.005*style),edge=max(0.,1.-u*u);
  float seam=-.105+(.004+.004*style)*u*u+.037*point.x+.0015*exp(-pow(abs(u-.39)*5.,2.));
  float z=p.y-seam;
  float bow=.0097+.003*exp(-pow(abs(u-.32)*5.,2.));
  float aa=clamp(fwidth(z)*.58,.00032,.003);
  float lip=min(bow*edge-z,z+.014*edge);
  vec3 vermilion=base*mix(vec3(.63,.34,.51),vec3(1.21,.63,.85),smoothstep(-.002,.002,-z));
  vermilion+=vec3(.09,.021,.033)*style;
  vermilion+=vec3(.159,.08,.074)*spot(vec2(p.x,z),vec2(.009,-.006),vec2(.018,.0018));
  vermilion=mix(vermilion,vec3(.034,.006,.015),1.-smoothstep(.001*edge,.002*edge+aa,abs(z)));
  skin=mix(skin,vermilion,smoothstep(-aa,aa,lip)*(1.-smoothstep(.94,1.04,u)));
  // Tiny warm flecks along the cheekbones vanish below portrait resolution.
  vec2 uv=point.xy*116.;
  vec2 id=floor(uv);
  float jitter=fract(sin(dot(id,vec2(68.31,15.92)))*158.71);
  float detail=1.-smoothstep(.12,.48,length(fwidth(uv)));
  float mark=length(fract(uv)-vec2(.14+.7*fract(jitter*8.1),.15+.68*fract(jitter*3.81)));
  skin*=1.-.41*cheek*detail*smoothstep(.72,.83,jitter)*(1.-smoothstep(.07,.21,mark));
  return mix(base,skin,fade);
}`;

// Pack local coordinates only for the head. Resident eyes share the same
// draw as the body, tagged with signed 2 in the depth channel for left/right.
export function portraitLight(mat,cast=false){
  const shade=mat.onBeforeCompile,key=mat.customProgramCacheKey();
  mat.customProgramCacheKey=()=>key+'-portrait-'+cast;
  mat.onBeforeCompile=shader=>{
    shade(shader);
    shader.vertexShader='varying vec4 portrait;\n'+(cast?'attribute vec4 features;\n':'')+
      shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nportrait='+(cast?'features;':'vec4(position,0.);'));
    shader.fragmentShader='varying vec4 portrait;\n'+pigment+(cast?eyePaint:'')+'\n'+
      shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        if(portrait.z>.04&&portrait.z<.3)diffuseColor.rgb=pigment(diffuseColor.rgb,portrait.xyz,portrait.w);`)
      .replace('return vec3(level);',`
        float skin=step(.04,portrait.z)*(1.-step(.3,portrait.z));
        return vec3(mix(level,.19+.86*smoothstep(.07,.98,light),.77*skin));`)
      .replace('float band=smoothstep','float band=(portrait.z>.04&&portrait.z<.3?.17:1.)*smoothstep')
      .replace('#include <opaque_fragment>',(cast?`
        if(abs(portrait.z)>1.){
          vec3 iris=paintEye(portrait.xy,sign(portrait.z),1.,0.,portrait.w,.69);
          outgoingLight=iris*clamp(.48+.43*length(outgoingLight),.5,1.);
        }`:'')+'\n#include <opaque_fragment>');
  };
  return mat;
}

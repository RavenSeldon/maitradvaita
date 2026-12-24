import * as THREE from '../../xi/vendor/three.min.js';

// Shared, single-pass shading for the original dojo rigs. No bloom, extra
// outline meshes, texture fetches or animation clocks are needed for the edge.
export function createDojoPalette() {
  function ramp(values) {
    const map=new THREE.DataTexture(new Uint8Array(values),values.length,1,THREE.RedFormat);
    map.minFilter=map.magFilter=THREE.NearestFilter;map.generateMipmaps=false;map.needsUpdate=true;return map;
  }
  const clothRamp=ramp([72,128,208,255]),skinRamp=ramp([90,174,255]);
  function cel(color,{skin=false,edge=false,edgeStrength=1,fabric=false,hair=null,side=THREE.FrontSide}={}) {
    const material=new THREE.MeshToonMaterial({color,gradientMap:skin?skinRamp:clothRamp,side});
    material.customProgramCacheKey=()=> `dojo-stable-cel-v9-${skin?'skin':'cloth'}-${edge?'edge':'plain'}-${fabric?'weave':'smooth'}-${hair||'none'}`;
    material.onBeforeCompile=shader=>{
      // Keep the authored cel bands, but integrate the boundary over a screen
      // pixel so folds and cheeks do not sparkle as the fighter turns.
      const values=skin?[90,174,255]:[72,128,208,255];
      const bands=values.slice(1).map((value,i)=>`level += ${(value-values[i])/255} * smoothstep(${(i+1)/values.length}-aa, ${(i+1)/values.length}+aa, light);`).join('\n');
      shader.fragmentShader=shader.fragmentShader.replace('#include <gradientmap_pars_fragment>',`
        vec3 getGradientIrradiance(vec3 normal, vec3 lightDirection) {
          float light=dot(normal,lightDirection)*0.5+0.5;
          float aa=max(fwidth(light)*0.75,${skin?0.035:0.012});
          float level=${values[0]/255};
          ${bands}
          return vec3(level);
        }`);
      if(skin){
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
          float keySide=dot(normal,normalize(mat3(viewMatrix)*vec3(-3.,6.,7.)));
          float cheekRim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
          outgoingLight*=mix(vec3(.74,.62,.74),vec3(1.03,1.,.96),smoothstep(-.22,.53,keySide));
          outgoingLight+=cheekRim*mix(vec3(.034,.097,.15),vec3(.16,.088,.046),smoothstep(-.1,.24,keySide));
          #include <opaque_fragment>`);
      }
      if(fabric){
        // Bind-pose coordinates keep the weave attached to moving/skinned fabric.
        // Fade before threads become subpixel, avoiding moire in the full bout.
        shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
          varying vec3 dojoFabricPoint;`);
        shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
          dojoFabricPoint=position;`);
        shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
          varying vec3 dojoFabricPoint;`);
        shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
          vec2 threads=dojoFabricPoint.xy*280.0;
          vec2 resolved=1.0-smoothstep(vec2(0.22),vec2(0.65),fwidth(threads));
          vec2 weave=sin(threads*6.2831853)*resolved;
          vec2 warp=(dojoFabricPoint.xy+dojoFabricPoint.z*vec2(.42,.31))*vec2(11.,7.);
          float aa=length(fwidth(warp));
          vec2 cell=abs(fract(warp)-.5);
          float embroidery=1.-smoothstep(.012,.044+aa*.3,abs(cell.x+cell.y-.43));
          float thread=embroidery*(1.-smoothstep(.08,.34,aa));
          diffuseColor.rgb*=1.0+0.035*(weave.x+weave.y);
          diffuseColor.rgb+=vec3(.014,.012,.017)*thread;`);
      }
      if(hair){
        // Object-space strands stay attached to the crown. Fine detail fades out
        // before becoming subpixel; this adds no texture or geometry pass.
        shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
          varying vec3 dojoHairPoint;`);
        shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
          dojoHairPoint=position;`);
        shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
          varying vec3 dojoHairPoint;`);
        const pattern=hair==='crop'?`
          vec2 uv=vec2(atan(dojoHairPoint.z+0.012,dojoHairPoint.x)*0.14,dojoHairPoint.y)*74.0;
          float aa=max(length(fwidth(uv)),0.02);
          uv.x+=mod(floor(uv.y),2.0)*0.5;
          float seed=fract(sin(dot(floor(uv),vec2(127.1,311.7)))*43758.5453);
          vec2 curl=fract(uv)-0.5+vec2(sin(seed*6.283),cos(seed*6.283))*0.16;
          float arc=1.0-smoothstep(0.025+aa,0.075+aa,abs(length(curl)-(0.20+seed*0.10)));
          arc*=smoothstep(-0.16,0.06,dot(curl,vec2(cos(seed*6.283),sin(seed*6.283))));
          float strand=arc*(1.0-smoothstep(0.28,0.70,aa));
        `:`
          float sweep=(dojoHairPoint.x+0.22*dojoHairPoint.y*dojoHairPoint.y)*220.0;
          float aa=max(fwidth(sweep),0.02);
          float strand=(0.5+0.5*sin(sweep*6.2831853))*(1.0-smoothstep(0.3,0.8,aa));
        `;
        shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
          ${pattern}
          diffuseColor.rgb*=1.0+strand*0.16;`);
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
          float hairFacing=max(dot(normal,normalize(vViewPosition)),0.0);
          float sheen=pow(hairFacing,5.0)*max(dot(normal,normalize(mat3(viewMatrix)*vec3(-4.0,8.0,6.0))),0.0);
          outgoingLight+=vec3(0.022,0.030,0.037)*sheen;
          #include <opaque_fragment>`);
      }
      if(!edge)return;
      shader.uniforms.dojoEdgeStrength={value:edgeStrength};
      shader.uniforms.dojoCyan={value:new THREE.Color('#79e8ff')};
      shader.uniforms.dojoMagenta={value:new THREE.Color('#f18ed0')};
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
        uniform float dojoEdgeStrength;
        uniform vec3 dojoCyan;
        uniform vec3 dojoMagenta;`);
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float grazing=1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0);
        // A derivative-width transition keeps a crisp cel edge from crawling
        // across the skinned sleeves at phone resolution.
        float edgeAA=max(fwidth(grazing),0.015);
        float edgeBand=smoothstep(0.72-edgeAA,0.72+edgeAA,grazing);
        vec3 cyanDirection=normalize(mat3(viewMatrix)*vec3(5.0,5.0,-6.0));
        vec3 magentaDirection=normalize(mat3(viewMatrix)*vec3(-6.0,4.0,-2.0));
        outgoingLight+=edgeBand*dojoEdgeStrength*(dojoCyan*max(dot(normal,cyanDirection),0.0)*0.42
          +dojoMagenta*max(dot(normal,magentaDirection),0.0)*0.30);
        #include <opaque_fragment>`);
    };
    return material;
  }
  return {cel};
}

// Quiet only the lower city behind the fighters; the upper skyline retains
// its colour. This uses the existing panorama draw rather than an overlay.
export function createDojoVistaMaterial() {
  const material=new THREE.MeshBasicMaterial({color:'#c7d4ef',toneMapped:false});
  material.customProgramCacheKey=()=> 'dojo-vista-depth-v3';
  material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
      varying float dojoVistaHeight;`);
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      dojoVistaHeight=position.y;`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      varying float dojoVistaHeight;`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float quietBand=1.0-smoothstep(-2.0,3.0,dojoVistaHeight);
      float cityValue=dot(outgoingLight,vec3(0.2126,0.7152,0.0722));
      // Enrich only the skyline above combat silhouettes. Preserve a dark
      // lower band for the fighters, and clamp the grade to displayable colour.
      vec3 nightGrade=clamp(mix(vec3(cityValue),outgoingLight,1.18),0.0,1.0);
      outgoingLight=mix(nightGrade,vec3(cityValue),quietBand*0.34)*(1.0-quietBand*0.44);
      #include <opaque_fragment>`);
  };
  return material;
}

// A fine deforming contour uses the same skeleton as its visible limb. It has
// no shadow draw and no screen-space pass; the normal is already skin transformed.
export function createDojoInk(){
  const material=new THREE.MeshBasicMaterial({color:'#070d18',side:THREE.BackSide});
  material.customProgramCacheKey=()=> 'dojo-skinned-ink-v1';
  material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <skinning_vertex>',`#include <skinning_vertex>
      transformed += normalize(objectNormal) * 0.0035;`);
  };
  return material;
}

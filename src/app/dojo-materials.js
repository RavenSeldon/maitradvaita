import * as THREE from '../../xi/vendor/three.min.js';

// Shared, single-pass shading for the original dojo rigs. No bloom, extra
// outline meshes, texture fetches or animation clocks are needed for the edge.
export function createDojoPalette() {
  function ramp(values) {
    const map=new THREE.DataTexture(new Uint8Array(values),values.length,1,THREE.RedFormat);
    map.minFilter=map.magFilter=THREE.NearestFilter;map.generateMipmaps=false;map.needsUpdate=true;return map;
  }
  const clothRamp=ramp([66,128,208,255]),skinRamp=ramp([90,174,255]);
  function cel(color,{skin=false,edge=false,edgeStrength=1,side=THREE.FrontSide}={}) {
    const material=new THREE.MeshToonMaterial({color,gradientMap:skin?skinRamp:clothRamp,side});
    if(!edge)return material;
    material.customProgramCacheKey=()=> 'dojo-cloth-edge-v2';
    material.onBeforeCompile=shader=>{
      shader.uniforms.dojoEdgeStrength={value:edgeStrength};
      shader.uniforms.dojoCyan={value:new THREE.Color('#65e6e8')};
      shader.uniforms.dojoMagenta={value:new THREE.Color('#e66caf')};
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
  material.customProgramCacheKey=()=> 'dojo-vista-depth-v1';
  material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
      varying float dojoVistaHeight;`);
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      dojoVistaHeight=position.y;`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      varying float dojoVistaHeight;`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float quietBand=1.0-smoothstep(-4.5,1.5,dojoVistaHeight);
      float cityValue=dot(outgoingLight,vec3(0.2126,0.7152,0.0722));
      outgoingLight=mix(outgoingLight,vec3(cityValue),quietBand*0.28)*(1.0-quietBand*0.32);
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

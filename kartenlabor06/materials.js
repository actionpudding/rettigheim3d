"use strict";

// Geometry stays in the two original meshes. The sidecar follows triangle order.
async function loadAppearance(B,scene,triangles,wake){
  const response=await fetch("../kartenlabor05/surfaces.bin");
  if(!response.ok)throw Error("Oberflächendaten fehlen");
  const buffer=await response.arrayBuffer();
  if(buffer.byteLength!==triangles*15)throw Error("Oberflächen passen nicht zum Modell");
  const coords=new Uint16Array(buffer,0,triangles*6);
  const tints=new Uint8Array(buffer,triangles*12);
  const atlas=await new Promise((resolve,reject)=>{
    const texture=new B.Texture("../kartenlabor05/atlas.jpg",scene,false,false,B.Texture.TRILINEAR_SAMPLINGMODE,
      ()=>resolve(texture),()=>reject(Error("Texturatlas nicht verfügbar")));
  });
  atlas.anisotropicFilteringLevel=4;
  atlas.wrapU=atlas.wrapV=B.Texture.CLAMP_ADDRESSMODE;
  const shader=new B.ShaderMaterial("Fassaden und Dächer",scene,{
    vertexSource:`
      precision highp float;
      attribute vec3 position, normal;
      attribute vec4 color;
      attribute vec2 uv;
      uniform mat4 worldViewProjection;
      uniform vec3 cameraPosition;
      uniform float nightMode;
      varying vec2 tex;
      varying vec3 tint;
      varying float range;
      void main(){
        gl_Position=worldViewProjection*vec4(position,1.);
        tex=uv;
        range=length(position-cameraPosition);
        float sky=.54+.14*normal.y;
        float sun=max(0.,dot(normal,normalize(vec3(.65,1.,-.45))));
        vec3 day=vec3(sky)+vec3(.59,.55,.49)*sun;
        vec3 moon=vec3(.53,.67,.91)*(sky*.52+.32*sun);
        vec3 muted=mix(color.rgb,vec3(dot(color.rgb,vec3(.28,.58,.14))),.2);
        tint=muted*mix(day,moon,nightMode);
      }`,
    fragmentSource:`
      precision highp float;
      varying vec2 tex;
      varying vec3 tint;
      varying float range;
      uniform sampler2D atlas;
      uniform float nightMode;
      void main(){
        vec3 base=vec3(.91);
        // Trilinear mipmaps for fine detail, then fade to solid per-building tint.
        vec3 surface=texture2D(atlas,tex).rgb;
        base=mix(surface,base,smoothstep(135.,390.,range));
        vec3 haze=mix(vec3(.153,.212,.184),vec3(.075,.114,.169),nightMode);
        // Only the blue glazing pigment is lit. Geometry remains untouched.
        float glass=smoothstep(.075,.13,surface.b-surface.r);
        float light=glass*nightMode*(1.-smoothstep(80.,225.,range));
        vec3 lit=tint*base+vec3(.58,.36,.15)*light;
        gl_FragColor=vec4(mix(lit,haze,smoothstep(500.,4300.,range)*.46),1.);
      }`
  },{attributes:["position","normal","uv","color"],
     uniforms:["worldViewProjection","cameraPosition","nightMode"],samplers:["atlas"]});
  shader.backFaceCulling=false;
  shader.setTexture("atlas",atlas);
  shader.setFloat("nightMode",0);
  shader.onCompiled=wake;
  return {
    shader,
    bind(data,first){
      const size=data.indices.length;
      const uv=data.uvs=new Float32Array(size*2);
      const rgba=data.colors=new Float32Array(size*4);
      for(let j=0;j<size;j++){
        const k=first+j;
        uv[j*2]=coords[k*2]/65535;
        uv[j*2+1]=coords[k*2+1]/65535;
        const t=k-k%3;
        for(let l=0;l<3;l++)rgba[j*4+l]=tints[t+l]/255;
        rgba[j*4+3]=1;
      }
    }
  };
}

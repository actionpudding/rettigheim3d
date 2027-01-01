function createLights(B,V,C,scene){
const hemi=new B.HemisphericLight("sky",V(0,1,0),scene);hemi.intensity=.7;hemi.groundColor=C("#48584b");
const sun=new B.DirectionalLight("sun",V(-.65,-1,.45),scene);sun.intensity=.78;

return (night,landscape,appearance)=>{
landscape?.mode(night);appearance?.shader.setFloat("nightMode",night?1:0);hemi.intensity=night?.28:.7;hemi.diffuse=C(night?"#758ba8":"#ffffff");sun.intensity=night?.24:0.78;scene.clearColor=night?new B.Color4(.035,.06,.10,1):new B.Color4(.11,.15,.13,1);scene.fogColor=C(night?"#131d2b":"#27362f");
};
}

// No shadow map or extra light pass. Both world shaders evaluate the same
// finite cone against their real, depth-tested surface positions.
function createStreetLights(B,scene,landscape,appearance){
  let sky,material,previous;
  const off=B.Vector3.Zero();
  function createSky(){
    sky=B.MeshBuilder.CreateSphere('Himmel',{diameter:2200,segments:12},scene);
    sky.infiniteDistance=true;
    sky.isPickable=false;
    material=new B.ShaderMaterial('Horizont',scene,{
      vertexSource:`
      precision highp float;
      attribute vec3 position;
      uniform mat4 worldViewProjection;
      varying vec3 dir;
      void main(){dir=position;gl_Position=worldViewProjection*vec4(position,1.);}`,
      fragmentSource:`
      precision highp float;
      uniform vec3 horizon,zenith;
      varying vec3 dir;
      void main(){
        vec3 ray=normalize(dir);
        float h=pow(max(0.,ray.y),.52);
        gl_FragColor=vec4(mix(horizon,zenith,h),1.);
      }`
    },{attributes:['position'],uniforms:['worldViewProjection','horizon','zenith']});
    material.backFaceCulling=false;
    material.disableDepthWrite=true;
    sky.material=material;
    sky.alphaIndex=-1;
  }
  return (street,light)=>{
    if(street.active&&!sky)createSky();
    if(sky)sky.setEnabled(street.active);
    if(street.active&&previous!==light){
      previous=light;
      const [a,b]=({night:['#293850','#060c20'],evening:['#ffc097','#645d85'],
        dawn:['#f6dcc0','#6592b8'],day:['#e4edf0','#5088bb']})[light];
      material.setColor3('horizon',B.Color3.FromHexString(a));
      material.setColor3('zenith',B.Color3.FromHexString(b));
    }
    const beam=street.torch?street.eye.getDirection(B.Axis.Z):off;
    landscape.surface.setVector3('beam',beam);
    appearance.shader.setVector3('beam',beam);
  };
}

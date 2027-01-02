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
  const off=B.Vector3.Zero();
  return (street)=>{
    const beam=street.torch?street.eye.getDirection(B.Axis.Z):off;
    landscape.surface.setVector3('beam',beam);
    appearance.shader.setVector3('beam',beam);
  };
}

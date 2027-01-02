'use strict';
// Local game clock, no date, location or live weather service required.
// One 12-triangle skybox. World-space directions keep the sky continuous
// across cube edges and independent of camera translation or field changes.
function createSky(B,scene,wake){
  const box=B.MeshBuilder.CreateBox('Himmelsgewölbe',{size:100},scene);
  box.infiniteDistance=true;
  box.isPickable=false;
  box.alwaysSelectAsActiveMesh=true;
  const shader=new B.ShaderMaterial('Tageshimmel',scene,{
    vertexSource:`
      precision highp float;
      attribute vec3 position;
      uniform mat4 worldViewProjection;
      varying vec3 direction;
      void main(){
        direction=position;
        gl_Position=worldViewProjection*vec4(position,1.);
        gl_Position.z=gl_Position.w;
      }`,
    fragmentSource:`
      precision highp float;
      varying vec3 direction;
      uniform sampler2D weather;
      uniform vec3 zenith,horizon,sun,moon;
      uniform float stars,drift,clay;
      void main(){
        vec3 r=normalize(direction);
        if(clay>.5){gl_FragColor=vec4(vec3(.97-.1*max(r.y,0.)),1.);return;}
        float h=clamp(r.y,0.,1.);
        vec3 c=mix(horizon,zenith,sqrt(h));
        if(r.y<0.){
          gl_FragColor=vec4(mix(c,mix(vec3(.14,.20,.18),vec3(.04,.065,.09),stars),
             smoothstep(0.,.26,-r.y)),1.);
          return;
        }
        float ds=length(r-sun), dm=length(r-moon);
        float dusk=1.-smoothstep(.0,.48,abs(sun.y));
        vec3 gold=mix(vec3(1.,.94,.72),vec3(1.,.46,.16),dusk);
        c+=gold*(.26*exp(-ds*4.)+.56*exp(-ds*18.))*(1.-stars);
        c=mix(c,vec3(1.,.98,.83),1.-smoothstep(.034,.040,ds));
        // Stereographic rather than longitude UVs avoid a seam at north.
        vec2 st=r.xz/(1.+h);
        if(stars>.001){
          vec2 uv=st*135.;
          vec2 cell=floor(uv);
          vec3 pick=texture2D(weather,(cell+.5)/128.).rgb;
          float d=distance(fract(uv),.18+.64*pick.gb);
          c+=vec3(.86,.95,1.)*stars*smoothstep(.04,.35,h)*step(.962,pick.r)*(1.-smoothstep(.01,.20,d));
          c+=vec3(.15,.23,.38)*exp(-dm*13.)*stars;
          c=mix(c,vec3(.93,.96,1.)*(.86+.14*texture2D(weather,st*2.).r),
            stars*(1.-smoothstep(.036,.041,dm)));
        }
        // Slowly moving layered cloud deck. Restrict lookups near the horizon.
        vec2 q=.18*r.xz/(h+.19)+vec2(drift,.37*drift);
        float f=.52*texture2D(weather,q*.32).r+.28*texture2D(weather,q*.72).g+
                .14*texture2D(weather,q*1.48).b+.06*texture2D(weather,q*3.1).r;
        float coverage=smoothstep(.49,.70,f)*smoothstep(.02,.22,h);
        vec3 cloud=mix(mix(vec3(.98,.98,.99),vec3(1.,.76,.61),dusk),vec3(.18,.22,.33),stars);
        c=mix(c,cloud*(1.12-.33*f),coverage*(.84-.35*stars));
        gl_FragColor=vec4(c,1.);
      }`
  },{attributes:['position'],uniforms:['worldViewProjection','zenith','horizon','sun','moon','stars','drift','clay'],samplers:['weather']});
  shader.backFaceCulling=false;
  shader.disableDepthWrite=true;
  shader.depthFunction=B.Constants.LEQUAL;
  const bytes=new Uint8Array(128*128*4);
  let seed=106;
  for(let i=0;i<bytes.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    bytes[i]=seed>>>24;
  }
  const noise=B.RawTexture.CreateRGBATexture(bytes,128,128,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
  noise.wrapU=noise.wrapV=B.Texture.WRAP_ADDRESSMODE;
  shader.setTexture('weather',noise);
  shader.onCompiled=wake;
  box.material=shader;
  const keys=[
    [360,'#f6b681','#647eaa',0],[465,'#ffebd4','#669bc6',0],
    [720,'#d7e9f2','#357bb6',0],[990,'#f1e7d5','#5988bb',0],
    [1125,'#ffba7b','#76699d',.02],[1200,'#d48472','#41446e',.16],
    [1275,'#514264','#1d2548',.72],[1320,'#2d405c','#0c1530',1],
    [1440,'#1c2941','#050b20',1]
  ].map(([m,a,b,n])=>[m,B.Color3.FromHexString(a),B.Color3.FromHexString(b),n]);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let from,to,time,start,last=0,drift=0,stars=0,sun,moon;
  function setTime(mins){
    const target=Math.max(360,Math.min(1440,mins));
    if(to===target)return;
    from=time??target;
    to=target;
    start=performance.now();
    wake();
  }
  function tick(){
    const now=performance.now();
    const t=reduced.matches?1:Math.min(1,(now-start)/1250);
    const minute=t===1?to:from+(to-from)*t*t*(3-2*t);
    if(time!==minute){
      time=minute;
      const i=Math.max(1,keys.findIndex(k=>k[0]>=minute));
      const [m,a,b,n]=keys[i-1],[end,u,v,p]=keys[i],f=(time-m)/(end-m);
      stars=n+(p-n)*f;
      const orbit=angle=>new B.Vector3(Math.cos(angle),.84*Math.sin(angle),-.54*Math.sin(angle)).normalize();
      sun=orbit(Math.PI*(time-345)/870);
      moon=orbit(Math.PI*(time-1180)/760);
      shader.setColor3('horizon',B.Color3.Lerp(a,u,f));
      shader.setColor3('zenith',B.Color3.Lerp(b,v,f));
      shader.setVector3('sun',sun);
      shader.setVector3('moon',moon);
      shader.setFloat('stars',stars);
    }
    last=now;
    drift=reduced.matches?0:now*.00000072;
    shader.setFloat('drift',drift);
  }
  function due(low){
    if(time!==to)return true;
    const c=scene.activeCamera;
    return !reduced.matches&&c.name==='Ego'&&c.rotation.x<c.fov/2&&performance.now()-last>(low?500:250);
  }
  return {tick,setTime,due,inspect:()=>({time,stars,drift,sun:sun?.asArray(),moon:moon?.asArray()})};
}

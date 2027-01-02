'use strict';
// Independently switchable decorative geometry. Never write into LoD2 meshes.
// 40 m spatial buckets allow moves without scanning the entire building stock.
async function createArchitecture(B,scene,wake,atlas){
  const res=await fetch('../spiel107a/assets/details.gz');
  if(!res.ok)throw Error('Gebäudedetails fehlen');
  let data=await res.arrayBuffer();
  if(new Uint8Array(data)[0]===31)
    data=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  if(data.byteLength%16)throw Error('Ungültige Gebäudedetails');
  const parts=new Int16Array(data),sizes=new Uint16Array(data);
  const buckets=new Map(),cell=x=>Math.floor(x/40);
  for(let i=0;i<parts.length;i+=8){
    const key=cell(parts[i]/32)*256+cell(parts[i+2]/32);
    if(!buckets.has(key))buckets.set(key,[]);
    buckets.get(key).push(i);
  }
  const mesh=B.MeshBuilder.CreateBox('Bauzier',{size:1},scene);
  mesh.alwaysSelectAsActiveMesh=true;
  mesh.doNotSyncBoundingInfo=true;
  mesh.isPickable=false;
  mesh.setEnabled(false);
  const shader=new B.ShaderMaterial('Bauteile',scene,{
    vertexSource:`
      precision highp float;
      attribute vec3 position,normal;
      attribute vec3 pigment;
      attribute vec4 crop;
      uniform mat4 viewProjection;
      uniform float dark,clay;
      varying vec3 paint;
      varying vec3 detail;
      #include<instancesDeclaration>
      void main(){
        #include<instancesVertex>
        vec3 n=normalize(mat3(finalWorld)*normal);
        float direct=max(0.,dot(n,normalize(vec3(.65,1.,-.45))));
        paint=clay>.5?vec3(.65+.26*direct+.08*n.y):pigment*(.64+.47*direct+.09*n.y)*mix(vec3(1.),vec3(.31,.41,.58),dark);
        detail=vec3(mix(crop.xy,crop.zw,vec2(.5+position.x,.5-position.y)),clay<.5&&abs(normal.z)>.9?crop.z:0.);
        gl_Position=viewProjection*finalWorld*vec4(position,1.);
      }`,
    fragmentSource:`
      precision highp float;
      varying vec3 paint;
      varying vec3 detail;
      uniform sampler2D atlas;
      uniform float dark;
      void main(){
        vec3 c=paint;
        if(detail.z>0.){
          vec3 pigment=texture2D(atlas,detail.xy).rgb;
          c*=pigment;
          c+=vec3(.58,.36,.15)*dark*smoothstep(.075,.13,pigment.b-pigment.r);
        }
        gl_FragColor=vec4(c,1.);
      }`
  },{attributes:['position','normal','pigment','crop'],samplers:['atlas'],uniforms:['world','viewProjection','dark','clay']});
  shader.setTexture('atlas',atlas);
  shader.onCompiled=wake;
  mesh.material=shader;
  const palette=['#776354','#555958','#deceb3','#aaa497','#995843'].map(c=>B.Color3.FromHexString(c));
  // Atlas rectangles include complete frames. Indices 0–4 are solid parts.
  const regions=[
    [25,427,55,481],[525,427,579,481],[204,422,246,504],[1038,65,1125,509],
    [1681,155,1903,510],[12,603,52,682],[541,595,600,867],[1132,530,1428,596],
    [1127,611,1434,685],[1248,738,1312,776],[87,427,117,481]
  ].map(rect=>rect.map((n,i)=>n/(i%2?1024:2048)));
  const white=B.Color3.White(),solid=[0,0,0,0];
  let capacity=2048,matrices,tints,crops;
  function allocate(){
    matrices=new Float32Array(16*capacity);
    tints=new Float32Array(3*capacity);
    crops=new Float32Array(4*capacity);
    mesh.thinInstanceSetBuffer('crop',crops,4,false);
    mesh.thinInstanceSetBuffer('matrix',matrices,16,false);
    mesh.thinInstanceSetBuffer('pigment',tints,3,false);
    mesh.thinInstanceCount=0;
  }
  allocate();
  let last,previousNight,count=0,near=0;
  const active=[];
  function update(camera,night,relief){
    const eye=camera.position;
    if(previousNight!==night){shader.setFloat('dark',night?1:0);previousNight=night}
    if(!relief){mesh.setEnabled(false);last=null;count=near=0;return}
    if(last&&B.Vector3.DistanceSquared(last,eye)<.25)return;
    last=eye.clone();
    count=near=0;
    for(let i=cell(eye.x-120);i<=cell(eye.x+120);i++){
      for(let j=cell(eye.z-120);j<=cell(eye.z+120);j++){
        const entries=buckets.get(i*256+j);
        if(!entries)continue;
        for(const k of entries){
          const small=parts[k+7]>>8;
          const d=(parts[k]/32-eye.x)**2+(parts[k+1]/100-eye.y)**2+(parts[k+2]/32-eye.z)**2;
          if(d>(small?1600:14400))continue;
          if(small)near++;
          active[count++]=k;
        }
      }
    }
    mesh.setEnabled(count>0);
    if(!count)return;
    if(count>capacity){capacity=2**Math.ceil(Math.log2(count));allocate()}
    for(let j=0;j<count;j++){
      const i=active[j],m=16*j;
      const yaw=parts[i+3]/10000,c=Math.cos(yaw),s=Math.sin(yaw);
      const w=sizes[i+4]/200,d=sizes[i+6]/200;
      matrices[m]=c*w;matrices[m+2]=s*w;
      matrices[m+5]=sizes[i+5]/200;
      matrices[m+8]=-s*d;matrices[m+10]=c*d;
      matrices[m+12]=parts[i]/32;matrices[m+13]=parts[i+1]/100;
      matrices[m+14]=parts[i+2]/32;matrices[m+15]=1;
      const color=parts[i+7]&255;
      (palette[color]||white).toArray(tints,3*j);
      crops.set(regions[color-5]||solid,4*j);
    }
    mesh.thinInstanceCount=count;
    mesh.thinInstanceBufferUpdated('matrix');
    mesh.thinInstanceBufferUpdated('pigment');
    mesh.thinInstanceBufferUpdated('crop');
  }
  return {update,inspect:()=>({count,near,total:parts.length/8,capacity})};
}

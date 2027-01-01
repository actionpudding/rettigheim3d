"use strict";

// No runtime spatial queries. Geometry and lighting are baked from the same
// projected map as the buildings. World +Z corresponds to increasing texture V.
async function loadLandscape(B,scene,wake){
  async function bytes(path){
    const r=await fetch(path);
    if(!r.ok)throw Error(path+" fehlt");
    const buffer=await r.arrayBuffer();
    if(path.endsWith(".gz") && new Uint8Array(buffer)[0]===31)
      return new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
    return buffer;
  }
  function texture(path){
    return new Promise((resolve,reject)=>{
      const t=new B.Texture(path,scene,false,false,B.Texture.TRILINEAR_SAMPLINGMODE,
        ()=>resolve(t),()=>reject(Error(path+" fehlt")));
      t.anisotropicFilteringLevel=2;
    });
  }
  const [roads,items,land,light,grain]=await Promise.all([
    bytes("roads.bin.gz"),bytes("instances.bin"),texture("land.jpg"),
    texture("lighting.png"),texture("grain.png")
  ]);
  let offset=0;
  const layers=[];
  for(const rise of [.04,.04,.16,.13]){
    const [n,m]=new Uint32Array(roads,offset,2);
    offset+=8;
    const points=new Float32Array(roads,offset,n*2);
    offset+=8*n;
    const indices=new Uint32Array(roads,offset,m);
    offset+=4*m;
    layers.push({rise,points,indices});
  }
  if(offset!==roads.byteLength || items.byteLength%28)throw Error("Ungültige Landschaftsdaten");
  const surface=new B.ShaderMaterial("Boden",scene,{
    vertexSource:`
      precision highp float;
      attribute vec3 position,normal;
      attribute vec2 uv;
      uniform mat4 worldViewProjection;
      uniform vec3 cameraPosition;
      varying vec2 xz;
      varying float kind, sun, dist;
      void main(){
        gl_Position=worldViewProjection*vec4(position,1.);
        dist=length(position-cameraPosition);
        xz=position.xz;
        kind=uv.x;
        sun=.68+.41*abs(dot(normal,normalize(vec3(.65,1.,-.45))));
      }`,
    fragmentSource:`
      precision highp float;
      varying vec2 xz;
      varying float kind, sun, dist;
      uniform sampler2D land,light,grain;
      uniform float nightMode;
      void main(){
        vec2 st=xz*.0005+.5;
        vec3 mask=texture2D(light,st).rgb;
        vec3 color=texture2D(land,st).rgb;
        float grit=texture2D(grain,xz/11.).r-.5;
        float detail=1.-smoothstep(70.,240.,dist);
        float roughness=.37;
        if(kind>.5){
          color=vec3(.365,.367,.36);
          roughness=.72;
          if(kind>1.5)color=vec3(.65,.585,.455);
          if(kind>2.5)color=vec3(.84,.80,.71);
          if(kind>3.5){
            vec2 tile=fract(xz*vec2(1.,1.5));
            float joint=1.-smoothstep(.0,.052,min(tile.x,tile.y));
            color=vec3(.655,.635,.58)*(1.-.24*joint*detail);
          }
        }
        color*=1.+grit*roughness;
        vec3 day=color*sun*(1.-mask.r*vec3(.51,.46,.37)-.21*mask.b);
        vec3 night=color*(vec3(.15,.21,.33)+mask.g*vec3(1.34,.87,.36));
        vec3 haze=mix(vec3(.20,.26,.23),vec3(.068,.095,.15),nightMode);
        gl_FragColor=vec4(mix(mix(day,night,nightMode),haze,.52*smoothstep(520.,3700.,dist)),1.);
      }`
  },{attributes:["position","normal","uv"],uniforms:["worldViewProjection","cameraPosition","nightMode"],
     samplers:["land","light","grain"]});
  surface.setTexture("land",land).setTexture("light",light).setTexture("grain",grain);
  surface.backFaceCulling=false;
  surface.onCompiled=wake;

  function buildSurface(elevation,relief,add){
    // Use the original south-east to north-west diagonal for every cell.
    function ground(x,z){
      if(!relief)return -.35;
      const a=(x+996)/8,b=(z+996)/8;
      const i=Math.min(248,Math.max(0,Math.floor(a))), j=Math.min(248,Math.max(0,Math.floor(b)));
      const s=a-i,t=b-j,k=j*250+i,e=elevation;
      return (s+t<=1 ? e[k]*(1-s-t)+s*e[k+1]+t*e[k+250]
        : e[k+251]*(s+t-1)+(1-t)*e[k+1]+(1-s)*e[k+250])-140.35;
    }
    const n=layers.reduce((v,l)=>v+l.points.length/2,62500);
    const pos=new Float32Array(n*3),uv=new Float32Array(n*2);
    const ids=new Uint32Array(layers.reduce((v,l)=>v+l.indices.length,249*249*6));
    let k=0;
    for(let j=0;j<250;j++)for(let i=0;i<250;i++){
      const v=250*j+i;
      pos[3*v]=8*i-996;
      pos[3*v+1]=relief?elevation[v]-140.35:-.35;
      pos[3*v+2]=8*j-996;
      if(i<249&&j<249){
        ids[k++]=v;ids[k++]=v+1;ids[k++]=v+250;
        ids[k++]=v+250;ids[k++]=v+1;ids[k++]=v+251;
      }
    }
    let start=62500;
    layers.forEach(({points,indices,rise},layer)=>{
      for(let i=0;i<points.length;i+=2){
        const x=points[i],z=points[i+1],v=start+i/2;
        pos[v*3]=x;pos[v*3+1]=ground(x,z)+rise;pos[v*3+2]=z;
        uv[v*2]=layer+1;
      }
      for(let i=0;i<indices.length;i++)ids[k++]=start+indices[i];
      start+=points.length/2;
    });
    const data=new B.VertexData();
    data.positions=pos;data.indices=ids;data.uvs=uv;
    data.normals=new Float32Array(pos.length);
    B.VertexData.ComputeNormals(pos,ids,data.normals);
    const mesh=new B.Mesh("Gelände und Wege",scene);
    data.applyToMesh(mesh);
    mesh.material=surface;
    mesh.freezeWorldMatrix();
    add(mesh);
    return ground;
  }

  const props=new B.ShaderMaterial("Grün und Stadtmöbel",scene,{
    vertexSource:`
      precision highp float;
      attribute vec3 position,normal;
      attribute vec4 color;
      uniform mat4 viewProjection;
      uniform float nightMode;
      varying vec3 shade;
      #include<instancesDeclaration>
      void main(){
        #include<instancesVertex>
        vec3 n=normalize(mat3(finalWorld)*normal);
        float direct=max(0.,dot(n,normalize(vec3(.65,1.,-.45))));
        vec3 day=color.rgb*(.65+.54*direct+.09*n.y);
        vec3 night=color.rgb*vec3(.23,.29,.41)*(.68+.32*direct);
        if(color.a<.5)night=vec3(1.,.91,.54);
        shade=mix(day,night,nightMode);
        gl_Position=viewProjection*finalWorld*vec4(position,1.);
      }`,
    fragmentSource:`
      precision highp float;
      varying vec3 shade;
      void main(){gl_FragColor=vec4(shade,1.);}`
  },{attributes:["position","normal","color"],uniforms:["world","viewProjection","nightMode"]});
  props.backFaceCulling=false;
  props.onCompiled=wake;

  // Each template is a single mesh with faceted vertex colors.
  function template(kind){
    const positions=[],indices=[],colors=[];
    function face(a,b,c,hex,glow=false){
      const offset=positions.length/3, col=B.Color3.FromHexString(hex);
      positions.push(...a,...b,...c);
      indices.push(offset,offset+1,offset+2);
      for(let i=0;i<3;i++)colors.push(col.r,col.g,col.b,glow?0:1);
    }
    function rings(sides,levels,col,x=0,z=0,glow=false){
      const point=(level,i)=>{
        const [h,r]=level;
        const a=i*2*Math.PI/sides+Math.PI/4;
        return [x+r*Math.cos(a),h,z+r*Math.sin(a)];
      };
      for(let j=1;j<levels.length;j++)for(let i=0;i<sides;i++){
        const a=point(levels[j-1],i),b=point(levels[j-1],i+1);
        const c=point(levels[j],i+1),d=point(levels[j],i);
        if(levels[j-1][1])face(a,b,d,col,glow);
        if(levels[j][1])face(b,c,d,col,glow);
      }
    }
    function box(x,y,z,w,h,d,col){
      const p=[-1,1].flatMap(b=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,c])=>[x+a*w,y+b*h,z+c*d]));
      for(const [a,b,c,d] of [[4,5,6,7],[3,2,1,0],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]){
        face(p[a],p[b],p[c],col);face(p[a],p[c],p[d],col);
      }
    }
    if(kind<3)rings(3,[[-.04,.086],[.55,.064]],"#745740");
    switch(kind){
      case 0:
        rings(6,[[.25,0],[.4,.84],[.72,1],[1,0]],"#728d43");break;
      case 1:
        rings(5,[[.23,0],[.5,1],[.83,.72],[1,0]],"#4c743d");break;
      case 2:
        rings(5,[[.18,1],[.73,0]],"#335d41");
        rings(5,[[.44,.78],[1,0]],"#426948");break;
      case 3:
        rings(5,[[-.12,.8],[.44,1],[1,0]],"#618040");break;
      case 4:
        box(0,.41,0,1,.56,1,"#55703d");break;
      case 5:
        for(const x of [-.97,0,.97])box(x,.45,0,.025,.59,1,"#755d46");
        for(const h of [.33,.81])box(0,h,0,1,.065,.66,"#94775b");break;
      case 6:
        rings(5,[[-.12,.105],[4.4,.068]],"#414945");
        rings(6,[[4.31,0],[4.4,.225],[4.76,.29]],"#f9ebbf",0,0,true);
        rings(6,[[4.75,.34],[4.92,0]],"#414945");break;
      case 7:
        rings(4,[[.16,.94],[1,0]],"#587841");break;
    }
    const mesh=new B.Mesh(["Laubbaum","Hainbuche","Nadelbaum","Busch","Hecke","Zaun","Laterne","Fernwald"][kind],scene);
    const data=new B.VertexData();
    data.positions=positions;data.indices=indices;data.colors=colors;data.normals=[];
    B.VertexData.ComputeNormals(positions,indices,data.normals);
    data.applyToMesh(mesh);
    mesh.material=props;
    mesh.alwaysSelectAsActiveMesh=true;
    mesh.doNotSyncBoundingInfo=true;
    return mesh;
  }
  const rows=new Float32Array(items);
  let groups=[],previous=null;
  function build(elevation,relief,add){
    const ground=buildSurface(elevation,relief,add);
    const lists=Array.from({length:8},()=>[]);
    for(let i=0;i<rows.length;i+=7){
      const type=rows[i];
      lists[type].push(i);
      if(type<3)lists[7].push(i);
    }
    groups=lists.map((list,kind)=>{
      const mesh=template(kind);
      add(mesh);
      const all=new Float32Array(list.length*16);
      list.forEach((i,j)=>{
        const x=rows[i+1],z=rows[i+2],w=rows[i+3],h=rows[i+4],d=rows[i+5];
        const c=Math.cos(rows[i+6]),s=Math.sin(rows[i+6]);
        all.set([w*c,0,w*s,0,0,h,0,0,-d*s,0,d*c,0,x,ground(x,z),z,1],j*16);
      });
      const visible=new Float32Array(all.length);
      mesh.thinInstanceSetBuffer("matrix",visible,16,false);
      return {all,visible,mesh,kind};
    });
    previous=null;
  }
  function update(camera,low,night){
    const eye=camera.position;
    const aspect=scene.getEngine().getAspectRatio(camera);
    if(previous && previous.low===low && previous.night===night && previous.aspect===aspect &&
       Math.abs(previous.alpha-camera.alpha)<.045 && Math.abs(previous.beta-camera.beta)<.045 &&
       B.Vector3.DistanceSquared(previous.eye,eye)<36)return;
    previous={eye:eye.clone(),low,night,aspect,alpha:camera.alpha,beta:camera.beta};
    // Conservative frustum margin includes tall crowns and 6 m of motion.
    const m=camera.getViewMatrix().multiply(camera.getProjectionMatrix()).m;
    const padding=22*Math.max(m[0]**2+m[4]**2+m[8]**2,1)**.5+50;
    const near=low?160:325;
    const ranges=[near,near,near,low?90:220,low?130:330,low?75:165,night?470:245,low?800:1400];
    for(const {all,visible,mesh,kind} of groups){
      const far=ranges[kind]**2;
      let count=0;
      for(let i=0;i<all.length;i+=16){
        const d=(all[i+12]-eye.x)**2+(all[i+13]-eye.y)**2+(all[i+14]-eye.z)**2;
        if(d>far || (kind===7 && d<=near*near))continue;
        const x=all[i+12],y=all[i+13],z=all[i+14];
        const extent=1.22*(x*m[3]+y*m[7]+z*m[11]+m[15])+padding;
        if(Math.abs(x*m[0]+y*m[4]+z*m[8]+m[12])>extent ||
           Math.abs(x*m[1]+y*m[5]+z*m[9]+m[13])>extent)continue;
        for(let j=0;j<16;j++)visible[count++]=all[i+j];
      }
      mesh.setEnabled(count>0);
      if(count){
        mesh.thinInstanceCount=count/16;
        mesh.thinInstanceBufferUpdated("matrix");
      }
    }
  }
  function mode(night){
    for(const mat of [surface,props])mat.setFloat("nightMode",night?1:0);
  }
  return {build,update,mode};
}

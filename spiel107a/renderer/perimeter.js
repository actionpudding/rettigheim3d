'use strict';
// Five thin-instance batches. The same 06a frustum and distance pass culls
// the panel details and small debris independently of the silhouettes.
function steelMaterial(B,scene,wake,grain){
  const mat=new B.ShaderMaterial('Sperrzone',scene,{
    vertexSource:`
      precision highp float;
      attribute vec3 position,normal;
      attribute vec4 color;
      uniform mat4 viewProjection;
      uniform vec3 cameraPosition;
      varying vec4 paint;
      varying vec3 local;
      varying float sun,range,seed;
      #include<instancesDeclaration>
      void main(){
        #include<instancesVertex>
        vec4 p=finalWorld*vec4(position,1.);
        gl_Position=viewProjection*p;
        paint=color;
        local=position;
        seed=fract(dot(finalWorld[3].xz,vec2(.0471,.183)));
        range=distance(cameraPosition,p.xyz);
        vec3 n=normalize(mat3(finalWorld)*normal);
        sun=.68+.41*abs(dot(n,normalize(vec3(.65,1.,-.45))));
      }`,
    fragmentSource:`
      precision highp float;
      varying vec4 paint;
      varying vec3 local;
      varying float sun,range,seed;
      uniform sampler2D grain;
      uniform float nightMode,clay;
      void main(){
        vec3 c=paint.rgb;
        vec2 st=vec2(local.x*4.,local.y);
        float nearFade=1.-smoothstep(70.,190.,range);
        if(paint.a<.15){
          // Diamond mesh with real openings. Coarsen the wire at distance.
          vec2 mesh=vec2(st.x+st.y,st.x-st.y)*mix(1.8,5.,nearFade);
          vec2 gap=abs(fract(mesh)-.5);
          if(min(gap.x,gap.y)>.055)discard;
        }else if(clay<.5&&paint.a<.45){
          float pits=texture2D(grain,st*.28+seed).r;
          float streak=texture2D(grain,st*vec2(.32,.048)+seed).r;
          float drip=1.-smoothstep(.01,.13,abs(fract(st.x*.83+seed*3.)-.5));
          float edge=1.-smoothstep(0.,1.2,min(st.y,4.-st.y));
          float wear=.48*streak+.36*pits+.16*seed+.14*edge;
          float rust=smoothstep(.55,.69,wear+.18*drip*nearFade);
          float ribs=smoothstep(.32,.49,abs(fract(st.x*3.)-.5));
          c=mix(c,vec3(.49,.25,.13),rust*.87);
          c*=.81+seed*.14+.22*pits-.17*ribs*nearFade;
        }else if(paint.a<.7){
          c*=.83+.28*seed;
        }
        if(clay>.5){gl_FragColor=vec4(vec3(.91*sun),1.);return;}
        vec3 shade=mix(vec3(sun),vec3(.19,.25,.36),nightMode);
        vec3 haze=mix(vec3(.20,.26,.23),vec3(.068,.095,.15),nightMode);
        gl_FragColor=vec4(mix(c*shade,haze,.52*smoothstep(520.,3700.,range)),1.);
      }`
  },{attributes:['position','normal','color'],uniforms:['viewProjection','world','cameraPosition','nightMode','clay'],samplers:['grain']});
  mat.setTexture('grain',grain);
  mat.backFaceCulling=false;
  mat.onCompiled=wake;
  return mat;
}

function buildPerimeter(B,scene,ground,add,material){
  const panels=[],ruins=[],rubble=[];
  // A shear along local X interpolates the two DGM samples. Local Y stays
  // vertical and unscaled even on slopes. Panel length is one local unit.
  for(const [x,z,u,v] of REGION.panels){
    const dx=u-x,dz=v-z,l=Math.hypot(dx,dz),y=ground(x,z);
    panels.push(dx,ground(u,v)-y,dz,0, 0,1,0,0, -dz/l,0,dx/l,0, x,y,z,1);
  }
  for(const [kind,x,z,w,h,d,a] of REGION.props){
    const c=Math.cos(a),s=Math.sin(a);
    (kind?rubble:ruins).push(w*c,0,w*s,0, 0,h,0,0, -d*s,0,d*c,0, x,ground(x,z),z,1);
  }
  function batch(name,kind,matrices,draw){
    const positions=[],indices=[],colors=[];
    function face(a,b,c,d,hex,mode=1){
      const offset=positions.length, col=B.Color3.FromHexString(hex);
      positions.push(a,b,c,d);
      indices.push(offset,offset+1,offset+2,offset,offset+2,offset+3);
      for(let i=0;i<4;i++)colors.push(col.r,col.g,col.b,mode);
    }
    // Corner plus full extents, with optional pitch and lean for broken slabs.
    function block(x,y,z,w,h,d,color,mode=1,pitch=0,lean=0){
      const pts=[0,1].flatMap(b=>[[0,0],[1,0],[1,1],[0,1]].map(([a,c])=>
        [x+w*a+lean*b,y+h*b+pitch*a,z+d*c]));
      for(const [a,b,c,d] of [[4,5,6,7],[3,2,1,0],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]){
        face(pts[a],pts[b],pts[c],pts[d],color,mode);
      }
    }
    draw(block,face);
    const mesh=new B.Mesh(name,scene),data=new B.VertexData();
    data.positions=positions.flat();data.indices=indices;data.colors=colors;data.normals=[];
    B.VertexData.ComputeNormals(data.positions,indices,data.normals);
    data.applyToMesh(mesh);
    mesh.material=material;
    mesh.alwaysSelectAsActiveMesh=true;
    mesh.doNotSyncBoundingInfo=true;
    const all=new Float32Array(matrices),visible=new Float32Array(all.length);
    mesh.thinInstanceSetBuffer('matrix',visible,16,false);
    add(mesh);
    return {all,visible,mesh,kind};
  }
  const dark='#373e3e',cap='#90938a',concrete='#ad9e88';
  return [
    batch('Stahlwand',8,panels,box=>{
      box(-.002,-.48,-.17,1.004,4.48,.34,'#707a77',.3);
      box(0,3.91,-.22,1,.09,.44,cap);
    }),
    batch('Stahlpfosten und Draht',9,panels,(box,face)=>{
      box(-.022,-.32,-.26,.044,5.87,.52,dark);
      box(0,5.44,-.04,1,.06,.08,cap);
      face([0,4,0],[1,4,0],[1,5.5,0],[0,5.5,0],'#555c57',0);
      for(const z of [-.22,.17]){
        box(0,.15,z,1,.15,.05,dark,1,3.56);
        box(0,.24,z,1,.28,.05,'#b99245');
        box(0,3.66,z,1,.085,.05,cap);
      }
    }),
    batch('Ruinen',10,ruins,box=>{
      // Interrupted masonry, empty windows, lintels and a collapsed floor.
      box(-5,-1,-3.6,10,1.25,7.2,'#645b51',.6);
      box(-5,0,-3.6,3,5.8,.46,concrete,.6,.65);
      box(-2,0,-3.6,2,1.22,.46,'#967565',.6);
      box(0,0,-3.6,1.4,4.3,.46,concrete,.6,-.4);
      box(-2.2,3,-3.6,2.4,.51,.46,'#87796c',.6);
      box(1.4,0,-3.6,3.6,2.6,.46,'#926451',.6,-2);
      box(-5,0,-3.2,.43,4,2.8,concrete,.6);
      box(-5,0,-.4,.43,2.2,2.2,'#885442',.6);
      box(-5,0,1.8,.43,1.6,1.8,concrete,.6);
      box(-4.6,.2,-3,6,.35,4.6,'#938c80',.6,2.1);
      box(3.2,0,3,1.8,2.9,.45,concrete,.6,-1.7);
      box(.6,0,3,2.6,.62,.45,'#9b6450',.6);
      for(const x of [-4.6,-3.9,-2.5])box(x,5.6,-3.4,.06,1.5,.06,dark,1,0,.24);
      box(-1,3.3,-3.35,.2,.24,3.7,'#583f30',1,0,.04);
    }),
    batch('Schutthaufen',11,rubble,(box,face)=>{
      const corners=[[-1,-.38,-.4],[-.5,-.35,.8],[.8,-.4,.75],[1,-.32,-.75],[-.42,-.4,-1]];
      const top=corners.map(([x,y,z],i)=>[x*.39,.64+.16*Math.cos(i*4),z*.46]);
      for(let i=0;i<5;i++){
        const j=(i+1)%5;
        face(corners[i],corners[j],top[j],top[i],['#846e5e','#b6a48b','#876955','#76685c','#a18973'][i],.6);
        face(top[i],top[j],[0,1,0],[0,1,0],'#958977',.6);
      }
    }),
    batch('Bruchstücke',12,rubble,box=>{
      box(-.55,.63,-.3,.79,.18,.52,'#c7bdac',.6,.38);
      box(.4,.13,-.39,.24,.31,.52,'#a05539',.6,-.09);
      box(-.8,.02,.28,.64,.24,.21,'#563e36',.6,.3);
    })
  ];
}

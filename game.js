(() => {
"use strict";
const $=id=>document.getElementById(id);
const B=window.BABYLON,D=window.RETTIGHEIM_DATA;
const canvas=$("world");
const loadError=(message)=>{$("loadingText").textContent=message;$("loading").querySelector(".load-line").style.display="none";};
if(!B||!D){loadError("Engine oder Kartendaten fehlen. Bitte die vollständige V0.001 hochladen.");return;}
let engine,scene;
try{engine=new B.Engine(canvas,true,{preserveDrawingBuffer:false,stencil:true,powerPreference:"high-performance"},false);scene=new B.Scene(engine);}catch(error){loadError("WebGL konnte nicht gestartet werden. Bitte Safari aktualisieren oder einen WebGL-fähigen Browser verwenden.");console.error(error);return;}
const startAt=performance.now(),scale=.115,origin=[765,530],YROAD=.045;
const C=h=>B.Color3.FromHexString(h);
const V=(x,y,z)=>new B.Vector3(x,y,z);
const pos=(p,y=0)=>V((p[0]-origin[0])*scale,y,(origin[1]-p[1])*scale);
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const fmt=n=>String(n).padStart(3,"0");
let seed=723991;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;}
const choose=a=>a[Math.floor(rnd()*a.length)];
let quality="standard",stress=false,follow=true,patrol=true,showLabels=true;
const compact=()=>canvas.clientHeight<520;
let camHalf=compact()?21.5:24.5,camTarget=V(0,0,0),camAlpha=Math.PI*.22,camBeta=compact()?1.05:.90;
const camera=new B.ArcRotateCamera("orthographic orbit",camAlpha,camBeta,83,camTarget,scene);
camera.mode=B.Camera.ORTHOGRAPHIC_CAMERA;camera.minZ=.1;camera.maxZ=360;camera.lowerBetaLimit=.45;camera.upperBetaLimit=1.28;scene.activeCamera=camera;
scene.clearColor=new B.Color4(.075,.105,.115,1);scene.ambientColor=C("#85918b");
const hemi=new B.HemisphericLight("soft sky",V(0,1,0),scene);hemi.intensity=.78;hemi.groundColor=C("#4e5e55");
const sun=new B.DirectionalLight("sun",V(-.56,-1,.37),scene);sun.position=V(25,38,-20);sun.intensity=2.0;
const shadow=new B.ShadowGenerator(1024,sun);shadow.usePercentageCloserFiltering=true;shadow.filteringQuality=B.ShadowGenerator.QUALITY_LOW;shadow.bias=.0006;shadow.normalBias=.018;shadow.darkness=.23;
const mats={},staticParts=[],casters=[],stressParts=[],lampEmissive=[];
function mat(name,color,emission=null,alpha=1){if(mats[name])return mats[name];let m=new B.StandardMaterial(name,scene);m.diffuseColor=C(color);m.specularColor=C("#111111");m.specularPower=30;m.backFaceCulling=false;m.alpha=alpha;if(emission)m.emissiveColor=C(emission);mats[name]=m;return m;}
const earth=mat("earth","#49534a"),side=mat("earth edge","#343c37"),grass=mat("meadow","#596b50"),grass2=mat("grass patch","#687959"),grass3=mat("yellow meadow","#52624a"),yard=mat("paved courtyard","#a4a38d"),pathMat=mat("road edge","#77766a"),asphalt=mat("weathered asphalt","#535a5a"),roadMark=mat("road worn edge","#85877c"),routeMat=mat("reachable street","#284c2c","#77cc7a"),fieldMat=mat("field marker","#b7bda3"),fieldReach=mat("field reachable","#91e0a1","#284b31"),fieldUnreach=mat("field inactive","#5a655f"),fieldCurrent=mat("field current","#ffd18b","#705017");
const churchStone=mat("limestone","#c7bca2"),churchTrim=mat("stone trim","#8d8376"),churchRoof=mat("church roof","#8d5544"),churchSlate=mat("slate roof","#3d5059"),windowM=mat("dark glass","#344145"),frameM=mat("window trim","#a9a38d"),doorM=mat("weathered wooden door","#544738"),chimney=mat("masonry","#877f72");
const foliage=[mat("pine deep","#3e5a48"),mat("pine sage","#617b56"),mat("tree green","#536a4c"),mat("tree olive","#74835b")];
const wood=mat("wood","#67503d"),metal=mat("iron","#464b49"),lampMat=mat("streetlights","#b69c61","#644a26");
const roofM=[mat("roof terracotta","#aa674e"),mat("roof brown","#80574b"),mat("roof red","#9e5541"),mat("roof slate","#4d5b5e")];
const wallM=[mat("wall cream","#c8c0a3"),mat("wall ochre","#b8b195"),mat("wall muted sage","#a9b0a0"),mat("wall gray","#a9a9a0"),mat("wall pale stone","#b2aa95")];
const blobMat=mat("contact shadow","#202e27",null,.27);
routeMat.disableLighting=true; const lampPoolMat=mat("lamplight on road","#e6be75","#b08744",0);lampPoolMat.disableLighting=true;
const stressBody=mat("load test buildings","#9eaa92"),stressRoof=mat("load test roofs","#78796c");
function staticMesh(mesh,m,cast=true,receive=true){mesh.material=m;mesh.receiveShadows=receive;mesh.isPickable=false;staticParts.push({mesh,cast,m});return mesh;}
function box(name,x,y,z,w,h,d,m,rot=0,st=true,cast=true){const o=B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);o.position.set(x,y,z);o.rotation.y=rot;o.material=m;o.isPickable=false;o.receiveShadows=true;if(st)staticMesh(o,m,cast);return o;}
function cylinder(name,x,y,z,height,top,bottom,tess,m,st=true,cast=true){const o=B.MeshBuilder.CreateCylinder(name,{height,diameterTop:top,diameterBottom:bottom,tessellation:tess,cap:B.Mesh.CAP_ALL},scene);o.position.set(x,y,z);o.material=m;o.isPickable=false;o.receiveShadows=true;if(st)staticMesh(o,m,cast);return o;}
function sphere(name,x,y,z,d,m,st=true,cast=true){const o=B.MeshBuilder.CreateSphere(name,{diameter:d,segments:5},scene);o.position.set(x,y,z);o.material=m;o.isPickable=false;o.receiveShadows=true;if(st)staticMesh(o,m,cast);return o;}
class Geo{
 constructor(){this.p=[];this.i=[];}
 tri(a,b,c,dir=null){let n=B.Vector3.Cross(b.subtract(a),c.subtract(a));if(dir&&B.Vector3.Dot(n,dir)<0)[b,c]=[c,b];let j=this.p.length/3;this.p.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);this.i.push(j,j+2,j+1);}
 quad(a,b,c,d,dir=null){this.tri(a,b,c,dir);this.tri(a,c,d,dir);}
 mesh(name,m,st=true,cast=true){if(!this.i.length)return null;const mesh=new B.Mesh(name,scene),data=new B.VertexData(),norm=[];data.positions=this.p;data.indices=this.i;B.VertexData.ComputeNormals(this.p,this.i,norm);data.normals=norm;data.uvs=[];for(let i=0;i<this.p.length;i+=3)data.uvs.push(this.p[i],this.p[i+2]);data.applyToMesh(mesh);mesh.material=m;mesh.isPickable=false;mesh.receiveShadows=true;if(st)staticMesh(mesh,m,cast);return mesh;}
}
const up=V(0,1,0);
function addRibbon(g,pts,width,y,round=true){if(pts.length<2)return;const w=width/2;for(let i=1;i<pts.length;i++){let a=pts[i-1],b=pts[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);if(l<1e-6)continue;let nx=-dz/l*w,nz=dx/l*w;g.quad(V(a.x+nx,y,a.z+nz),V(b.x+nx,y,b.z+nz),V(b.x-nx,y,b.z-nz),V(a.x-nx,y,a.z-nz),up);}if(round)for(let p of pts){for(let i=0;i<8;i++){let a=i*Math.PI/4,b=(i+1)*Math.PI/4;g.tri(V(p.x,y,p.z),V(p.x+w*Math.cos(a),y,p.z+w*Math.sin(a)),V(p.x+w*Math.cos(b),y,p.z+w*Math.sin(b)),up);}}}
function signedArea(p){let a=0;for(let i=0;i<p.length;i++){let j=(i+1)%p.length;a+=p[i].x*p[j].z-p[j].x*p[i].z;}return a/2;}
function triangulate(points){let p=points.map((_,i)=>i),out=[],sign=Math.sign(signedArea(points))||1,guard=0;const cross=(a,b,c)=>(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x);const inside=(r,a,b,c)=>{const x=cross(a,b,r)*sign,y=cross(b,c,r)*sign,z=cross(c,a,r)*sign;return x>1e-6&&y>1e-6&&z>1e-6;};while(p.length>3&&guard++<500){let found=false;for(let i=0;i<p.length;i++){let a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length];if(cross(points[a],points[b],points[c])*sign<1e-7)continue;if(p.some(j=>j!==a&&j!==b&&j!==c&&inside(points[j],points[a],points[b],points[c])))continue;out.push([a,b,c]);p.splice(i,1);found=true;break;}if(!found){let at=p.findIndex((j,i)=>Math.abs(cross(points[p[(i+p.length-1)%p.length]],points[j],points[p[(i+1)%p.length]]))<1e-6);if(at>=0){p.splice(at,1);continue;}break;}}
 if(p.length===3)out.push(p.slice());
 if(!out.length)for(let i=1;i<points.length-1;i++)out.push([0,i,i+1]);return out;
}
function centerOf(pts){return pts.reduce((a,p)=>a.add(p),V(0,0,0)).scale(1/pts.length);}
function insidePoly(pt,pts){let hit=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],b=pts[j];if((a.z>pt.z)!=(b.z>pt.z)&&pt.x<(b.x-a.x)*(pt.z-a.z)/(b.z-a.z)+a.x)hit=!hit;}return hit;}
function segDistance(p,a,b){const x=b.x-a.x,z=b.z-a.z,l=x*x+z*z,t=l?clamp(((p.x-a.x)*x+(p.z-a.z)*z)/l,0,1):0;return Math.hypot(p.x-a.x-x*t,p.z-a.z-z*t);}
function polyDistance(p,pts){if(insidePoly(p,pts))return 0;return Math.min(...pts.map((q,i)=>segDistance(p,q,pts[(i+1)%pts.length])));}
const roadLines=D.roads.map(r=>({points:r.points.map(p=>pos(p)),width:r.width*scale}));
const footprint=D.buildings.map(b=>b.points.map(p=>pos(p)));
const fieldWorld=Object.fromEntries(Object.entries(D.coords).map(([id,p])=>[id,pos(p,.13)]));
const bounds=D.bounds,boardCenter=pos([(bounds[0]+bounds[2])/2,(bounds[1]+bounds[3])/2]),boardW=(bounds[2]-bounds[0])*scale,boardH=(bounds[3]-bounds[1])*scale;
box("board timber rim",boardCenter.x,-.77,boardCenter.z,boardW+.5,.44,boardH+.5,side,0,true,true);
box("board soil",boardCenter.x,-.38,boardCenter.z,boardW,.56,boardH,earth,0,true,true);
box("board surface",boardCenter.x,-.035,boardCenter.z,boardW,.07,boardH,grass,0,true,false);
const gRoadEdge=new Geo(),gRoad=new Geo();
for(const r of roadLines){addRibbon(gRoadEdge,r.points,r.width+.21,YROAD-.016);addRibbon(gRoad,r.points,r.width,YROAD);}
for(let g of [gRoadEdge,gRoad])for(let i=0;i<g.p.length;i+=3){g.p[i]=clamp(g.p[i],boardCenter.x-boardW/2,boardCenter.x+boardW/2);g.p[i+2]=clamp(g.p[i+2],boardCenter.z-boardH/2,boardCenter.z+boardH/2);}gRoadEdge.mesh("road shoulders",pathMat,true,false);gRoad.mesh("original road lines",asphalt,true,false);
const roadDist=p=>Math.min(...roadLines.flatMap(r=>r.points.slice(1).map((b,i)=>segDistance(p,r.points[i],b)-r.width/2)));
function empty(p,min=1){return roadDist(p)>min&&footprint.every(f=>polyDistance(p,f)>min)&&Object.values(fieldWorld).every(f=>Math.hypot(p.x-f.x,p.z-f.z)>min);}
function ellipse(g,x,z,rx,rz,y,steps=9){for(let i=0;i<steps;i++){let a=i*2*Math.PI/steps,b=(i+1)*2*Math.PI/steps;g.tri(V(x,y,z),V(x+rx*Math.cos(a),y,z+rz*Math.sin(a)),V(x+rx*Math.cos(b),y,z+rz*Math.sin(b)),up);}}
const gGrass=[new Geo(),new Geo()];
for(let i=0;i<260;i++){let p=V(boardCenter.x+(rnd()-.5)*(boardW-1),0,boardCenter.z+(rnd()-.5)*(boardH-1));if(!empty(p,1.8))continue;ellipse(gGrass[i%2],p.x,p.z,.6+rnd()*2,.45+rnd()*1.7,.008,7);}
for(let g of gGrass)for(let i=0;i<g.p.length;i+=3){g.p[i]=clamp(g.p[i],boardCenter.x-boardW/2,boardCenter.x+boardW/2);g.p[i+2]=clamp(g.p[i+2],boardCenter.z-boardH/2,boardCenter.z+boardH/2);}gGrass[0].mesh("meadow facets",grass2,true,false);gGrass[1].mesh("grass shadow facets",grass3,true,false);
const gYard=new Geo();const gBuildingShadow=new Geo();for(let i=0;i<footprint.length;i++){let p=footprint[i],c=centerOf(p),wide=p.map(v=>V(c.x+(v.x-c.x)*1.12,.025,c.z+(v.z-c.z)*1.12));for(let t of triangulate(wide)){gYard.tri(wide[t[0]],wide[t[1]],wide[t[2]],up);let sh=t.map(k=>V(wide[k].x-.37,.039,wide[k].z+.31));gBuildingShadow.tri(sh[0],sh[1],sh[2],up);}}
gYard.mesh("building grounds",yard,true,false);gBuildingShadow.mesh("building contact shadows",blobMat,true,false);
function alt(p,y){return V(p.x,y,p.z);}
function windowOn(a,b,c,at,y,w,h,frame=true){
 const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);if(len<.1)return;let t=V(dx/len,0,dz/len),n=V(-t.z,0,t.x),p=B.Vector3.Lerp(a,b,at);if(B.Vector3.Dot(n,p.subtract(c))<0)n.scaleInPlace(-1);let ang=-Math.atan2(t.z,t.x);
 if(frame)box("window frame",p.x+n.x*.045,y,p.z+n.z*.045,w+.12,h+.12,.10,frameM,ang);
 box("window glass",p.x+n.x*.105,y,p.z+n.z*.105,w,h,.07,windowM,ang);
 if(frame&&h>.35)box("window cross",p.x+n.x*.15,y,p.z+n.z*.15,.055,h,.04,frameM,ang);
}
function wallBody(points,height,m,roof,idx){const center=centerOf(points),walls=new Geo(),top=new Geo();for(let i=0;i<points.length;i++){let a=points[i],b=points[(i+1)%points.length],n=V(-(b.z-a.z),0,b.x-a.x);if(B.Vector3.Dot(n,a.add(b).scale(.5).subtract(center))<0)n.scaleInPlace(-1);walls.quad(alt(a,.035),alt(b,.035),alt(b,height),alt(a,height),n);}
 walls.mesh("footprint walls "+idx,m,true,true);
 // The eave outline is always derived from the exact source footprint. A shallow hip roof is an artistic simplification.
 const ridge=alt(center,height+roof),eaves=points.map(p=>V(center.x+(p.x-center.x)*1.045,height,center.z+(p.z-center.z)*1.045));
 if(insidePoly(center,points)){for(let i=0;i<eaves.length;i++)top.tri(eaves[i],eaves[(i+1)%eaves.length],ridge,up);}
 else for(let t of triangulate(eaves)){const [a,b,c]=t.map(k=>eaves[k]),r=centerOf([a,b,c]);r.y=height+roof*.65;top.tri(a,b,r,up);top.tri(b,c,r,up);top.tri(c,a,r,up);}
 return {top,center};
}
footprint.forEach((pts,idx)=>{
 const isChurch=idx===0,height=isChurch?2.45:1.55+(idx%3)*.25,hip=isChurch?1.40:.6+(idx%3)*.16;
 const {top,center}=wallBody(pts,height,isChurch?churchStone:wallM[idx%wallM.length],hip,idx);
 top.mesh("faceted roof "+idx,isChurch?churchRoof:roofM[idx%roofM.length],true,true);
 let longest=-1,lenMax=0;for(let i=0;i<pts.length;i++){let a=pts[i],b=pts[(i+1)%pts.length],l=B.Vector3.Distance(a,b);if(l>lenMax){lenMax=l;longest=i;}if(l>1.0){let count=Math.min(3,Math.max(1,Math.floor(l/1.05)));for(let j=0;j<count;j++){let t=(j+1)/(count+1);windowOn(a,b,center,t,height*(isChurch?.60:.66),isChurch?.31:.28,isChurch?.78:.44);if(!isChurch&&height>1.75)windowOn(a,b,center,t,.58,.25,.35);}}}
 if(longest>=0){const a=pts[longest],b=pts[(longest+1)%pts.length];let t=V(b.x-a.x,0,b.z-a.z).normalize(),n=V(-t.z,0,t.x),p=B.Vector3.Lerp(a,b,.5);if(B.Vector3.Dot(n,p.subtract(center))<0)n.scaleInPlace(-1);box("entrance",p.x+n.x*.07,.42,p.z+n.z*.07,isChurch?.58:.36,.79,.10,doorM,-Math.atan2(t.z,t.x));}
 if(!isChurch){let cp=center.add(V(.19,0,-.17));box("chimney",cp.x,height+hip*.62,cp.z,.25,.65,.25,chimney);box("chimney cap",cp.x,height+hip*.96,cp.z,.33,.09,.33,churchTrim);}
});
 // Church tower: placed inside the original building polygon; proportions follow the illustrated stone tower and dark spire.
const tower=pos([711.4,520.8]),towerAngle=.43;
box("church tower",tower.x,2.4,tower.z,1.45,4.8,1.45,churchStone,towerAngle);
box("tower lower cornice",tower.x,3.8,tower.z,1.60,.14,1.60,churchTrim,towerAngle);
box("tower top cornice",tower.x,4.83,tower.z,1.69,.18,1.69,churchTrim,towerAngle);
box("clock chamber",tower.x,5.25,tower.z,1.24,.75,1.24,churchSlate,towerAngle);
for(let i=0;i<4;i++){let a=towerAngle+i*Math.PI/2,dx=Math.sin(a),dz=Math.cos(a);
 const clock=cylinder("clock face",tower.x+dx*.635,5.29,tower.z+dz*.635,.07,.45,.45,16,churchTrim,false);clock.rotation.set(Math.PI/2,a,0);staticMesh(clock,churchTrim,true);
 box("clock hand",tower.x+dx*.70,5.3,tower.z+dz*.70,.06,.22,.05,doorM,a);
 box("belfry opening",tower.x+dx*.74,4.16,tower.z+dz*.74,.37,.62,.06,windowM,a);
}
let spire=cylinder("slate spire",tower.x,6.21,tower.z,1.22,0,1.69,4,churchSlate);spire.rotation.y=towerAngle+Math.PI/4;
box("tower cross",tower.x,6.98,tower.z,.055,.47,.055,metal);
box("tower cross arm",tower.x,7.06,tower.z,.29,.055,.055,metal);
 // Church forecourt low stone wall and little stone steps (decorative, not movement obstacles).
let step=pos([733.5,524.7]);for(let i=0;i<3;i++)box("church steps",step.x+.12*i,.07+i*.07,step.z,1.05-.12*i,.14+.14*i,.41,churchTrim,.43);
// Trees and small plants placed off original road geometry.
const gShadow=new Geo();
function tree(p,kind){const h=1.7+rnd()*1.15,rx=.65+rnd()*.44;ellipse(gShadow,p.x+.32,p.z-.18,rx*1.1,rx*.83,.037,10);cylinder("tree trunk",p.x,.52,p.z,1.04,.16,.22,6,wood);if(kind===0){for(let i=0;i<3;i++){let q=cylinder("low poly fir",p.x,h*.44+i*h*.23,p.z,h*.66,0,rx*2*(1-i*.19),7,foliage[i%2]);q.rotation.y=rnd()*Math.PI;}}else{let crown=sphere("faceted tree",p.x,h*.65,p.z,rx*2,foliage[2+kind%2]);crown.scaling.y=1.25;let c2=sphere("tree side crown",p.x+.35,h*.73,p.z-.17,rx*1.37,foliage[2+(kind+1)%2]);c2.scaling.y=1.0;}}
let trees=[];for(let i=0;i<1000&&trees.length<34;i++){let p=V(boardCenter.x+(rnd()-.5)*(boardW-2.8),0,boardCenter.z+(rnd()-.5)*(boardH-2.8));if(!empty(p,1.2)||trees.some(t=>B.Vector3.Distance(t,p)<2.2))continue;trees.push(p);tree(p,Math.floor(rnd()*3));}
gShadow.mesh("tree contact shadows",blobMat,true,false);
for(let i=0;i<24;i++){let p=V(boardCenter.x+(rnd()-.5)*(boardW-1.6),0,boardCenter.z+(rnd()-.5)*(boardH-1.6));if(!empty(p,.65)||trees.some(t=>B.Vector3.Distance(t,p)<.7))continue;let o=sphere("low hedge",p.x,.27,p.z,.62+rnd()*.28,choose(foliage));o.scaling.set(1.2,.7,1);}
const gLampPool=new Geo();
function streetlamp(p,angle){ellipse(gLampPool,p.x+.30*Math.cos(angle),p.z-.30*Math.sin(angle),.95,.75,.062,14);cylinder("lamp pole",p.x,.78,p.z,1.56,.075,.10,6,metal);box("lamp arm",p.x+.16*Math.cos(angle),1.5,p.z-.16*Math.sin(angle),.37,.075,.075,metal,angle);let l=box("lamp bulb",p.x+.30*Math.cos(angle),1.46,p.z-.30*Math.sin(angle),.23,.12,.17,lampMat,angle);box("lamp canopy",l.position.x,1.55,l.position.z,.27,.11,.21,metal,angle);}
for(const coords of [[748,489],[780,586],[813,520],[689,459],[712,645],[849,427]])streetlamp(pos(coords),.4);gLampPool.mesh("cheap lamp pools",lampPoolMat,true,false);
function car(p,ang,c){const m=mat("car "+c,c);box("abandoned car",p.x,.23,p.z,1.05,.34,.52,m,ang);box("car cabin",p.x,.46,p.z,.52,.24,.46,windowM,ang);box("roof",p.x,.59,p.z,.52,.07,.46,m,ang);for(const x of [-.35,.35])for(const z of [-.27,.27]){let dx=x*Math.cos(ang)+z*Math.sin(ang),dz=-x*Math.sin(ang)+z*Math.cos(ang);let w=cylinder("wheel",p.x+dx,.14,p.z+dz,.12,.24,.24,8,metal);w.rotation.x=Math.PI/2;w.rotation.y=ang;}}
car(pos([818,556]),.6,"#756e54");car(pos([703,613]),-.25,"#696d70");
function crate(p){box("abandoned crate",p.x,.22,p.z,.43,.43,.43,wood,.2);box("crate plank",p.x,.25,p.z,.47,.075,.47,churchTrim,.2);}
for(let q of [[827,542],[673,532],[718,625]])crate(pos(q));
// Merge static geometry into material batches. This avoids hundreds of draw calls.
let groups=new Map();for(let x of staticParts){let k=x.m.name+"|"+x.cast+"|"+x.mesh.getVerticesDataKinds().sort().join(",");let a=groups.get(k)||[];a.push(x);groups.set(k,a);}
for(let a of groups.values()){let list=a.map(o=>o.mesh),mesh=list.length===1?list[0]:B.Mesh.MergeMeshes(list,true,true,undefined,false,false);if(mesh){mesh.material=a[0].m;mesh.isPickable=false;mesh.receiveShadows=true;mesh.name="batch "+a[0].m.name+(a[0].cast?" caster":"");mesh.freezeWorldMatrix();if(a[0].cast){shadow.addShadowCaster(mesh);casters.push(mesh);}}}
const fieldMeshes={},fieldButtons={};
for(const [id,p] of Object.entries(fieldWorld)){let f=cylinder("field_"+id,p.x,.108,p.z,.06,.56,.63,18,fieldMat,false);f.isPickable=true;f.metadata={field:+id};fieldMeshes[id]=f;let btn=document.createElement("button");btn.className="field";btn.setAttribute("aria-label","Feld "+fmt(id)+(D.names[id]?" · "+D.names[id]:""));btn.title="Feld "+fmt(id)+(D.names[id]?" · "+D.names[id]:"");btn.innerHTML="<span>"+fmt(id)+"</span>";btn.onclick=()=>selectField(+id);$("fieldLabels").append(btn);fieldButtons[id]=btn;}
let routeMesh=null;
const edgeKey=(a,b)=>Math.min(a,b)+"-"+Math.max(a,b);
function edgePoints(a,b){let p=D.edges[edgeKey(a,b)].map(q=>pos(q,.13));if(B.Vector3.Distance(p[0],fieldWorld[a])>B.Vector3.Distance(p.at(-1),fieldWorld[a]))p.reverse();return p;}
function pathGeometry(ids,from){let out=[];let prior=from;for(let i of ids){let ep=edgePoints(prior,i);if(out.length)ep.shift();out.push(...ep);prior=i;}return out;}
function routeMap(start,budget){let paths=new Map([[start,[]]]),q=[start];for(let i=0;i<q.length;i++){let a=q[i],path=paths.get(a);if(path.length>=budget)continue;for(let n of D.graph[a])if(!paths.has(n)){paths.set(n,[...path,n]);q.push(n);}}return paths;}
function setRoutes(){if(routeMesh){routeMesh.dispose();routeMesh=null;}let paths=routeMap(playerField,remaining),g=new Geo();for(let [id,mesh] of Object.entries(fieldMeshes)){let n=+id,reach=paths.has(n)&&!moving&&remaining>0;mesh.material=n===playerField?fieldCurrent:reach?fieldReach:fieldUnreach;let b=fieldButtons[id];b.classList.toggle("current",n===playerField);b.classList.toggle("reachable",reach&&n!==playerField);b.classList.toggle("unreachable",n!==playerField&&!reach);b.setAttribute("aria-disabled",String(!reach||n===playerField));}
 if(remaining>0)for(let [a,ap] of paths)for(let b of D.graph[a])if(a<b&&paths.has(b)&&Math.min(ap.length,paths.get(b).length)<remaining)addRibbon(g,edgePoints(a,b),.18,.102);routeMesh=g.mesh("green reachable path",routeMat,false,false);
 $("playerPlace").textContent="Feld "+fmt(playerField);$("moveStatus").textContent=moving?"Figur läuft …":remaining?remaining+" "+(remaining===1?"Schritt":"Schritte")+" · Ziel antippen":"W6 für weitere Schritte";$("rollBtn").disabled=moving;
}
const actorM={
 player:[mat("player coat","#367d86"),mat("player pants","#2f3c45"),mat("player skin","#c4ac87"),mat("backpack","#7c7453"),mat("player ring","#59c4cd","#1f6468")],
 npc:[mat("npc jacket","#c19b58"),mat("npc jeans","#485047"),mat("npc skin","#c1a17f"),mat("npc bag","#775f41"),mat("npc ring","#eac17a","#685221")],
 zombie:[mat("zombie coat","#8c655b"),mat("zombie trousers","#4b5148"),mat("zombie skin","#96a795"),mat("zombie torn cloth","#62514d"),mat("zombie ring","#c6654d","#5b2421")],
 zombie2:[mat("zombie2 coat","#675d72"),mat("zombie2 trousers","#515649"),mat("zombie skin","#96a795"),mat("zombie2 torn cloth","#63574e"),mat("zombie ring","#c6654d","#5b2421")]
};
const boot=mat("boots","#2d3031"),hair=mat("hair","#4c443c"),eye=mat("eyes","#262f2e");
function createActor(name,type,where,small=false){
 const m=actorM[type],isZ=type.startsWith("zombie"),root=new B.TransformNode(name,scene);root.position.copyFrom(where);root.position.y=.12;if(small)root.scaling.setAll(.85);else root.scaling.setAll(1.13);
 const body=new B.TransformNode(name+" body",scene);body.parent=root;const joints=[],meshes=[];
 function part(p){p.parent=body;p.isPickable=false;meshes.push(p);return p;}
 function bx(n,x,y,z,w,h,d,matr){return part(box(n,x,y,z,w,h,d,matr,0,false));}
 let torso=part(cylinder(name+" jacket",0,1.08,0,.62,.57,.45,4,m[0],false));torso.rotation.y=Math.PI/4;torso.scaling.z=.78;
 bx("belt",0,.79,0,.39,.11,.29,m[1]);let head=part(sphere(name+" head",0,1.58,.01,.42,m[2],false));head.scaling.y=1.1;
 bx("hair",0,1.72,-.035,.34,.13,.31,isZ?m[3]:hair);bx("left eye",-.09,1.62,.185,.055,.045,.02,eye);bx("right eye",.09,1.62,.185,.055,.045,.02,eye);
 if(!isZ){bx("rucksack",0,1.07,-.24,.38,.50,.23,m[3]);for(let x of [-.14,.14])bx("rucksack strap",x,1.09,.20,.045,.45,.04,m[3]);}
 else bx("torn fabric",.09,1.15,.202,.16,.20,.03,m[3]);
 for(let s of [-1,1]){
  let leg=new B.TransformNode(name+" leg "+s,scene);leg.parent=body;leg.position.set(s*.131,.75,0);let l=box("leg",0,-.27,0,.18,.52,.19,m[1],0,false);l.parent=leg;meshes.push(l);let shoe=box("boot",0,-.58,.057,.21,.17,.31,boot,0,false);shoe.parent=leg;meshes.push(shoe);
  let arm=new B.TransformNode(name+" arm "+s,scene);arm.parent=body;arm.position.set(s*.33,1.32,0);let sleeve=box("arm",0,-.20,0,.16,.42,.18,m[0],0,false);sleeve.parent=arm;meshes.push(sleeve);let hand=box("hand",0,-.46,0,.15,.16,.16,m[2],0,false);hand.parent=arm;meshes.push(hand);joints.push({leg,arm,s});
 }
 const ring=B.MeshBuilder.CreateTorus(name+" ring",{diameter:.81,thickness:.063,tessellation:20},scene);ring.parent=root;ring.position.y=-.018;ring.material=m[4];ring.isPickable=false;meshes.push(ring);
 const blob=B.MeshBuilder.CreateDisc(name+" contact",{radius:.43,tessellation:12},scene);blob.parent=root;blob.rotation.x=Math.PI/2;blob.position.y=-.029;blob.scaling.y=.73;blob.material=blobMat;blob.isPickable=false;
 for(let mesh of meshes){mesh.receiveShadows=true;if(!small)shadow.addShadowCaster(mesh);}
 const actor={name,type,root,body,joints,walk:false,cycle:rnd()*6,route:null,small};
 actor.update=(dt,now)=>{actor.cycle+=dt*(actor.walk?9:2);let u=actor.cycle;actor.body.position.y=actor.walk?Math.abs(Math.sin(u))*.055:Math.sin(u)*.018;for(let j of joints){j.leg.rotation.x=actor.walk?Math.sin(u)*j.s*.47:0;j.arm.rotation.x=(isZ?-.95:0)+(actor.walk?-Math.sin(u)*j.s*.45:Math.sin(u)*.09);j.arm.rotation.z=j.s*(isZ?.08:.11);}if(isZ)actor.body.rotation.z=Math.sin(u*.72)*.045;};
 return actor;
}
const player=createActor("Überlebender","player",fieldWorld[0]);
const npc=createActor("NPC","npc",fieldWorld[43]);npc.root.rotation.y=1.1;
const zombies=[createActor("Zombie I","zombie",fieldWorld[29]),createActor("Zombie II","zombie2",fieldWorld[5])];
let actors=[player,npc,...zombies],playerField=0,remaining=3,moving=false,walkState=null,patrolTime=0;
function makeWalk(actor,pts,speed,onDone){let lengths=[],total=0;for(let i=1;i<pts.length;i++){let d=B.Vector3.Distance(pts[i],pts[i-1]);lengths.push(d);total+=d;}return{actor,pts,lengths,total,d:0,speed,onDone};}
function updateWalk(w,dt){w.d=Math.min(w.total,w.d+w.speed*dt);let i=0,d=w.d;while(i<w.lengths.length-1&&d>w.lengths[i])d-=w.lengths[i++];let a=w.pts[i],b=w.pts[i+1];let t=w.lengths[i]>0?d/w.lengths[i]:1;w.actor.root.position.copyFrom(B.Vector3.Lerp(a,b,t));w.actor.root.position.y=.12;let direction=b.subtract(a);if(direction.lengthSquared()>.0001)w.actor.root.rotation.y=Math.atan2(direction.x,direction.z);w.actor.walk=w.d<w.total;return w.d>=w.total;}
function selectField(id){if(stress){notify("Lasttest zuerst ausschalten.");return;}if(moving)return;if(id===playerField){notify((D.names[id]||"Feld "+fmt(id))+" · aktueller Standort");return;}let map=routeMap(playerField,remaining),route=map.get(id);if(!route){notify(remaining?"Dieses Feld ist außerhalb deiner Reichweite.":"Würfle den W6 für weitere Schritte.");return;}moving=true;const source=playerField,pts=pathGeometry(route,source);let acc=0;const stops=route.map((target,i)=>{const a=i?route[i-1]:source,ep=edgePoints(a,target);for(let j=1;j<ep.length;j++)acc+=B.Vector3.Distance(ep[j-1],ep[j]);return{target,d:acc};});walkState=makeWalk(player,pts,3.6,()=>{});walkState.stops=stops;walkState.next=0;setRoutes();notify("Weg nach "+fmt(id)+(D.names[id]?" · "+D.names[id]:""));}
let toastTimer=0;function notify(message){$("toast").textContent=message;$("toast").classList.add("visible");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("visible"),2300);}
function pollPlayer(dt){if(!walkState)return;let done=updateWalk(walkState,dt);while(walkState.next<walkState.stops.length&&walkState.d>=walkState.stops[walkState.next].d-1e-4){playerField=walkState.stops[walkState.next++].target;remaining=Math.max(0,remaining-1);setRoutes();}if(done){playerField=walkState.stops.at(-1).target;player.root.position.copyFrom(fieldWorld[playerField]);player.root.position.y=.12;walkState=null;moving=false;player.walk=false;setRoutes();notify((D.names[playerField]||"Feld "+fmt(playerField))+" · erreicht");}}
const patrols=[{actor:zombies[0],path:[29,65,29,20,29],i:0,w:null,wait:2.5},{actor:zombies[1],path:[5,28,5,14,43,14,5],i:0,w:null,wait:1},{actor:npc,path:[43,53,43,73,43],i:0,w:null,wait:4}];
function pollPatrol(dt){for(let p of patrols){if(!patrol){p.actor.walk=false;continue;}if(p.w){if(updateWalk(p.w,dt)){p.w=null;p.i=(p.i+1)%(p.path.length-1);p.wait=1.5+rnd()*2.2;}}else{p.wait-=dt;if(p.wait<=0)p.w=makeWalk(p.actor,edgePoints(p.path[p.i],p.path[p.i+1]),p.actor===npc?1.5:p.actor===zombies[0]?1.7:1.05,()=>{});}}}
let stressCreated=false,stressActors=[],savedCamera=null;
function setupStress(){if(stressCreated)return;stressCreated=true;
 const ground=box("load test ground",0,-1.15,0,139,.45,119,earth,0,false,false);stressParts.push(ground);
 const house=B.MeshBuilder.CreateBox("instanced load test bodies",{size:1},scene);house.material=stressBody;house.isPickable=false;
 const roof=B.MeshBuilder.CreateCylinder("instanced load test roofs",{diameterTop:0,diameterBottom:Math.SQRT2,height:1,tessellation:4},scene);roof.material=stressRoof;roof.isPickable=false;// Instanced proxies intentionally use simplified heights and roofs.
 let cells=[];for(let j=0;j<28;j++)for(let i=0;i<32;i++){let x=(i-15.5)*4.1,z=(j-13.5)*4.1;if(Math.abs(x)<boardW/2+2.7&&Math.abs(z)<boardH/2+2.7)continue;cells.push([x,z]);}
 for(let i=cells.length-1;i>0;i--){let j=Math.floor(rnd()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]];}
 let bm=[],rm=[];
 for(let i=0;i<D.stress.length;i++){let p=cells[i],d=D.stress[i],w=clamp(d[0]*scale,.7,3.55),l=clamp(d[1]*scale,.7,3.55),h=1.1+rnd()*1.7,yaw=choose([0,Math.PI/2,Math.PI/8,-Math.PI/8]),rot=B.Quaternion.RotationAxis(up,yaw);bm.push(B.Matrix.Compose(V(w,h,l),rot,V(p[0],h/2-.90,p[1])));rm.push(B.Matrix.Compose(V(w*1.04,.7,l*1.04),B.Quaternion.RotationAxis(up,yaw+Math.PI/4),V(p[0],h-.90+.35,p[1])));}
 for(let m of bm)house.thinInstanceAdd(m,false);house.thinInstanceBufferUpdated("matrix");
 for(let m of rm)roof.thinInstanceAdd(m,false);roof.thinInstanceBufferUpdated("matrix");
 house.thinInstanceRefreshBoundingInfo();roof.thinInstanceRefreshBoundingInfo();stressParts.push(house,roof);
 for(let i=0;i<12;i++){
  const a=createActor("Lastfigur "+(i+1),i%3===0?"player":"zombie",V(0,.1,0),true);a.root.scaling.setAll(.72);a.root.getChildMeshes().forEach(m=>{m.isPickable=false;});a.root.setEnabled(false);stressActors.push(a);
 }
}
function toggleStress(force){if(moving){notify("Warte, bis die Figur angekommen ist.");return;}if(measuring){notify("Messung zuerst stoppen.");return;}let val=force??!stress;if(val===stress)return;
 if(val){setupStress();savedCamera={half:camHalf,alpha:camAlpha,beta:camBeta,target:camTarget.clone(),follow};stress=true;for(let m of stressParts)m.setEnabled(true);for(let a of stressActors)a.root.setEnabled(true);camTarget=V(0,0,0);camHalf=76;follow=false;notify("Lasttest: 598 Gebäude · 16 Figuren");}
 else{stress=false;for(let m of stressParts)m.setEnabled(false);for(let a of stressActors)a.root.setEnabled(false);if(savedCamera){camHalf=savedCamera.half;camAlpha=savedCamera.alpha;camBeta=savedCamera.beta;camTarget=savedCamera.target;follow=savedCamera.follow;}else overview();notify("Kirchenviertel");}
 $("stressBtn").classList.toggle("active",stress);$("stressBtn").setAttribute("aria-pressed",String(stress));$("stressLabel").textContent=stress?"598 Häuser":"Aus";$("mapText").textContent=stress?"LASTTEST · 598 GEBÄUDE":"KIRCHENVIERTEL";$("mapTag").querySelector("span:last-child").textContent=stress?"16 FIGUREN":"14 FELDER";$("followToggle").checked=follow;$("rollBtn").disabled=stress||moving;
}
let hour=14,targetHour=14,visualPalette=null,autoTime=false;
const lightKeys=[
 {h:0,bg:"#142330",sky:"#b0c9f8",sun:"#849ac3",hi:.49,si:.40,ground:"#34444c",lamp:1},
 {h:6,bg:"#283b46",sky:"#b9c9de",sun:"#e7c196",hi:.62,si:.72,ground:"#4d5852",lamp:.2},
 {h:8,bg:"#253941",sky:"#e0e6dc",sun:"#fff0d6",hi:.64,si:.84,ground:"#647464",lamp:0},
 {h:14,bg:"#25343b",sky:"#e4ece4",sun:"#fff0cf",hi:.62,si:1.0,ground:"#596b58",lamp:0},
 {h:18,bg:"#34363d",sky:"#d7c8bb",sun:"#ffd29a",hi:.56,si:.83,ground:"#62584b",lamp:.30},
 {h:19.5,bg:"#462e36",sky:"#c3a9bc",sun:"#ffb16e",hi:.5,si:.73,ground:"#725044",lamp:1},
 {h:22,bg:"#142330",sky:"#afc9f7",sun:"#8baddb",hi:.49,si:.43,ground:"#354557",lamp:1},
 {h:24,bg:"#142330",sky:"#b0c9f8",sun:"#849ac3",hi:.49,si:.40,ground:"#34444c",lamp:1}
];
function preset(h){h=(h+24)%24;let i=0;while(i<lightKeys.length-2&&h>lightKeys[i+1].h)i++;let a=lightKeys[i],b=lightKeys[i+1],t=(h-a.h)/(b.h-a.h);return{bg:B.Color3.Lerp(C(a.bg),C(b.bg),t),sky:B.Color3.Lerp(C(a.sky),C(b.sky),t),sun:B.Color3.Lerp(C(a.sun),C(b.sun),t),ground:B.Color3.Lerp(C(a.ground),C(b.ground),t),hi:lerp(a.hi,b.hi,t),si:lerp(a.si,b.si,t),lamp:lerp(a.lamp,b.lamp,t)};}
function updateLighting(dt,instant=false){if(autoTime)targetHour=6+((targetHour-6+dt*.83+18)%18);hour=targetHour;let p=preset(hour);if(!visualPalette||instant)visualPalette=p;else{let t=1-Math.exp(-dt*3.1);for(let k of ["bg","sky","sun","ground"])visualPalette[k]=B.Color3.Lerp(visualPalette[k],p[k],t);for(let k of ["hi","si","lamp"])visualPalette[k]=lerp(visualPalette[k],p[k],t);}let v=visualPalette;scene.clearColor=new B.Color4(v.bg.r,v.bg.g,v.bg.b,1);hemi.diffuse=v.sky;hemi.groundColor=v.ground;hemi.intensity=v.hi;sun.diffuse=v.sun;sun.intensity=v.si;lampPoolMat.alpha=v.lamp*.25;lampMat.emissiveColor=C("#e8bf68").scale(v.lamp);lampMat.diffuseColor=B.Color3.Lerp(C("#756e52"),C("#f8ce78"),v.lamp);let h=Math.floor(hour)%24,m=Math.floor((hour%1)*60);$("timeLabel").textContent=String(h).padStart(2,"0")+":"+String(m).padStart(2,"0");let n=h>=22||h<6?"Nacht":h>=18?"Dämmerung":h<8?"Morgen":"Tag";$("timeName").textContent=autoTime?"Auto · "+n:n;$("timeIcon").textContent=n==="Nacht"?"☾":n==="Dämmerung"?"◒":"☀";}
function setTime(value){autoTime=value==="auto";if(!autoTime)targetHour=+value;else if(targetHour>=24||targetHour<6)targetHour=6;document.querySelectorAll("[data-hour]").forEach(b=>b.classList.toggle("active",b.dataset.hour===String(value)));notify(autoTime?"Automatischer Tag-Nacht-Wechsel (nur Grafik)": "Licht: "+(targetHour>21?"Nacht":targetHour>=18?"Dämmerung":"Tag"));}
function applyQuality(q){quality=q;let dpr=window.devicePixelRatio||1,cap=q==="low"?1:q==="high"?2:1.25;engine.setHardwareScalingLevel(1/Math.min(cap,dpr));sun.shadowEnabled=q==="high"&&!stress;shadow.filteringQuality=q==="high"?B.ShadowGenerator.QUALITY_MEDIUM:B.ShadowGenerator.QUALITY_LOW;engine.resize();resizeCamera();document.querySelectorAll("[data-quality]").forEach(b=>b.classList.toggle("active",b.dataset.quality===q));$("resolution").textContent="Renderauflösung: "+engine.getRenderWidth()+" × "+engine.getRenderHeight()+" px";notify("Grafikqualität: "+({low:"Sparsam",standard:"Standard",high:"Hoch"}[q]));}
function resizeCamera(){const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight),h=camHalf*(aspect<1?1/aspect:1);camera.orthoTop=h;camera.orthoBottom=-h;camera.orthoLeft=-h*aspect;camera.orthoRight=h*aspect;}
function constrainTarget(){const max=stress?70:24;camTarget.x=clamp(camTarget.x,-max,max);camTarget.z=clamp(camTarget.z,-max,max);camTarget.y=0;}
function disableFollow(){follow=false;$("followToggle").checked=false;}
function overview(){camTarget=V(boardCenter.x,0,boardCenter.z);camHalf=stress?76:compact()?21.5:24.5;camAlpha=Math.PI*.22;camBeta=compact()?1.05:.90;disableFollow();}
function focus(){if(stress){toggleStress(false);if(stress)return;}follow=true;$("followToggle").checked=true;camTarget=player.root.position.clone();camTarget.y=0;camHalf=15.3;}
function zoom(f){camHalf=clamp(camHalf*f,stress?24:7.8,stress?115:37);}
function pan(dx,dy){disableFollow();let right=camera.getDirection(B.Axis.X),forward=camera.getDirection(B.Axis.Y);right.y=0;forward.y=0;right.normalize();forward.normalize();let u=2*camHalf/Math.max(canvas.clientHeight,1)*(canvas.clientWidth/canvas.clientHeight<1?canvas.clientHeight/canvas.clientWidth:1);camTarget.subtractInPlace(right.scale(dx*u));camTarget.addInPlace(forward.scale(dy*u/Math.max(.35,Math.cos(camBeta))));constrainTarget();}
let tracking=0;
function updateCamera(dt){if(moving)tracking=.75;else tracking=Math.max(0,tracking-dt);if(follow&&!stress&&(moving||tracking>0)){const p=player.root.position;camTarget.x=lerp(camTarget.x,p.x,1-Math.exp(-dt*3.4));camTarget.z=lerp(camTarget.z,p.z,1-Math.exp(-dt*3.4));}camera.target.copyFrom(camTarget);camera.alpha=camAlpha;camera.beta=camBeta;camera.radius=83;resizeCamera();}
const projectedFields=new Map(),identity=B.Matrix.Identity();
function labelProjection(){projectedFields.clear();if(!showLabels||stress){$("fieldLabels").style.display="none";return;}$("fieldLabels").style.display="";let viewport=camera.viewport.toGlobal(engine.getRenderWidth(),engine.getRenderHeight()),m=scene.getTransformMatrix(),r=canvas.getBoundingClientRect(),rx=r.width/engine.getRenderWidth(),ry=r.height/engine.getRenderHeight();for(let [id,p] of Object.entries(fieldWorld)){let q=B.Vector3.Project(p,identity,m,viewport),b=fieldButtons[id],x=q.x*rx,y=q.y*ry,visible=q.z>=0&&q.z<=1&&x>-22&&x<r.width+22&&y>-22&&y<r.height+22;b.style.display=visible?"grid":"none";if(visible){b.style.transform="translate3d("+Math.round(x-22)+"px,"+Math.round(y-17)+"px,0)";projectedFields.set(+id,{x,y:y+5});}}}
let pointers=new Map(),gesture=null,single=null,hadMulti=false;
function pairGesture(){let [a,b]=[...pointers.values()];return{dist:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2};}
canvas.addEventListener("pointerdown",e=>{if(e.button!==0&&e.button!==1&&e.button!==2)return;canvas.setPointerCapture?.(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===1){single={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false,pan:e.shiftKey||e.button!==0};hadMulti=false;}else{hadMulti=true;single=null;if(pointers.size===2)gesture=pairGesture();}e.preventDefault();});
canvas.addEventListener("pointermove",e=>{if(!pointers.has(e.pointerId))return;let p=pointers.get(e.pointerId);p.x=e.clientX;p.y=e.clientY;if(pointers.size===2){let now=pairGesture();if(gesture&&gesture.dist>8&&now.dist>8){zoom(gesture.dist/now.dist);pan(now.x-gesture.x,now.y-gesture.y);}gesture=now;}else if(pointers.size===1&&single&&!hadMulti){let dx=e.clientX-single.lastX,dy=e.clientY-single.lastY;single.lastX=e.clientX;single.lastY=e.clientY;if(Math.hypot(e.clientX-single.x,e.clientY-single.y)>5)single.moved=true;if(single.moved){if(single.pan)pan(dx,dy);else{camAlpha-=dx*.009;camBeta=clamp(camBeta-dy*.006,.52,1.22);}}}e.preventDefault();});
function onPointerEnd(e,cancel=false){let tap=!cancel&&pointers.size===1&&single&&!single.moved&&!hadMulti;let p=pointers.get(e.pointerId);pointers.delete(e.pointerId);if(tap&&p&&!stress){let rect=canvas.getBoundingClientRect();let x=e.clientX-rect.left,y=e.clientY-rect.top,nearest=null,dist=24;for(let [id,p] of projectedFields){let d=Math.hypot(p.x-x,p.y-y);if(d<dist){dist=d;nearest=id;}}if(nearest!==null)selectField(nearest);else{let pick=scene.pick(x,y,m=>m.metadata?.field!==undefined,false,camera);if(pick?.hit)selectField(pick.pickedMesh.metadata.field);}}
 if(pointers.size<2)gesture=null;if(pointers.size===0){single=null;hadMulti=false;}e.preventDefault();}
canvas.addEventListener("pointerup",e=>onPointerEnd(e));canvas.addEventListener("pointercancel",e=>onPointerEnd(e,true));canvas.addEventListener("contextmenu",e=>e.preventDefault());canvas.addEventListener("wheel",e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.0012));},{passive:false});
canvas.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-","="].includes(e.key)){e.preventDefault();if(e.key==="ArrowLeft")camAlpha+=.15;if(e.key==="ArrowRight")camAlpha-=.15;if(e.key==="ArrowUp")camBeta=clamp(camBeta-.09,.52,1.22);if(e.key==="ArrowDown")camBeta=clamp(camBeta+.09,.52,1.22);if(e.key==="+"||e.key==="=")zoom(.88);if(e.key==="-")zoom(1.13);}});
$("rotLeft").onclick=()=>camAlpha+=Math.PI/6;$("rotRight").onclick=()=>camAlpha-=Math.PI/6;$("zoomIn").onclick=()=>zoom(.82);$("zoomOut").onclick=()=>zoom(1.22);$("focusBtn").onclick=focus;$("overviewBtn").onclick=overview;
$("rollBtn").onclick=()=>{if(moving||stress)return;remaining=1+Math.floor(Math.random()*6);setRoutes();notify("W6: "+remaining+" · Wähle dein Zielfeld");};
$("stressBtn").onclick=()=>toggleStress();
$("timeButton").onclick=()=>{if(autoTime)setTime(14);else setTime(targetHour<18?19.5:targetHour<22?23:14);};
document.querySelectorAll("[data-hour]").forEach(b=>b.onclick=()=>setTime(b.dataset.hour));document.querySelectorAll("[data-quality]").forEach(b=>b.onclick=()=>{if(measuring){notify("Messung zuerst stoppen.");return;}applyQuality(b.dataset.quality);});
$("patrolToggle").onchange=e=>patrol=e.target.checked;$("followToggle").onchange=e=>{follow=e.target.checked;if(follow&&!stress){camTarget=player.root.position.clone();camTarget.y=0;}};$("labelsToggle").onchange=e=>showLabels=e.target.checked;
const closePanels=()=>{for(let id of ["settings","results","about"])$(id).hidden=true;};
$("settingsBtn").onclick=()=>{let open=$("settings").hidden;closePanels();$("settings").hidden=!open;};$("closeSettings").onclick=()=>$("settings").hidden=true;$("closeResults").onclick=()=>$("results").hidden=true;$("closeAbout").onclick=()=>$("about").hidden=true;$("aboutBtn").onclick=()=>{closePanels();$("about").hidden=false;};
$("portraitDismiss").onclick=()=>$("portraitHint").classList.add("dismissed");
$("resetBtn").onclick=()=>{if(measuring)finishMeasure(false);if(moving){walkState=null;moving=false;player.walk=false;}if(stress)toggleStress(false);playerField=0;remaining=3;player.root.position.copyFrom(fieldWorld[0]);player.root.position.y=.12;for(let p of patrols){p.i=0;p.w=null;p.wait=2+rnd()*3;p.actor.root.position.copyFrom(fieldWorld[p.path[0]]);p.actor.root.position.y=.12;p.actor.walk=false;}patrol=true;showLabels=true;$("patrolToggle").checked=true;$("labelsToggle").checked=true;overview();follow=true;$("followToggle").checked=true;setTime(14);setRoutes();closePanels();notify("Test neu gestartet");};
let fpsTime=performance.now(),fpsCount=0,fpsShown=0,measuring=null,lastReport=null;
function startMeasure(){if(measuring){finishMeasure(false);return;}closePanels();const now=performance.now();measuring={start:now,last:now,frames:0,frameTimes:[],windows:[],wStart:now,wFrames:0,mode:stress?"Lasttest (598 Gebäude, 16 Figuren)":"Kirchenviertel (9 Gebäude, 4 Figuren)",quality,renderW:engine.getRenderWidth(),renderH:engine.getRenderHeight(),hour:targetHour,auto:autoTime};$("measureBtn").classList.add("active");$("measureLabel").textContent="60 s";notify("Messung läuft 60 Sekunden. Du kannst Kamera und Figuren testen.");}
function finishMeasure(complete=true){if(!measuring)return;let m=measuring,elapsed=(performance.now()-m.start)/1000;measuring=null;$("measureBtn").classList.remove("active");$("measureLabel").textContent="60 s";if(!complete){notify("Messung abgebrochen.");return;}let f=m.frameTimes.sort((a,b)=>a-b),avg=m.frames/elapsed,low=m.windows.length?Math.min(...m.windows):avg,p95=f.length?f[Math.min(f.length-1,Math.floor(f.length*.95))]:0;lastReport={avg:avg.toFixed(1),low:low.toFixed(1),p95:p95.toFixed(1),res:m.renderW+" × "+m.renderH,mode:m.mode,quality:m.quality,elapsed:elapsed.toFixed(1),frames:m.frames};$("reportAvg").textContent=lastReport.avg;$("reportLow").textContent=lastReport.low;$("reportP95").textContent=lastReport.p95+" ms";$("reportRes").textContent=lastReport.res;$("reportMode").textContent=m.mode+" · "+m.quality;$("reportDetails").textContent=m.frames+" gerenderte Frames in "+lastReport.elapsed+" s. Niedrigste FPS = schlechtestes vollständiges 1-s-Fenster. Ziel: 60 FPS; möglichst stabil ≥30 FPS.";closePanels();$("results").hidden=false;}
$("measureBtn").onclick=startMeasure;
$("copyReport").onclick=async()=>{if(!lastReport)return;let r=lastReport,t="Rettigheim 3D V0.001 | "+r.mode+" | Qualität "+r.quality+" | "+r.res+" px | Ø "+r.avg+" FPS | min. 1s "+r.low+" FPS | p95 "+r.p95+" ms | "+r.elapsed+" s ("+r.frames+" Frames)";try{await navigator.clipboard.writeText(t);notify("Messwerte kopiert");}catch{let ta=document.createElement("textarea");ta.value=t;ta.style.cssText="width:100%;height:90px;user-select:text;touch-action:pan-y";$("results").append(ta);ta.focus();ta.select();notify("Messwerte markieren und kopieren");}};
function tickMetrics(now,raw){fpsCount++;if(now-fpsTime>=800){fpsShown=Math.round(fpsCount*1000/(now-fpsTime));$("fps").textContent=String(fpsShown);const dot=document.querySelector(".fps-dot");dot.classList.toggle("bad",fpsShown<30);dot.classList.toggle("ok",fpsShown>=30&&fpsShown<50);fpsCount=0;fpsTime=now;}
 if(measuring){const m=measuring;m.frames++;m.wFrames++;m.frameTimes.push(raw);if(now-m.wStart>=1000){m.windows.push(m.wFrames*1000/(now-m.wStart));m.wFrames=0;m.wStart=now;}let left=Math.max(0,Math.ceil(60-(now-m.start)/1000));$("measureLabel").textContent=left+" s";if(left<=0)finishMeasure(true);}}
let last=performance.now(),clock=0,ready=false,loadMs=0;
setRoutes();applyQuality("standard");updateLighting(0,true);setTime(14);updateCamera(0);
engine.runRenderLoop(()=>{
 if(document.hidden)return;
 const now=performance.now(),raw=now-last,dt=clamp(raw/1000,.0,.16);last=now;clock+=dt;
 pollPlayer(dt);pollPatrol(dt);for(let a of actors)a.update(dt,clock);
 if(stress)for(let [i,a] of stressActors.entries()){let x=-56+((clock*(i%3+1)*1.5+i*11)%112),z=-49+(i%6)*3.2+(i>=6?94:0);a.root.position.set(x,-.77,z);a.root.rotation.y=Math.PI/2;a.walk=true;a.update(dt,clock);}
 updateLighting(dt);updateCamera(dt);sun.shadowEnabled=quality==="high"&&!stress;
 scene.render();labelProjection();tickMetrics(now,raw);
 if(!ready){ready=true;loadMs=Math.round(performance.now()-startAt);$("loading").hidden=true;clearTimeout(toastTimer);$("toast").classList.remove("visible");}
});
window.addEventListener("resize",()=>{if(measuring)finishMeasure(false);engine.resize();resizeCamera();});document.addEventListener("visibilitychange",()=>{last=performance.now();fpsTime=last;fpsCount=0;if(document.hidden&&measuring)finishMeasure(false);});
engine.onContextLostObservable.add(()=>{if(measuring)finishMeasure(false);$("loading").hidden=false;$("loadingText").textContent="Grafikkontext verloren. Bitte Browser neu laden.";});
engine.onContextRestoredObservable.add(()=>{$("loading").hidden=true;last=performance.now();});
window.__rettigheim={scene,engine,data:D,inspect:()=>({version:"V0.001",playerField,remaining,moving,stress,quality,follow,renderWidth:engine.getRenderWidth(),renderHeight:engine.getRenderHeight(),fps:fpsShown,activeMeshes:scene.getActiveMeshes().length,babylon:B.Engine.Version,ready,meshes:scene.meshes.length,loadMs}),selectField,toggleStress,routeMap,reset:()=>$("resetBtn").click(),setTime,summary:()=>lastReport};
})();

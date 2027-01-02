
(function(){
"use strict";
const $=id=>document.getElementById(id);let B=window.BABYLON;
function fatal(s){parent.worldFailure?.(s);$("fatalText").textContent=s;$("fatal").hidden=false}
let canvas=$("world");const V=(x,y,z)=>new B.Vector3(x,y,z), C=h=>B.Color3.FromHexString(h);
let engine,scene;
try{engine=new B.Engine(canvas,false,{preserveDrawingBuffer:false,stencil:false,powerPreference:"high-performance"},false);scene=new B.Scene(engine);}catch(e){

fatal("Babylon.js benötigt WebGL. Bitte WebGL aktivieren und neu laden.");return}
scene.clearColor=new B.Color4(.11,.15,.13,1); scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogDensity=.00035;scene.fogColor=C("#27362f");
const camera=new B.ArcRotateCamera("orbit",-Math.PI/4,.91,125,V(0,0,0),scene);
// Only camera.js owns input. Keep ArcRotateCamera for its view matrix.
camera.detachControl();
camera.inputs.clear();
camera.fovMode=B.Camera.FOVMODE_VERTICAL_FIXED;
camera.inertia=0;
camera.minZ=.5;
camera.upperRadiusLimit=6000;
const controls=mapControls(canvas,camera,sampleHeight,wake);
const applyLight=createLights(B,V,C,scene);
let relief=true, landscape;

const RELIEF_DATA={};
let plinth, appearance, model, count, wallCount;
async function loadModel(){
 const response=await fetch("../spiel/zone/rettigheim.bin");
 if(!response.ok)throw Error("LGL-Modell fehlt");
 const buffer=await response.arrayBuffer();
 const header=new Uint32Array(buffer,0,4);
 [count,wallCount]=header;
 if(!count||!wallCount||!header[2]||header[3]!==vertexCount||buffer.byteLength!==16+4*(vertexCount+10*(wallCount+header[2])))throw Error("Modelldatei beschädigt");
 RELIEF_DATA.elevation=new Float32Array(buffer,16,vertexCount);
 model=new Float32Array(buffer,16+vertexCount*4);
 appearance=await loadAppearance(B,scene,model.length/10,wake);
 appearance.shader.setFloat("nightMode",night?1:0);
}
function makeBuildings(){
 for(let i=0;i<model.length;i+=10){
  const roof=i>=wallCount*10;
  const o=getBatch(roof?"roof":"wall");
  const base=relief?0:model[i], start=o.p.length/3;
  for(let j=i+1;j<i+10;j+=3)o.p.push(model[j],model[j+1]-base,model[j+2]);
  o.i.push(start,start+1,start+2);
 }
}
const HEIGHT_REF=140;
function sampleHeight(x,z){
 if(!RELIEF_DATA.elevation||!relief)return 0;
 return elevationAt(RELIEF_DATA.elevation,x,z,false)-HEIGHT_REF;
}
let meshes=[],batch=new Map(),dataset=false,world={span:100,target:V(0,0,0)},night=false,low=false;
function addMesh(m){meshes.push(m);m.isPickable=false}

function clear(){for(const m of meshes)m.dispose();meshes=[];batch.clear()}
function getBatch(key){if(!batch.has(key))batch.set(key,{p:[],i:[]});return batch.get(key)}

function flush(){
 for(const [key,o] of batch){
  if(!o.i.length)continue;
  const normals=[];
  B.VertexData.ComputeNormals(o.p,o.i,normals);
  const data=new B.VertexData();
  data.positions=o.p;
  data.indices=o.i;
  data.normals=normals;

  appearance.bind(data,key==="roof"?wallCount*3:0,key==="roof");
  const m=new B.Mesh(key,scene);
  data.applyToMesh(m);
  m.material=appearance.shader;
  m.freezeWorldMatrix();
  addMesh(m);
 }
 batch.clear();
}

function updateWorld(span,buildings,roads,title,text){flush();world={span:span,target:V(0,sampleHeight(0,0),0)};camera.lowerRadiusLimit=28;camera.upperRadiusLimit=zoomLimit();camera.maxZ=16000;scene.fogDensity=0.16/1997.64;setView(false);$("bCount").textContent=buildings;$("rCount").textContent=roads;$("status").textContent=title;$("source").textContent=text}
function zoomLimit(){
 return Math.min(4400,Math.max(3000,1600*canvas.clientHeight/Math.max(1,canvas.clientWidth)));
}
function setView(top,animate=false){
 controls.cancel();
 const aspect=Math.max(.5,canvas.clientWidth/Math.max(1,canvas.clientHeight));
 const f=Math.min(camera.fov,2*Math.atan(Math.tan(camera.fov/2)*aspect));
 const view={x:REGION.center[0],z:REGION.center[1],alpha:top?-Math.PI/2:-Math.PI/4,beta:top?.035:.94,
   radius:top?Math.max(1100,690/aspect)/Math.tan(camera.fov/2):world.span*.155/Math.tan(f/2)};
 if(animate) controls.fly(view);
 else controls.apply(view);
}
function showMap(){
 clear();
 makeBuildings();
 if(relief)plinth(appearance.shader,addMesh);
 landscape.build(RELIEF_DATA.elevation,relief,addMesh);
 landscape.mode(night);
 dataset=true;
 updateWorld(1500,count,REGION.roads,relief?"LoD2 · DGM1":"LoD2 · Eben",
   "Rettigheim · 1,28 km² · ALKIS-Stand April 2025");
}
$("relief").onclick=()=>{relief=!relief;$("relief").classList.toggle("active",relief);$("relief").textContent=relief?"Relief":"Eben";if(dataset){
 const saved=controls.state();
 showMap();
 controls.apply(saved);
}};
$("iso").onclick=$("reset").onclick=()=>setView(false,true);
$("top").onclick=()=>setView(true,true);
$("plus").onclick=()=>controls.zoom(.75);
$("minus").onclick=()=>controls.zoom(4/3);
$("church").onclick=()=>{
 if(!dataset)return;
 $("details").click();
 controls.cancel();
 controls.fly({x:-36,z:-51,alpha:-.85,beta:1.09,radius:80});
};
$("clock").onclick=()=>{
 night=!night;
 applyLight(night,landscape,appearance);
 $("clock").textContent=night?"☾ Nacht":"☀ Tag";
};
$("details").onclick=()=>{$("info").hidden=!$("info").hidden;$("details").setAttribute("aria-expanded",String(!$("info").hidden))};
$("low").onclick=()=>{
 low=!low;
 syncSize();
 $("low").textContent="Sparmodus: "+(low?"an":"aus");
};
// A hidden iframe may miss an entire animation window. Keep one redraw
// pending until a frame is actually presented, including after a modal.
let last=0, awakeUntil=0, pendingFrame=true;
function wake(){pendingFrame=true;awakeUntil=performance.now()+900}
for(const event of ["pointerdown","pointermove","pointerup","wheel","keydown","click","resize","pageshow","focus"])window.addEventListener(event,wake);
// Safari can finish layout after orientationchange or a toolbar resize.
let lastWidth=0,lastHeight=0, sizeFrame=0;
function syncSize(){
 const rect=canvas.getBoundingClientRect();
 if(!rect.width || !rect.height)return;
 const scale=low?2/3:(window.mapScale||1);
 const width=Math.max(1,Math.round(rect.width*scale));
 const height=Math.max(1,Math.round(rect.height*scale));
 if(rect.width!==lastWidth || rect.height!==lastHeight)controls.cancel();
 lastWidth=rect.width;
 lastHeight=rect.height;
 engine.setSize(width,height);
 camera.upperRadiusLimit=zoomLimit();
 scene.activeCamera.getProjectionMatrix(true);
 wake();
}
function queueSize(){
 cancelAnimationFrame(sizeFrame);
 sizeFrame=requestAnimationFrame(syncSize);
}
for(const event of ["resize","orientationchange","pageshow"])window.addEventListener(event,queueSize);
window.visualViewport?.addEventListener("resize",queueSize);
if(window.ResizeObserver)new ResizeObserver(queueSize).observe(canvas);
syncSize();
canvas.addEventListener("webglcontextrestored",wake);
scene.onNewMeshAddedObservable.add(wake);
scene.onBeforeRenderObservable.add(()=>{
 if(dataset)landscape.update(scene.activeCamera,low,night);
 details?.update(scene.activeCamera,night,relief);
});
let view,sky,details;
engine.runRenderLoop(()=>{
 if(view?.covered)return;
 if(!pendingFrame&&!view?.moving&&performance.now()>awakeUntil&&!view?.measuring&&(view?.clay||!sky?.due(low))){$("fps").textContent="–";return}
 pendingFrame=false;
 if(!view?.streetActive)controls.tick();
 view?.tick();
 scene.render();
 view?.draw();
 $("needle").style.transform="rotate("+(-camera.alpha*180/Math.PI-90)+"deg)";
 $("iso").classList.toggle("active",camera.beta>.05);
 $("top").classList.toggle("active",camera.beta<=.05);
 if(performance.now()-last>700){
   $("fps").textContent=Math.round(engine.getFps());
   last=performance.now();
 }
});
Promise.all([loadModel(),loadLandscape(B,scene,wake),loadPlinth(B,scene)]).then(([,loaded,base])=>{
 landscape=loaded;plinth=base;
 showMap();
 wake();
 const ctx={B,scene,camera,canvas,controls,sampleHeight,wake,engine,syncSize,roadHeight:(x,z)=>elevationAt(RELIEF_DATA.elevation,x,z,true)-140.31};
 sky=ctx.sky=createSky(B,scene,wake);
 ctx.lighting=createStreetLights(B,scene,landscape,appearance);
 const pieces=createView(ctx);
 view=window.__rettigheim=createBoard(ctx,pieces);
 parent.RTG3D?.ready();
 // The game remains available on slow connections and without optional geometry.
 createArchitecture(B,scene,wake,appearance.atlas).then(layer=>{
   details=ctx.details=layer;
   view.applyClay();
   wake();
 }).catch(err=>console.warn('Zusatzdetails',err));
 scene.executeWhenReady(wake);
}).catch(e=>fatal(e.message));
})();

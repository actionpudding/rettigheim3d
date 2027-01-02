// Exercise the shipped interpolation, height sampling and cancellation on
// every edge with a deterministic clock and the actual DGM grid.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context={};
vm.createContext(context);
const source=f=>fs.readFileSync(f,'utf8');
vm.runInContext(['board.js','geo/sightlines.js','../spiel/zone/region.js','renderer/environment.js','renderer/streetCamera.js']
 .map(source).join('\n')+'\nObject.assign(this,{BOARD,StreetData,vertexCount,elevationAt,createStreetCamera});',context);
const {BOARD,StreetData,vertexCount,elevationAt,createStreetCamera}=context;
const file=fs.readFileSync('../spiel/zone/rettigheim.bin');
const dgm=new Float32Array(file.buffer,file.byteOffset+16,vertexCount);
const roadHeight=(x,z)=>elevationAt(dgm,x,z,true)-140.31;
let now=0;
const noop=()=>{},target={addEventListener:noop};
Object.assign(context,{performance:{now:()=>now},matchMedia:()=>({matches:false}),window:target,document:target});
const B={Vector3:{Zero:()=>({set(x,y,z){Object.assign(this,{x,y,z})}})},
 FreeCamera:class {constructor(name,pos){this.position=pos;this.rotation={};this.inputs={clear:noop}}getProjectionMatrix(){}}};
const street=createStreetCamera({B,scene:{},controls:{cancel:noop},wake:noop,roadHeight,canvas:target},noop);
street.enable(true);
const sync=(pos,next)=>street.sync({pos,exits:[next],actors:[],current:0,phase:'move'});
function check(x,z,yaw){
 const q=street.inspect();
 assert(Math.hypot(q.x-x,q.z-z)<1e-6);
 assert(Math.abs(q.height-1.7)<1e-6);
 assert.equal(q.yaw,yaw);
}
(async()=>{
 let count=0,samples=0;
 for(const key in BOARD.paths){
  const pair=key.split('-').map(Number);
  for(const [a,b] of [pair,pair.slice().reverse()]){
   const line=StreetData.track[key]||BOARD.paths[key];
   sync(a,b);
   const {yaw}=street.inspect();
   check(...BOARD.fields[a],yaw);
   const start=now,accepted=street.ride(a,b);
   assert(street.moving);
   assert.equal(await street.ride(a,b),false);
   while(street.moving){
    now+=16;
    street.tick();
    const q=street.inspect();
    assert(Math.abs(q.height-1.7)<1e-6);
    assert.equal(q.yaw,yaw);
    assert(line.some(([x,z],i)=>{
     if(!i)return false;
     const [u,v]=line[i-1];
     return Math.abs(Math.hypot(x-u,z-v)-Math.hypot(q.x-u,q.z-v)-Math.hypot(q.x-x,q.z-z))<1e-6;
    }));
    samples++;
    assert(now-start<=736);
   }
   assert(await accepted);
   check(...BOARD.fields[b],yaw);
   const aborted=street.ride(a,b);
   now+=170;street.tick();street.cancel();
   assert.equal(await aborted,false);
   check(...BOARD.fields[a],yaw);
   count++;
  }
 }
 sync(0,14);
 assert.equal(await street.ride(0,12),false);
 console.log(count,'directed rides + cancellations,',samples,'positions verified');
})().catch(err=>{console.error(err);process.exitCode=1});

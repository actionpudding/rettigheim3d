'use strict';
// This is a fixed eye on the road graph. No Babylon keyboard, pan, inertia
// or gravity input is attached. Only pointer drags change the viewing angles.
function createStreetCamera({B,scene,camera,canvas,controls,roadHeight,wake},tap){
  const eye=new B.FreeCamera('Ego',B.Vector3.Zero(),scene);
  eye.inputs.clear();
  eye.inertia=0;
  eye.minZ=.12;
  eye.maxZ=1350;
  eye.fov=.99;
  eye.rotation.x=.09;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  const pointers=new Set();
  let active=false,state,gesture,flight,initialized=false,torch=false;
  const V=B.Vector3;
  const paths=new Map();
  function track(a,b){
    const key=Math.min(a,b)+'-'+Math.max(a,b);
    if(!BOARD.paths[key])return null;
    if(!paths.has(key)){
      const pts=StreetData.track[key]||BOARD.paths[key];
      const segments=[];
      let length=0;
      for(let i=1;i<pts.length;i++){
        const [x,z]=pts[i-1],[u,v]=pts[i];
        const d=Math.hypot(u-x,v-z);
        if(d>0)segments.push({x,z,dx:u-x,dz:v-z,d,start:length});
        length+=d;
      }
      paths.set(key,{segments,length});
    }
    return paths.get(key);
  }
  function place(x,z){
    eye.position.set(x,roadHeight(x,z)+1.70,z);
  }
  function atField(){
    if(state)place(...BOARD.fields[state.pos]);
  }
  function end(success){
    if(!flight)return;
    const {resolve}=flight;
    flight=null;
    if(!success)atField();
    resolve(success);
    wake();
  }
  function ride(a,b){
    const path=track(a,b);
    if(!active||!path||flight||state.pos!==a)return Promise.resolve(false);
    if(reduced.matches)return Promise.resolve(true);
    return new Promise(resolve=>{
      flight={path,a,b,start:performance.now(),duration:clamp(path.length*16,380,720),resolve};
      wake();
    });
  }
  function tick(){
    if(!active)return;
    if(flight){
      const {path,a,b,start,duration}=flight;
      const t=clamp((performance.now()-start)/duration,0,1);
      const s=t*t*(3-2*t);
      const d=(a<b?s:1-s)*path.length;
      const seg=path.segments.find(v=>v.start+v.d>=d)||path.segments.at(-1);
      const f=clamp((d-seg.start)/seg.d,0,1);
      place(seg.x+seg.dx*f,seg.z+seg.dz*f);
      if(t>=1)end(true);
      wake();
    }
    // Environment LOD tracks alpha/beta on both camera types.
    eye.alpha=eye.rotation.y;
    eye.beta=eye.rotation.x;
  }
  function direction(id){
    const [x,z]=BOARD.fields[state.pos],[u,v]=BOARD.fields[id];
    return Math.atan2(u-x,v-z);
  }
  function sync(s){
    if(state&&(s.current!==state.current||s.pos!==state.pos||s.phase!==state.phase)){
      end(false);
      gesture=null;
    }
    state=s;
    if(!initialized && state.exits?.length){
      eye.rotation.y=direction(state.exits[0]);
      initialized=true;
    }
    if(!flight)atField();
    torch=s.light==='night'&&s.actors.some(p=>p.kind==='player'&&p.index===s.current&&p.flashlight);
  }
  function cancel(){
    pointers.clear();
    gesture=null;
    end(false);
  }
  function enable(on){
    cancel();
    controls.cancel();
    active=on;
    if(on)atField();
    scene.activeCamera=on?eye:camera;
    scene.activeCamera.getProjectionMatrix(true);
    wake();
  }
  function handle(e){
    if(!active)return;
    e.stopImmediatePropagation();
    if(e.cancelable)e.preventDefault();
    if(e.type==='wheel')return;
    if(e.type==='pointerdown'){
      if(e.button!==0)return;
      pointers.add(e.pointerId);
      canvas.setPointerCapture(e.pointerId);
      gesture=pointers.size===1&&e.isPrimary?{
        id:e.pointerId,x:e.clientX,y:e.clientY,yaw:eye.rotation.y,
        pitch:eye.rotation.x,time:e.timeStamp,drag:false
      }:null;
      return;
    }
    const g=gesture;
    if(e.type!=='pointermove')pointers.delete(e.pointerId);
    if(!g||g.id!==e.pointerId)return;
    const dx=e.clientX-g.x,dy=e.clientY-g.y;
    if(Math.hypot(dx,dy)>6)g.drag=true;
    if(e.type==='pointermove'){
      if(!g.drag)return;
      const rate=2.3/Math.max(300,Math.min(canvas.clientWidth,canvas.clientHeight));
      eye.rotation.y=wrap(g.yaw-dx*rate);
      eye.rotation.x=clamp(g.pitch-dy*rate,-1.34,1.43);
      wake();
      return;
    }
    gesture=null;
    if(e.type==='pointerup'&&!g.drag&&!flight&&e.timeStamp-g.time<380)tap(e.clientX,e.clientY);
  }
  for(const name of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','wheel']){
    canvas.addEventListener(name,handle,{capture:true,passive:false});
  }
  for(const name of ['blur','pagehide'])window.addEventListener(name,cancel);
  window.addEventListener('resize',()=>{gesture=null});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
  return {sync,enable,tick,ride,cancel,direction,eye,
    get active(){return active},
    get moving(){return !!flight},
    get torch(){return active&&torch},
    inspect(){
      const {x,y,z}=eye.position;
      return {x,y,z,height:y-roadHeight(x,z),yaw:eye.rotation.y,pitch:eye.rotation.x,
        moving:!!flight,torch:active&&torch};
    }};
}

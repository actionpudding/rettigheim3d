"use strict";

function mapControls(canvas, camera, height, wake) {
  const active = new Map();
  const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
  const distance = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
  const mid = (a,b) => ({x:(a.x+b.x)/2, y:(a.y+b.y)/2});
  const angle = (a,b) => Math.atan2(b.y-a.y, b.x-a.x);
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const state = () => ({
    x:camera.target.x, z:camera.target.z, alpha:camera.alpha,
    beta:camera.beta, radius:camera.radius
  });
  let gesture, tap, animation;

  function apply(s) {
    const [x,z] = limitTarget(s.x,s.z);
    camera.target.set(x,height(x,z),z);
    camera.alpha = s.alpha;
    camera.beta = clamp(s.beta,.035,1.12);
    camera.radius = clamp(s.radius,camera.lowerRadiusLimit,camera.upperRadiusLimit);
    wake();
  }

  // Construct the screen ray in the camera basis of the requested pose.
  // Poses include the frozen gesture start and the proposed pinch/rotation.
  function planeHit(p,s) {
    const rect=canvas.getBoundingClientRect();
    const projection=camera.getProjectionMatrix().m;
    const u=(2*(p.x-rect.left)/rect.width-1)/projection[0];
    const v=(1-2*(p.y-rect.top)/rect.height)/projection[5];
    const c=Math.cos(s.alpha), sin=Math.sin(s.alpha);
    const h=Math.sin(s.beta), k=Math.cos(s.beta);
    // Relative to the target, the interaction plane is y=0.
    const eye={x:s.radius*h*c,y:s.radius*k,z:s.radius*h*sin};
    const ray={x:-(h+v*k)*c-u*sin,y:-k+v*h,z:-(h+v*k)*sin+u*c};
    if(ray.y>=-1e-6)return null;
    const t=-eye.y/ray.y;
    return {x:eye.x+t*ray.x,z:eye.z+t*ray.z,ray};
  }

  function anchored(start,next,from,to) {
    const a=planeHit(from,start), b=planeHit(to,next);
    if(!a || !b)return;
    const x=start.x+a.x-b.x, z=start.z+a.z-b.z;
    // Following the terrain moves the eye vertically. Compensate along
    // the destination ray to keep the original world anchor under the finger.
    const y=height(start.x,start.z);
    const slopeX=b.ray.x/b.ray.y, slopeZ=b.ray.z/b.ray.y;
    let lo=-100, hi=100, dy=0;
    for(let i=0;i<22;i++){
      const difference=height(x+dy*slopeX,z+dy*slopeZ)-y-dy;
      if(Math.abs(difference)<.00001)break;
      if(difference>0)lo=dy;
      else hi=dy;
      dy=(lo+hi)/2;
    }
    apply({...next,x:x+dy*slopeX,z:z+dy*slopeZ});
  }

  function zoom(factor,p) {
    const start=state(), end={...start};
    end.radius=clamp(start.radius*factor,camera.lowerRadiusLimit,camera.upperRadiusLimit);
    if (p) {
      // Refine the tap against the relief, including when looking obliquely.
      const d=planeHit(p,start);
      if(!d)return;
      const h=start.radius*Math.sin(start.beta);
      const eyeX=start.x+h*Math.cos(start.alpha), eyeZ=start.z+h*Math.sin(start.alpha);
      const eyeY=camera.target.y+start.radius*Math.cos(start.beta);
      let lo=0, hi=2;
      for(let i=0;i<16;i++){
        const t=(lo+hi)/2;
        end.x=eyeX+t*(start.x+d.x-eyeX);
        end.z=eyeZ+t*(start.z+d.z-eyeZ);
        if(eyeY-t*(eyeY-camera.target.y)>height(end.x,end.z))lo=t;
        else hi=t;
      }
    }
    fly(end);
  }

  function fly(end) {
    const start=state();
    end.alpha=start.alpha+wrap(end.alpha-start.alpha);
    animation={start,end,time:performance.now()};
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){
      apply(end);
      animation=null;
    }
    wake();
  }

  function tick() {
    if(!animation)return;
    const {start,end,time}=animation;
    const t=clamp((performance.now()-time)/260,0,1);
    const s={}, f=t*t*(3-2*t);
    for(const k in start)s[k]=start[k]+(end[k]-start[k])*f;
    apply(s);
    if(t===1)animation=null;
  }

  function begin(allowTap=false,time=0) {
    animation=null;
    const [a,b]=active.values();
    gesture=null;
    if(!allowTap)tap=null;
    if(active.size===1)gesture={a,start:state(),allowTap,time};
    if(active.size===2)gesture={a,b,start:state(),center:mid(a,b),
      span:distance(a,b),last:angle(a,b),turn:0};
  }

  function move(e) {
    if(!active.has(e.pointerId))return;
    active.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const g=gesture;
    if(!g)return;
    const [a,b]=active.values();
    if(!b){
      if(!g.drag && distance(a,g.a)<4)return;
      g.drag=true;
      tap=null;
      anchored(g.start,g.start,g.a,a);
      return;
    }
    const span=distance(a,b);
    if(span<24 || g.span<24){begin();return}
    const center=mid(a,b), dy=center.y-g.center.y;
    const current=angle(a,b);
    g.turn+=wrap(current-g.last);
    g.last=current;
    const twist=Math.abs(g.turn), pinch=Math.abs(span-g.span);
    if(!g.mode){
      if((a===g.a || b===g.b) && Math.abs(dy)>4 && Math.abs(dy)<15)return;
      const parallel=(a.y-g.a.y)*(b.y-g.b.y)>0;
      if(parallel && Math.abs(dy)>9 && Math.abs(dy)>Math.abs(center.x-g.center.x)
          && pinch<12 && twist<.13)g.mode='tilt';
      else if(pinch>9 || twist>.13)g.mode='orbit';
      else return;
    }
    if(g.mode==='tilt'){
      apply({...g.start,beta:g.start.beta-dy*1.65/canvas.clientHeight});
      return;
    }
    // Dead bands suppress incidental twisting during a pinch and vice versa.
    const delta=Math.sign(g.turn)*Math.max(0,twist-.10);
    const change=Math.sign(span-g.span)*Math.max(0,pinch-6);
    const radius=clamp(g.start.radius*g.span/(g.span+change),camera.lowerRadiusLimit,camera.upperRadiusLimit);
    anchored(g.start,{...g.start,radius,alpha:g.start.alpha+delta},g.center,g.center);
  }

  function cancel(){
    active.clear();
    gesture=tap=animation=null;
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    active.set(e.pointerId,{x:e.clientX,y:e.clientY});
    begin(active.size===1,e.timeStamp);
    wake();
  });
  canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerup',e=>{
    if(!active.has(e.pointerId))return;
    const g=gesture, now=e.timeStamp;
    const p={x:e.clientX,y:e.clientY};
    active.delete(e.pointerId);
    const short=g?.allowTap && !g.drag && now-g.time<300 && distance(g.a,p)<8;
    const previous=tap;
    begin();
    if(short){
      if(previous && now-previous.time<360 && distance(previous,p)<28)zoom(.5,p);
      else tap={...p,time:now};
    }
  });
  for(const name of ['pointercancel','lostpointercapture']){
    canvas.addEventListener(name,e=>{if(active.has(e.pointerId))cancel()});
  }
  for(const name of ['blur','resize','pagehide'])window.addEventListener(name,cancel);
  document.addEventListener('visibilitychange',cancel);
  for(const name of ['gesturestart','gesturechange','gestureend','contextmenu']){
    canvas.addEventListener(name,e=>e.preventDefault(),{passive:false});
  }
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    if(active.size)return;
    animation=null;
    const s=state(), p={x:e.clientX,y:e.clientY};
    const radius=clamp(s.radius*Math.exp(clamp(e.deltaY*.0015,-.3,.3)),camera.lowerRadiusLimit,camera.upperRadiusLimit);
    anchored(s,{...s,radius},p,p);
  },{passive:false});
  return {zoom,tick,fly,apply,cancel,state};
}

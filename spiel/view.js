'use strict';
// Own no rules, timers or random outcomes. Advance meshes on the lab's existing render loop.
function createView({B,scene,camera,canvas,controls,sampleHeight,wake}){
  const overlay=document.createElement('canvas');
  overlay.id='overlay';
  document.body.append(overlay);
  let inset=0, pendingFocus=false;
  // 06a cancels an active camera flight on resize or loss of focus. V0.008
  // changes the board rectangle at phase boundaries and covers it for dice.
  // Start the preset on the first visible frame, after those layout changes.
  const cancelPreset=()=>{pendingFocus=false};
  canvas.addEventListener('pointerdown',cancelPreset);
  canvas.addEventListener('wheel',cancelPreset);
  window.addEventListener('resize',()=>{if(state?.follow&&state.phase==='move')pendingFocus=true});
  const ctx=overlay.getContext('2d'), identity=B.Matrix.Identity();
  let state, hits=[], tap, dirty=true, previous=[], actors=new Map();
  const sources=new Map(), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const point=([x,z])=>new B.Vector3(x,sampleHeight(x,z)+.45,z);
  const positions=Object.fromEntries(Object.entries(BOARD.fields).map(([id,p])=>[id,point(p)]));
  const roofs=Object.fromEntries(Object.entries(BOARD.anchors).map(([k,xyz])=>[k,new B.Vector3(...xyz)]));
  const links=Object.entries(BOARD.paths).map(([key,path])=>{
    const [a,b]=key.split('-').map(Number);
    return {a,b,path:path.map(point)};
  });
  const dist=B.Vector3.Distance;
  function travel(from,to){
    const link=links.find(e=>e.a===from&&e.b===to||e.b===from&&e.a===to);
    if(!link||reduced.matches)return;
    const path=from===link.a?link.path:link.path.slice().reverse();
    const length=path.slice(1).reduce((sum,p,i)=>sum+dist(path[i],p),0);
    return {path,length,start:performance.now()};
  }
  function focus(mode){
    if(!state)return;
    const all=mode==='overview',moving=state.phase==='move', top=all||(!mode&&state.phase==='roll');
    if(all){
      const aspect=canvas.clientWidth/canvas.clientHeight;
      controls.fly({x:0,z:0,radius:Math.max(1100,690/aspect)/Math.tan(camera.fov/2),alpha:-Math.PI/2,beta:.035});
      return;
    }
    const pts=[positions[state.pos],...state.fields.filter(f=>moving&&f.goal).map(f=>positions[f.id])];
    const center=key=>(Math.min(...pts.map(p=>p[key]))+Math.max(...pts.map(p=>p[key])))/2;
    const x=center('x'),z=center('z'),alpha=top?-Math.PI/2:-1.14;
    const aspect=canvas.clientWidth/canvas.clientHeight;
    let radius=Math.max(top?184:148,116/aspect);
    for(const p of pts){
      const dx=p.x-x,dz=p.z-z;
      const side=-dx*Math.sin(alpha)+dz*Math.cos(alpha), depth=dx*Math.cos(alpha)+dz*Math.sin(alpha);
      radius=Math.max(radius,Math.abs(side)*3/aspect+depth*.7+36,Math.abs(depth)*3.3+55);
    }
    const shift=Math.min(inset,canvas.clientWidth*.55)*radius*Math.tan(camera.fov/2)/canvas.clientHeight;
    controls.fly({x:x+shift*Math.sin(alpha),z:z-shift*Math.cos(alpha),radius,alpha,beta:top?.035:.79});
  }
  // One merged, vertex-coloured low-poly model per outfit. All zombies share a source.
  function model(color,zombie){
    const key=zombie?'undead':color;
    if(sources.has(key))return sources.get(key);
    const parts=[];
    function box(w,h,d,x,y,z,tint,angle=0){
      const mesh=B.MeshBuilder.CreateBox('part',{width:w,height:h,depth:d},scene);
      mesh.position.set(x,y,z);
      mesh.rotation.x=angle;
      const rgb=B.Color3.FromHexString(tint);
      const colors=[];
      for(let i=0;i<mesh.getTotalVertices();i++)colors.push(rgb.r,rgb.g,rgb.b,1);
      mesh.setVerticesData(B.VertexBuffer.ColorKind,colors);
      parts.push(mesh);
    }
    const coat=zombie?'#8f9940':color, skin=zombie?'#bbd484':'#ffce99';
    for(const s of [-1,1]){
      box(.29,.83,.36,s*.2,.42,0,'#1c2936');
      box(.26,.8,.29,s*.54,1.26,zombie?.4:.06,coat,zombie?-1.35:-.21);
      box(.24,.22,.24,s*.54,zombie?1.19:.85,zombie?.82:.13,skin);
    }
    box(.85,.96,.53,0,1.23,0,coat);
    box(.71,.64,.65,0,2,zombie?.17:0,skin);
    box(.78,.22,.72,0,2.29,zombie?.17:0,zombie?'#443e2a':'#202b31');
    box(.52,.11,.08,0,2,zombie?.49:.32,zombie?'#ef3420':'#28202b');
    box(.62,.68,.28,0,1.34,-.32,zombie?'#565632':'#794934');
    const master=B.Mesh.MergeMeshes(parts,true);
    // Tabletop pieces stay legible in front of steep roofs.
    master.renderingGroupId=1;
    master.isPickable=false;
    const mat=new B.StandardMaterial(key,scene);
    mat.specularColor=B.Color3.Black();
    mat.emissiveColor=new B.Color3(.43,.43,.43);
    master.material=mat;
    master.isVisible=false;
    sources.set(key,master);
    return master;
  }
  function sync(next){
    const prev=state;
    state=next;
    const dark=next.light==='night';
    const button=document.getElementById('clock');
    if((prev?.light==='night')!==dark)button.click();
    canvas.style.filter=next.light==='evening'?'sepia(.26) brightness(.82)':next.light==='dawn'?'sepia(.12)':'none';
    const goals=new Set(state.fields.filter(f=>f.goal).map(f=>f.id));
    goals.add(state.pos);
    // Use V0.008's selected reachable set. Only draw paths a player can traverse.
    const frontier=new Set([state.pos]);
    for(const edge of links)edge.green=false;
    for(let i=0;i<state.remaining&&state.phase==='move';i++){
      const visited=new Set(frontier);
      for(const edge of links)if(goals.has(edge.a)&&goals.has(edge.b)&&(visited.has(edge.a)||visited.has(edge.b))){
        edge.green=true;frontier.add(edge.a);frontier.add(edge.b);
      }
    }
    const pending=new Map(),group={};
    function place(p){
      const enemy=p.kind==="zombie";
      const id=p.key, master=model(p.color,enemy);
      let a=actors.get(id);
      if(!a||a.master!==master){
        a?.mesh.dispose();
        a={master,mesh:master.createInstance(id)};
        a.mesh.renderingGroupId=1;
      }
      if(p.pos!==a.pos)a.motion=travel(a.pos,p.pos);
      a.pos=p.pos;
      a.active=p.kind==='player'&&p.index===state.current;
      a.flashlight=p.flashlight;
      a.npc=p.kind==='npc';
      a.enemy=enemy;
      a.slot=group[p.pos]||0;
      group[p.pos]=a.slot+1;
      pending.set(id,a);
    }
    next.actors.forEach(place);
    for(const [id,a] of actors)if(!pending.has(id))a.mesh.dispose();
    actors=pending;
    if(!prev||next.follow&&(next.current!==prev.current||next.phase!==prev.phase&&['move','roll','done','fight','event'].includes(next.phase)||next.round!==prev.round))pendingFocus=true;
    dirty=true;
    wake();
  }
  function tick(){
    if(pendingFocus){pendingFocus=false;focus()}
    const now=performance.now();
    for(const a of actors.values()){
      let p=positions[a.pos],yaw=-.55,hop=0;
      if(a.motion){
        const {path,length,start}=a.motion;
        const t=Math.min(1,(now-start)/183);
        let d=length*t;
        for(let i=1;i<path.length;i++){
          const u=path[i-1],v=path[i],l=dist(u,v);
          if(d<=l&&l){
            p=B.Vector3.Lerp(u,v,d/l);
            yaw=Math.atan2(v.x-u.x,v.z-u.z);
            hop=Math.abs(Math.sin(t*Math.PI*3))*.45;
            break;
          }
          d-=l;
        }
        if(t===1)a.motion=null;
        dirty=true;
      }
      const size=Math.max(1,Math.min(11,camera.radius*11/canvas.clientHeight));
      a.mesh.scaling.setAll(size);
      a.mesh.rotation.y=yaw;
      a.mesh.position.set(p.x+(a.slot?Math.cos(a.slot*2.4)*size*2:0),p.y+hop,p.z+(a.slot?Math.sin(a.slot*2.4)*size*2:0));
    }
  }
  function draw(){
    if(!state)return;
    const W=canvas.clientWidth,H=canvas.clientHeight,r=Math.min(devicePixelRatio,2);
    const matrix=scene.getTransformMatrix(),v=matrix.m;
    if(!W||!H||!dirty&&previous.every((x,i)=>v[i]===x)&&overlay.width===Math.round(W*r)&&overlay.height===Math.round(H*r))return;
    dirty=false;
    previous=Array.from(v);
    if(overlay.width!==Math.round(W*r)||overlay.height!==Math.round(H*r)){
      overlay.width=Math.round(W*r);
      overlay.height=Math.round(H*r);
    }
    ctx.setTransform(r,0,0,r,0,0);
    ctx.clearRect(0,0,W,H);
    ctx.lineJoin=ctx.lineCap='round';
    const viewport=new B.Viewport(0,0,W,H);
    const project=p=>B.Vector3.Project(p,identity,matrix,viewport);
    const visible=p=>p.z>=0&&p.z<1&&p.x>-26&&p.x<W+26&&p.y>-26&&p.y<H+26;
    function trace(green){
      ctx.beginPath();
      for(const link of links){
        if(link.green!==green)continue;
        let begin=true;
        for(const p of link.path){
          const q=project(p);
          if(q.z<0||q.z>1){begin=true;continue}
          if(begin)ctx.moveTo(q.x,q.y);
          else ctx.lineTo(q.x,q.y);
          begin=false;
        }
      }
      ctx.strokeStyle=green?'#064a36':'#101d21a6';ctx.lineWidth=green?7:2.6;ctx.stroke();
      ctx.strokeStyle=green?'#73ff93':'#ffedb99c';ctx.lineWidth=green?4:1;ctx.stroke();
    }
    trace(false);
    trace(true);
    hits=[];
    ctx.textAlign='center';ctx.textBaseline='middle';
    const showNumbers=document.getElementById('labelsToggle').checked;
    const occupied=[];
    // The projected figure occupies the center of the field. Reserve space for its feet.
    const filled=new Set(state.actors.map(p=>p.pos));
    if(state.phase!=='move'&&camera.radius<310&&roofs[state.pos]){
      const q=project(roofs[state.pos]),u=project(positions[state.pos]);
      if(visible(q)&&visible(u)){
        ctx.beginPath();ctx.setLineDash([4,3]);ctx.moveTo(u.x,u.y);ctx.lineTo(q.x,q.y);
        ctx.strokeStyle='#ffdc8a';ctx.lineWidth=2;ctx.stroke();ctx.setLineDash([]);
        ctx.fillStyle='#ffdc8a';ctx.beginPath();ctx.arc(q.x,q.y,4,0,Math.PI*2);ctx.fill();
      }
    }
    const moving=state.phase==='move';
    const near=camera.radius<330&&!moving;
    const names=[];
    const priority=f=>f.id===state.pos?4:f.goal?3:f.npc||f.exit?2:f.kind!=='normal'?1:0;
    const fields=state.fields.slice().sort((a,b)=>priority(b)-priority(a));
    // Lay out goals before drawing. Lines cannot cover previously painted numbers.
    const markers=[], reserved=[];
    for(const f of fields){
      const p=project(positions[f.id]);
      if(!visible(p))continue;
      const active=f.id===state.pos,green=f.goal&&!active,important=active||green||f.exit||f.npc;
      let x=p.x,y=p.y+(filled.has(f.id)?24:0);
      if(green){
        const free=(u,v)=>reserved.every(q=>(q.x-u)**2+(q.y-v)**2>=33**2);
        if(!free(x,y)){
          // Search concentric rings, favouring the original field position.
          search:for(let radius=5;radius<=300;radius+=5){
            const count=Math.ceil(radius*1.25);
            for(let k=0;k<count;k++){
              const angle=k*2*Math.PI/count;
              const u=p.x+radius*Math.cos(angle),v=p.y+radius*Math.sin(angle);
              if(u<17||u>W-17||v<17||v>H-25||!free(u,v))continue;
              x=u;y=v;break search;
            }
          }
        }
        ctx.strokeStyle='#78ffa0';ctx.lineWidth=2;ctx.beginPath();
        ctx.moveTo(p.x,p.y);ctx.lineTo(x,y);ctx.stroke();
      }
      if(important)reserved.push({x,y});
      if(active)reserved.push({x:p.x,y:p.y});
      markers.push({f,x,y,active,green,important});
    }
    for(const {f,x,y,active,green,important} of markers){
      const label=important||near&&!occupied.some(q=>Math.abs(q.x-x)<31&&Math.abs(q.y-y)<23);
      if(!label&&(moving||!near&&priority(f)===0))continue;
      const radius=label?(important?15:12):4;
      const fill=green?'#70ffa0':active?'#ffda91':f.npc?'#f0aaff':f.exit?'#80ffdc':f.tint||'#f4e3bf';
      ctx.fillStyle=fill;ctx.strokeStyle=active?'#fff5cd':'#122225';ctx.lineWidth=active?2.7:1.6;
      ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();ctx.stroke();
      if(label){
        occupied.push({x,y});
        ctx.fillStyle='#13262a';ctx.font='800 '+(important?12:10)+'px system-ui';
        if(showNumbers)ctx.fillText(String(f.id).padStart(3,'0'),x,y);
        if(f.symbol&&!moving&&!filled.has(f.id)){
          ctx.font='bold 13px system-ui';ctx.lineWidth=3;ctx.strokeStyle='#17282a';
          ctx.strokeText(f.symbol,x,y-radius-6);
          ctx.fillStyle=fill;ctx.fillText(f.symbol,x,y-radius-6);
        }
        const title=f.wall?'Barrikade '+f.wall:f.npc?f.npc:f.exit?(f.exitName||'Flucht'):f.label;
        if(title&&(!moving||f.npc)&&(active||f.wall||f.npc||f.exit||camera.radius<185&&f.kind==='building')){
          names.push({title,x,y:y+radius+9});
        }
      }
      if(label||state.free)hits.push({x,y,id:f.id,goal:green});
    }
    ctx.font='bold 11px system-ui';
    for(const {title,x,y} of names){
      const width=Math.min(138,ctx.measureText(title).width);
      if(occupied.some(q=>Math.abs(q.x-x)<width/2+(q.half||14)&&Math.abs(q.y-y)<20))continue;
      ctx.strokeStyle='#101e22';ctx.lineWidth=3.5;ctx.strokeText(title,x,y,138);
      ctx.fillStyle='#fff5d5';ctx.fillText(title,x,y,138);
      occupied.push({x,y,half:width/2+4});
    }
    for(const a of actors.values()){
      const q=project(a.mesh.position);
      if(!visible(q)||moving&&!a.active&&!a.enemy)continue;
      ctx.strokeStyle=a.enemy?'#ff543c':a.npc?'#deb567':a.active?'#fff6bb':'#fff';ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(q.x,q.y,10,0,Math.PI*2);ctx.stroke();
      if(a.flashlight&&state.light==='night'){
        ctx.fillStyle='#ffdf8655';ctx.beginPath();ctx.moveTo(q.x,q.y);
        ctx.arc(q.x,q.y,37,-1.2,-.55);ctx.fill();
      }
      if(a.enemy){ctx.fillStyle='#9e231c';ctx.fillRect(q.x+9,q.y-24,14,13);ctx.fillStyle='white';ctx.font='800 11px system-ui';ctx.fillText('Z',q.x+16,q.y-17)}
    }
  }
  canvas.addEventListener('pointerdown',e=>{tap=e.isPrimary&&e.button===0?e:null});
  canvas.addEventListener('pointercancel',()=>tap=null);
  canvas.addEventListener('pointermove',e=>{if(tap&&Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)>7)tap=null});
  canvas.addEventListener('pointerup',e=>{
    if(!tap||tap.pointerId!==e.pointerId||e.timeStamp-tap.timeStamp>350)return;
    tap=null;
    const distance=p=>Math.hypot(p.x-e.clientX,p.y-e.clientY);
    const target=hits.filter(p=>distance(p)<22).sort((a,b)=>distance(a)-distance(b))[0];
    if(target){controls.cancel();window.__rettigheim.selectField(target.id)}
  });
  return {sync,tick,draw,focus,setInset(px){inset=px;if(state?.follow){pendingFocus=true;wake()}},refresh(){dirty=true;wake()},get targets(){return hits.filter(p=>p.goal)},get pose(){return controls.state()}};
}

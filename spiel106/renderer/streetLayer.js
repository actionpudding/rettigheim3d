'use strict';
// World-space paint uses the same elevation triangles as the asphalt.
// Only the text and independent touch targets are drawn on the HUD.
function createStreetLayer({B,scene,roadHeight},street,positions,links){
  const $=id=>document.getElementById(id);
  const number=id=>String(id).padStart(3,'0');
  const paint=new B.Mesh('Wegmarkierung',scene);
  paint.isPickable=false;
  const mat=new B.StandardMaterial('Fahrbahnfarbe',scene);
  mat.backFaceCulling=false;
  mat.disableLighting=true;
  mat.emissiveColor=B.Color3.White();
  mat.zOffset=-1;
  paint.material=mat;
  paint.setEnabled(false);
  const green=[.27,.98,.58,1],dark=[.04,.34,.21,1],grey=[.54,.59,.61,1],rim=[.23,.27,.29,1];
  let state,clear,local=[],buttons=[],hits=[],lastKey;
  function geometry(){
    const key=[state.pos,...state.reachable].join('/');
    if(key===lastKey)return;
    lastKey=key;
    const points=[],indices=[],colors=[];
    function vertex(x,z,h,color){
      const i=points.length/3;
      points.push(x,roadHeight(x,z)+h,z);
      colors.push(...color);
      return i;
    }
    const here=positions[state.pos];
    local=state.fields.filter(f=>B.Vector3.DistanceSquared(here,positions[f.id])<155*155);
    const near=new Set(local.map(f=>f.id));
    for(const {a,b,path,green:open} of links){
      if(!open||(!near.has(a)&&!near.has(b)))continue;
      for(let j=1;j<path.length;j++){
        const u=path[j-1],v=path[j],dx=v.x-u.x,dz=v.z-u.z,l=Math.hypot(dx,dz);
        if(!l)continue;
        const n=Math.ceil(l/1.1),w=.19;
        for(let i=0;i<=n;i++){
          const x=u.x+dx*i/n,z=u.z+dz*i/n;
          const k=vertex(x-dz*w/l,z+dx*w/l,.037,green);
          vertex(x+dz*w/l,z-dx*w/l,.037,green);
          if(i)indices.push(k-2,k-1,k,k,k-1,k+1);
        }
      }
    }
    for(const f of local){
      const {x,z}=positions[f.id];
      const r=BOARD.profiles[f.id][0]*.775/2;
      const n=B.Vector3.DistanceSquared(here,positions[f.id])<65*65?36:20;
      const inner=f.goal?green:grey,outer=f.goal?dark:rim;
      const base=vertex(x,z,.061,inner);
      for(let i=0;i<n;i++){
        const t=i*Math.PI*2/n,dx=r*Math.cos(t),dz=r*Math.sin(t);
        const j=vertex(x+dx*.5,z+dz*.5,.061,inner),k=base+1+3*((i+1)%n);
        vertex(x+dx*.90,z+dz*.90,.061,inner);
        vertex(x+dx,z+dz,.061,outer);
        indices.push(base,j,k,j,k,j+1,k,k+1,j+1,j+1,k+1,j+2,k+1,k+2,j+2);
      }
    }
    const data=new B.VertexData();
    data.positions=points;data.indices=indices;data.colors=colors;
    data.normals=new Float32Array(points.length);
    data.applyToMesh(paint);
  }
  function sync(s){
    state=s;
    clear=new Set(StreetData.clear[s.pos]);
    paint.setEnabled(street.active);
    hits=[];
    if(!street.active)return;
    geometry();
    const numbers=$('labelsToggle').checked,names=$('namesToggle').checked;
    $('streetStop').hidden=s.phase!=='move'||s.free;
    $('streetPoints').textContent=s.free?'Frei':String(['move','fight','event'].includes(s.phase)?Math.max(0,s.remaining):0)+' BP';
    $('streetPoints').title='Verbleibende Bewegungspunkte';
    $('playerPlace').textContent=s.name+(numbers?' · '+number(s.pos):'');
    const current=s.fields.find(f=>f.id===s.pos);
    $('streetSite').textContent=names?current.label||'':'';
    $('streetSite').hidden=!$('streetSite').textContent;
    const road=$('streetRoads');
    road.replaceChildren();
    buttons=[];
    if(s.phase==='move'||s.free){
      for(const id of s.exits){
        const f=s.fields.find(v=>v.id===id);
        if(!f.goal&&!s.free)continue;
        const btn=document.createElement('button');
        const bearing=street.direction(id);
        const distance=Math.round(B.Vector3.Distance(positions[id],positions[s.pos]));
        const label=(numbers?number(id):distance+' m')+(f.symbol?' '+f.symbol:'');
        btn.type='button';
        btn.dataset.field=id;
        btn.setAttribute('aria-label','Gehen · '+label+(names&&f.label?' · '+f.label:''));
        const arrow=document.createElement('span');
        arrow.textContent='↑';
        btn.append(arrow,document.createTextNode(label));
        buttons.push({arrow,bearing});
        btn.onclick=()=>window.__rettigheim.selectField(id);
        road.append(btn);
      }
    }
  }
  function draw(ctx,project,W,H){
    hits=[];
    const yaw=street.eye.rotation.y;
    for(const {arrow,bearing} of buttons)arrow.style.transform='rotate('+(bearing-yaw)+'rad)';
    if(street.moving)return;
    const numbers=$('labelsToggle').checked,names=$('namesToggle').checked;
    const boxes=[];
    const candidates=[];
    for(const f of local){
      if(!clear.has(f.id))continue;
      const p=positions[f.id],d=B.Vector3.Distance(p,street.eye.position);
      if(d>105)continue;
      const q=project(p);
      if(q.z<=0||q.z>=1||q.x<0||q.x>W||q.y<0||q.y>H)continue;
      const near=state.exits.includes(f.id);
      if(!near&&d>65&&!f.goal)continue;
      candidates.push({x:q.x,y:q.y,d,f,near});
    }
    candidates.sort((a,b)=>b.near-a.near||b.f.goal-a.f.goal||a.d-b.d);
    for(const {x,y,d,f,near} of candidates){
      const title=[f.symbol,numbers?number(f.id):'',f.npc||(names?f.label:'')].filter(Boolean).join(' ');
      const m={id:f.id,x,y,goal:f.goal,near,diameter:BOARD.profiles[f.id][0]*.775};
      hits.push(m);
      if(!title||(!near&&d>58))continue;
      const size=near?13:11;
      ctx.font='700 '+size+'px system-ui';
      const w=Math.min(168,ctx.measureText(title).width)+18,h=near?26:21;
      const left=Math.max(2,Math.min(W-w-2,x-w/2));
      for(const delta of [15,47,79]){
        const top=y-h-delta;
        if(top<3||boxes.some(b=>b.left<left+w+3&&b.left+b.w>left-3&&b.top<top+h+3&&b.top+b.h>top-3))continue;
        const color=f.goal?'#84ffb3':'#dfdfdc';
        ctx.lineWidth=1.5;ctx.strokeStyle=color;
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(left+w/2,top+h);ctx.stroke();
        ctx.beginPath();ctx.roundRect(left,top,w,h,7);
        ctx.fillStyle=f.goal?'#093528ee':'#22292deb';ctx.fill();ctx.stroke();
        ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText(title,left+w/2,top+h/2,w-12);
        boxes.push(m.box={left,top,w,h});
        break;
      }
    }
  }
  function tap(x,y){
    const dist=m=>Math.hypot(m.x-x,m.y-y);
    const direct=hits.find(({box:b})=>b&&x>=b.left&&x<=b.left+b.w&&y>=b.top&&y<=b.top+b.h);
    const choices=hits.filter(m=>(m.goal||state.free)&&dist(m)<=23).sort((a,b)=>dist(a)-dist(b));
    if(!direct&&choices.length>1&&dist(choices[1])-dist(choices[0])<6)
      return window.__rettigheim.choose(choices);
    const m=direct||choices[0]||hits.find(m=>dist(m)<10);
    if(m)window.__rettigheim.selectField(m.id);
  }
  return {sync,draw,tap,get hits(){return hits}};
}

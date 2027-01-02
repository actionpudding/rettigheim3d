'use strict';
// This canvas does not share the interactive board, its hit targets or its SVG.
window.FieldMap=(()=>{
  const d=document.createElement('dialog');
  d.id='survey107';
  d.setAttribute('aria-label','Persönliche Erkundungskarte');
  d.innerHTML=`<canvas aria-label="Besuchte Straßen und eigener Standort"></canvas>
    <header><div><small>ERKUNDUNG</small><strong></strong></div></header>
    <span class="north"><svg width="20" height="27" viewBox="0 0 20 27"><path fill="currentColor" d="M10 1l8 24-8-5-8 5z"/></svg>N</span>
    <button id="back107" autofocus>Zurück <span aria-hidden="true">×</span></button>
    <nav><button id="center107" aria-label="Eigener Standort">◎</button>
    <button id="in107" aria-label="Vergrößern">+</button><button id="out107" aria-label="Verkleinern">−</button></nav>
    <footer><span class="scale"></span><span id="known107"></span></footer>`;
  document.body.append(d);
  const c=d.querySelector('canvas'),ctx=c.getContext('2d',{alpha:false});
  const image=new Image(), pointers=new Map();
  const revealMetres=25;
  let player,zoom,cx,cz,frame;
  const pos=()=>BOARD.fields[player.pos];
  function center(){
    [cx,cz]=pos();
    request();
  }
  function request(){
    if(d.open&&!frame)frame=requestAnimationFrame(draw);
  }
  function refresh(){
    if(!d.open)return;
    if(players[current]!==player){
      pointers.clear();
      ctx.clearRect(0,0,c.width,c.height);
      player=players[current];
      if(!player){d.close();return}
      center();
      draw();
    }else request();
  }
  function open(){
    if(d.open||!players[current])return;
    if(!image.src){image.onload=request;image.src='geo/relief.png'}
    player=players[current];
    d.showModal();
    // Interrupt an in-flight ride immediately. Its destination is uncommitted.
    $('rtg3dFrame')?.contentWindow?.__rettigheim?.setCovered(true);
    zoom=Math.min(9,Math.max(4,c.clientHeight/56));
    [cx,cz]=pos();
    draw();
  }
  $('back107').onclick=()=>d.close();
  d.onclose=()=>{
    if(d.open)return;
    pointers.clear();
    if(frame)cancelAnimationFrame(frame);
    frame=0;
    ctx.clearRect(0,0,c.width,c.height);
    player=null;
    const covered=!!document.querySelector('dialog[open],#scenePopup:not([hidden]),#lootPopup:not([hidden]),#diceOverlay:not([hidden])')||phase==='fight'||document.hidden;
    $('rtg3dFrame')?.contentWindow?.__rettigheim?.setCovered(covered);
  };
  function draw(){
    frame=0;
    if(!d.open||!player)return;
    const w=c.clientWidth,h=c.clientHeight,r=Math.min(devicePixelRatio,2);
    if(c.width!==Math.round(w*r)||c.height!==Math.round(h*r)){
      c.width=Math.round(w*r);c.height=Math.round(h*r);
    }
    const seen=new Set(player.visited107||[]);
    const {numbers,names}=MapOptions.get();
    const X=x=>w/2+(x-cx)*zoom,Y=z=>h/2-(z-cz)*zoom;
    ctx.setTransform(r,0,0,r,0,0);
    ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);
    const circle=(x,y,radius)=>{
      ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);
    };
    ctx.save();
    ctx.beginPath();
    for(const id of seen){
      const [x,z]=BOARD.fields[id];
      ctx.moveTo(X(x)+zoom*revealMetres,Y(z));
      ctx.arc(X(x),Y(z),zoom*revealMetres,0,Math.PI*2);
    }
    ctx.clip();
    ctx.fillStyle='#253c38';ctx.fillRect(0,0,w,h);
    if(image.naturalWidth){
      ctx.save();
      ctx.translate(X(-1000),Y(-1000));ctx.scale(1,-1);
      ctx.drawImage(image,0,0,2000*zoom,2000*zoom);
      ctx.restore();
    }
    ctx.lineJoin='round';
    for(const id of seen){
      const shape=SiteOutlines[id];
      if(!shape)continue;
      ctx.beginPath();
      for(const [x,z] of shape)ctx.lineTo(X(x),Y(z));
      ctx.closePath();
      ctx.fillStyle='#867059';ctx.fill();
      ctx.strokeStyle='#c9a677';ctx.lineWidth=1.5;ctx.stroke();
    }
    ctx.lineJoin=ctx.lineCap='round';
    const paths=[];
    for(const a of seen){
      for(const b of Network.graph[a]){
        if(b>a&&seen.has(b))paths.push([BOARD.paths[a+'-'+b],Math.min(BOARD.profiles[a][0],BOARD.profiles[b][0])]);
      }
    }
    for(const [color,factor] of [['#b9ad8b',1.09],['#675f53',1],['#c8af7d',.045]]){
      ctx.strokeStyle=color;
      for(const [path,size] of paths){
        ctx.beginPath();
        for(const [x,z] of path)ctx.lineTo(X(x),Y(z));
        ctx.lineWidth=Math.max(.5,size*zoom*factor);
        ctx.stroke();
      }
    }
    ctx.textAlign='center';ctx.textBaseline='middle';
    const labels=[];
    for(const id of seen){
      const [x,z]=BOARD.fields[id],u=X(x),v=Y(z),radius=BOARD.profiles[id][0]*zoom*.3875;
      const name=buildings[id]?.name;
      if(u<-120||v<-50||u>w+120||v>h+50)continue;
      if(id!==player.pos){
        circle(u,v,radius);
        ctx.fillStyle=name?'#78c4b6':events[id]?'#e7b874':'#e5d7b4';
        ctx.fill();
        if(numbers&&radius>=8){
          ctx.font='700 '+Math.min(14,radius*.81)+'px system-ui';
          ctx.fillStyle='#142224';ctx.fillText(fmt(id),u,v,radius*1.76);
        }
      }
      const text=[numbers&&radius<8&&id!==player.pos?fmt(id):'',names?name:''].filter(Boolean).join(' · ');
      if(text&&zoom>=3)labels.push([text,u,v+Math.max(radius,id===player.pos?16:6)+13,id===player.pos]);
    }
    const [x,z]=pos();
    const u=X(x),v=Y(z);
    for(const [a,fill] of [[22,'#60e0c336'],[12,'#102b28'],[10,'#fff'],[7,'#45cab2']]){
      circle(u,v,a);ctx.fillStyle=fill;ctx.fill();
    }
    const boxes=[];
    ctx.font='650 13px system-ui';ctx.lineWidth=4;
    for(const [name,x,y] of labels.sort((a,b)=>b[3]-a[3])){
      const width=Math.min(156,ctx.measureText(name).width);
      if(boxes.some(([i,j,k])=>Math.abs(i-x)<(k+width)/2+5&&Math.abs(j-y)<18))continue;
      if(Math.abs(x-u)<width/2+13&&Math.abs(y-v)<18)continue;
      ctx.strokeStyle='#111f1c';ctx.strokeText(name,x,y,156);
      ctx.fillStyle='#fff5db';ctx.fillText(name,x,y,156);
      boxes.push([x,y,width]);
    }
    ctx.restore();
    d.querySelector('strong').textContent=player.name+(numbers?' · '+fmt(player.pos):'');
    $('known107').textContent=seen.size+(seen.size===1?' Feld erkundet':' Felder erkundet')+(rtgTesting?' · Test':'');
    const scale=d.querySelector('.scale'),m=[2,5,10,20,50,100,200,500].find(n=>n*zoom>=45)||500;
    scale.textContent=m+' m';scale.style.width=m*zoom+'px';
  }
  function transform(x,y,u,v,factor){
    const s=Math.max(.17,Math.min(25,zoom*factor));
    cx+=(x-c.clientWidth/2)/zoom-(u-c.clientWidth/2)/s;
    cz-=(y-c.clientHeight/2)/zoom-(v-c.clientHeight/2)/s;
    zoom=s;request();
  }
  const midpoint=()=>{
    const [a,b=a]=pointers.values();
    const rect=c.getBoundingClientRect();
    return [(a.clientX+b.clientX)/2-rect.left,(a.clientY+b.clientY)/2-rect.top,Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))];
  };
  c.onpointerdown=e=>{
    if(pointers.size>=2)return;
    c.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);
  };
  c.onpointermove=e=>{
    if(!pointers.has(e.pointerId))return;
    const [x,y,a]=midpoint();
    pointers.set(e.pointerId,e);
    const [u,v,b]=midpoint();
    transform(x,y,u,v,b/a);
  };
  c.onlostpointercapture=c.onpointerup=c.onpointercancel=e=>pointers.delete(e.pointerId);
  c.onwheel=e=>{e.preventDefault();transform(e.offsetX,e.offsetY,e.offsetX,e.offsetY,Math.exp(-e.deltaY*.002))};
  $('center107').onclick=center;
  for(const [id,f] of [['in107',1.45],['out107',1/1.45]]){
    $(id).onclick=()=>{zoom=Math.max(.17,Math.min(25,zoom*f));request()};
  }
  // Safari can settle safe-area and dynamic viewport changes after resize.
  // Synchronize the backing buffer before painting the new aspect ratio.
  function size(){
    pointers.clear();
    if(d.open)draw();
  }
  window.addEventListener('resize',size);
  window.visualViewport?.addEventListener('resize',size);
  if(window.ResizeObserver)new ResizeObserver(size).observe(c);
  return Object.freeze({open,refresh});
})();

// This is the only layer that knows the original global bindings.
// Game actions always go through the original UI. Never drive render() from Babylon.
(() => {
  const body=document.body, map=$('board').parentElement;
  const qa=new URLSearchParams(location.search).get('qa')==='1';
  if(!qa) for(const b of document.querySelectorAll('button')){
    if(b.getAttribute('onclick')==='openTest1016()'||b.textContent.includes('Spielenden I–IV testen')) b.hidden=true;
  }
  const menu=$('menu92');
  const options=Array.from(menu.querySelectorAll('button')).find(b=>b.textContent.includes('Optionen'));
  if(options)menu.querySelector('button[onclick*=new92]').after(options);
  menu.querySelector('small:last-of-type').textContent='Rettigheim 3D   ·   V0.100   /   Spielregeln V1.066';
  const frame=document.createElement('iframe');
  frame.id='world3d';
  frame.title='Rettigheim · 3D-Spielfeld';
  const bar=document.createElement('nav');
  bar.id='tools3d';
  bar.innerHTML=`
    <button id="player3d" type="button" aria-controls="characterCard" aria-expanded="false">
      <i></i><span></span><b></b>
    </button>
    <button id="focus3d" type="button" aria-label="Zur Figur" title="Zur Figur">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="7"/><path d="M12 1v6m0 10v6M1 12h6m10 0h6"/></svg>
    </button>
    <button id="switch3d" type="button" title="Kartenansicht wechseln">3D …</button>`;
  map.append(bar);
  const source=document.createElement('div');
  source.id='source3d';
  source.innerHTML='<a href="https://www.lgl-bw.de/" target="_blank" rel="noopener">LGL</a> · <a href="https://www.govdata.de/dl-de/by-2-0" target="_blank" rel="noopener">dl-de/by-2-0</a> (geändert) · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OSM · ODbL</a>';
  map.append(source);
  const card=open=>{
    body.classList.toggle('showCard',open);
    $('player3d').setAttribute('aria-expanded',open);
  };
  $('player3d').onclick=()=>card(!body.classList.contains('showCard'));
  let view, flat=false, lastTurn, pending=false;
  function show(){
    const visible=!!view&&!flat&&!body.classList.contains('editing63');
    body.classList.toggle('spatial',visible);
    $('switch3d').textContent=visible?'2D':view?'3D':'3D …';
    if(visible) view.refresh();
  }
  function switchMap(){
    if(!view){frame.src='world.html';return}
    flat=!flat;
    show();
  }
  $('switch3d').onclick=switchMap;
  $('focus3d').onclick=()=>{
    if(body.classList.contains('spatial')) view.focus();
    else if(players[current]){lastCamera='';autoCamera(true)}
  };
  window.worldFailure=message=>{
    console.error('Karte:',message);
    view=null;
    show();
    $('switch3d').textContent='2D';
    $('switch3d').title=message;
    $('switch3d').setAttribute('aria-label','3D erneut laden');
  };
  window.worldReady=()=>{
    view=frame.contentWindow.gameView;
    $('switch3d').title='Kartenansicht wechseln';
    $('switch3d').removeAttribute('aria-label');
    show();
    update();
  };
  window.pick3d=id=>{
    if(!body.classList.contains('spatial')||!$('f'+id)||busy)return;
    $('f'+id).dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
  };
  function snapshot(p){
    // Use the same visibility predicate as #tokens in rules1066.
    const sight=players.filter(v=>!v.z&&!v.down&&!v.escaped)
      .map(v=>({d:distances(v.pos),radius:sightRange1066(v)}));
    const steps=phase==='move'?distances(p.pos):{};
    return {
      current,phase,round,remaining,pos:p.pos,light:body.dataset.light,follow:$('follow').checked,
      fields:nodes.map(n=>{
        const f=$('f'+n.id),c=f.classList;
        return {id:n.id,kind:f.dataset.kind948c,steps:steps[n.id],
          symbol:f.querySelector('.symbol948c')?.textContent,
          exitName:f.querySelector('.exitLabel1056')?.textContent,goal:c.contains('route927'),
          npc:c.contains('npcGlow1027'),exit:c.contains('exit1056'),
          tint:f.style.getPropertyValue('--field948c'),wall:buildings[n.id]?.wall,
          label:buildings[n.id]?.name||events[n.id]?.[0]||''};
      }),
      players:players.flatMap((v,i)=>v.down||v.escaped?[]:[{i,pos:v.pos,color:colors[i],z:v.z}]),
      zombies:zombies.flatMap((z,i)=>z.hp>0&&(tc1016()||sight.some(({d,radius})=>d[z.pos]<=radius))?[{i,pos:z.pos}]:[])
    };
  }
  function update(){
    pending=false;
    const p=players[current];
    if(!p||phase==='setup')return;
    if(!frame.isConnected){
      frame.src='world.html';
      map.prepend(frame);
    }
    const turn=current+'-'+round+'-'+phase;
    if(lastTurn!==turn)card(false);
    lastTurn=turn;
    const button=$('player3d');
    button.style.setProperty('--coat',colors[current]);
    button.querySelector('span').textContent=p.name;
    button.querySelector('b').textContent=phase==='move'?remaining+(remaining===1?' Schritt':' Schritte'):
      '♥ '+Math.round(p.hp)+'  ·  ⚡ '+Math.round(p.en)+(p.inf?'  ·  ☣ '+Math.round(p.inf):'');
    button.title='Charakterkarte · '+p.name;
    if(view)view.sync(snapshot(p));
  }
  function request(){
    if(!pending){pending=true;queueMicrotask(update)}
  }
  const original=render;
  render=function(...args){
    const value=original.apply(this,args);
    request();
    return value;
  };
  // Also catch older closures which saved render before its last overrides.
  new MutationObserver(request).observe($('tokens'),{childList:true});
  new MutationObserver(()=>{
    if(body.classList.contains('editing63')&&body.classList.contains('spatial'))show();
    else if(view&&!flat&&!body.classList.contains('editing63')&&!body.classList.contains('spatial'))show();
  }).observe(body,{attributes:true,attributeFilter:['class']});
  request();
})();

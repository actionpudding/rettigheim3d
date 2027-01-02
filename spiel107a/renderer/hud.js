'use strict';
// V0.008 host protocol. All gameplay decisions including test moves stay in RTG3D.
function createBoard(context,pieces){
  const {scene,engine,controls,wake,syncSize,sky}=context;
  const $=id=>document.getElementById(id);
  const hud=$('mapHud'), pad=n=>String(n).padStart(2,'0');
  let economy=false,last,covered=false,flat=false,inset=0,quality,measure,report='',timeout;
  const testing=parent.RTG3D?.testing===true;
  if(!testing){
    for(const element of [document.querySelector('.cam-tools'),$('siteList').closest('section'),$('followToggle').closest('section')]){
      element.style.setProperty('display','none','important');
    }
  }
  let clay=false;
  $('clayOption').hidden=!testing;
  // Only shaders opting into the clay uniform participate. Actor materials
  // and board overlays retain their colors. New async batches inherit the mode.
  function applyClay(){
    for(const material of scene.materials){
      if(material.options?.uniforms?.includes('clay'))material.setFloat('clay',Number(clay));
    }
    wake();
  }
  $('clay').onchange=()=>{
    clay=testing&&$('clay').checked;
    applyClay();
  };
  applyClay();
  const ids=Object.keys(BOARD.fields).map(Number);
  const colors={normal:'#dad9ca',building:'#71bfb3',event:'#efb464',exit:'#bd9ae5',used:'#a49d90',start:'#ffda91'};
  const names={roll:'W6 würfeln',fight:'Zombie-Kampf',event:'Ereignis · Entscheidung',done:'Zug beenden',over:'Partie beendet'};
  const close=()=>{for(const id of ['settings','about','results'])$(id).hidden=true};
  for(const id of ['settings','about','results']){
    $('close'+id[0].toUpperCase()+id.slice(1)).onclick=close;
  }
  $('settingsBtn').onclick=()=>{close();$('settings').hidden=false};
  $('aboutBtn').onclick=()=>{close();$('about').hidden=false};
  const notify=text=>{
    $('toast').textContent=text;
    $('toast').classList.add('visible');
    clearTimeout(timeout);
    timeout=setTimeout(()=>$('toast').classList.remove('visible'),2600);
  };
  const dims=()=>engine.getRenderWidth()+' × '+engine.getRenderHeight();
  function applyQuality(mode){
    quality=mode;
    const auto=mode==='auto'&&matchMedia('(pointer:coarse)').matches&&
      (navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4);
    window.mapScale=mode==='high'?Math.min(devicePixelRatio,1.5):1;
    const low=mode==='low'||auto;
    if(economy!==low){$('low').click();economy=low}
    syncSize();
    $('resolution').textContent='Auflösung '+dims();
    for(const button of document.querySelectorAll('[data-quality]')){
      button.classList.toggle('active',button.dataset.quality===mode);
    }
  }
  for(const button of document.querySelectorAll('[data-quality]')){
    button.onclick=()=>applyQuality(button.dataset.quality);
  }
  applyQuality('auto');
  window.addEventListener('resize',()=>requestAnimationFrame(()=>$('resolution').textContent='Auflösung '+dims()));
  function selectField(id){
    const result=parent.RTG3D.selectField(+id);
    if(result?.message)notify(result.message);
  }
  const picker=document.createElement('dialog');
  picker.id='fieldPicker';
  document.body.append(picker);
  function choose(options){
    picker.replaceChildren();
    const title=document.createElement('strong');
    title.textContent='Feld auswählen';
    picker.append(title);
    for(const entry of [...options,null]){
      const button=document.createElement('button');
      button.textContent=entry?String(entry.id).padStart(3,'0'):'Abbrechen';
      button.onclick=()=>{picker.close();if(entry)selectField(entry.id)};
      picker.append(button);
    }
    picker.showModal();
  }
  function receiveState(s){
    if(picker.open)picker.close();
    if(!s||!Array.isArray(s.actors))return;
    const reached=new Set(s.reachable),walls=new Map(s.walls);
    const fields=ids.map(id=>{
      const entry=s.fieldStates[id]||{},kind=entry.type||'normal';
      const exit=kind==='exit';
      return {id,kind,goal:reached.has(id),npc:entry.npc,wall:walls.get(id),exit,
        tint:colors[kind],symbol:entry.ground?'◆':({event:'!',building:'⌂',exit:'⚑'})[kind],
        label:kind==='used'?'Fluchtpunkt verbraucht':entry.name,
        exitName:exit?({5:'Auto',106:'Hubschrauber',174:'Wald'})[id]:''};
    });
    const minutes=s.minutes%1440,h=Math.floor(minutes/60);
    const light=h>=22||h<6?'night':h<8?'dawn':h>=18?'evening':'day';
    const options=fields.filter(f=>f.label||f.npc||f.exit);
    const key=options.map(f=>f.id+':'+(f.npc||f.exitName||f.label)).join('|');
    if(testing&&$('siteList').dataset.key!==key){
      $('siteList').replaceChildren(...options.map(f=>new Option(String(f.id).padStart(3,'0')+' · '+(f.npc||f.exitName||f.label),f.id)));
      $('siteList').dataset.key=key;
    }
    $('timeIcon').textContent=light==='night'?'☾':'☀';
    $('timeLabel').textContent=pad(h)+':'+pad(minutes%60);
    $('timeName').textContent=({night:'Nacht',day:'Tag',dawn:'Morgen',evening:'Abend'})[light];
    $('playerPlace').textContent=s.name+' · '+String(s.pos).padStart(3,'0');
    $('moveStatus').textContent=s.free?'Freie Bewegung':s.phase==='move'?s.remaining+(s.remaining===1?' Schritt':' Schritte')+' · Ziel wählen':names[s.phase]||'';
    $('companions').hidden=!s.companions.length;
    $('companions').textContent=s.companions.join(', ');
    $('mapText').textContent=s.test?'TEST':'RETTIGHEIM';
    $('mapTag').lastElementChild.textContent='RUNDE '+s.round;
    last=s;
    pieces.sync({...s,follow:$('followToggle').checked,light,fields});
  }
  const {street}=pieces;
  function setMode(mode,remember=true){
    if(!testing)mode='ego';
    if(!['auto','iso','top','ego'].includes(mode))return;
    if(remember)parent.ViewChoice?.remember(mode);
    $('followToggle').checked=mode==='auto';
    hud.classList.toggle('street',mode==='ego');
    $('streetPanel').hidden=mode!=='ego';
    for(const [id,value] of [['focusBtn','iso'],['overviewBtn','top'],['egoBtn','ego']]){
      $(id).classList.toggle('selected',mode===value);
      $(id).setAttribute('aria-pressed',String(mode===value));
    }
    pieces.setMode(mode);
    if(last)receiveState(last);
  }
  $('egoBtn').onclick=()=>setMode('ego');
  $('streetStop').onclick=()=>parent.RTG3D.stopWalking();
  const focus=()=>setMode('iso');
  const overview=()=>{if(!testing)return;setMode('top');pieces.focus('overview')};
  function goToSite(id){
    if(!testing)return;
    if(street.active)setMode('iso');
    const [x,z]=BOARD.fields[id];
    controls.fly({...controls.state(),x,z,beta:.74,radius:118});
  }
  // Diagnostic viewpoints only. Use the same flight as field inspection.
  function inspectZone(place){
    if(!last?.test)return;
    if(street.active)setMode('iso');
    const shells=REGION.props.filter(row=>row[0]===0);
    const [a,b,c,d]=REGION.panels.find(([,z])=>z<-550);
    const [gx,gz]=REGION.panels[0];
    const target={
      wall:[a,b,Math.atan2(d-b,c-a)+1.2,1.12,28],
      gate:[gx,gz,-.6,.79,80],
      south:[shells[0][1],shells[0][2],-.8,1,65],
      west:[shells.at(-1)[1],shells.at(-1)[2],-1.8,1,65]
    }[place];
    if(!target)return;
    const [x,z,alpha,beta,radius]=target;
    controls.fly({x,z,alpha,beta,radius});
  }
  $('siteGo').onclick=()=>{goToSite(+$('siteList').value);close()};
  $('focusBtn').onclick=focus;
  $('overviewBtn').onclick=overview;
  $('timeButton').onclick=()=>notify('Runde '+last.round+' · '+$('timeLabel').textContent+' Uhr');
  $('zoomIn').onclick=()=>controls.zoom(.75);
  $('zoomOut').onclick=()=>controls.zoom(4/3);
  for(const [id,d] of [['rotLeft',-1],['rotRight',1]]){
    $(id).onclick=()=>{const s=controls.state();controls.fly({...s,alpha:s.alpha+d*Math.PI/6})};
  }
  function applyOptions({numbers,names}){
    $('labelsToggle').checked=numbers;
    $('namesToggle').checked=names;
    pieces.refresh();
  }
  if(parent.MapOptions)applyOptions(parent.MapOptions.get());
  for(const [key,id] of [['numbers','labelsToggle'],['names','namesToggle']]){
    $(id).onchange=()=>{
      if(parent.MapOptions)parent.MapOptions.set(key,$(id).checked);
      else pieces.refresh();
    };
  }
  $('followToggle').onchange=()=>setMode($('followToggle').checked?'auto':controls.state().beta<.05?'top':'iso');
  function finish(){
    const m=measure;measure=null;
    hud.classList.remove('measuring');
    $('measureLabel').textContent='60 s';
    if(!m.frames.length)return;
    const sorted=m.frames.sort((a,b)=>a-b);
    $('reportAvg').textContent=(sorted.length*1000/(m.last-m.start)).toFixed(1);
    $('reportLow').textContent=m.low===Infinity?'–':m.low;
    $('reportP95').textContent=sorted[Math.ceil(.95*sorted.length)-1].toFixed(1)+' ms';
    $('reportRes').textContent=dims();
    $('reportMode').textContent='Messdauer '+((m.last-m.start)/1000).toFixed(1)+' s';
    $('reportDetails').textContent='Kartenlabor 06a · '+quality;
    close();$('results').hidden=false;
    report=$('results').innerText;
  }
  $('measureBtn').onclick=()=>{
    if(measure)return finish();
    close();wake();
    const t=performance.now();
    measure={frames:[],start:t,last:t,bucket:t,count:0,low:Infinity};
    $('measureLabel').textContent='Stopp';
    hud.classList.add('measuring');
  };
  $('copyReport').onclick=async()=>{
    try{await navigator.clipboard.writeText(report);notify('Messwerte kopiert')}
    catch{$('reportDetails').textContent=report}
  };
  function draw(){
    pieces.draw();
    const top=controls.state().beta<.05;
    const mode=street.active?'Ego · 1,70 m':top?'Draufsicht':'3D-Ansicht';
    if($('cameraMode').textContent!==mode)$('cameraMode').textContent=mode;
    if(!measure)return;
    const m=measure,now=performance.now();
    m.frames.push(now-m.last);m.last=now;m.count++;
    if(now-m.bucket>=1000){
      const fps=Math.round(m.count*1000/(now-m.bucket));
      $('mapFps').textContent=fps;
      m.low=Math.min(fps,m.low);m.bucket=now;m.count=0;
    }
    if(now-m.start>=60000)finish();
  }
  function resume(){
    if((flat||covered)&&measure)finish();
    if(flat||covered)return;
    if(parent.MapOptions)applyOptions(parent.MapOptions.get());
    else pieces.refresh();
    // Refresh the 2D overlay independently from the suspended WebGL loop.
    pieces.draw();
  }
  if(!testing)setMode("ego",false);
  return {scene,engine,applyClay,get clay(){return clay},setMode,ride:street.ride,
    get streetActive(){return street.active&&!flat},
    get moving(){return street.moving},
    applyOptions,choose,receiveState,selectField,focus,overview,goToSite,inspectZone,tick:pieces.tick,draw,
    get measuring(){return !!measure},get covered(){return covered||flat},
    setCovered(v){covered=!!v;if(covered)street.cancel();resume()},setFlat(v){flat=!!v;if(flat)street.cancel();resume()},
    setInset(px){
      if(px===inset)return;
      inset=px;hud.style.setProperty('--inset',px+'px');
      pieces.setInset(px);
    },
    inspect:()=>({version:'V0.107a',map:'06a',clay,sky:sky.inspect(),details:context.details?.inspect(),ready:true,streetActive:street.active&&!flat,eye:street.inspect(),playerField:last?.pos,phase:last?.phase,
      remaining:last?.remaining,actors:last?.actors.length,npcs:last?.actors.filter(a=>a.kind==='npc'),
      quality,covered,flat,reservedLeft:inset,follow:$('followToggle').checked,
      renderWidth:engine.getRenderWidth(),renderHeight:engine.getRenderHeight(),
      buildings:+$('bCount').textContent,roads:+$('rCount').textContent,pose:pieces.pose,markers:pieces.markers,targets:pieces.targets}),
    summary:()=>report};
}

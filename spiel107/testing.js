// The original menu and rules stay in the host. A fresh document isolates
// timers, campaign data and storage before the first migration or autosave.
(()=>{
  const menu=$('menu92');
  const buttons=[...document.querySelectorAll('button')];
  const previews=buttons.filter(b=>b.textContent.includes('Spielenden I–IV testen'));
  const entry=menu.querySelector('[onclick="openTest1016()"]');
  entry.id='testEntry';
  if(!rtgTesting){
    entry.onclick=()=>location.assign('?test=1');
    for(const b of previews)b.dataset.rtg3dLegacy='true';
    return;
  }
  const exit=()=>location.replace(location.pathname);
  const retry=()=>location.replace('?test=1');
  const diagnosis=buttons.find(b=>b.textContent==='Logiktests V1.066');
  const ending=previews.find(b=>menu.contains(b));
  const add=(parent,label,run)=>{
    const b=document.createElement('button');
    b.type='button';b.textContent=label;b.onclick=run;
    parent.append(b);
    return b;
  };
  menu.querySelector('h2').textContent='Test · ohne Speicherung';
  menu.querySelector('[onclick*="new92"]').onclick=exit;
  menu.querySelector('[onclick*="new92"]').textContent='Zum Hauptmenü';
  $('setup').querySelector('[onclick="menu92()"]').onclick=retry;
  const qa=new URLSearchParams(location.search).get('qa')==='1';
  function configure(){
    openTest1016();
    const d=$('testConfig1016');
    if(d.dataset.ready)return;
    d.dataset.ready='1';
    d.querySelector('h2').textContent='Test · nur für diese Sitzung';
    $('tback').onclick=exit;
    d.oncancel=e=>{e.preventDefault();exit()};
    const note=document.createElement('p');
    note.textContent='Freie Bewegung ausschalten für W6-Züge. Attribute im nächsten Schritt verteilen. Neu laden verwirft alle Testdaten.';
    d.querySelector('h2').after(note);
    const infection=document.createElement('label');
    infection.innerHTML='Infektion <input id="tinf" type="number" min="0" max="99" value="0">';
    d.querySelector('.testgrid').append(infection);
    add(d,'Spielenden I–IV testen',()=>{d.close();ending.click()});
    // The original fight setup runs only through begin92 (fast start).
    $('tfight').onchange=()=>{
      const fight=$('tfight').value!=='none';
      if(fight)$('tskip').checked=true;
      $('tskip').disabled=fight;
    };
    const startGame=$('setup').querySelector('[onclick="start()"]');
    startGame.onclick=()=>{
      if($('tfight').value==='double'&&+$('count').value<2){
        $('error').textContent='Für den gemeinsamen Kampf mindestens zwei Spieler wählen.';
        return;
      }
      start();
    };
  }
  // Both the prologue and the fast start initialize the clock after creating players.
  const initClock=setTestStart1065a;
  setTestStart1065a=function(){
    initClock();
    if(tc1016())for(const p of players)p.inf=Math.min(99,cap(+$('tinf').value||0));
  };
  entry.onclick=configure;

  const panel=document.createElement('dialog');
  panel.id='lab102';
  panel.innerHTML=`<h2>Test · <span></span></h2><output></output>
    <section><strong>3D & Kamera</strong></section>
    <section><strong>Spiel</strong></section>
    <section><strong>Sitzung ohne Speicherung</strong></section>`;
  document.body.append(panel);
  const [camera,game,session]=panel.querySelectorAll('section');
  const board=()=>$('rtg3dFrame')?.contentWindow?.__rettigheim;
  const field=document.createElement('select');
  field.setAttribute('aria-label','Kameraziel');
  const jump=fn=>()=>{panel.close();fn()};
  add(camera,'Draufsicht',jump(()=>board()?.overview()));
  add(camera,'ISO',jump(()=>board()?.focus()));
  add(camera,'Ego',jump(()=>board()?.setMode('ego')));
  camera.append(field);
  add(camera,'Feld ansehen',jump(()=>board()?.goToSite(+field.value)));
  camera.append(document.createElement('br'));
  for(const [key,name] of Object.entries({wall:'Stahlmauer',gate:'Durchlass',south:'Trümmer Süd',west:'Trümmer West'})){
    add(camera,name,jump(()=>board()?.inspectZone(key)));
  }
  const free=add(game,'',jump(()=>{
    const cfg=tc1016();
    cfg.free=!cfg.free;
    render();
  }));
  const ref=add(game,'2D-Referenz',jump(()=>window.ViewChoice.reference()));
  add(camera,'Weißmodell',jump(()=>{
    const el=$('rtg3dFrame').contentDocument.getElementById('clay');
    el.click();
  }));
  add(game,'Spielleiter',jump(()=>toggleGM()));
  add(game,'Missionen',jump(()=>open937()));
  add(game,'Logiktests',()=>diagnosis.click());
  add(game,'Spielenden I–IV',jump(()=>ending.click()));
  add(session,'Neu konfigurieren',retry);
  add(session,'Test beenden',exit);
  add(session,'Weiter',()=>panel.close());
  function open(){
    const p=players[current],cfg=tc1016();
    if(!p||!cfg||busy)return;
    const info=board()?.inspect(),pose=info?.pose;
    panel.querySelector('span').textContent=p.name+' · '+fmt(p.pos)+' · '+clockLabel1065a();
    panel.querySelector('output').textContent=[
      'LP '+p.hp+' · Energie '+p.en+' · Infektion '+p.inf+' % · '+p.inv.length+' Gegenstände',
      info&&!info.flat ? info.renderWidth+' × '+info.renderHeight+' · '+info.buildings+' Gebäude · '+info.markers.length+' Felder im Bild · Radius '+pose.radius.toFixed(1)+' · Drehung '+(pose.alpha*180/Math.PI).toFixed(1)+'° · Neigung '+(pose.beta*180/Math.PI).toFixed(1)+'°' : '3D noch nicht aktiv'
    ].join('\n');
    ref.textContent=info?.flat?'Zurück zu 3D':'2D-Referenz';
    camera.hidden=!info||info.flat;
    free.textContent=cfg.free?'W6-Bewegung aktivieren':'Freie Bewegung aktivieren';
    free.disabled=!['roll','done'].includes(phase);
    field.replaceChildren();
    for(const n of nodes){
      const names=info?.npcs?.filter(a=>a.pos===n.id).map(a=>a.name)||[];
      const title=[fmt(n.id),...names,buildings[n.id]?.name||events[n.id]?.name].filter(Boolean).join(' · ');
      field.add(new Option(title,n.id,false,n.id===p.pos));
    }
    if(info?.streetActive)panel.querySelector('output').textContent+='\nEgo · 1,70 m · '+info.remaining+' Schritte · '+(info.eye.torch?'Taschenlampe an':'Taschenlampe aus');
    panel.showModal();
  }
  const dock=$('mobileButtons96');
  const launch=add(dock,'Test',open);
  launch.id='labLaunch';
  if(!qa)configure();
})();

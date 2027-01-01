// The V0.008 host owns RTG3D, the character drawer, game actions and storage.
// Keep the original SVG usable when WebGL is unavailable or the user requests it.
(() => {
  const body=document.body, dock=$('mobileButtons96');
  const toggle=document.createElement('button');
  toggle.id='switch3d';
  toggle.type='button';
  toggle.textContent='2D';
  toggle.title='Auf das 2D-Spielbrett wechseln';
  dock.insertBefore(toggle,$('gear992'));
  function flat(enabled){
    const paper=$('paper104');
    if(enabled&&!paper.hasAttribute('href'))paper.setAttribute('href',paper.dataset.src);
    body.classList.toggle('flatBoard',enabled);
    toggle.textContent=enabled?'3D':'2D';
    toggle.title=enabled?'Zur 3D-Karte wechseln':'Auf das 2D-Spielbrett wechseln';
    const renderer=$('rtg3dFrame')?.contentWindow?.__rettigheim;
    if(renderer)renderer.setFlat(enabled);
  }
  const key='rettigheim3d-v105-view';
  let choice={mode:'auto',flat:false};
  try {
    const saved=JSON.parse(rtgStorage().getItem(key));
    if(['auto','ego','iso','top'].includes(saved?.mode))
      choice={mode:saved.mode,flat:saved.flat===true};
  } catch {}
  function save(){
    try{rtgStorage().setItem(key,JSON.stringify(choice))}catch{}
  }
  window.ViewChoice=Object.freeze({
    remember(mode){choice.mode=mode;save()},
    restore(){
      const world=$('rtg3dFrame')?.contentWindow?.__rettigheim;
      world?.setMode(choice.mode,false);
      flat(choice.flat);
    }
  });
  function toggleFlat(){
    choice.flat=!body.classList.contains('flatBoard');
    flat(choice.flat);
    save();
  }
  toggle.onclick=toggleFlat;
  if(choice.flat)flat(true);
  window.worldFailure=message=>{
    flat(true);
    $('rtg3dLoading')?.remove();
    toggle.title='3D erneut laden · '+message;
    toggle.onclick=()=>{
      const frame=$('rtg3dFrame');
      frame.src='world.html';
      flat(false);
      choice.flat=false;save();toggle.onclick=toggleFlat;
    };
  };
})();

// The fallback SVG has a different coordinate system and its own painted lanes.
for(const [id,width] of Object.entries(BOARD.svg)){
  const field=document.getElementById('f'+id);
  const circle=field.querySelector('circle');
  const diameter=width*.775;
  circle.style.setProperty('r',diameter*.44+'px','important');
  circle.style.setProperty('stroke-width',diameter*.12+'px','important');
  field.style.setProperty('--diameter',diameter+'px');
  // Transparent input geometry, independent of the visible outline.
  const pad=document.createElementNS('http://www.w3.org/2000/svg','rect');
  for(const [k,v] of Object.entries({x:-10,y:-10,width:20,height:20,fill:'transparent','pointer-events':'all'})){
    pad.setAttribute(k,v);
  }
  field.append(pad);
}

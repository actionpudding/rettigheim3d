// The V0.008 host owns RTG3D, the character drawer, game actions and storage.
// The full SVG is a laboratory reference only. Regular play stays in Ego.
(() => {
  const body=document.body, dock=$('mobileButtons96');
  const toggle=document.createElement('button');
  toggle.id='switch3d';
  toggle.type='button';
  toggle.setAttribute('aria-label','Persönliche Karte öffnen');
  toggle.title='Erkundungskarte';
  toggle.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17"/></svg>';
  dock.insertBefore(toggle,$('gear992'));
  toggle.onclick=()=>window.FieldMap.open();
  let reference=false;
  window.ViewChoice=Object.freeze({
    remember(){},
    reference(){
      if(!rtgTesting)return;
      reference=!reference;
      const paper=$('paper104');
      if(reference&&!paper.hasAttribute('href'))paper.setAttribute('href',paper.dataset.src);
      body.classList.toggle('flatBoard',reference);
      $('rtg3dFrame')?.contentWindow?.__rettigheim?.setFlat(reference);
    },
    restore(){
      const world=$('rtg3dFrame')?.contentWindow?.__rettigheim;
      if(!rtgTesting)world?.setMode('ego',false);
    }
  });
  window.worldFailure=message=>{
    const overlay=$('rtg3dLoading');
    if(!overlay)return;
    const retry=document.createElement('button');
    retry.textContent='3D erneut laden';
    retry.onclick=()=>$('rtg3dFrame').src='world.html';
    overlay.replaceChildren(document.createTextNode(message),retry);
  };
})();
// The fallback SVG has a different coordinate system and its own painted lanes.
for(const [id,width] of Object.entries(BOARD.svg)){
  const field=document.getElementById('f'+id);
  const circle=field.querySelector('circle');
  if(id.length>3)field.classList.add('longId106');
  const diameter=width*.775;
  circle.style.setProperty('r',diameter*.44+'px','important');
  circle.style.setProperty('stroke-width',diameter*.12+'px','important');
  field.style.setProperty('--diameter',diameter+'px');
  // Transparent input geometry, independent of the visible outline.
  // Tight curves may bring centres within 20 SVG units. Keep the invisible
  // pad within half the nearest centre distance even on those segments.
  const pad=document.createElementNS('http://www.w3.org/2000/svg','ellipse');
  const [x,y]=Network.coords[id];
  let gap=400;
  for(const n of nodes){
    if(n.id!==Number(id))gap=Math.min(gap,(x-n.x)**2+(y-n.y)**2);
  }
  for(const [k,v] of Object.entries({rx:Math.sqrt(gap)*.5,ry:Math.sqrt(gap)*.5,fill:'transparent','pointer-events':'all'})){
    pad.setAttribute(k,v);
  }
  field.append(pad);
}

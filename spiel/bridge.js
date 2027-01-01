// The V0.008 host owns RTG3D, the character drawer, game actions and storage.
// Keep the original SVG usable when WebGL is unavailable or the user requests it.
(() => {
  const body=document.body, dock=$('mobileButtons96');
  if(new URLSearchParams(location.search).get('qa')!=='1'){
    for(const button of document.querySelectorAll('button')){
      if(button.getAttribute('onclick')==='openTest1016()'||button.textContent.includes('Spielenden I–IV testen')){
        button.dataset.rtg3dLegacy='true';
      }
    }
  }
  const toggle=document.createElement('button');
  toggle.id='switch3d';
  toggle.type='button';
  toggle.textContent='2D';
  toggle.title='Auf das 2D-Spielbrett wechseln';
  dock.insertBefore(toggle,$('gear992'));
  function flat(enabled){
    body.classList.toggle('flatBoard',enabled);
    toggle.textContent=enabled?'3D':'2D';
    toggle.title=enabled?'Zur 3D-Karte wechseln':'Auf das 2D-Spielbrett wechseln';
    const renderer=$('rtg3dFrame')?.contentWindow?.__rettigheim;
    if(renderer)renderer.setFlat(enabled);
  }
  toggle.onclick=()=>flat(!body.classList.contains('flatBoard'));
  window.worldFailure=message=>{
    flat(true);
    $('rtg3dLoading')?.remove();
    toggle.title='3D erneut laden · '+message;
    toggle.onclick=()=>{
      const frame=$('rtg3dFrame');
      frame.src='world.html';
      flat(false);
      toggle.onclick=()=>flat(!body.classList.contains('flatBoard'));
    };
  };
})();

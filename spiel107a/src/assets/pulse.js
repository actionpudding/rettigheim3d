// Streaming rather than decoding a complete track in memory. Web Kit on
// iPhone reserves element.volume for the physical volume buttons.
const Pulse107=(()=>{
  const media=new Audio();
  media.preload='none';
  media.loop=true;
  const voices=new Set();
  let context,gain,source,unlocked=false,failed=false,waiting=false,blocked=false;
  let target=0,fadeEnd=0;
  function watch(voice){
    voice.addEventListener('playing',()=>voices.add(voice));
    for(const event of ['pause','ended','error','emptied'])voice.addEventListener(event,()=>voices.delete(voice));
  }
  function status(text){
    const output=document.getElementById('pulseStatus');
    if(output)output.textContent=text;
  }
  media.onerror=()=>{failed=true;status('Restrained Pulse.mp3 konnte nicht geladen werden.')};
  function unlock(){
    unlocked=true;
    blocked=false;
    if(!context){
      try{
        context=new (window.AudioContext||window.webkitAudioContext)();
        gain=context.createGain();
        gain.gain.value=0;
        source=context.createMediaElementSource(media);
        source.connect(gain).connect(context.destination);
      }catch{gain=null;media.volume=0}
    }
    if(context&&context.state!=='running')context.resume().catch(()=>{});
  }
  function tick(level){
    if(!unlocked||failed)return;
    const scene=document.querySelector('#intro1005,.ending1065[open],video:not([hidden]),#scenePopup:not([hidden])');
    const lower=voices.size||window.speechSynthesis?.speaking||scene||window.autoEnding1030Active;
    const next=document.hidden?0:Math.min(1,Math.max(0,level))*(lower?.16:.72);
    if(next>0&&media.paused&&!waiting&&!blocked){
      if(!media.hasAttribute('src'))media.src='assets/audio/Restrained%20Pulse.mp3';
      waiting=true;
      media.play().then(()=>status('Restrained Pulse · Endlosschleife')).catch(()=>{
        blocked=true;
        if(!failed)status('Zum Starten erneut tippen.');
      }).finally(()=>{waiting=false});
    }
    if(next!==target){
      const seconds=next>target?1.35:next?.32:.68;
      if(gain){
        const now=context.currentTime, param=gain.gain;
        param.cancelScheduledValues(now);
        param.setValueAtTime(param.value,now);
        param.linearRampToValueAtTime(next,now+seconds);
      }
      fadeEnd=performance.now()+seconds*1000;
      target=next;
    }
    if(!gain)media.volume+=(next-media.volume)*.3;
    if(next===0&&(document.hidden||performance.now()>=fadeEnd)&&!media.paused)media.pause();
  }
  return {watch,unlock,tick,inspect:()=>({target,level:gain?.gain.value??media.volume,paused:media.paused,
    time:media.currentTime,loop:media.loop,failed,webAudio:!!gain})};
})();

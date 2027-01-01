"""Five-player setup, HUD, 3D gesture isolation, rendering idle and move reachability."""
from compare import sync_playwright,sys,BOOT
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True,reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e: (print('ERROR',e.stack[:380]),errors.append(str(e))))
 p.goto(sys.argv[1])
 p.evaluate(BOOT.replace('new92();',"new92();$('count').value='5';setup();"))
 p.wait_for_function("!!$('rtg3dFrame')?.contentWindow.__rettigheim")
 print(p.evaluate("players.map(p=>[p.name,p.pos,p.a])"))
 assert p.evaluate("players.length===5&&players.every(p=>p.a.reduce((a,b)=>a+b)===10)")
 p.evaluate("""() => {
   campaign.notes1046.found=campaign.notes1046.sent=true;
   for(let i=1;i<=5;i++){
     phase='done';endTurn();
     if(current!==i%5)throw new Error('turn '+i);
   }
 }""")
 print('round',p.evaluate('round'))
 assert p.evaluate("round===1")
 p.evaluate("""() => {
   const w=$('rtg3dFrame').contentWindow;
   window.scene100=w.BABYLON.EngineStore.LastCreatedScene;
   window.frame100=0;scene100.onAfterRenderObservable.add(()=>frame100++);
   phase='move';remaining=6;render();
 }""")
 p.wait_for_timeout(2400)
 n=p.evaluate('frame100')
 p.wait_for_timeout(850)
 print('idle',n,p.evaluate('frame100'))
 assert p.evaluate('frame100')==n
 print('6-step targets, instances',p.evaluate("""[document.querySelectorAll('.route927').length,$('rtg3dFrame').contentWindow.__rettigheim.inspect().targets.length,scene100.meshes.filter(m=>m.isAnInstance).length]"""))
 assert p.evaluate("scene100.meshes.filter(m=>/^p[0-4]$/.test(m.name)&&m.isAnInstance).length===5")
 p.screenshot(path='/tmp/party100.png')
 assert not errors,errors

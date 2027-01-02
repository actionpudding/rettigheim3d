"""One local cold browser context per version. No simulated network latency."""
from compare import sync_playwright,sys,BOOT
from urllib.parse import urljoin
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
 for url in [urljoin(sys.argv[1],'../spiel106/'),sys.argv[1]]:
  p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True,reduced_motion='reduce')
  p.set_default_timeout(60000)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.goto(url+'?qa=1')
  p.wait_for_function("document.documentElement.dataset.rtgBootReady==='1'")
  print(url,'menu ms, bytes',p.evaluate('[Math.round(performance.now()),performance.getEntries().reduce((s,e)=>s+(e.encodedBodySize||0),0)]'))
  p.evaluate("window.startCheck=performance.now()")
  p.evaluate(BOOT)
  p.wait_for_function("!!$('rtg3dFrame')?.contentWindow.__rettigheim?.inspect().markers.length")
  print('map ms',p.evaluate('Math.round(performance.now()-startCheck)'))
  f=p.frames[1]
  print('map resources bytes, render width',f.evaluate('[performance.getEntries().reduce((s,e)=>s+(e.encodedBodySize||0),0),__rettigheim.inspect().renderWidth]'))
  print('ms per 1000 BFS from recurring origins',p.evaluate("""()=>{
   let t=performance.now(),s=0;
   for(let i=0;i<1000;i++)s+=distances(nodes[i%10].id)[174];
   if(!Number.isFinite(s))throw Error('unreachable');
   return performance.now()-t
  }"""))
  print('ms per camera overlay (30 frames)',f.evaluate("""()=>{
   const v=__rettigheim,c=v.scene.activeCamera,t=performance.now();
   for(let i=0;i<30;i++){
    c.alpha+=.012;
    v.scene.setTransformMatrix(c.getViewMatrix(true),c.getProjectionMatrix(true));
    v.draw();
   }
   return (performance.now()-t)/30;
  }"""))
  if url==sys.argv[1]:
   p.evaluate("zombies=[];remaining=5;phase='move';render()")
   f.evaluate("__rettigheim.setMode('ego')")
   p.wait_for_timeout(1200)
   print('ego overlay ms per update, marking vertices, active meshes',f.evaluate("""()=>{
     const v=__rettigheim,c=v.scene.activeCamera;
     const t=performance.now();
     for(let i=0;i<60;i++){
       c.rotation.y+=.035;
       v.scene.setTransformMatrix(c.getViewMatrix(true),c.getProjectionMatrix(true));
       v.draw();
     }
     return [(performance.now()-t)/60,v.scene.getMeshByName('Wegmarkierung').getTotalVertices(),v.scene.getActiveMeshes().length];
   }"""))
  assert not errors,errors
  p.close()

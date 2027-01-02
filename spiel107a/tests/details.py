"""Render near and far details and verify the actual thin instance count."""
from compare import sync_playwright,BOOT,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True,reduced_motion='reduce')
 errors=[]
 def error(e):
  errors.append(str(e)[:370]);print('ERROR',errors[-1])
 p.on('pageerror',error)
 p.on('console',lambda m:error(m.text) if m.type=='error' else None)
 p.on('response',lambda r:error(r.url) if r.status>=400 else None)
 p.set_default_timeout(60000)
 p.goto(sys.argv[1]+"?qa=1")
 p.evaluate(BOOT)
 p.evaluate("players[0].pos=14;zombies=[];phase='roll';render()")
 p.wait_for_function("!!$('rtg3dFrame')?.contentWindow.__rettigheim?.inspect().details")
 f=p.frames[1]
 ev=f.evaluate
 ev('window.v=__rettigheim;v.setMode("ego")')
 f.wait_for_function('v.inspect().details.near>0')
 print('street',ev('v.inspect().details'))
 assert ev('v.scene.getMeshByName("Bauzier").thinInstanceCount===v.inspect().details.count')
 for i,yaw in enumerate([.63,2.4,-1.7]):
  ev('a=>{const c=v.scene.activeCamera;c.rotation.x=-.19;c.rotation.y=a;window.dispatchEvent(new Event("focus"))}',yaw)
  p.wait_for_timeout(800)
  p.screenshot(path='/tmp/detail106-%d.png'%i)
 print('active',ev("""()=>{const m=v.scene.getMeshByName('Bauzier');return [v.scene.getActiveMeshes().indexOf(m),m.isReady(true),m.subMeshes[0].effect?.getAttributesNames(),m.thinInstanceCount]}"""))
 ev("""()=>{const c=v.scene.activeCamera;c.rotation.x=-.19;c.rotation.y=2.4;window.dispatchEvent(new Event('focus'))}""")
 p.wait_for_timeout(1200)
 before=f.locator('#world').screenshot()
 ev("v.scene.getMeshByName('Bauzier').isVisible=false;window.dispatchEvent(new Event('focus'))")
 p.wait_for_timeout(1200)
 after=f.locator('#world').screenshot()
 print('visual delta',before!=after)
 assert before!=after,'no visible detail in reference view'
 open('/tmp/without106.png','wb').write(after)
 open('/tmp/with106.png','wb').write(before)
 ev("v.scene.getMeshByName('Bauzier').isVisible=true;v.setMode('iso')")
 for distance in [28,80,340]:
  ev('n=>{v.scene.activeCamera.radius=n;window.dispatchEvent(new Event("focus"))}',distance)
  p.wait_for_timeout(1200)
  p.screenshot(path='/tmp/detail-iso%d.png'%distance)
  stats=ev('v.inspect().details')
  print(distance,stats)
  assert (stats['near']>0)==(distance==28)
  assert (stats['count']>0)==(distance<340)
 assert not errors,errors[:4]

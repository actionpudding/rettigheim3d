"""Babylon skybox, time interpolation, day / dusk / moon and idle updates."""
from compare import sync_playwright,BOOT,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True)
 p.set_default_timeout(60000)
 errors=[]
 def error(e):
  errors.append(str(e)[:320]);print('ERROR',errors[-1])
 p.on('pageerror',error)
 p.on('console',lambda m:error(m.text) if m.type=='error' else None)
 p.on('response',lambda r:error(r.url) if r.status>=400 else None)
 p.goto(sys.argv[1]+'?qa=1')
 p.evaluate(BOOT)
 p.wait_for_function("!!$('rtg3dFrame')?.contentWindow.__rettigheim")
 f=p.frames[1]
 ev=f.evaluate
 f.locator('#egoBtn').tap()
 ev("""()=>{window.v=__rettigheim;window.c=v.scene.activeCamera;
  window.time=m=>v.receiveState({...parent.RTG3D.snapshot(),minutes:m});
  c.rotation.x=-.57;c.rotation.y=1.57;time(360)}""")
 f.wait_for_function('v.inspect().sky.time===360')
 before=ev("v.inspect().sky")
 p.wait_for_timeout(1350)
 assert ev("v.inspect().sky.drift")>before['drift']
 p.screenshot(path='/tmp/sky360.png')
 for minute in [720,1155,1380]:
  ev('m=>time(m)',minute)
  f.wait_for_function('m=>v.inspect().sky.time===m',arg=minute)
  s=ev("v.inspect().sky")
  print(s)
  body=s['sun' if minute<1300 else 'moon']
  ev('d=>{c.setTarget(c.position.add(new BABYLON.Vector3(...d)));window.dispatchEvent(new Event("focus"))}',body)
  p.wait_for_timeout(1100)
  p.screenshot(path='/tmp/sky%d.png'%minute)
  assert body[1]>0 and (s['stars']>0.95)==(minute>1300)
 ev("v.setMode('iso')")
 p.wait_for_timeout(1000)
 assert ev("v.scene.activeCamera.name==='orbit'&&v.scene.getMeshByName('Himmelsgewölbe').isEnabled()")
 print('ISO, moving clouds, clock OK')
 assert not errors,errors[:4]

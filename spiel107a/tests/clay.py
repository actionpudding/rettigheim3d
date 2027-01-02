from compare import sync_playwright,sys,BOOT
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True,reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text[:330]) if m.type=='error' else None)
 p.set_default_timeout(60000)
 p.goto(sys.argv[1]+'?qa=1')
 p.evaluate(BOOT)
 p.wait_for_function("!!$('rtg3dFrame')?.contentWindow.__rettigheim?.inspect().details")
 f=p.frames[1]
 ev=f.evaluate
 print(ev("window.v=__rettigheim; v.scene.materials.filter(m=>m.options?.uniforms?.includes('clay')).map(m=>m.name)"))
 ev("window.refs=v.scene.meshes.map(m=>[m,m.material]);void 0")
 for mode in ('top','iso','ego'):
  ev('m=>v.setMode(m)',mode)
  f.wait_for_function('v.scene.isReady()')
  p.wait_for_timeout(2400)
  shot=lambda:f.locator('#world').screenshot()
  normal=shot()
  for state in (True,False):
   f.locator('#settingsBtn').tap()
   f.locator('#clay').set_checked(state)
   f.locator('#closeSettings').tap()
   p.wait_for_timeout(1050)
   assert ev('v.inspect().clay')==state
   assert ev('refs.every(([m,a])=>m.material===a)')
   if state:
    assert shot()!=normal
    p.screenshot(path='/tmp/clay-'+mode+'.png')
   else:
    from PIL import Image,ImageChops
    import io
    diff=ImageChops.difference(Image.open(io.BytesIO(normal)),Image.open(io.BytesIO(shot())))
    changed=sum(pixel!=(0,0,0) for pixel in diff.convert('RGB').getdata())
    print(mode,changed,'changed pixels')
    assert changed<.01*diff.width*diff.height,mode
  print(mode,'restored')
 assert not errors,errors[:4]
